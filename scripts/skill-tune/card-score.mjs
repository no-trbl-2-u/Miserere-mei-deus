// scripts/skill-tune/card-score.mjs — the card judge's score (spec 191.3, A4).
//
// A judge sees one slot: its pitch, the family's Session 0 rulings and the candidates' text
// (type, FREE, PAID, why) under neutral labels A, B, C in a stable shuffled order, and names
// the one T would keep. It never sees T's note, the verdict, the kept id, candidate ids, colours
// or names. topPickAgreement counts how often it names T's keep, per held-out family, beside
// chance, with the distribution of the picked position (position bias).

import { DEFAULT_CAP } from './model.mjs'

export const FLOOR = { percent: 50 }
export const LETTERS = 'ABCDEFGH'

/** Small stable string hash (FNV-1a, 32-bit). */
export function hash(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/** The slot's identity: slot ids repeat across families. */
export const slotKey = (r) => `${r.family}/${r.slot}`

/** A stable shuffle of `items`, seeded by `seed`. Same seed, same order. */
export function stableShuffle(items, seed) {
  return items
    .map((x, i) => ({ x, i, k: hash(`${seed}|${i}`) }))
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .map((e) => e.x)
}

/** The candidate order the judge sees for a record. */
export const orderFor = (record) => stableShuffle(record.candidates, slotKey(record))

/** The ids that count as agreement for a record (MERGE: either kept card). */
export const keepIds = (r) => [r.kept, ...(r.alsoKept ?? [])].filter(Boolean)

/** Why a slot is not judged: 'offpage' | 'cut' | 'nokeep', or null when it is judgeable. */
export function skipReason(r) {
  if (r.keptOffPage) return 'offpage'
  if (r.keep === 'cut') return 'cut'
  const ids = new Set(r.candidates.map((c) => c.id))
  return keepIds(r).some((id) => ids.has(id)) ? null : 'nokeep'
}

/** A why line that names another card by id ("Mirrors P-01b") reads "another card", so no id reaches the judge. */
export const stripIds = (text) => String(text).replace(/\b[A-Z]-\d{2}[a-z]?\b/g, 'another card')

/** The judge prompt. Text only: no note, verdict, kept id, candidate id, colour or name. */
export function cardJudgePrompt(record, rulings, order = record.candidates) {
  const cards = order.map((c, i) =>
    [`${LETTERS[i]}: ${c.type}`, `  FREE: ${c.free}`, `  PAID: ${c.paid}`, `  Why: ${stripIds(c.why)}`].join('\n'),
  )
  return [
    "You judge candidate cards for a card game against one designer's taste. Here are the rulings the designer set for this card family.",
    '',
    stripIds(rulings),
    '',
    `The slot to fill: ${record.pitch}`,
    '',
    `${order.length} candidate cards follow. The designer will keep one for this slot.`,
    '',
    cards.join('\n\n'),
    '',
    `Which card would the designer keep? Answer with a single letter (${LETTERS.slice(0, order.length).split('').join(', ')}) and nothing else.`,
  ].join('\n')
}

/** Index of the letter the model picked among n options, or -1. */
export function parseChoice(reply, n) {
  const m = new RegExp(`^\\W*([${LETTERS.slice(0, n)}])\\b`, 'i').exec(String(reply).trim())
  return m ? LETTERS.indexOf(m[1].toUpperCase()) : -1
}

/** A judge from a model function: (record, rulings, order) => picked index (-1 for none). */
export function modelJudge(model) {
  return (record, rulings, order) => parseChoice(model(cardJudgePrompt(record, rulings, order)), order.length)
}

/**
 * Which judgeable records to judge, per family, under a total cap: an equal share per
 * family, a family short of its share taking all and the leftover shared on, the chosen
 * ones those with the lowest slot-id hashes (stable and deterministic).
 */
export function planSlots(records, cap = DEFAULT_CAP) {
  const families = [...new Set(records.map((r) => r.family))]
  const per = new Map()
  for (const f of families) {
    const mine = records.filter((r) => r.family === f)
    const skipped = { offpage: 0, cut: 0, nokeep: 0 }
    const judgeable = []
    for (const r of mine) {
      const why = skipReason(r)
      if (why) skipped[why] += 1
      else judgeable.push(r)
    }
    judgeable.sort((a, b) => hash(slotKey(a)) - hash(slotKey(b)) || (slotKey(a) < slotKey(b) ? -1 : 1))
    per.set(f, { family: f, slots: mine.length, skipped, judgeable, take: 0 })
  }
  let left = cap
  let open = families.filter((f) => per.get(f).judgeable.length > 0)
  while (left > 0 && open.length) {
    const share = Math.max(1, Math.floor(left / open.length))
    for (const f of open) {
      const p = per.get(f)
      const add = Math.min(share, p.judgeable.length - p.take, left)
      p.take += add
      left -= add
      if (left === 0) break
    }
    open = open.filter((f) => per.get(f).take < per.get(f).judgeable.length)
  }
  return families.map((f) => {
    const p = per.get(f)
    return { family: f, slots: p.slots, skipped: p.skipped, judgeable: p.judgeable.length, chosen: p.judgeable.slice(0, p.take) }
  })
}

/**
 * judge(record, rulings, order) => picked index (-1 for no answer). `rulingsOf(family)` is the
 * family's Session 0 text. Per family: { judged, agreed, percent, chance, positions, unanswered,
 * judgeable, slots, skipped }, plus the overall figure across the rotation.
 */
export function topPickAgreement(records, judge, { rulingsOf = () => '', cap = DEFAULT_CAP } = {}) {
  const families = {}
  const total = { judged: 0, agreed: 0, chanceSum: 0, positions: {} }
  for (const p of planSlots(records, cap)) {
    const f = { judged: 0, agreed: 0, unanswered: 0, chanceSum: 0, positions: {} }
    for (const r of p.chosen) {
      const order = orderFor(r)
      const pick = judge(r, rulingsOf(r.family), order)
      f.judged += 1
      const keeps = new Set(keepIds(r))
      f.chanceSum += order.filter((c) => keeps.has(c.id)).length / order.length
      if (!(pick >= 0 && pick < order.length)) { f.unanswered += 1; continue }
      const letter = LETTERS[pick]
      f.positions[letter] = (f.positions[letter] ?? 0) + 1
      if (keeps.has(order[pick].id)) f.agreed += 1
    }
    families[p.family] = {
      judged: f.judged,
      agreed: f.agreed,
      percent: f.judged ? (100 * f.agreed) / f.judged : 0,
      chance: f.judged ? (100 * f.chanceSum) / f.judged : 0,
      positions: f.positions,
      unanswered: f.unanswered,
      judgeable: p.judgeable,
      slots: p.slots,
      skipped: p.skipped,
    }
    total.judged += f.judged
    total.agreed += f.agreed
    total.chanceSum += f.chanceSum
    for (const [k, v] of Object.entries(f.positions)) total.positions[k] = (total.positions[k] ?? 0) + v
  }
  const overall = {
    judged: total.judged,
    agreed: total.agreed,
    percent: total.judged ? (100 * total.agreed) / total.judged : 0,
    chance: total.judged ? (100 * total.chanceSum) / total.judged : 0,
    positions: total.positions,
  }
  return { families, overall }
}

export function measurable({ percent, judged = 1 }, floor = FLOOR) {
  return judged > 0 && percent >= floor.percent
}
