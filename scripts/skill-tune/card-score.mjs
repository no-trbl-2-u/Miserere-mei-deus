// scripts/skill-tune/card-score.mjs — the card judge's score (spec 191.3, A4).
//
// A judge sees one slot: four worked examples from other families (pitch, candidates, T's keep,
// T's note), then the slot's pitch, the family's Session 0 rulings and the candidates' text (type,
// FREE, PAID, why) under neutral labels A, B, C in a stable shuffled order, and names the one T
// would keep. The judged slot never shows T's note, the verdict, the kept id, candidate ids, colours
// or names. Each slot is judged in all three cyclic orders and counts as agreed only when all three
// picks name T's keep (spec 191.7, A9). topPickAgreement reports that beside chance, the picked
// position and the slots whose pick changed with the order.

import { createHash } from 'node:crypto'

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

export const EXAMPLE_COUNT = 4
export const EXAMPLES_PER_FAMILY = 2
export const ORDER_COUNT = 3

/** The three cyclic orders the judge sees a slot in: the stable shuffle, rotated by 0, 1 and 2. */
export function cyclicOrders(record) {
  const base = orderFor(record)
  return [0, 1, 2].map((k) => base.map((_, i) => base[(i + k) % base.length]))
}

/**
 * The worked examples for judging a slot of `family` (A10). THE RULE: only judgeable records
 * (skipReason null, keep clean or edited) of the families on the training side, never `family`
 * itself; those with a note of T's first (a note is the richest signal), then ascending sha256
 * of `family/slot`; at most two per family; four in all. The sort never reads input order, so
 * the same four come back for any shuffle and for every slot of the judged family.
 */
export function pickExamples(records, family, n = EXAMPLE_COUNT) {
  const h = (r) => createHash('sha256').update(slotKey(r)).digest('hex')
  const noted = (r) => (r.note && r.note.trim() ? 0 : 1)
  const train = records.filter((r) => r.family !== family && !skipReason(r) && (r.keep === 'clean' || r.keep === 'edited'))
  train.sort((x, y) => noted(x) - noted(y) || (h(x) < h(y) ? -1 : h(x) > h(y) ? 1 : 0))
  const used = {}
  const out = []
  for (const r of train) {
    if ((used[r.family] ?? 0) >= EXAMPLES_PER_FAMILY) continue
    used[r.family] = (used[r.family] ?? 0) + 1
    out.push(r)
    if (out.length === n) break
  }
  if (out.length < n) throw new Error(`pickExamples needs ${n} train examples outside ${family}, found ${out.length}`)
  return out
}

const cardLines = (order) =>
  order.map((c, i) => [`${LETTERS[i]}: ${c.type}`, `  FREE: ${c.free}`, `  PAID: ${c.paid}`, `  Why: ${stripIds(c.why)}`].join('\n'))

function examplesBlock(examples) {
  const out = ["Worked examples from the designer's past verdicts. Each shows a slot, its candidates and the card the designer kept.", '']
  examples.forEach((e, i) => {
    const kept = keepIds(e).map((id) => LETTERS[e.candidates.findIndex((c) => c.id === id)])
    out.push(`Example ${i + 1}. The slot: ${e.pitch}`, '', cardLines(e.candidates).join('\n\n'), '', `The designer kept: ${kept.join(' and ')}`)
    if (e.note && e.note.trim()) out.push(`Designer's note: ${stripIds(e.note.trim())}`)
    out.push('')
  })
  return out
}

/** The judge prompt. The judged slot carries no note, verdict, kept id, candidate id, colour or name. */
export function cardJudgePrompt(record, rulings, order = record.candidates, examples = []) {
  return [
    "You judge candidate cards for a card game against one designer's taste. Here are the rulings the designer set for this card family.",
    '',
    stripIds(rulings),
    '',
    ...(examples.length ? examplesBlock(examples) : []),
    `The slot to fill: ${record.pitch}`,
    '',
    `${order.length} candidate cards follow. The designer will keep one for this slot.`,
    '',
    cardLines(order).join('\n\n'),
    '',
    `Which card would the designer keep? Answer with a single letter (${LETTERS.slice(0, order.length).split('').join(', ')}) and nothing else.`,
  ].join('\n')
}

