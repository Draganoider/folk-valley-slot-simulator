import { Application, Container, Graphics, Text } from 'pixi.js';
import type { RiderId } from '../../../engine';
import { shippedCatalogue, TextureStore } from '../../textures';
import { missingFrames, validateClip } from '../validate';
import { apply, invert, multiply } from '../pose';
import type { RiderRig } from '../library';
import { shippedRigs } from '../rig-data';
import { Puppet } from '../rig-rider';
import { sampleTrack } from '../sample';
import type { Affine, BoneChannel, Clip, Ease, Key } from '../types';

/**
 * The rig pose editor: a development tool served by `npm run dev` at `/rig-editor.html` and
 * left out of the production build (Vite builds only `index.html`). It loads a rider's
 * skeleton, clips and atlas, scrubs a clip, turns or moves bones by dragging (each drag
 * writes a key at the current progress), and copies the clip's JSON to paste back into
 * `src/renderer/rig/data/<rider>/clips/`. It writes no files itself.
 */

const WIDTH = 520;
const HEIGHT = 560;
const SCALE = 2;
const ORIGIN = { x: WIDTH / 2, y: HEIGHT - 70 };
const PICK = 12;
const DEG = 180 / Math.PI;

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const ui = {
  stage: $('stage'),
  rider: $<HTMLSelectElement>('rider'),
  clip: $<HTMLSelectElement>('clip'),
  art: $<HTMLInputElement>('art'),
  bones: $<HTMLInputElement>('bones'),
  play: $<HTMLButtonElement>('play'),
  length: $<HTMLInputElement>('length'),
  still: $('still'),
  progress: $<HTMLInputElement>('progress'),
  at: $('at'),
  bone: $('bone'),
  deleteKey: $<HTMLButtonElement>('delete-key'),
  ease: $<HTMLSelectElement>('ease'),
  keys: $('keys'),
  copy: $<HTMLButtonElement>('copy'),
  apply: $<HTMLButtonElement>('apply'),
  revert: $<HTMLButtonElement>('revert'),
  json: $<HTMLTextAreaElement>('json'),
  errors: $('errors'),
};

type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };
type WorkingClip = Mutable<Clip>;

const library = shippedRigs();
let rig: RiderRig | null = null;
let working: WorkingClip | null = null;
let progress = 0;
let playing = false;
let playStart = 0;
let selected: string | null = null;
let world = new Map<string, Affine>();

const app = new Application();
await app.init({ width: WIDTH, height: HEIGHT, background: 0x1f2937, antialias: true, autoStart: false, preference: 'webgl' });
ui.stage.appendChild(app.canvas);
const textures = new TextureStore(shippedCatalogue(), () => {
  if (new URLSearchParams(location.search).get('sheet') === null) redraw();
});
const ground = new Graphics();
const figure = new Container();
const overlay = new Graphics();
figure.position.set(ORIGIN.x, ORIGIN.y);
figure.scale.set(SCALE);
app.stage.addChild(ground, figure, overlay);
ground.rect(0, ORIGIN.y, WIDTH, 2).fill({ color: 0xf9fafb, alpha: 0.5 });
let puppet: Puppet | null = null;

for (const name of library.riders) ui.rider.add(new Option(name, name));
if (library.errors.length > 0) ui.errors.textContent = library.errors.join('\n');

function loadRider(): void {
  rig = library.rig(ui.rider.value);
  puppet?.container.destroy({ children: true });
  puppet = rig === null ? null : new Puppet(rig.skeleton);
  if (puppet !== null) figure.addChild(puppet.container);
  ui.clip.replaceChildren(new Option('(rest pose)', ''));
  for (const id of [...(rig?.clips.keys() ?? [])]) ui.clip.add(new Option(id, id));
  ui.clip.value = rig?.clips.has('idle') === true ? 'idle' : '';
  loadClip();
}

