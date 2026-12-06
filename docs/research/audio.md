# Research: sound effects, ambience and music

Milestone 4 research input for the audio decision record ([`PLAN.md`](../PLAN.md),
milestone 4). Written 2026-12-05. Licences and browser support were checked that day on the
vendors' and projects' own pages, linked inline and listed at the end; this page reads them
for a free public repository and is not legal advice. The spike's numbers are also in
[`findings.md`](../findings.md) (2026-12-05, the audio spike). A recommendation here is not a
decision until the lead session turns the proposed record at the bottom into an accepted one
in `PLAN.md`.

## Summary

| Question | Recommendation | Fallback |
|---|---|---|
| Realistic effects and ambience (riding, tricks, landings, the bail, the valley) | **Stable Audio 3 Medium on degenerator**, already installed there; outputs are ours under the Stability AI Community License | **CC0 recordings** from Freesound or Kenney, one sound at a time |
| Abstract cues (reels, wins, meters, the ladder, UI) | **Synthesized offline by a script**, rendered to files like everything else | Kenney's CC0 interface and casino packs |
| Music, base game and Session | **ACE-Step 1.5 on degenerator** (MIT, outputs usable commercially), instrumental loops; style is the owner's call | Stable Audio 3 Medium; CC0 or CC-BY music with a credit |
| Shipped format | **AAC in `.m4a` only**, one file per sound | Ogg alongside it if iOS before 18.4 stops mattering |
| Playback | A pure **cue map** from timeline events to sounds, a **director** that reads the player's frames, and an **injectable `AudioSink`**, like the clock; Web Audio behind it | |
| Default | Sound on, started by the first Spin; a mute toggle and two volume sliders, saved with the other preferences | Muted by default, if the owner prefers |

Not usable for files committed here: ElevenLabs, Sonniss, Pixabay, Zapsplat, BBC Sound
Effects, and every model whose weights are non-commercial (MusicGen, AudioGen, MMAudio,
AudioLDM 2, TangoFlux, AudioX). Section 3 says why.

## Constraints this has to satisfy

From [`AGENTS.md`](../../AGENTS.md) and [`PLAN.md`](../PLAN.md):

- **Every shipped file** is under `src/assets/` as OGG or M4A, at most 1 MB, with a
  `source` and a `license` in `src/assets/provenance.json` (DR-001, DR-004; the hygiene checks
  `assets` and `provenance`). Originals stay out of git, as `art-source/` does for images.
- **Original or compatibly licensed only** (rule 7), and the repository is public: anyone who
  clones it gets the raw files. A licence that allows a sound "in a product" but forbids
  redistributing it on its own rules that sound out.
- **No real brands, riders or footage** (rule 7), which for audio also means no real
  artists' styles named in prompts and no recognisable songs.
- **Injuries within rule 8 and DR-009**: the impact is never shown, so it is never heard
  either; every bail ends with the rider okay.
- **Audio follows the presentation timeline** (DR-014, [`rendering.md`](rendering.md)
  section 4), so turbo, skip and pause need no timing of its own. Animation and sound only
  display a result (rule 4).
- **The engine and the presentation stay free of audio code** (rule 5, and
  [`src/presentation/README.md`](../../src/presentation/README.md)).

## 1. What sounds are needed

Every beat of the timeline ([`src/presentation/events.ts`](../../src/presentation/events.ts))
gets a cue or deliberately gets none. Lengths are the default timings' (turbo divides them by
2.5). "Per discipline" means four variants: BMX (Gramps), street skate (Kerb), scooter (Zip)
and flatland BMX (Dot).

