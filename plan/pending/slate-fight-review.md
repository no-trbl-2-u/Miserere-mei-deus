---
date: 2027-01-02
says: Slate fight review findings are fixed
---
## Edit plan/AUDIT.md
~~~ old
### [ ] [finding] `CombatBoard.tsx:838`: On slate, BARE after `secondRowPulse` wipes the pulse border, so the second-die drop target gets no… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [finding] `CombatBoard.tsx:838`: On slate, BARE after `secondRowPulse` wipes the pulse border, so the second-die drop target gets no… (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [finding] `CombatBoard.tsx:805`: Gold armed ring is gated on `slate && armed` only, so a blocked armed card shows "ready to APPLY"… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [finding] `CombatBoard.tsx:805`: Gold armed ring is gated on `slate && armed` only, so a blocked armed card shows "ready to APPLY"… (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [finding] `SignatureColumn.tsx:400`: `footStrip` `top: undefined` is dropped on web, so the hold strip draws across the top of the foot (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [finding] `SignatureColumn.tsx:400`: `footStrip` `top: undefined` is dropped on web, so the hold strip draws across the top of the foot (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [finding] `CombatCombatantPane.tsx:258`: On slate the one-use chip's dotted edge is invisible: per-side BARE colours beat the `borderColor`… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [finding] `CombatCombatantPane.tsx:258`: On slate the one-use chip's dotted edge is invisible: per-side BARE colours beat the `borderColor`… (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [debt] `CombatCombatantPane.tsx:265`: `EffectIcon` ignores `style` for icon chips, so they skip the slate legibility ink (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [debt] `CombatCombatantPane.tsx:265`: `EffectIcon` ignores `style` for icon chips, so they skip the slate legibility ink (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [debt] `IntentSlip.tsx:45`: BARE keeps the 6pt and 1pt border widths, leaving bare strips, a 1pt gap at the pointer and a… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [debt] `IntentSlip.tsx:45`: BARE keeps the 6pt and 1pt border widths, leaving bare strips, a 1pt gap at the pointer and a… (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [debt] `CombatEncounterPanel.tsx:1370`: Log ink is chosen for stone but `logScroll` keeps its opaque dark panel fill, so Pale stone gives… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [debt] `CombatEncounterPanel.tsx:1370`: Log ink is chosen for stone but `logScroll` keeps its opaque dark panel fill, so Pale stone gives… (PR #2634 review, 2027-01-02)
~~~

## Edit plan/AUDIT.md
~~~ old
### [ ] [tests] `LaneSeal.on-face.test.tsx:33`: Cache and shop `SEAL_OVER_LEDGER` offsets and the slate zero-count seal branch have no test that… (PR #2634 review, 2027-01-02)
~~~
~~~ new
### [x] [tests] `LaneSeal.on-face.test.tsx:33`: Cache and shop `SEAL_OVER_LEDGER` offsets and the slate zero-count seal branch have no test that… (PR #2634 review, 2027-01-02)
~~~
