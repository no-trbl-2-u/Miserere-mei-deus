# Bugs
- WITHDRAWN: "west road blocker". My error. The West Cliff Road joins the fight node east of the windmill, not the windmill. The drawn line runs through the windmill node, so it reads as starting there. Severity 3 as a map-readability problem (SEEN shot 186 vs 189).
- "previous session crashed" banner after a page reload. Report: unhandled-rejection "The play() request was interrupted by a call to pause()". Likely audio; headless web build. Steps: play ~55 min, reload. Seen once. SEEN shots bug-*. Player-facing crash banner for a harmless rejection.
