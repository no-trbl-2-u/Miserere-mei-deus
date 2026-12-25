# Tester 21: map and navigation specialist

- Screen: 390x844. Build: c7e3b65b81322fa34c8f8c700eb753460b9164aa.
- Model: session_context.model claude-sonnet-5-6; last_served_model claude-sonnet-5-6.
- Start: 2026-12-25 16:40 UTC. End: (open).
- How it ended: (open)

## Plan
- Read every node before travelling. Test drag, pinch, far taps, walk-back, sealed messages, quest tracker vs map.
- Explore side nodes while health allows; quest steps in order.
- Fights: safe play. VULNERABLE first, GUARD against attacks, scrap for Open Hand only if useful.
- No autoplay; one turn per command.

## Changes to plan
- Deviation: in walk-back commands (and some probe commands) I chained more than one map tap in one `do` line, against "one map tap per command". All taps were chosen by hand, no loop. From 18:05 UTC: one map tap per command.