| Event | Length | Cue | Variants |
|---|---|---|---|
| `reels-spin-up` | 500 ms | Spin start, then a reel-spin loop until the last stop | 1, plus the loop |
| `reel-stop` | 200 ms each | A stop thunk; a rising tension cue on later stops once two Flyers show; a short accent when a Kicker lands | Stop ×2–3 alternating, tension, Kicker |
| `trick-approach` | 700 ms | Rolling in: wheels on wood or concrete | Per discipline (loop) |
| `trick` | 900 ms | Take-off (pop, bunny hop) and an air whoosh, bigger for harder tiers | Per discipline × tier |
| `trick-land` | 500 ms | The landing and a small cheer from the friends | Per discipline |
| `wild-reels` | 600 ms | A sweep across the reels turning wild, and a sting for the multiplier | 1, plus multiplier steps |
| `bail-impact` | 350 ms | A whoosh that **cuts to silence** with the picture, then a muffled off-screen tumble and the board or bike clattering away. No body impact | Per discipline |
| `injury` | 1,100 ms | A wince sting by level: `scuffed` light, `bleeding` heavier, `broken` the heaviest | 3 levels |
| `patch-up` | 900 ms | A bandage rip or tape, and a warm resolve with the thumbs-up | 1, plus a heavier one under gore Mild |
| `win-highlight` | 450 ms each | A chime whose pitch rises with 3, 4 or 5 of a kind | 3 |
| `spin-win` | 500 ms | A coin cue sized by the win | 3 sizes |
| `scar-card` | 700 ms | `mark`: a marker stroke; `fill`: a stamp and a riser; `hold`: a muted tick | 3 |
| `session-trigger` | 1,200 ms | The big sting: Flyers or a full Scar Card | 2 |
| `session-intro` | 1,500 ms | Floodlights clunking on (the Session is floodlit dusk, DR-008), music changes to the Session | 1 |
| `free-spin` | 400 ms | A counter tick | 1 |
| `ladder-climb` | 700 ms | A step up a scale, pitch by rung; the top rung held has its own | Per rung |
| `pain` | 700 ms | A low hit by pain level, a ding per spin added | 3, plus the ding |
| `session-end` | 900 ms | The Session's outro sting | By end reason (3) or 1 |
| `closing-card` | 2,000 ms | The friend's phone stops recording (a camera beep), a laugh or "you good?" if voices are wanted | 1 |
| `session-total` | 1,200 ms | A tally | 1 |
| `count-up` | 250 ms to 6 s | A rolling tick loop for the meter, ending on a stinger sized by the win | 5 tiers, as `countUp`'s steps |

Outside the timeline: UI clicks and toggles, bet up and down, not enough credits, opening the
statistics panel, and the simulation finishing. Beds: a base ambience (golden-hour valley:
river, pines, birds, a distant park) and a Session ambience (floodlight hum, the friends
nearby), each a loop. Music: one base loop and one Session loop, perhaps with short intro and
outro stings in the same key.

**The count.** About 55 to 70 one-shots, six loops, two music pieces. Section 5 sizes it.

**Two values the cues need that a single event lacks.** The count-up and `spin-win` cue
sizes are win ÷ cost, as the timings' count-up steps are. A `CountUpEvent` has the coins
but not the cost of a spin, which is in the configuration. The audio module should take the
cost as an input, as `buildTimeline` takes the timings, rather than the timeline gaining a
field and a new format version. The tension cue reads the `symbols` each `reel-stop`
already carries.

### What the gore setting implies

- **No anatomical sound at any setting**: no bone crack, no flesh hit, no scream. The cut-away
  on impact (DR-009, DR-015) is a cut in the sound too, and the injury is told by a musical
  wince and the picture, not by noise. That keeps audio inside rule 8 without a second set of
  sounds per setting.
- **Under Mild there is no `injury` event at `broken`**, so its sting never plays; the patch-up
  that `replaces` it plays the heavier patch-up variant, so the sound still says "a bad one",
  as the narration does. Nothing else changes: blood has no sound.
- So the gore setting needs no audio option of its own. The cue map reads `level` and
  `replaces` from the events, as the renderer does.

### What mute and volume imply

- **One mute toggle and two sliders, effects and music** (ambience follows music). Saved in
  the same preferences as gore and turbo (`src/ui/game/prefs.ts`), parsed with defaults so
  the stored `v1` key keeps working.
- Mute sets the master gain to 0 and suspends the `AudioContext`, which saves battery and
  stops the context's clock. The toggle is a real button with `aria-pressed`, and `M` is the
  keyboard shortcut.
- **Nothing is ever needed from sound.** Every beat already has narration and a picture, so
  muted play loses nothing the player must know.

## 2. Ways to make the effects

Compared on what matters here: how good and how realistic, the effort, how clear the licence
is for a public MIT repository, and the shipped size.

