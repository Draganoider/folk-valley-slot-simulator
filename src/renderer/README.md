# `src/renderer/` — the reel scene

PixiJS 8 ([`docs/PLAN.md`](../../docs/PLAN.md), DR-007), mounted by
[`src/ui/SceneHost.tsx`](../ui/SceneHost.tsx) into a div; React never renders Pixi objects.
Art is used piece by piece as it ships (milestone 4): each symbol, the scene plate, each
held frame and each rider's atlas is drawn from its file in `src/assets/` when that file
exists, and as its placeholder when it does not: a coloured, labelled rectangle, a rig of
boxes, a labelled panel. The riders move as cut-out rigs ([`rig/`](rig/), below). [`docs/art/README.md`](../../docs/art/README.md)
lists the file names the scene looks for.

| File | Owns |
|---|---|
| [`view.ts`](view.ts) | `viewAt(timeline, t)`: the pure, time-indexed `SceneView` the scene draws |
| [`scene.ts`](scene.ts) | The `Scene` interface, `SceneSnapshot`, `SceneRecorder`, and `createNullScene` for when WebGL cannot start |
| [`pixi-scene.ts`](pixi-scene.ts) | `PixiScene`: the 5×3 grid, caption, Session bar, win line and meter, Scar Card meter, flash |
| [`rig/`](rig/) | DR-015's cut-out rig: skeletons and clips as JSON, the pose solver, and `RigRider`, the `RiderLayer` the scene uses (below) |
| [`trick-lift.ts`](trick-lift.ts) | How high each trick leaves the ground, by discipline with per-trick overrides: flatland stays down |
| [`placeholder-rider.ts`](placeholder-rider.ts) | `RiderLayer`, and the figure for a rider without a rig: its atlas's standee, or a box-and-circle figure |
| [`placeholder-card.ts`](placeholder-card.ts) | `CardLayer` and its placeholder panel: the seam for DR-015's painted held frames |
| [`placeholder-symbols.ts`](placeholder-symbols.ts) | The colour and label of each symbol, and the labels a spinning reel scrolls through |
| [`asset-catalogue.ts`](asset-catalogue.ts) | Which shipped file to use for a symbol, plate, held frame or rider, or null for the placeholder. Pure, tested in Node |
| [`textures.ts`](textures.ts) | `TextureStore`: lists `src/assets/` through Vite at build time and loads each texture on first use |

## How a spin is drawn

