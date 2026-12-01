# ADR-0009 — Dialogue is data the engine walks; the runtime applies effects

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/NPCs/dialogue.ts`, `NPCs/types.ts`, `World/dialogue.runtime.ts`  

## Decision

- A dialogue is a `DialogueTree`: nodes keyed by id with a `rootId`. The engine
  only walks it: it hands back the current node and its visible choices, and
  the caller (CLI or UI) decides when to advance. A chosen choice's side
  effects ride on `DialogueChoice.effect`; `applyDialogueChoice`
  (`World/dialogue.runtime.ts`) applies them to `GameState`. Effect fields are
  independent, so one choice may start a quest and teach a card.
- A choice with no `nextNodeId` ends the conversation; a node with no choices
  is a leaf. `getDialogueNode` throws on an unknown id.
- **Gates.** A choice with `requires` is hidden when unmet. `requires.quest`
  passes when the quest is active **or** completed; `requires.questCompleted`
  needs it completed; `requires.flag` needs the world flag set. All given gates
  must pass.
- **Every dialogue has a way out.** The dialogue screen draws no separate
  "walk away" row, so every node reachable from the root must reach an
  **ungated** ending choice: a gated choice may be hidden, so it cannot be the
  exit. `NPCs/e2e/dialogue.exits.engine.test.ts` walks every live and fixture
  tree and fails any node that strands the player.
- A questline step can be started from any choice, as accepting it would
  (counting from 0, the step before it done).