| Way | Quality | Effort | Licence | Size |
|---|---|---|---|---|
| A. Procedural Web Audio at runtime | Good for clicks, chimes, ticks and tones; poor for anything that should sound recorded (wheels, wood, a crowd, a river) | Low per cue, but each realistic sound is a research project | None needed: code, MIT | About 0.2 KB gzipped per effect, no files |
| B. Synthesized offline by a script, encoded | The same ceiling as A, plus offline processing (reverb, layering) | As A, plus a build step | None needed: original | 1–15 KB per effect |
| C. CC0 libraries | Real recordings; uneven, found one at a time | High: searching, auditioning, editing, recording provenance | CC0 is clean; CC-BY needs a credit; many "free" libraries forbid redistribution | As B |
| D. Open models on degenerator | Realistic foley and ambience from a sentence; uneven take to take | Low per sound: seconds to generate, then picking and trimming | Depends on the model: Stable Audio 3 is fine, many others are non-commercial | As B |
| E. ElevenLabs sound effects | Good | Low | **Not usable**: forbids distributing output "on a standalone basis" | |
| F. Recording our own | Real, exactly on theme | High: a recorder, a park, a day | Clean: original | As B |

### A and B: synthesis

The spike (section 6) wrote a reel stop, a small-win chime, a UI click and a bail cut both ways.
As live Web Audio graphs, three effects cost 2,130 bytes of source and 583 bytes minified and
gzipped, and render in 8 ms offline; as files, a reel stop is 3.4 KB and a chime 10.5 KB in
AAC. Synthesis is the right tool where a cue must hit an exact pitch or rhythm: the ladder's
rungs climbing a scale, the win chimes stepping up with the length of a win, the count-up's
ticks, the UI. It is the wrong tool for the realistic beats; a synthesized bail cut sounds like
a game from 1985 next to painted riders.

Runtime synthesis saves the files but needs a second playback path (graphs as well as
buffers) and leaves loudness to be balanced by ear in code. Offline rendering puts every cue
through the same trim, loudness and encode step and leaves the sink one job: play a buffer.
The parameter tools (ZzFX and Bfxr, MIT; jsfxr, Unlicense; ChipTone, outputs CC0) are quick
ways to sketch such cues, but they sound chiptune, which suits the UI at most.

### C: CC0 and other libraries

- **Freesound** offers CC0, CC BY 4.0 and CC BY-NC 4.0 per sound (older uploads may carry
  Sampling+). CC0 is clean, CC-BY needs a credit, BY-NC is out. Its API returns the `id`,
  `url`, `name`, `username`, `license` and `pack` for each sound and filters with
  `license:"Creative Commons 0"`, so a provenance entry can be written from the API, not
  by hand: `"source": "Freesound 123456 by <user>, <url>, trimmed and normalised"`,
  `"license": "CC0 1.0"`. Original files need an OAuth2 login; the previews are lossy.
- **Kenney**'s packs are CC0, including a 50-sound casino pack and interface packs: a fast
  route to reel and UI sounds if synthesis falls short.
- **Not usable here**, because raw files in a public repository are redistribution: the
  Sonniss GDC bundles (no distributing the sounds "as sound effects", modified or not, in a
  project template or SDK) and Pixabay (no "standalone" distribution). Zapsplat (no
  standalone redistribution) and BBC Sound Effects (personal, educational or research use)
  could not be re-checked, because their pages refused automated access, and neither is
  worth the doubt. Mixkit's licence page could not be reached either, so it is treated as
  unusable.

### D: open models on degenerator

| Model | Licence of weights | Outputs | Fits 12 GB, ComfyUI | Good at |
|---|---|---|---|---|
| **Stable Audio 3** Small SFX (0.6B), Small Music (0.6B), Medium (about 2B), May 2026 | Stability AI Community License, plus the Gemma terms for its T5Gemma text encoder | **Ours** ("You own any outputs"); outputs are not derivative works; no attribution required for outputs; free below $1M annual revenue; may not be used to train another foundation model | Yes; native in ComfyUI. **Medium is already on degenerator** (the `agenerela` pack) | Effects, foley, ambience; Medium also music up to 6 min 20 s |
| Stable Audio Open 1.0 / Small | Same | Same | Yes, native | Effects and field recordings, up to 47 s / 11 s; superseded by 3 |
| MusicGen, AudioGen, MAGNeT | CC-BY-NC 4.0 | Silent on outputs | Yes | Music, effects. Unclear, so avoided |
| MMAudio, AudioLDM 2, TangoFlux, AudioX | Non-commercial or research only | | | Avoided |
| ThinkSound / PrismAudio | Apache-2.0 *and* "research and educational purposes only" | Ambiguous | | Avoided |
| HunyuanVideo-Foley | Tencent Hunyuan Community License | Not licensed in the EU, UK or South Korea; AI labelling required | With offload | Foley from video. Unsuitable for a worldwide public repo |

