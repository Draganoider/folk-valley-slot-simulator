import { EASE_NAMES } from './sample';
import type { BoneChannel, Clip, Skeleton } from './types';

/**
 * Checks a skeleton or a clip read from JSON before the rig plays it. A rig that fails is
 * not drawn: the rider falls back to the standee or the placeholder figure, and the errors
 * name what to fix. The unit tests run every committed rig and clip through these.
 */

export type Checked<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly errors: readonly string[] };

type Json = { readonly [key: string]: unknown };

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isName = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(v);

const CHANNELS: readonly BoneChannel[] = ['x', 'y', 'rot', 'sx', 'sy'];

function optionalNumbers(where: string, o: Json, keys: readonly string[], say: (m: string) => void): void {
  for (const k of keys) {
    if (o[k] !== undefined && !isNumber(o[k])) say(`${where}: "${k}" must be a number`);
  }
}

function uniqueNames(where: string, list: readonly Json[], say: (m: string) => void): Set<string> {
  const seen = new Set<string>();
  list.forEach((item, i) => {
    if (!isName(item.name)) say(`${where}[${i}]: "name" must be lowercase kebab case`);
    else if (seen.has(item.name)) say(`${where}: "${item.name}" appears twice`);
    else seen.add(item.name);
  });
  return seen;
}

function isPermutation(list: unknown, names: ReadonlySet<string>): boolean {
  if (!Array.isArray(list) || list.length !== names.size) return false;
  const seen = new Set(list);
  return seen.size === names.size && [...names].every((n) => seen.has(n));
}