function loadClip(): void {
  const clip = rig?.clips.get(ui.clip.value) ?? null;
  working = clip === null ? null : (structuredClone(clip) as WorkingClip);
  selected = null;
  showJson();
  redraw();
}

function showJson(): void {
  ui.json.value = working === null ? '' : formatClip(working);
  ui.still.textContent = working === null ? '' : `still at ${working.still}`;
}

/** One key per line: diffs of a pasted clip stay readable. */
function formatClip(clip: WorkingClip): string {
  return JSON.stringify(clip, null, 2).replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, inner: string) => `[${inner.replace(/\s*\n\s*/g, ' ')}]`);
}

function art(): ((frame: string) => ReturnType<TextureStore['frame']>) | null {
  if (rig === null || !ui.art.checked) return null;
  const rider = rig.skeleton.rider as RiderId;
  if (textures.atlasState(rider) !== 'ready') return null;
  const names = textures.frameNames(rider);
  if (names === null || missingFrames(rig.skeleton, names).length > 0) return null;
  return (frame) => textures.frame(rider, frame);
}

function redraw(): void {
  overlay.clear();
  if (rig === null || puppet === null) {
    app.render();
    return;
  }
  const pose = puppet.draw(working as Clip | null, progress, art());
  world = new Map(pose.bones);
  ui.at.textContent = progress.toFixed(3);
  ui.progress.value = String(progress);
  if (ui.bones.checked) drawBones();
  showKeys();
  app.render();
}

const toStage = (m: Affine): [number, number] => [ORIGIN.x + m.tx * SCALE, ORIGIN.y + m.ty * SCALE];

function isHandle(bone: string): boolean {
  if (rig === null) return false;
  return rig.skeleton.bones[0]!.name === bone || rig.skeleton.ik.some((k) => k.target === bone);
}

function drawBones(): void {
  if (rig === null) return;
  for (const bone of rig.skeleton.bones) {
    const m = world.get(bone.name)!;
    const [x, y] = toStage(m);
    const children = rig.skeleton.bones.filter((b) => b.parent === bone.name);
    const ends = children.length > 0 ? children.map((c) => toStage(world.get(c.name)!)) : [toStage({ ...m, tx: apply(m, 0, bone.length ?? 8)[0], ty: apply(m, 0, bone.length ?? 8)[1] })];
    for (const [ex, ey] of ends) overlay.moveTo(x, y).lineTo(ex, ey).stroke({ color: 0xfde047, width: 1.5, alpha: 0.7 });
    const colour = bone.name === selected ? 0xf43f5e : isHandle(bone.name) ? 0x2dd4bf : 0xfde047;
    overlay.circle(x, y, bone.name === selected ? 6 : 4).fill(colour);
  }
}

function showKeys(): void {
  if (selected === null || working === null) {
    ui.keys.textContent = working === null ? 'Rest pose: pick a clip to key it.' : 'Pick a bone to see its keys.';
    ui.bone.textContent = selected ?? 'none';
    return;
  }
  ui.bone.textContent = selected;
  const tracks = working.bones[selected] ?? {};
  ui.keys.textContent =
    Object.entries(tracks)
      .map(([channel, keys]) => `${channel}: ${(keys ?? []).map((k) => `${k[0]}→${round(k[1])}${k[2] !== undefined ? ` ${k[2]}` : ''}`).join(', ')}`)
      .join('\n') || 'No keys on this bone.';
}

const round = (v: number): number => Math.round(v * 10) / 10;
const at = (): number => Math.round(progress * 100) / 100;

/** Writes `value` (the channel's keyed offset) at the current progress, replacing a key there. */
function setKey(bone: string, channel: BoneChannel, value: number): void {
  if (working === null) return;
  const t = at();
  const tracks = (working.bones[bone] ??= {});
  const keys = ((tracks[channel] as Key[] | undefined) ?? []).filter((k) => Math.abs(k[0] - t) > 0.004);
  const ease = ui.ease.value as Ease;
  keys.push(ease === 'inOut' ? [t, round(value)] : [t, round(value), ease]);
  keys.sort((a, b) => a[0] - b[0]);
  (tracks as Record<string, Key[]>)[channel] = keys;
  showJson();
}

