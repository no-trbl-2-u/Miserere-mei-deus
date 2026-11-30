#!/usr/bin/env bash
# scripts/skill-tune/skillopt/claude-shim.sh — the cap, enforced outside SkillOpt (spec 190.4).
#
# Copied into the scratchpad as `claude` and put first on PATH for a round. Every call
# from SkillOpt's optimizer, its claude_code_exec target and the judge bridge passes here.
# It counts each call in $SKILLTUNE_COUNTER (under flock), refuses past $SKILLTUNE_CAP
# (default 100) with exit 97 and no model call, strips any --model and forces
# `--model sonnet`, then runs the real CLI ($SKILLTUNE_REAL_CLAUDE).
#
# SKILLTUNE_FAKE=1 makes no model call at all: it prints a canned reply (a plumbing dry run).
set -u
COUNTER="${SKILLTUNE_COUNTER:?SKILLTUNE_COUNTER is not set}"
CAP="${SKILLTUNE_CAP:-100}"
REAL="${SKILLTUNE_REAL_CLAUDE:-/opt/node22/bin/claude}"
LOG="${COUNTER}.log"

kind="target"
case " $* " in
  *" --output-format json "*) kind="optimizer" ;;
  *" --output-format text "*) case " $* " in *" -- "*) kind="target" ;; *) kind="judge" ;; esac ;;
esac

exec 9>>"${COUNTER}.lock"
flock 9
n="$(cat "$COUNTER" 2>/dev/null || echo 0)"
if [ "$n" -ge "$CAP" ]; then
  echo "$(date -u +%FT%TZ) refused kind=$kind (cap $CAP)" >>"$LOG"
  flock -u 9
  echo "skill-tune shim: cap of $CAP model calls reached; call refused" >&2
  exit 97
fi
n=$((n + 1))
echo "$n" >"$COUNTER"
echo "$(date -u +%FT%TZ) call=$n kind=$kind" >>"$LOG"
flock -u 9
exec 9>&-

args=()
skip=0
after_dd=0
for a in "$@"; do
  if [ "$after_dd" = 1 ]; then args+=("$a"); continue; fi
  if [ "$skip" = 1 ]; then skip=0; continue; fi
  case "$a" in
    --) args+=(--model sonnet --); after_dd=1 ;;
    --model) skip=1 ;;
    --model=*) ;;
    *) args+=("$a") ;;
  esac
done
[ "$after_dd" = 1 ] || args+=(--model sonnet)

if [ "${SKILLTUNE_FAKE:-0}" = 1 ]; then
  case "$kind" in
    optimizer) cat >/dev/null; printf '%s\n' '{"type":"result","result":"{\"reasoning\":\"fake\",\"edits\":[]}","usage":{"input_tokens":0,"output_tokens":0}}' ;;
    judge) cat >/dev/null; echo "A" ;;
    target) echo "<answer>The lamp is out and the harbour keeps its own counsel.</answer>" ;;
  esac
  exit 0
fi

exec "$REAL" "${args[@]}"