export function validateSkeleton(input: unknown): Checked<Skeleton> {
  const errors: string[] = [];
  const say = (m: string): void => void errors.push(m);
  if (!isObject(input)) return { ok: false, errors: ['a skeleton must be an object'] };
  const s = input;
  if (s.version !== 1) say('"version" must be 1');
  if (!isName(s.rider)) say('"rider" must be the rider id');
  if (!isNumber(s.height) || s.height <= 0) say('"height" must be a positive number');
  if (!isNumber(s.artScale) || s.artScale <= 0) say('"artScale" must be a positive number');
  for (const key of ['bones', 'frames', 'slots', 'order', 'ik']) {
    if (!Array.isArray(s[key])) say(`"${key}" must be an array`);
  }
  if (errors.length > 0) return { ok: false, errors };

  const bones = (s.bones as unknown[]).filter(isObject);
  if (bones.length !== (s.bones as unknown[]).length) say('every bone must be an object');
  if (bones.length === 0) say('a skeleton needs at least one bone');
  const boneNames = uniqueNames('bones', bones, say);
  const listed = new Set<string>();
  const parentOf = new Map<string, string | null>();
  bones.forEach((b, i) => {
    const where = `bones[${i}] "${String(b.name)}"`;
    if (i === 0 && b.parent !== null) say(`${where}: the first bone is the root and has "parent": null`);
    if (i > 0 && b.parent === null) say(`${where}: only the first bone may be a root`);
    if (b.parent !== null && !(typeof b.parent === 'string' && listed.has(b.parent))) {
      say(`${where}: the parent "${String(b.parent)}" must be a bone listed before it`);
    }
    optionalNumbers(where, b, ['x', 'y', 'rot', 'sx', 'sy', 'length'], say);
    if (typeof b.name === 'string') {
      listed.add(b.name);
      parentOf.set(b.name, typeof b.parent === 'string' ? b.parent : null);
    }
  });

  const frames = (s.frames as unknown[]).filter(isObject);
  if (frames.length !== (s.frames as unknown[]).length) say('every frame must be an object');
  const frameNames = uniqueNames('frames', frames, say);
  frames.forEach((f, i) => {
    const where = `frames[${i}] "${String(f.name)}"`;
    const box = f.box;
    if (!Array.isArray(box) || box.length !== 2 || !box.every((v) => isNumber(v) && v > 0)) say(`${where}: "box" must be [width, height], both positive`);
    const anchor = f.anchor;
    if (!Array.isArray(anchor) || anchor.length !== 2 || !anchor.every(isNumber)) say(`${where}: "anchor" must be [x, y]`);
    if (f.shape !== undefined && f.shape !== 'box' && f.shape !== 'circle') say(`${where}: "shape" must be "box" or "circle"`);
    optionalNumbers(where, f, ['rot'], say);
  });

  const slots = (s.slots as unknown[]).filter(isObject);
  if (slots.length !== (s.slots as unknown[]).length) say('every slot must be an object');
  const slotNames = uniqueNames('slots', slots, say);
  slots.forEach((sl, i) => {
    const where = `slots[${i}] "${String(sl.name)}"`;
    if (typeof sl.bone !== 'string' || !boneNames.has(sl.bone)) say(`${where}: the bone "${String(sl.bone)}" does not exist`);
    if (sl.frame !== null && !(typeof sl.frame === 'string' && frameNames.has(sl.frame))) say(`${where}: the frame "${String(sl.frame)}" is not in "frames"`);
    optionalNumbers(where, sl, ['x', 'y', 'rot', 'sx', 'sy', 'tint', 'color'], say);
  });
  if (!isPermutation(s.order, slotNames)) say('"order" must list every slot exactly once');

  const isUnder = (bone: string, ancestor: string): boolean => {
    for (let at: string | null = bone; at !== null; at = parentOf.get(at) ?? null) {
      if (at === ancestor) return true;
    }
    return false;
  };
  const iks = (s.ik as unknown[]).filter(isObject);
  if (iks.length !== (s.ik as unknown[]).length) say('every IK constraint must be an object');
  uniqueNames('ik', iks, say);
  iks.forEach((k, i) => {
    const where = `ik[${i}] "${String(k.name)}"`;
    const bone = (key: string): string | null => {
      const v = k[key];
      if (typeof v === 'string' && boneNames.has(v)) return v;
      say(`${where}: "${key}" must name a bone`);
      return null;
    };
    const upper = bone('upper');
    const lower = bone('lower');
    const target = bone('target');
    if (upper !== null && lower !== null && parentOf.get(lower) !== upper) say(`${where}: "lower" must be a child of "upper"`);
    if (lower !== null) {
      const length = bones.find((b) => b.name === lower)?.length;
      if (!isNumber(length) || length <= 0) say(`${where}: the lower bone "${lower}" needs a positive "length"`);
    }
    if (upper !== null && target !== null && isUnder(target, upper)) say(`${where}: the target cannot hang under the chain it moves`);
    if (k.bend !== 1 && k.bend !== -1) say(`${where}: "bend" must be 1 or -1`);
    if (k.mix !== undefined && !(isNumber(k.mix) && k.mix >= 0 && k.mix <= 1)) say(`${where}: "mix" must be from 0 to 1`);
    if (k.align !== undefined) {
      const align = bone('align');
      if (align !== null && lower !== null && parentOf.get(align) !== lower) say(`${where}: "align" must be a child of "lower"`);
    }
  });

  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: input as unknown as Skeleton };
}

function checkTimes(where: string, keys: readonly unknown[], say: (m: string) => void): void {
  let last = -Infinity;
  keys.forEach((key, i) => {
    const t = Array.isArray(key) ? key[0] : undefined;
    if (!isNumber(t) || t < 0 || t > 1) say(`${where}[${i}]: the progress must be from 0 to 1`);
    else if (t < last) say(`${where}[${i}]: keys must be in order of progress`);
    else last = t;
  });
}

function checkTrack(where: string, track: unknown, say: (m: string) => void, range?: readonly [number, number]): void {
  if (!Array.isArray(track) || track.length === 0) {
    say(`${where}: a track is a non-empty array of [progress, value, ease?]`);
    return;
  }
  checkTimes(where, track, say);
  track.forEach((key: unknown, i) => {
    if (!Array.isArray(key) || key.length < 2 || key.length > 3) {
      say(`${where}[${i}]: a key is [progress, value] or [progress, value, ease]`);
      return;
    }
    const v: unknown = key[1];
    if (!isNumber(v)) say(`${where}[${i}]: the value must be a number`);
    else if (range !== undefined && (v < range[0] || v > range[1])) say(`${where}[${i}]: the value must be from ${range[0]} to ${range[1]}`);
    if (key.length === 3 && !(EASE_NAMES as readonly unknown[]).includes(key[2])) say(`${where}[${i}]: unknown ease "${String(key[2])}" (${EASE_NAMES.join(', ')})`);
  });
}