/** The channel's keyed offset at the current progress (what the clip adds to the rest pose). */
function keyedNow(bone: string, channel: BoneChannel): number {
  return sampleTrack(working?.bones[bone]?.[channel], progress, channel === 'sx' || channel === 'sy' ? 1 : 0);
}

function pick(px: number, py: number): string | null {
  if (rig === null) return null;
  let best: string | null = null;
  let bestDistance = PICK;
  for (const bone of [...rig.skeleton.bones].reverse()) {
    const [x, y] = toStage(world.get(bone.name)!);
    const d = Math.hypot(px - x, py - y);
    if (d < bestDistance) {
      best = bone.name;
      bestDistance = d;
    }
  }
  return best;
}

let drag: { bone: string; move: boolean; startX: number; startY: number; x0: number; y0: number; rot0: number } | null = null;

app.canvas.addEventListener('pointerdown', (event) => {
  const r = app.canvas.getBoundingClientRect();
  const px = event.clientX - r.left;
  const py = event.clientY - r.top;
  selected = pick(px, py);
  if (selected !== null && working !== null) {
    drag = { bone: selected, move: event.shiftKey, startX: px, startY: py, x0: keyedNow(selected, 'x'), y0: keyedNow(selected, 'y'), rot0: keyedNow(selected, 'rot') };
    app.canvas.setPointerCapture(event.pointerId);
  }
  redraw();
});

app.canvas.addEventListener('pointermove', (event) => {
  if (drag === null || rig === null) return;
  const r = app.canvas.getBoundingClientRect();
  const px = event.clientX - r.left;
  const py = event.clientY - r.top;
  const bone = rig.skeleton.bones.find((b) => b.name === drag!.bone)!;
  const parent = bone.parent === null ? null : world.get(bone.parent)!;
  const toParent = parent === null ? { a: 1 / SCALE, b: 0, c: 0, d: 1 / SCALE, tx: 0, ty: 0 } : multiply(invert(parent), { a: 1 / SCALE, b: 0, c: 0, d: 1 / SCALE, tx: 0, ty: 0 });
  if (drag.move) {
    // Move in the parent's space: the drag's distance, undone through the parent's transform.
    const [ax, ay] = apply(toParent, px - ORIGIN.x, py - ORIGIN.y);
    const [bx, by] = apply(toParent, drag.startX - ORIGIN.x, drag.startY - ORIGIN.y);
    setKey(drag.bone, 'x', drag.x0 + (ax - bx));
    setKey(drag.bone, 'y', drag.y0 + (ay - by));
  } else {
    // Turn: the bone's +y follows the pointer around its origin.
    const m = world.get(drag.bone)!;
    const [ox, oy] = toStage(m);
    const angle = (from: number, to: number): number => Math.atan2(to - oy, from - ox);
    const delta = (angle(px, py) - angle(drag.startX, drag.startY)) * DEG;
    setKey(drag.bone, 'rot', drag.rot0 + delta);
  }
  redraw();
});

app.canvas.addEventListener('pointerup', () => {
  drag = null;
});

function tick(now: number): void {
  if (!playing) return;
  const length = Math.max(100, Number(ui.length.value) || 900);
  progress = ((now - playStart) % length) / length;
  redraw();
  requestAnimationFrame(tick);
}

