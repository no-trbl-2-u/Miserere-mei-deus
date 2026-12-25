# Bugs

1. Crash banner "previous session crashed" after a reload. Cause shown: unhandled-rejection "The play() request was interrupted by a call to pause()". Steps: play normally, then reload. Expected: no crash banner for an audio rejection. SEEN 2x in log (17:11:55, 17:13:45) and again 17:31; shots/101. Web build only (audio not judged).
2. Memoir (quest book) screen: the map icon (first in the bar) did not leave it; stayed on /memoir through several taps and a reload; going to the Character tab first, then Map, worked. SEEN shots/100. Once or twice.
3. Browser back from the map opens NEW GAME character select (/character-select). Web only. SEEN log 17:4x. Forward returns safely.