Stable Audio 3 was trained on about 1.28 million recordings: about 806,000 licensed from
AudioSparx and about 473,000 from Freesound under CC0, CC-BY or Sampling+. Its acceptable use
policy forbids impersonation and passing AI output off as human-made, so the provenance entry
and the README's credits say a sound is generated.

**The spike ran it.** Three prompts (a skate bail, a BMX landing, a valley ambience) through
the official ComfyUI template on degenerator, saved as FLAC: 6.6 s for the first job, 2.1 s
for each after. The spectrograms show what the prompts asked for, impact clusters and a
decaying clatter, but each one-shot ends in a second or more of near-silence, and loudness
ranges from −21.6 to −30.3 LUFS. So generated sounds need a trim and a loudness pass before
shipping, which the asset script does anyway. **Whether they sound good enough is a listening
judgement**: the spike page has every take next to the synthesized ones (open question 1).

The request goes through the gate with Folk Valley's own key, as DR-016's image edits do.
The model sits in the `agenerela` pack, so the `folk-valley` pack in degenerator-lab should
list it too, to say Folk Valley depends on it.

### E: ElevenLabs

Paid plans leave the output with the user, but the sound effects terms forbid distributing
output "on a standalone basis" or "as part of any sound, sample, effects, or music library",
and the music terms forbid a library others can download. A file committed to a public
repository is both. The Free plan is non-commercial only. Not usable for committed files,
however good it sounds. (No key is set up on this machine either.) OpenAI offers no sound
effect or music model in its API.

### F: recording our own

The game is named after a joke among friends who ride. A phone recorder at a park for an
afternoon gives real board clatter, tyres on wood and a crowd of friends that no model or
library will match exactly, and every file is original. It costs the owner's time, and the
recordings still need the same cleanup. Worth it for a handful of signature sounds if the
generated ones fall short (open question 2).

## 3. Ways to make the music

Music is a separate problem: it is long, it loops, it sets the tone more than any effect, and
its style is a taste call (open question 3).

