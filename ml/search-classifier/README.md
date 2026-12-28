# Search classifier training

Trains the model that maps a search query to a registry office. This folder is tooling only: the site build, type check and `dist/` don't include it.

## Contents

- `dataset.csv`: labeled queries with columns `office_id`, `office_name`, `script` and `query`. `office_id` is the `/registry/<slug>` id, and `script` is `english`, `romanized` or `devanagari`.
- `train.py`: cross-validates the model, then fits and exports `model.json`.
- `parity_test.py` and `parity.mjs`: check that the TypeScript scorer matches scikit-learn.
- `scorer.ts`: reference scorer used by the parity test.
- `requirements.txt`: pinned Python dependencies.

## Retrain

You need Python 3.12 or later and Node 22.6 or later.

```sh
cd ml/search-classifier
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python train.py
python parity_test.py
```

`train.py` writes `model.json` in this folder and prints metrics as JSON. Look at `cv` for top-1 and top-3 accuracy by script, `confused_pairs` for common mistakes, and `gates` for how confidence thresholds trade coverage against accuracy. `model.json` is git-ignored here.

To change the training data, edit `dataset.csv` and rerun both commands. Every office needs at least 5 queries for 5-fold cross-validation.

## Export to the site

Pass `--out` to write the model where the site loads it, and point the parity test at that file and the site's scorer:

```sh
python train.py --out <site>/model.json
python parity_test.py --model <site>/model.json --scorer <site>/scorer.ts
```

## Model

Character n-grams (`char_wb`, 3 to 5) with TF-IDF and multinomial logistic regression. The 3,000 features are chosen by their weight in a full-vocabulary fit, because scikit-learn's `max_features` keeps only the most frequent n-grams. Weights below 0.3 are dropped and the rest are rounded to 4 decimals and stored sparsely. These settings are constants at the top of `train.py`. Recheck the confidence gate in `gates` after retraining.