The app builds the spin's timeline (`src/presentation/`, DR-014) and plays it with a
`TimelinePlayer` on `requestAnimationFrame`. Each frame it calls
`scene.render(viewAt(timeline, frame.time))`. The scene runs no timers or tweens of its own:
every reel offset, rider position, fade and flash is computed in `viewAt` from how far through
its event `t` is. So turbo (a player speed), skip (a seek to the end) and any seek draw exactly
what playing to that time would, and the last view equals the timeline's `final` state.
Pixi's ticker is off: the scene renders only when it is handed something to draw, so an idle
page costs nothing per frame, and the browser tests can jump a fake clock to any moment with
one frame (CI's runner draws WebGL in software, where per-frame cost adds up).

```ts
interface Scene {
  begin(): void;                 // a new timeline starts: forget what the last one showed
  render(view: SceneView): void; // draw one moment
  setScarCard(marks: number, size: number): void; // outside a timeline: bet change, reload
  snapshot(): SceneSnapshot;     // read-only, for the UI and the browser tests
  destroy(): void;
}
```

Nothing flows back from the scene, so it cannot change an outcome (AGENTS.md rule 4).
`viewAt` only copies what the events say and adds positions and fades.

What each event looks like, as placeholders for now:

| Events | Drawn as |
|---|---|
| `reels-spin-up`, `reel-stop` | Labels scrolling in each column, then each reel drops into place, left to right |
| `trick-approach`, `trick`, `trick-land` | The rider rolls to the ramp at the Kicker's reel (the middle in the Session) playing the ride-in clip, jumps playing the trick's clip under its name, lands playing the landing clip with "LANDED!" |
| `wild-reels` | The Kicker's reel, then the others, turn WILD one after another |
| `bail-impact` | The rider plays the bail's clip as they fall; at contact (`BAIL_CUT_AT`) the scene cuts to a white flash and the rider is never drawn hitting the ground |
| `injury`, `patch-up` | A card at the level (SCUFFED, BLEEDING, BROKEN), then PATCHED UP. Blood marks only when `bloodHidden` is false; under gore Mild there is no `broken` event, and the patch-up says it was a bad one |
| `win-highlight`, `spin-win` | That win's positions outlined, with its line and amount in credits; then every win of the spin stays outlined, and a WIN card |
| `scar-card` | A card (+1, FULL, HOLDS) and the meter outlined |
| Session events | Cards for the trigger, intro, each free spin, climb and pain; a Session bar with the multiplier, rung, pain and spins left |
| `closing-card` | The patched-up card inside a phone frame, "● REC · friend filming" (DR-010) |
| `session-total`, `count-up` | A total card, then the win meter counting up |

Under reduced motion the timeline's motion beats are short, and the view has no flash, no
scrolling, no settle drop and no jump arc: poses fade in place.

## The riders' rigs (DR-015, DR-017)

`RiderView.clip` names what a rider beat plays (`approach`, the trick id, `land`, the bail's
`animationId`), its progress from 0 to 1, and `still` under reduced motion. A bail's progress
runs from the slip to the cut-away (the part of the impact beat before `BAIL_CUT_AT`), so a
bail clip is authored up to the moment before contact and never past it (AGENTS.md rule 8).
`RigRider` ([`rig/rig-rider.ts`](rig/rig-rider.ts)) plays it:

| File | Owns |
|---|---|
| [`rig/types.ts`](rig/types.ts) | The skeleton and clip formats |
| [`rig/validate.ts`](rig/validate.ts) | `validateSkeleton`, `validateClip`, `missingFrames`: what is wrong, in words |
| [`rig/sample.ts`](rig/sample.ts) | Keys sampled by progress: easing, slot swaps and draw order at their key, progress clamped to 0..1 |
| [`rig/pose.ts`](rig/pose.ts) | `samplePose`: forward kinematics, then two-bone IK, then the slots back to front |
| [`rig/library.ts`](rig/library.ts) | `buildRigLibrary` (the committed rigs, validated), which clip a beat plays, and `chooseRiderMode`, the fallback |
| [`rig/rig-data.ts`](rig/rig-data.ts) | Bundles `rig/data/<rider>/skeleton.json` and `clips/*.json` through Vite |
| [`rig/rig-rider.ts`](rig/rig-rider.ts) | `RigRider`, the scene's `RiderLayer`, and `Puppet`, one rider's sprites |
| [`rig/editor/`](rig/editor/main.ts) | The pose editor, a development page (below) |

**Which clip.** The approach plays `ride-in`; a trick its id; a landing `land-<trick id>` if
the rider has one, else `land`; a bail its `animationId`. A beat whose clip is missing plays
the rider's `idle`, and a rig without one holds its rest pose. Under reduced motion each beat
shows its clip's `still` pose, faded as the placeholder was.

**What moves what.** The view still places the rider along the lane and lifts them through
the jump, as high as [`trick-lift.ts`](trick-lift.ts) says for the rider's discipline and trick
(flatland stays on the ground); the clip does everything else, flips included, so the view's whole-figure
`rotation` (the placeholder's spin) is not used by the rig. The clip's keys are progress,
not seconds, so turbo, skip and any seek land on exactly the pose that playing there would.

**The fallback** (`chooseRiderMode`, reported as `snapshot().rider.mode`):

| The rider has | Drawn as |
|---|---|
| A valid rig, and an atlas holding every frame the skeleton names | `rig`: the rig in art |
| A valid rig, and no atlas yet (or it is loading or failed) | `rig-shapes`: the same rig, a box per part, so clips play before the art lands |
| A valid rig, and an atlas missing some of its frames | `standee` if the atlas has one, else `rig-shapes` |
| No rig (or one that fails validation) | `standee` if the atlas has one, else `placeholder`, the box-and-circle figure |

A skeleton or clip that fails validation is left out with a console warning naming the
problem; `tests/renderer/rig-data.test.ts` fails on it first.

**The pose editor.** `npm run dev`, then `/rig-editor.html`: pick a rider and a clip, scrub
or play it, drag a joint to turn its bone or Shift-drag to move it (roots and IK targets,
drawn in teal); each drag writes a key at the current progress with the chosen ease. Copy
the clip's JSON back into `rig/data/<rider>/clips/`. `?sheet=<rider>` draws every clip of a
rider as a row of poses, for review. The page is a development tool: Vite builds only
`index.html`, so it is not in the production build. How a rig and its clips are made is in
[`docs/art/README.md`](../../docs/art/README.md).

## The held-frame seam (DR-015)

- **Held frames.** `CardView.heldFrame` names the still to show after the cut (rider, level,
  injury id, `bloodHidden`). A held-frame layer implements `CardLayer` and shows the painting,
  with only a camera move, for every card that has one; the others keep a plain panel.

## Art and its fallback

`textures.ts` asks Vite for every WebP under `src/assets/` (and each rider's frame map) at
build time, so the scene knows what exists without a request. A lookup returns null until
its texture has loaded, and the scene draws the placeholder meanwhile; when a texture
arrives, the scene draws the last view again, so art appears without waiting for a spin.
A load that fails keeps the placeholder and logs a warning. Under gore Mild a held frame
is shown only if a `-mild` card was made for it, otherwise the placeholder panel, which
draws no blood (DR-009). A rider atlas feeds the rig's parts, and its `standee` frame is
the fallback for a rider the rig cannot draw. The scene starts loading every rigged rider's
atlas when it is made, so the first rider beat rarely waits for art.

## Snapshot

`snapshot()` reports the phase (`idle`, `playing`, `shown`), how many reels have stopped, the
last `SceneView` drawn, `cardsSeen`, every card shown since `begin()` as `kind` or
`kind:level`, and `rider`: how the rider on screen was drawn (`rig`, `rig-shapes`, `standee`
or `placeholder`) with the clip and progress the rig played, or null with no rider. The browser tests read it through `window.__fv.scene()`.

Settings follow [`docs/research/rendering.md`](../../docs/research/rendering.md): WebGL
preferred, resolution `min(devicePixelRatio, 2)`, a fixed 960 × 600 stage scaled by CSS, and
the canvas `aria-hidden` because the DOM carries every label.

`view.ts` and the rig's maths are pure and tested in Node (`tests/renderer/view.test.ts`,
`rig.test.ts`, and `rig-data.test.ts`, which checks every committed rig and clip, that each
rider has a clip for every trick and bail of their discipline, and that no bail clip brings
the body to the ground before the cut); the Pixi scene is covered by the browser tests
through its snapshot.
