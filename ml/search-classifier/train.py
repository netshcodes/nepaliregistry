#!/usr/bin/env python3
"""Train, evaluate and export the Nepali Registry office classifier.

Usage: python train.py [--data dataset.csv] [--out model.json]
Prints cross-validation metrics as JSON. Check the export with parity_test.py.
"""
import argparse
import collections
import csv
import gzip
import json
import warnings
from pathlib import Path

import numpy as np
from joblib import Parallel, delayed
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

warnings.filterwarnings('ignore', category=FutureWarning)

HERE = Path(__file__).resolve().parent
NGRAM = (3, 5)
N_FEATURES = 3000
C = 30.0
PRUNE = 0.3
DECIMALS = 4
SEED = 0
SCRIPTS = ('english', 'romanized', 'devanagari')
PROVINCES = ['koshi', 'madhesh', 'bagmati', 'gandaki', 'lumbini', 'karnali', 'sudurpashchim']
GROUPS = {
    'nepal-portal vs opmcm': ['nepal-portal', 'opmcm'],
    'mof vs provinces': ['mof'] + PROVINCES,
    'moic vs itdgo vs nic': ['moic', 'itdgo', 'nic'],
    'dolma vs dos': ['dolma', 'dos'],
}
PROBES = [
    ('sujhav', 'nepal-portal'), ('sarkar lai sujhav', 'nepal-portal'), ('सुझाव', 'nepal-portal'),
    ('सरकारलाई सुझाव', 'nepal-portal'), ('suggestion to government', 'nepal-portal'),
    ('gunaso', 'opmcm'), ('sarkar lai gunaso', 'opmcm'), ('सरकारलाई गुनासो', 'opmcm'),
    ('hello sarkar gunaso', 'opmcm'), ('government complaint', 'opmcm'),
    ('budget', 'mof'), ('nepal budget 2083', 'mof'), ('koshi budget', 'koshi'),
    ('gandaki bajet', 'gandaki'), ('कर्णाली बजेट', 'karnali'), ('lumbini province budget', 'lumbini'),
    ('information ministry', 'moic'), ('suchana prabidhi', 'itdgo'), ('right to information', 'nic'),
    ('suchana ko hak', 'nic'), ('सूचना प्रविधि', 'itdgo'), ('सूचना आयोग', 'nic'),
    ('jagga ko lalpurja', 'dolma'), ('jagga naksa', 'dos'), ('जग्गाको नक्सा', 'dos'), ('malpot office', 'dolma'),
]


