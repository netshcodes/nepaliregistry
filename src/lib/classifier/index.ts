import model from './model.json'
import { createScorer, type ClassifierModel } from './scorer'

export const scorer = createScorer(model as ClassifierModel)