| Way | Quality | Licence | Notes |
|---|---|---|---|
| **ACE-Step 1.5** (MIT code and weights; January 2026, XL 4B in April) | The best open music model; songs or instrumentals | "You can strictly use the generated music for commercial purposes"; the authors ask for AI involvement to be disclosed | Under 4 GB VRAM (XL needs offload and quantisation at 12 GB); native in ComfyUI. Not on degenerator yet: a pack change |
| ACE-Step v1 (3.5B, Apache-2.0) | Older | Apache-2.0 | About 8 GB with offload; native |
| Stable Audio 3 Medium / Small Music | Instrumental | As section 2 | Already on degenerator; worth a comparison take |
| YuE / YuE2 | Songs with vocals | Weights CC BY-NC 4.0 with an extra grant for creators | Needs 24 GB; out |
| DiffRhythm 1.2, HeartMuLa 3B | Songs | Apache-2.0; HeartMuLa silent on outputs | Possible; not better than ACE-Step 1.5 |
| CC0 music (OpenGameArt, the Free Music Archive's CC0 filter) | Uneven | CC0, but the FMA "cannot and does not license music" and does not verify uploads | Each track checked by hand |
| CC-BY music (Kevin MacLeod and others) | Good, widely heard | Free with a credit | A credits line in the game; familiar to many players |
| Tone.js at runtime | Chiptune to simple synth pop | MIT | 80.7 KB gzipped, and music written in code |
| A commissioned composer | Best | Whatever is agreed | Costs money; the project has none |

Generated music does not loop on its own. The loop point needs choosing at a bar line and the
seam needs a crossfade, or the seam can be repainted: ACE-Step and Stable Audio 3 both
continue and inpaint audio. That belongs in the asset script, with the loop points stored
beside the file so the sink can loop the buffer exactly. Prompts describe instruments, tempo
and mood, never a named artist, song or game.

## 4. Playback

```
SpinResult ─► buildTimeline ─► Timeline ─► TimelinePlayer(clock) ─► PlayerFrame
                                                     │
                       Pixi renderer ◄───────────────┼──────────────► aria-live narration
                                                     ▼
                     AudioDirector(cue map, spin cost, sink) ─► AudioSink ─► Web Audio
```

- **A pure cue map**, `cuesFor(event, context) → Cue[]`, in a new `src/audio/` module: plain
  data out (a cue id, an offset into the event, a gain, a variant), no browser globals, so it
  is tested in Node beside the presentation's tests. It reads only what the event says
  (rider, tier, level, `replaces`, symbols), so the same spin always sounds the same, and it
  never decides anything (rule 4). The variant choice, where a sound has several takes, is a
  function of the spin's seed and the event id, never `Math.random`, as rendering.md asks of
  the renderer.
- **A director** reads each `PlayerFrame` the app's `Playback` already emits:
  - it plays the cues of the events in `entered`, but only while it is **on time**: an event
    whose start is more than about 150 ms of real time behind the frame (a skip, a seek, a
    long frame) is silent, so a skip does not fire forty sounds at once;
  - after a skip it plays **one cue for where the timeline landed** (the count-up's final
    stinger, by tier) and stops any loop still running;
  - loops (the reel spin, rolling in, the count-up ticks) start on their event's entry and
    stop when it completes, or on a skip, a rewind or a pause;
  - turbo is the player's speed: cues play at real time, so one-shots keep their pitch; the
    count-up's tick rate follows the speed; a cue may be marked optional and dropped above
    speed 2;
  - the beds follow the scene: base ambience and music, crossfaded to the Session's on
    `session-intro` and back after `session-total`, and they keep playing between spins.
- **An injectable `AudioSink`**, as the clock is: `load(cues)`, `play(cue, { at, gain, rate })`
  returning a handle to stop, `setBed(name)`, `setVolumes(...)`, `suspend()`, `resume()`. The
  app passes a `WebAudioSink`; tests pass a `RecordingSink` that keeps a list of what was asked
  for and when. Unit tests then assert, under a `ManualClock`: every bail plays the cut and
  never an impact; Mild never plays the `broken` sting; a skip plays one stinger and stops every
  loop; turbo shortens nothing that should not be. The browser test hook can expose the same
  log, so Playwright checks state, not sound, as it does for pictures.
- **The `WebAudioSink`** is the one file that touches the audio API: an `AudioContext`, one
  decoded `AudioBuffer` per file, a gain bus each for effects, ambience and music under a master
  gain. Cues play the moment the frame arrives, at most a frame (about 16 ms) late, which no
  one hears in a reel stop. Scheduling a little ahead on the context's own clock is the upgrade
  if it ever matters, and it needs cancellable handles because a skip may arrive after a cue
  was scheduled.
- **Loading**: the effects (about 0.5–1 MB in all) load with the game; the music and the
  Session's beds load after the first spin, so the first screen does not wait for them.

**Autoplay rules.** Chrome creates an `AudioContext` before any gesture in the `suspended`
state and starts it on `resume()` from a gesture; Firefox blocks Web Audio until the page has
had a user activation; Safari needs one too. So the sink creates the context lazily and
resumes it inside the Spin button's handler (and the mute toggle's), and nothing plays before
the player first acts. `navigator.getAutoplayPolicy("audiocontext")`, where it exists, can tell
the UI whether sound is blocked. On iOS, Web Audio is silent while the ringer switch is on
silent, because the default audio session is `ambient`; `navigator.audioSession.type =
"playback"` (Safari 16.4 and later, feature-detected) overrides that, but a page that plays
through the silent switch is rude, so leave it. Pause on `visibilitychange` suspends the
context, as the player already pauses. (The app's own browser tests run in Chromium, whose
desktop builds may start the context without a gesture; the spike's embedded browser did. Do
not rely on that.)

**No library.** howler.js (MIT, 9.5 KB gzipped) unlocks audio and picks formats, which is
most of what it offers; with one format and a sink this small, it saves little. Tone.js (80.7
KB) is for music in code, which section 3 does not recommend.

