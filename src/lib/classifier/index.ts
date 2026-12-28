import type { Classifier } from '../fusion'
import model from './model.json'
import { charWbNgrams, createScorer, type ClassifierModel } from './scorer'

const scorer = createScorer(model as ClassifierModel)
const vocab = new Set(model.vocab)
const [minN, maxN] = model.ngram_range

export const classifier: Classifier = {
  predict: scorer.predict,
  coverage(query) {
    const grams = charWbNgrams(query, minN, maxN)
    const known = grams.filter((g) => vocab.has(g))
    return { share: grams.length ? known.length / grams.length : 0, count: new Set(known).size }
  },
}
