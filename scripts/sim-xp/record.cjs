// Where a sim run's experience came from, and how its fights with the Saint
// went. A recorder that only reads: it listens to the run's store and books
// every rise of the player's experience under what was open when it was paid.
// It draws from no random stream and writes nothing to the store.

'use strict'

/** Chapter 1's boss, and its questline, by their engine ids. */
const SAINT_ID = 'enemy-saint-beneath'
const CHAPTER_QUESTLINE_ID = 'breakwater-chapter-1'

/** The experience a quest's rewards pay. */
function questXp(quest) {
  return [quest.reward, ...(quest.rewards ?? [])]
    .reduce((n, r) => n + (r && typeof r === 'object' && r.kind === 'experience' ? r.amount : 0), 0)
}

function felled(state, slugOf, foe) {
  const slug = slugOf(foe)
  return slug ? (state.codex?.foes?.[slug]?.felled ?? 0) : 0
}

/** An empty record: experience per source, before the first Saint fight and in all. */
function emptyRecord() {
  return { runId: null, before: {}, all: {}, grants: {}, saint: { fights: 0, wins: 0, firstWon: null } }
}

/**
 * One run's recorder.
 *
 * @param deps - `newlyCompletedQuests` (the quest engine's) and `slugOf` (the foe's registry slug).
 * @returns `{ record, observe }`: `observe(state, prev)` is the store's subscriber.
 */
function createXpRecorder({ newlyCompletedQuests, slugOf }) {
  const record = emptyRecord()
  let metSaint = false
  let over = false

  const book = (source, amount) => {
    record.all[source] = (record.all[source] ?? 0) + amount
    record.grants[source] = (record.grants[source] ?? 0) + 1
    if (!metSaint) record.before[source] = (record.before[source] ?? 0) + amount
  }

  const observe = (state, prev) => {
    // A run over is reset under a new run id; the record stays the finished run's.
    over = over || state.runOver === true
    if (over) return
    record.runId = state.runId
    // A new game swaps the run id; the player it brings in was granted nothing.
    if (state.runId !== prev.runId || !state.player || !prev.player) return

    const staged = state.currentEncounter?.enemies?.[0]
    if (staged?.id === SAINT_ID && !prev.currentEncounter) {
      record.saint.fights += 1
      metSaint = true
    }
    const foe = prev.currentEncounter?.enemies?.[0]
    const fightEnded = foe !== undefined && !state.currentEncounter
    if (fightEnded && foe.id === SAINT_ID) {
      const won = felled(state, slugOf, foe) > felled(prev, slugOf, foe)
      if (won) record.saint.wins += 1
      if (record.saint.firstWon === null) record.saint.firstWon = won
    }

    const delta = state.player.experience - prev.player.experience
    if (delta === 0) return
    let rest = delta
    if (state.quests !== prev.quests) {
      for (const quest of newlyCompletedQuests(prev.quests, state.quests)) {
        const xp = questXp(quest)
        if (xp === 0) continue
        book(quest.questline === CHAPTER_QUESTLINE_ID ? 'questline' : 'side-quest', xp)
        rest -= xp
      }
    }
    if (rest === 0) return
    if (foe) book(`fight:${foe.difficulty ?? 'normal'}`, rest)
    else if (prev.hazard?.puzzle || prev.hazard?.session) book('event:hazard', rest)
    else if (prev.event?.pending?.event?.kind) book(`event:${prev.event.pending.event.kind}`, rest)
    else book('unattributed', rest)
  }

  return { record, observe }
}

module.exports = { SAINT_ID, CHAPTER_QUESTLINE_ID, createXpRecorder }
