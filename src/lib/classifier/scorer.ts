// Reproduces scikit-learn TfidfVectorizer(analyzer='char_wb') + multinomial LogisticRegression
// from the exported model.json. No dependencies.

export interface ClassifierModel {
  version: number
  ngram_range: [number, number]
  classes: string[]
  vocab: string[]
  idf: number[]
  intercept: number[]
  /** One entry per class: delta-encoded feature indices and matching weights. */
  coef: { idx: number[]; w: number[] }[]
}

export interface Prediction {
  office: string
  score: number
}

// Characters for which Python's str.isspace() is true.
// oxlint-disable-next-line no-control-regex
const PY_SPACE = /[\t\n\v\f\r\x1c-\x1f \x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/

export function charWbNgrams(text: string, minN: number, maxN: number): string[] {
  const out: string[] = []
  for (const word of text.toLowerCase().split(PY_SPACE)) {
    if (!word) continue
    const w = [' ', ...Array.from(word), ' ']
    for (let n = minN; n <= maxN; n++) {
      let offset = 0
      out.push(w.slice(0, n).join(''))
      while (offset + n < w.length) {
        offset++
        out.push(w.slice(offset, offset + n).join(''))
      }
      if (offset === 0) break
    }
  }
  return out
}

export function createScorer(model: ClassifierModel) {
  const [minN, maxN] = model.ngram_range
  const index = new Map<string, number>()
  model.vocab.forEach((g, i) => index.set(g, i))

  // Invert the sparse coefficients so each feature lists the classes it affects.
  const byFeature: number[][] = model.vocab.map(() => [])
  model.coef.forEach(({ idx, w }, c) => {
    let f = 0
    for (let k = 0; k < idx.length; k++) {
      f += idx[k]
      byFeature[f].push(c, w[k])
    }
  })

  function features(query: string): Map<number, number> {
    const counts = new Map<number, number>()
    for (const g of charWbNgrams(query, minN, maxN)) {
      const f = index.get(g)
      if (f !== undefined) counts.set(f, (counts.get(f) ?? 0) + 1)
    }
    let norm = 0
    for (const [f, tf] of counts) {
      const v = tf * model.idf[f]
      counts.set(f, v)
      norm += v * v
    }
    if (norm > 0) {
      norm = Math.sqrt(norm)
      for (const [f, v] of counts) counts.set(f, v / norm)
    }
    return counts
  }

  function probabilities(query: string): Float64Array {
    const z = Float64Array.from(model.intercept)
    for (const [f, v] of features(query)) {
      const list = byFeature[f]
      for (let k = 0; k < list.length; k += 2) z[list[k]] += v * list[k + 1]
    }
    let max = -Infinity
    for (const x of z) if (x > max) max = x
    let sum = 0
    for (let c = 0; c < z.length; c++) {
      z[c] = Math.exp(z[c] - max)
      sum += z[c]
    }
    for (let c = 0; c < z.length; c++) z[c] /= sum
    return z
  }

  function predict(query: string, k = 3): Prediction[] {
    const p = probabilities(query)
    return Array.from(p, (score, c) => ({ c, score }))
      .sort((a, b) => b.score - a.score || a.c - b.c)
      .slice(0, k)
      .map(({ c, score }) => ({ office: model.classes[c], score }))
  }

  return { features, probabilities, predict }
}
