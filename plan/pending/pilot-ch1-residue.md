---
date: 2026-12-24
footguns: pr-shots-upload-refused, playtest-chrome-mismatch
---
## Edit plan/331-se1-settings-finished.md
~~~ old
  - Waits on 163.2: until T rotates the tokens the build carries the old one.
~~~
~~~ new
  - Waits on 163.2: until T rotates the tokens the build carries the old one.
  - From the builders of 331.1 and 331.3: post `{kind, body, appVersion, source}` to `/v1/feedback`; `FEEDBACK_PATH` and the types are in `backend/src/contract.ts`, not the engine contract the app's other clients import. Turning the flag on brings one divider back (the counts in `components/settings/__tests__/SettingsBody.test.tsx`) and flips the absence tests. `axiomancer-mobile/docs/save-slots-and-settings.md` still describes the form as it was.
~~~