export function validateClip(input: unknown, skeleton: Skeleton): Checked<Clip> {
  const errors: string[] = [];
  const say = (m: string): void => void errors.push(m);
  if (!isObject(input)) return { ok: false, errors: ['a clip must be an object'] };
  const c = input;
  if (c.version !== 1) say('"version" must be 1');
  if (!isName(c.id)) say('"id" must be lowercase kebab case');
  if (!isNumber(c.still) || c.still < 0 || c.still > 1) say('"still" must be a progress from 0 to 1');
  if (c.loop !== undefined && typeof c.loop !== 'boolean') say('"loop" must be true or false');

  const bones = new Set(skeleton.bones.map((b) => b.name));
  const slots = new Set(skeleton.slots.map((s) => s.name));
  const frames = new Set(skeleton.frames.map((f) => f.name));
  const iks = new Set(skeleton.ik.map((k) => k.name));
  const tracks: [string, readonly unknown[]][] = [];

  if (!isObject(c.bones)) say('"bones" must be an object of bone name to channels');
  else {
    for (const [bone, channels] of Object.entries(c.bones)) {
      if (!bones.has(bone)) say(`bones.${bone}: no such bone in the skeleton`);
      if (!isObject(channels)) {
        say(`bones.${bone}: must be an object of channel to track`);
        continue;
      }
      for (const [channel, track] of Object.entries(channels)) {
        if (!(CHANNELS as readonly string[]).includes(channel)) say(`bones.${bone}.${channel}: channels are ${CHANNELS.join(', ')}`);
        checkTrack(`bones.${bone}.${channel}`, track, say);
        if (Array.isArray(track)) tracks.push([`bones.${bone}.${channel}`, track]);
      }
    }
  }

  if (c.slots !== undefined) {
    if (!isObject(c.slots)) say('"slots" must be an object of slot name to swaps');
    else {
      for (const [slot, swaps] of Object.entries(c.slots)) {
        const where = `slots.${slot}`;
        if (!slots.has(slot)) say(`${where}: no such slot in the skeleton`);
        if (!Array.isArray(swaps)) {
          say(`${where}: swaps are an array of [progress, frame or null]`);
          continue;
        }
        checkTimes(where, swaps, say);
        swaps.forEach((key: unknown, i) => {
          const frame = Array.isArray(key) ? key[1] : undefined;
          if (!Array.isArray(key) || key.length !== 2 || !(frame === null || (typeof frame === 'string' && frames.has(frame)))) {
            say(`${where}[${i}]: a swap is [progress, frame], the frame one of the skeleton's or null`);
          }
        });
      }
    }
  }

  if (c.order !== undefined) {
    if (!Array.isArray(c.order)) say('"order" must be an array of [progress, slot names]');
    else {
      checkTimes('order', c.order, say);
      c.order.forEach((key: unknown, i) => {
        if (!Array.isArray(key) || key.length !== 2 || !isPermutation(key[1], slots)) say(`order[${i}]: must list every slot exactly once`);
      });
    }
  }

  if (c.ik !== undefined) {
    if (!isObject(c.ik)) say('"ik" must be an object of constraint name to mix track');
    else {
      for (const [name, track] of Object.entries(c.ik)) {
        if (!iks.has(name)) say(`ik.${name}: no such IK constraint in the skeleton`);
        checkTrack(`ik.${name}`, track, say, [0, 1]);
        if (Array.isArray(track)) tracks.push([`ik.${name}`, track]);
      }
    }
  }

  if (c.loop === true && errors.length === 0) {
    for (const [where, track] of tracks) {
      const first = track[0] as readonly number[];
      const last = track[track.length - 1] as readonly number[];
      if (first[0] !== 0 || last[0] !== 1 || first[1] !== last[1]) say(`${where}: a looping clip's tracks start at 0 and end at 1 on the same value`);
    }
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: input as unknown as Clip };
}

/** Frames the skeleton declares that the atlas does not have. The rig needs every one. */
export function missingFrames(skeleton: Skeleton, available: ReadonlySet<string>): string[] {
  return skeleton.frames.map((f) => f.name).filter((name) => !available.has(name));
}
