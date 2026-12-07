# The Designer

An interactive psychological story. You are a freelance graphic designer. Your biggest client, a café chain, is switching to AI-generated images. One working week, five decisions, and every choice has consequences.

**Play:** https://tokyo2.github.io/jurgis/

~7 minutes · sound on · works on desktop and mobile.

## How it works
- Plain HTML, CSS and JavaScript. No build step, no API calls while playing.
- `story.js` contains the whole story: days, choices, consequences and endings.
- `game.js` is the engine (branching, hidden consequence tracking, sound, the narrator figure).
- Narration is pre-recorded with ElevenLabs into `audio/`.

## Regenerating the narration
1. Put your key in `.env`: `ELEVENLABS_API_KEY=...` (this file is never committed).
2. `python tools/generate_voice.py` (only new or changed lines are generated; `--force` redoes all).