## 5. Format and budget

**AAC in `.m4a` as the single format.** Safari read Ogg (Vorbis or Opus) only from 18.4, on
iOS 18.4 and macOS 15.4, in 2025; before that, iOS played Opus only in CAF or WebM and Vorbis
not at all. AAC plays in every current browser, about 97.5% of users; the exception is
Firefox where the operating system has no AAC decoder, as on some minimal Linux installs.
One format halves the files and the
provenance entries; adding Ogg later for its smaller size is a build-script change. Whether
Safari's `decodeAudioData` takes Ogg is not documented anywhere, and was not tested: there was
no Apple device in the spike.

The spike encoded each sound four ways (sizes in KB; the synthesized ones are mono 48 kHz,
the generated ones stereo 44.1 kHz):

| Sound | Length | Source | Vorbis q3 | Opus 48–64 | AAC 96–128 |
|---|---|---|---|---|---|
| UI click | 0.04 s | synth | 3.7 | 0.9 | 1.7 (96) |
| Reel stop | 0.18 s | synth | 4.4 | 1.2 | 3.4 (96) |
| Small-win chime | 0.75 s | synth | 6.8 | 6.7 | 10.5 (96) |
| Bail cut | 1.05 s | synth | 10.1 | 7.0 | 11.0 (96) |
| Skate bail | 2.97 s | Stable Audio 3 | 36.9 | 17.8 (64) | 49.1 (128) |
| BMX landing | 2.51 s | Stable Audio 3 | 32.8 | 16.7 (64) | 42.0 (128) |
| Valley ambience | 12 s | Stable Audio 3 | 158.0 | 83.7 (64) | 197.8 (128) |

All 25 encoded files decoded in Chromium's `decodeAudioData`. Ogg Vorbis came back about
3 ms short of the source; AAC and Opus came back at the exact length, so Chromium trimmed the
encoder's priming. Safari was not tested; loops should not rely on it and use the stored
loop points instead.

What that means for the budget:

- **One-shots**: about 65 of them, trimmed to an average of about 1 s, mono where stereo
  adds nothing, at AAC 96–128 kbps: about 1 MB in all, each well under the limit.
- **Ambience loops**: AAC 128 kbps stereo costs about 16.5 KB a second, so a 30 s loop is
  about 0.5 MB; two loops, 1 MB.
- **Music**: the 1 MB limit is about 60 s of stereo AAC at 128 kbps, or 85 s at 96 kbps. A loop
  of 45–60 s at 128 kbps fits; a longer piece is split into sections, which also lets the
  Session build up.
- **In all, about 3–4 MB of audio**, against the 100 MB of shipped assets at which DR-001
  says to revisit plain git.
- **Loudness**: one-shots normalised to a common level (about −18 LUFS short-term, peaks
  below −1 dBTP), beds and music lower, so the sliders start from a balanced mix.

## 6. The spike

Scratch work in the ignored `.scratch/audio/` (its `README.md` says how to run it); nothing
in `src/`.

1. **Offline synthesis**: a Python script rendered a reel stop, a small-win chime, a UI click,
   a bail cut (a rising whoosh into a dull thud and a clatter, no body sound) and a 12 s
   ambience loop with its seam crossfaded, from fixed formulas and a fixed seed, so they are
   original and reproducible. FFmpeg encoded each one as Vorbis, Opus and AAC.
2. **Runtime synthesis**: the reel stop, the chime and the click as Web Audio graphs, for the
   code size and to check they render.
3. **Stable Audio 3 Medium on degenerator**: three prompts through the gate (section 2).
4. **A page** inlines every file with a player beside it, plays the runtime synth, and tests
   `decodeAudioData` on each format.

It settled three things: the formats decode and AAC is not too large; synthesis covers the
abstract cues in kilobytes but not the realistic ones; and the model already on degenerator
answers in about 2 seconds a sound, with a licence that lets the files be committed. It did
not settle how good anything sounds, which only listening can.

## Open questions for the owner

1. **Do the Stable Audio 3 takes sound good enough** for riding, landings, bails and
   ambience? Serve `.scratch/audio/` (`python -m http.server --directory .scratch/audio`) and
   open `spike.html`. If not, CC0 recordings or recording at a park (question 2) take over.