ui.rider.addEventListener('change', loadRider);
ui.clip.addEventListener('change', loadClip);
ui.art.addEventListener('change', redraw);
ui.bones.addEventListener('change', redraw);
ui.progress.addEventListener('input', () => {
  progress = Number(ui.progress.value);
  redraw();
});
ui.play.addEventListener('click', () => {
  playing = !playing;
  ui.play.textContent = playing ? 'Pause' : 'Play';
  playStart = performance.now() - progress * (Number(ui.length.value) || 900);
  if (playing) requestAnimationFrame(tick);
});
ui.deleteKey.addEventListener('click', () => {
  if (working === null || selected === null) return;
  const tracks = working.bones[selected];
  if (tracks === undefined) return;
  for (const channel of Object.keys(tracks) as BoneChannel[]) {
    const kept = (tracks[channel] ?? []).filter((k) => Math.abs(k[0] - at()) > 0.004);
    if (kept.length === 0) delete tracks[channel];
    else tracks[channel] = kept;
  }
  showJson();
  redraw();
});
ui.copy.addEventListener('click', () => {
  void navigator.clipboard.writeText(ui.json.value).then(() => (ui.copy.textContent = 'Copied'));
  setTimeout(() => (ui.copy.textContent = 'Copy clip JSON'), 1200);
});
ui.apply.addEventListener('click', () => {
  if (rig === null) return;
  try {
    const checked = validateClip(JSON.parse(ui.json.value) as unknown, rig.skeleton);
    if (!checked.ok) {
      ui.errors.textContent = checked.errors.join('\n');
      return;
    }
    working = structuredClone(checked.value) as WorkingClip;
    ui.errors.textContent = '';
    showJson();
    redraw();
  } catch (error) {
    ui.errors.textContent = String(error);
  }
});
ui.revert.addEventListener('click', loadClip);

/**
 * `?sheet=<rider>`: a contact sheet instead of the editor, every clip of the rider as a row of
 * poses from progress 0 to 1, for reviewing clips side by side (and screenshots).
 */
function drawSheet(rider: string): void {
  const sheetRig = library.rig(rider);
  if (sheetRig === null) return;
  const columns = 7;
  const cell = { w: 150, h: 150 };
  const ids = [...sheetRig.clips.keys()];
  app.renderer.resize(columns * cell.w + 130, ids.length * cell.h + 30);
  app.stage.removeChildren();
  const sheet = new Graphics();
  app.stage.addChild(sheet);
  const tint = (frame: string): ReturnType<TextureStore['frame']> => textures.frame(rider as RiderId, frame);
  const names = textures.frameNames(rider as RiderId);
  const withArt = textures.atlasState(rider as RiderId) === 'ready' && names !== null && missingFrames(sheetRig.skeleton, names).length === 0;
  ids.forEach((id, row) => {
    const label = new Text({ text: id, style: { fill: 0xf9fafb, fontSize: 14, fontFamily: 'system-ui' } });
    label.position.set(8, row * cell.h + cell.h / 2);
    app.stage.addChild(label);
    for (let c = 0; c < columns; c++) {
      const p = c / (columns - 1);
      const x = 130 + c * cell.w + cell.w / 2;
      const y = (row + 1) * cell.h - 12;
      sheet.rect(130 + c * cell.w, y, cell.w - 6, 1).fill({ color: 0xf9fafb, alpha: 0.4 });
      const holder = new Container();
      holder.position.set(x, y);
      holder.scale.set((cell.h - 30) / sheetRig.skeleton.height);
      const p2 = new Puppet(sheetRig.skeleton);
      holder.addChild(p2.container);
      p2.draw(sheetRig.clips.get(id)!, p, withArt ? tint : null);
      app.stage.addChild(holder);
    }
  });
  ui.stage.dataset.ready = withArt ? 'art' : 'shapes';
  app.render();
}

const sheetRider = new URLSearchParams(location.search).get('sheet');
if (sheetRider !== null) {
  document.querySelector('aside')!.remove();
  const go = (): void => {
    const state = textures.atlasState(sheetRider as RiderId);
    if (state === 'loading') setTimeout(go, 100);
    else drawSheet(sheetRider);
  };
  go();
} else {
  loadRider();
}
