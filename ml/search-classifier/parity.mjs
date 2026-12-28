// Scores the cases written by parity_test.py and reports how far they drift from scikit-learn.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [scorerPath, modelPath, casesPath] = process.argv.slice(2)
const { createScorer } = await import(pathToFileURL(resolve(scorerPath)).href)
const model = JSON.parse(readFileSync(modelPath, 'utf8'))
const cases = JSON.parse(readFileSync(casesPath, 'utf8'))
const scorer = createScorer(model)

let maxFeatureDiff = 0
let maxProbDiff = 0
let featureMismatches = 0
let top1Agree = 0
let top3Agree = 0

for (const c of cases) {
  const features = scorer.features(c.q)
  const keys = Object.keys(c.f)
  if (keys.length !== features.size) featureMismatches++
  for (const k of keys) {
    const v = features.get(Number(k))
    if (v === undefined) featureMismatches++
    else maxFeatureDiff = Math.max(maxFeatureDiff, Math.abs(v - c.f[k]))
  }
  const p = scorer.probabilities(c.q)
  for (let i = 0; i < p.length; i++) maxProbDiff = Math.max(maxProbDiff, Math.abs(p[i] - c.p[i]))
  const top = scorer.predict(c.q, 3).map((r) => r.office)
  if (top[0] === c.top[0]) top1Agree++
  if (top.join() === c.top.join()) top3Agree++
}

console.log(JSON.stringify({ n: cases.length, featureMismatches, maxFeatureDiff, maxProbDiff, top1Agree, top3Agree }))
