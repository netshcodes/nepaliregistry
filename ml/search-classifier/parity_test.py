#!/usr/bin/env python3
"""Check that the TypeScript scorer reproduces scikit-learn for an exported model.json.

Usage: python parity_test.py [--model model.json] [--scorer scorer.ts]
"""
import argparse
import json
import random
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

from train import HERE, PROBES, SEED, load, ranked

TOLERANCE = 1e-9
EDGE_CASES = ['', ' ', 'a', 'ab', 'abc', 'क', 'रा', 'PASSPORT  Renewal', '  malpot\tkaryalaya\n',
              'राहदानी\u00a0नवीकरण', 'x\x1cy', 'a\ufeffb', 'İstanbul ΣΑΣ', '😀 emoji test', 'e-passport?',
              'zzzzqqq', '107', '११४५']


def to_sklearn(model):
    """Rebuild scikit-learn estimators that hold the exported parameters."""
    vocab = model['vocab']
    vec = TfidfVectorizer(analyzer='char_wb', ngram_range=tuple(model['ngram_range']), vocabulary=vocab)
    vec.fit([''])
    vec.idf_ = np.array(model['idf'])

    W = np.zeros((len(model['classes']), len(vocab)))
    for c, row in enumerate(model['coef']):
        W[c, np.cumsum(row['idx'])] = row['w']
    clf = LogisticRegression()
    clf.classes_ = np.array(model['classes'])
    clf.coef_ = W
    clf.intercept_ = np.array(model['intercept'])
    clf.n_features_in_ = len(vocab)
    return vec, clf


def queries(data):
    base = [r['query'] for r in load(data)]
    rng = random.Random(SEED)
    out = base + EDGE_CASES + [q for q, _ in PROBES]
    for q in rng.sample(base, min(300, len(base))):
        out += [q.upper(), q[: max(1, len(q) // 2)], q + ' ' + rng.choice(base)]
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--model', default=HERE / 'model.json')
    ap.add_argument('--scorer', default=HERE / 'scorer.ts')
    ap.add_argument('--data', default=HERE / 'dataset.csv')
    a = ap.parse_args()

    if not Path(a.model).exists():
        sys.exit(f'{a.model} not found. Run train.py first.')
    vec, clf = to_sklearn(json.loads(Path(a.model).read_text(encoding='utf-8')))

    qs = queries(a.data)
    M = vec.transform(qs).tocsr()
    P = clf.predict_proba(M)
    order = ranked(P)
    cases = []
    for i, q in enumerate(qs):
        lo, hi = M.indptr[i], M.indptr[i + 1]
        cases.append({'q': q, 'f': {int(j): float(v) for j, v in zip(M.indices[lo:hi], M.data[lo:hi])},
                      'p': P[i].tolist(), 'top': clf.classes_[order[i, :3]].tolist()})

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / 'cases.json'
        path.write_text(json.dumps(cases, ensure_ascii=False), encoding='utf-8')
        run = subprocess.run(['node', '--experimental-strip-types', '--no-warnings', str(HERE / 'parity.mjs'),
                              str(a.scorer), str(a.model), str(path)], capture_output=True, text=True)
    if run.returncode:
        sys.exit(run.stderr)

    r = json.loads(run.stdout)
    r['devanagari'] = sum(any('\u0900' <= ch <= '\u097f' for ch in q) for q in qs)
    print(json.dumps(r, indent=1))
    ok = (r['featureMismatches'] == 0 and r['maxFeatureDiff'] < TOLERANCE and r['maxProbDiff'] < TOLERANCE
          and r['top1Agree'] == r['n'] and r['top3Agree'] == r['n'])
    if not ok:
        sys.exit('Parity check failed.')
    print('Parity check passed.')


if __name__ == '__main__':
    main()