2. **Would you record a few signature sounds yourself**, at a park with a phone: a board
   clattering away, a bike landing on wood, friends cheering?
3. **What should the music sound like?** For example: warm indie guitar for golden hour and
   something punchier under the floodlights; lo-fi beats; scrappy punk-ish rock; acoustic folk
   with a nod to the name. One mood for the base game, one for the Session.
4. **Voices**: none, a few wordless reactions from the friends ("ooh", a laugh), or short lines
   ("you good?") on the closing card? Lines would come from a speech model, which brings
   its own licence (Kokoro on degenerator is Apache-2.0; the Higgs model there is
   non-commercial and out).
5. **Sound on or muted by default?** The recommendation is on, since nothing plays before the
   first Spin anyway; muted suits a page often opened in a classroom or an office.
6. **CC-BY allowed?** CC0-only keeps the game free of a credits screen; allowing CC-BY widens
   the libraries and the music at the cost of one credits line.

## Proposed decision record

### DR-0XX — Audio: generated foley, synthesized cues, generated music, one AAC file per sound, played from the timeline through an injectable sink

- **Status:** proposed, 2026-12-05
- **Context:** Milestone 4 needs sound and nothing about it was decided. Every shipped file
  is OGG or M4A at most 1 MB with recorded provenance (DR-001, DR-004), the repository is
  public, and audio must follow the presentation timeline so turbo and skip need no timing of
  their own (DR-014). This page compares synthesis, libraries, open models on degenerator and
  paid services, and a spike measured sizes and ran Stable Audio 3 on degenerator.
