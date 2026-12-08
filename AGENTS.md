# Architecture rules
- Portfolio records remain managed in `portfolio_items`; uploaded showcase media uses Lovable Assets pointers and same-origin asset URLs so public playback does not depend on administrator storage permissions.
- Use `PortfolioVideo` with `PortfolioPlayback` for inline and enlarged playback without native controls; identify all players with `data-portfolio-video` so playback remains exclusive across dialog portals.
- Accompany portfolio playback with one original pointer-hosted instrumental audio asset per player, pausing it with the video and on unmount to prevent overlapping or lingering music.
- Uploaded showcase videos offer MP4 with a pointer-based WebM fallback map for browsers without H.264 playback support.