def load(path):
    with open(path, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def fit(X, y):
    """Pick the N_FEATURES most useful char n-grams, then fit TF-IDF + logistic regression on them.

    TfidfVectorizer(max_features=...) keeps the most frequent n-grams, which drops many
    office-specific ones. Instead, a full-vocabulary fit scores each n-gram for its office.
    Each query keeps its 2 strongest n-grams and each word its strongest one; the remaining
    slots go to the largest weights overall.
    """
    full = TfidfVectorizer(analyzer='char_wb', ngram_range=NGRAM)
    M = full.fit_transform(X).tocsr()
    probe = LogisticRegression(C=C, max_iter=1000).fit(M, y)
    W = probe.coef_
    names = full.get_feature_names_out()
    analyze = full.build_analyzer()
    strength = np.abs(W).max(0)
    keep = set()
    for i, c in enumerate(np.searchsorted(probe.classes_, y)):
        cols = M.indices[M.indptr[i]:M.indptr[i + 1]]
        keep.update(cols[np.argsort(-W[c, cols], kind='stable')[:2]].tolist())
        for word in X[i].split():
            ws = np.array(sorted({full.vocabulary_[g] for g in analyze(word)}))
            keep.add(int(ws[np.argmax(W[c, ws])]))
    keep = sorted(keep, key=lambda j: (-strength[j], j))[:N_FEATURES]
    chosen = set(keep)
    for j in np.argsort(-strength, kind='stable'):
        if len(chosen) >= N_FEATURES:
            break
        chosen.add(int(j))
    vec = TfidfVectorizer(analyzer='char_wb', ngram_range=NGRAM, vocabulary=sorted(names[sorted(chosen)]))
    clf = LogisticRegression(C=C, max_iter=2000).fit(vec.fit_transform(X), y)
    return vec, clf


def compress(vec, clf, threshold=PRUNE):
    """Prune and round in place, so sklearn scores exactly what model.json stores."""
    W = clf.coef_.copy()
    W[np.abs(W) < threshold] = 0.0
    clf.coef_ = np.round(W, DECIMALS)
    clf.intercept_ = np.round(clf.intercept_, DECIMALS)
    vec.idf_ = np.round(vec.idf_, DECIMALS)
    return vec, clf


def export(vec, clf):
    coef = []
    for row in clf.coef_:
        idx = np.flatnonzero(row)
        coef.append({'idx': np.diff(idx, prepend=0).tolist(), 'w': row[idx].tolist()})
    return {
        'version': 1,
        'ngram_range': list(NGRAM),
        'classes': clf.classes_.tolist(),
        'vocab': vec.get_feature_names_out().tolist(),
        'idf': vec.idf_.tolist(),
        'intercept': clf.intercept_.tolist(),
        'coef': coef,
    }


def cv_fold(X, y, tr, te):
    vec, clf = fit(X[tr], y[tr])
    M = vec.transform(X[te])
    dense = clf.predict_proba(M)
    W = clf.coef_.copy()
    clf.coef_ = np.where(np.abs(W) < 0.01, 0.0, W)
    light = clf.predict_proba(M)
    light_n = int(np.count_nonzero(clf.coef_))
    clf.coef_ = W
    compress(vec, clf)
    base = TfidfVectorizer(analyzer='char_wb', ngram_range=NGRAM, max_features=N_FEATURES)
    bclf = LogisticRegression(C=C, max_iter=2000).fit(base.fit_transform(X[tr]), y[tr])
    return te, dense, light, light_n, clf.predict_proba(vec.transform(X[te])), bclf.predict_proba(base.transform(X[te]))


def ranked(P):
    return np.argsort(-P, axis=1, kind='stable')


def accuracy(P, yi, mask=None):
    o = ranked(P)
    t1 = o[:, 0] == yi
    t3 = (o[:, :3] == yi[:, None]).any(1)
    if mask is not None:
        t1, t3 = t1[mask], t3[mask]
    return {'n': int(len(t1)), 'top1': round(float(t1.mean()), 4), 'top3': round(float(t3.mean()), 4)}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--data', default=HERE / 'dataset.csv', help='CSV with office_id, office_name, script, query')
    ap.add_argument('--out', default=HERE / 'model.json', help='where to write the exported model')
    a = ap.parse_args()

    rows = load(a.data)
    X = np.array([r['query'] for r in rows])
    y = np.array([r['office_id'] for r in rows])
    script = np.array([r['script'] for r in rows])
    classes = np.unique(y)
    yi = np.searchsorted(classes, y)

    folds = StratifiedKFold(5, shuffle=True, random_state=SEED).split(X, y)
    dense = np.zeros((len(X), len(classes)))
    P, light, base = np.zeros_like(dense), np.zeros_like(dense), np.zeros_like(dense)
    for te, d, l, light_n, p, b in Parallel(n_jobs=-1)(delayed(cv_fold)(X, y, tr, te) for tr, te in folds):
        dense[te], light[te], P[te], base[te] = d, l, p, b

    ev = {'rows': len(rows), 'offices': len(classes)}
    ev['cv'] = {'all': accuracy(P, yi), **{s: accuracy(P, yi, script == s) for s in SCRIPTS}}
    ev['cv_unpruned'] = accuracy(dense, yi)
    ev['cv_prune_0.01'] = {**accuracy(light, yi), 'weights': light_n}
    ev['cv_max_features_baseline'] = accuracy(base, yi)

    o = ranked(P)
    pred = classes[o[:, 0]]
    conf = collections.Counter((t, p) for t, p in zip(y, pred) if t != p)
    ev['confused_pairs'] = [[t, p, n] for (t, p), n in conf.most_common(20)]

    groups = {}
    for name, members in GROUPS.items():
        m = np.isin(y, members)
        within = [[t, p, n] for (t, p), n in conf.items() if t in members and p in members]
        if name.startswith('mof'):
            within = [w for w in within if 'mof' in w[:2]]
        groups[name] = {'accuracy': {g: accuracy(P, yi, y == g) for g in members},
                        'confusions': sorted(within, key=lambda w: -w[2])}
    ev['groups'] = groups

    conf1 = P.max(1)
    t1 = o[:, 0] == yi
    t3 = (o[:, :3] == yi[:, None]).any(1)
    gates = []
    for g in (0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8):
        k = conf1 >= g
        gates.append({'gate': g, 'coverage': round(float(k.mean()), 4),
                      'top1': round(float(t1[k].mean()), 4) if k.any() else None,
                      'top3': round(float(t3[k].mean()), 4) if k.any() else None,
                      'top1_below': round(float(t1[~k].mean()), 4) if (~k).any() else None,
                      'top3_below': round(float(t3[~k].mean()), 4) if (~k).any() else None})
    ev['gates'] = gates

    vec, clf = compress(*fit(X, y))
    model = export(vec, clf)
    raw = json.dumps(model, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    Path(a.out).write_bytes(raw)
    ev['model'] = {'features': len(model['vocab']), 'weights': int(np.count_nonzero(clf.coef_)),
                   'prune': PRUNE, 'C': C, 'raw_bytes': len(raw), 'gzip_bytes': len(gzip.compress(raw, 9))}

    Q = clf.predict_proba(vec.transform([q for q, _ in PROBES]))
    qo = ranked(Q)
    ev['probes'] = [{'query': q, 'expected': e, 'top3': [[classes[j], round(float(Q[i, j]), 3)] for j in qo[i, :3]]}
                    for i, (q, e) in enumerate(PROBES)]

    print(json.dumps(ev, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