- **Decision:**
  - **Realistic effects and ambience are generated with Stable Audio 3** (Medium, or Small
    SFX) on degenerator through Folk Valley's gate key; outputs are ours under the Stability AI
    Community License. A sound the model cannot get right comes from a CC0 recording
    (Freesound's CC0 filter, Kenney) or is recorded for the repository.
  - **Abstract cues** (reels, wins, meters, the ladder, the UI) are synthesized offline by a
    script from fixed recipes.
  - **Music is generated with ACE-Step 1.5** (MIT) on degenerator as instrumental loops of at
    most about 60 s, in a style the owner chooses; Stable Audio 3 is the second candidate.
    Prompts never name an artist, a song or a game.
  - **Audio is a family in the asset pipeline** (`npm run assets`, [`../art/README.md`](../art/README.md)):
    originals under the ignored `art-source/audio/`, one manifest entry per sound with its
    trim, loudness target and loop points, and the script writing a trimmed,
    loudness-normalised AAC `.m4a` under `src/assets/audio/`, its provenance entry (the tool
    and model, the prompt and seed or the library id and author, and the licence) and the lock.
    Each generated sound has a prompt record, as generated art does, and is labelled as
    generated. Synthesized cues are rendered from recipes the script runs.
  - **Playback**: a pure cue map from timeline events in `src/audio/`, a director that reads
    the player's frames and stays silent for events a skip passed over, and an injectable
    `AudioSink` with a Web Audio implementation in the app and a recording one in tests.
    Nothing plays before the first gesture. No anatomical sound at any gore setting: the cut
    on impact is a cut in the sound.
  - **Settings**: a mute toggle and effects and music volumes, saved with the other
    preferences; on by default.
- **Alternatives:** Runtime synthesis for everything, rejected because realistic beats sound
  synthetic next to painted art and it splits playback into two paths. Library sounds as the
  main source, rejected for the curation effort and because the large libraries (Sonniss,
  Pixabay, Zapsplat, BBC) forbid redistribution. ElevenLabs, rejected because its terms forbid
  distributing output on its own, which a public repository does. Non-commercial models
  (MusicGen, AudioGen, MMAudio and others), rejected. Ogg as the format, rejected while iOS
  before 18.4 matters. howler.js, rejected as more than one format and a small sink need.
- **Consequences:** Audio depends on degenerator, like the `broken` art (DR-016); the
  `folk-valley` ComfyUI pack gains Stable Audio 3 and ACE-Step 1.5, a change in degenerator-lab
  with the owner's approval. The asset script gains an audio family and needs FFmpeg on the
  machine that prepares audio; without the originals (a fresh clone, CI) it skips them as it
  skips art, so CI needs no FFmpeg.
  The spin's cost is an input to the audio module, so the timeline format does not change.
  Revisit if the generated takes do not pass the owner's ear, or if a future Safari baseline
  lets Ogg replace AAC.

## Sources

Checked 2026-12-05.

- Stable Audio 3: [announcement](https://stability.ai/news-updates/meet-stable-audio-3-the-model-family-built-for-artistic-experimentation-with-open-weight-models),
  model cards [Medium](https://huggingface.co/stabilityai/stable-audio-3-medium),
  [Small SFX](https://huggingface.co/stabilityai/stable-audio-3-small-sfx),
  [Small Music](https://huggingface.co/stabilityai/stable-audio-3-small-music),
  [ComfyUI repackage](https://huggingface.co/Comfy-Org/stable-audio-3);
  [Stability AI Community License](https://stability.ai/community-license-agreement),
  [acceptable use policy](https://stability.ai/use-policy),
  [Gemma terms](https://gemma.ai/resources/terms/)
- [Stable Audio Open 1.0](https://huggingface.co/stabilityai/stable-audio-open-1.0),
  [Stable Audio Open Small](https://huggingface.co/stabilityai/stable-audio-open-small)
- [ACE-Step 1.5](https://huggingface.co/ACE-Step/Ace-Step1.5) and
  [repository](https://github.com/ACE-Step/ACE-Step-1.5),
  [ComfyUI tutorial](https://docs.comfy.org/tutorials/audio/ace-step/ace-step-v1-5);
  [ACE-Step v1](https://github.com/ace-step/ACE-Step)
- [AudioCraft](https://github.com/facebookresearch/audiocraft),
  [MusicGen card](https://huggingface.co/facebook/musicgen-small),
  [YuE](https://github.com/multimodal-art-projection/YuE),
  [DiffRhythm](https://github.com/ASLP-lab/DiffRhythm),
  [HeartMuLa](https://github.com/HeartMuLa/heartlib),
  [TangoFlux](https://github.com/declare-lab/TangoFlux),
  [AudioLDM 2](https://huggingface.co/cvssp/audioldm2),
  [MMAudio](https://github.com/hkchengrex/MMAudio),
  [HunyuanVideo-Foley](https://github.com/Tencent-Hunyuan/HunyuanVideo-Foley),
  [ThinkSound](https://github.com/FunAudioLLM/ThinkSound),
  [AudioX](https://github.com/ZeyueT/AudioX)
- [Freesound FAQ](https://freesound.org/help/faq/),
  [Freesound API](https://freesound.org/docs/api/resources_apiv2.html),
  [Kenney casino audio](https://kenney.nl/assets/casino-audio),
  [Sonniss GDC bundle licence](https://sonniss.com/gdc-bundle-license/),
  [Pixabay terms](https://pixabay.com/service/terms/),
  [Kevin MacLeod licences](https://incompetech.com/music/royalty-free/licenses/),
  [Free Music Archive FAQ](https://freemusicarchive.org/faq)
- [ElevenLabs terms](https://elevenlabs.io/terms-of-use),
  [creative terms](https://elevenlabs.io/creative-terms),
  [music terms](https://elevenlabs.io/music-terms);
  [OpenAI models](https://developers.openai.com/api/docs/models)
- [ZzFX](https://github.com/KilledByAPixel/ZzFX), [jsfxr](https://github.com/chr15m/jsfxr),
  [Bfxr](https://github.com/increpare/bfxr2), [ChipTone](https://sfbgames.itch.io/chiptone),
  [Tone.js](https://github.com/Tonejs/Tone.js), [howler.js](https://github.com/goldfire/howler.js),
  sizes from [Bundlephobia](https://bundlephobia.com/)
- Autoplay: [Chrome](https://developer.chrome.com/blog/autoplay),
  [MDN autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay),
  [WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322) (iOS silent switch),
  [Audio Session API](https://w3c.github.io/audio-session/)
- Codecs: [WebKit features in Safari 18.4](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/),
  caniuse data for [Opus](https://raw.githubusercontent.com/Fyrd/caniuse/main/features-json/opus.json),
  [Ogg Vorbis](https://raw.githubusercontent.com/Fyrd/caniuse/main/features-json/ogg-vorbis.json)
  and [AAC](https://caniuse.com/aac)