/** Index of the letter the model picked among n options, or -1. */
export function parseChoice(reply, n) {
  const m = new RegExp(`^\\W*([${LETTERS.slice(0, n)}])\\b`, 'i').exec(String(reply).trim())
  return m ? LETTERS.indexOf(m[1].toUpperCase()) : -1
}

/** A judge from a model function: (record, rulings, order) => picked index (-1 for none). `examplesOf(family)` gives that family's worked examples. */
export function modelJudge(model, examplesOf = () => []) {
  return (record, rulings, order) => {
    const examples = examplesOf(record.family)
    if (examples.some((e) => e.family === record.family)) throw new Error('a judge example must come from another family')
    return parseChoice(model(cardJudgePrompt(record, rulings, order, examples)), order.length)
  }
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
 * judge(record, rulings, order) => picked index (-1 for no answer), asked once per cyclic order,
 * so a cap of N calls judges floor(N / 3) slots. A slot is agreed only when all three picks name
 * T's keep; picks are compared as the card chosen, not the letter. Per family: { judged, agreed,
 * percent (all three), pickAgreed, picks, pickPercent, chance (per pick), chanceAll (all three),
 * changed (slots whose picks differed with the order), positions (of all picks), unanswered
 * (picks), judgeable, slots, skipped }, plus the overall figure across the rotation.
 */
export function topPickAgreement(records, judge, { rulingsOf = () => '', cap = DEFAULT_CAP } = {}) {
  if (cap < ORDER_COUNT) throw new Error(`a cap of ${cap} calls cannot judge one slot in ${ORDER_COUNT} orders`)
  const blank = () => ({ judged: 0, agreed: 0, pickAgreed: 0, picks: 0, unanswered: 0, changed: 0, chanceSum: 0, chanceAllSum: 0, positions: {} })
  const finish = (t) => ({
    judged: t.judged,
    agreed: t.agreed,
    percent: t.judged ? (100 * t.agreed) / t.judged : 0,
    pickAgreed: t.pickAgreed,
    picks: t.picks,
    pickPercent: t.picks ? (100 * t.pickAgreed) / t.picks : 0,
    chance: t.judged ? (100 * t.chanceSum) / t.judged : 0,
    chanceAll: t.judged ? (100 * t.chanceAllSum) / t.judged : 0,
    changed: t.changed,
    positions: t.positions,
    unanswered: t.unanswered,
  })
  const families = {}
  const total = blank()
  for (const p of planSlots(records, Math.floor(cap / ORDER_COUNT))) {
    const f = blank()
    for (const r of p.chosen) {
      const keeps = new Set(keepIds(r))
      const share = r.candidates.filter((c) => keeps.has(c.id)).length / r.candidates.length
      const picked = cyclicOrders(r).map((order) => {
        const pick = judge(r, rulingsOf(r.family), order)
        f.picks += 1
        if (!(pick >= 0 && pick < order.length)) { f.unanswered += 1; return null }
        f.positions[LETTERS[pick]] = (f.positions[LETTERS[pick]] ?? 0) + 1
        return order[pick].id
      })
      f.judged += 1
      f.chanceSum += share
      f.chanceAllSum += share ** ORDER_COUNT
      const hits = picked.filter((id) => id && keeps.has(id)).length
      f.pickAgreed += hits
      if (hits === ORDER_COUNT) f.agreed += 1
      if (new Set(picked).size > 1) f.changed += 1
    }
    families[p.family] = { ...finish(f), judgeable: p.judgeable, slots: p.slots, skipped: p.skipped }
    for (const k of ['judged', 'agreed', 'pickAgreed', 'picks', 'unanswered', 'changed', 'chanceSum', 'chanceAllSum']) total[k] += f[k]
    for (const [k, v] of Object.entries(f.positions)) total.positions[k] = (total.positions[k] ?? 0) + v
  }
  return { families, overall: finish(total) }
}

export function measurable({ percent, judged = 1 }, floor = FLOOR) {
  return judged > 0 && percent >= floor.percent
}
