import { Container, Graphics, Matrix, Sprite, type Texture } from 'pixi.js';
import type { RiderId } from '../../engine';
import { PlaceholderRider, type Lane, type RiderLayer } from '../placeholder-rider';
import type { RiderView } from '../view';
import { chooseRiderMode, resolveClip, type AtlasState, type RiderMode, type RiderRig } from './library';
import { multiply, samplePose } from './pose';
import type { Affine, Clip, FrameDef, Pose, Skeleton } from './types';
import { missingFrames } from './validate';

/**
 * DR-015's rider layer: plays the beat's rig clip on the rider's cut-out rig. Its art comes
 * from the rider's atlas (`rider-<id>-atlas`); while that is missing or loading the same rig
 * draws a box per part, so clips play before the art lands. A rider without a rig, or whose
 * atlas lacks some of the rig's frames, is drawn by the {@link PlaceholderRider}: the atlas's
 * standee picture if it has one, the box-and-circle figure if not.
 *
 * The lane placement (along the reels, the jump's lift) comes from the view as before; the
 * clip draws everything else, including any flip, so the view's whole-figure rotation is
 * not used. Nothing here can change an outcome (rule 4): it draws the view it is given.
 */

export interface RigSources {
  rig(rider: RiderId): RiderRig | null;
  atlas(rider: RiderId): AtlasState;
  frameNames(rider: RiderId): ReadonlySet<string> | null;
  frame(rider: RiderId, name: string): Texture | null;
}

/** What the layer drew last, for the scene's snapshot and the browser tests. */
export interface RiderDrawn {
  readonly rider: RiderId;
  readonly mode: RiderMode;
  /** The clip played, or null for the rest pose or a figure without a rig. */
  readonly clip: string | null;
  readonly progress: number;
}

/** How tall the rig is drawn, in stage pixels. */
export const RIG_HEIGHT = 130;

interface Part {
  readonly sprite: Sprite;
  readonly shape: Graphics;
  shapeFrame: string | null;
}

/** One rider's sprites and shapes, built once from their skeleton. The pose editor uses it too. */
export class Puppet {
  readonly container = new Container();
  private readonly parts = new Map<string, Part>();
  private readonly frames: ReadonlyMap<string, FrameDef>;

  constructor(readonly skeleton: Skeleton) {
    this.container.sortableChildren = true;
    this.frames = new Map(skeleton.frames.map((f) => [f.name, f]));
    for (const slot of skeleton.slots) {
      const sprite = new Sprite();
      const shape = new Graphics();
      sprite.visible = false;
      shape.visible = false;
      this.container.addChild(sprite, shape);
      this.parts.set(slot.name, { sprite, shape, shapeFrame: null });
    }
  }

  /** Draws `clip` (null: the rest pose) at `progress`, with art from `art` or, when it is null, a box per part. */
  draw(clip: Clip | null, progress: number, art: ((frame: string) => Texture | null) | null): Pose {
    const pose = samplePose(this.skeleton, clip, progress);
    const artScale: Affine = { a: this.skeleton.artScale, b: 0, c: 0, d: this.skeleton.artScale, tx: 0, ty: 0 };
    pose.draws.forEach((item, z) => {
      const part = this.parts.get(item.slot)!;
      const texture = item.frame !== null && art !== null ? art(item.frame) : null;
      part.sprite.visible = texture !== null;
      part.shape.visible = item.frame !== null && art === null;
      if (texture !== null) {
        part.sprite.texture = texture;
        const anchor = texture.defaultAnchor;
        part.sprite.anchor.set(anchor?.x ?? 0.5, anchor?.y ?? 0.5);
        part.sprite.setFromMatrix(toMatrix(multiply(item.matrix, artScale)));
        part.sprite.tint = item.tint;
        part.sprite.zIndex = z;
      } else if (part.shape.visible) {
        if (part.shapeFrame !== item.frame) this.drawShape(part, this.frames.get(item.frame!)!, item.color);
        part.shape.setFromMatrix(toMatrix(item.matrix));
        part.shape.tint = item.tint;
        part.shape.zIndex = z;
      }
    });
    return pose;
  }

  private drawShape(part: Part, frame: FrameDef, color: number): void {
    const [w, h] = frame.box;
    const [ax, ay] = frame.anchor;
    const g = part.shape;
    g.clear();
    if (frame.shape === 'circle') {
      g.circle((0.5 - ax) * w, (0.5 - ay) * h, Math.min(w, h) / 2).fill(color).stroke({ color: 0x111827, width: 2, alpha: 0.6 });
    } else {
      g.roundRect(-ax * w, -ay * h, w, h, Math.min(w, h) * 0.35).fill(color).stroke({ color: 0x111827, width: 2, alpha: 0.6 });
    }
    part.shapeFrame = frame.name;
  }
}

const toMatrix = (m: Affine): Matrix => new Matrix(m.a, m.b, m.c, m.d, m.tx, m.ty);

export class RigRider implements RiderLayer {
  readonly container = new Container();
  private readonly fallback: PlaceholderRider;
  private readonly figure = new Container();
  private readonly puppets = new Map<RiderId, Puppet>();
  private last: RiderDrawn | null = null;

  constructor(
    private readonly lane: Lane,
    private readonly sources: RigSources,
  ) {
    this.fallback = new PlaceholderRider(lane, (rider) => sources.frame(rider, 'standee'));
    this.container.addChild(this.fallback.container, this.figure);
  }

  /** What was drawn last; null when no rider is on screen. */
  get drawn(): RiderDrawn | null {
    return this.last;
  }

  draw(view: RiderView | null): void {
    if (view === null) {
      this.figure.visible = false;
      this.fallback.draw(null);
      this.last = null;
      return;
    }
    const rig = this.sources.rig(view.rider);
    const atlas = this.sources.atlas(view.rider);
    const names = atlas === 'ready' ? this.sources.frameNames(view.rider) : null;
    const mode = chooseRiderMode({
      rig: rig !== null,
      atlas,
      missingFrames: rig !== null && names !== null ? missingFrames(rig.skeleton, names).length : 0,
      standee: names?.has('standee') ?? false,
    });

    if (rig === null || mode === 'standee' || mode === 'placeholder') {
      this.figure.visible = false;
      this.fallback.draw(view);
      this.last = { rider: view.rider, mode, clip: null, progress: view.clip.progress };
      return;
    }

    // The track, the ramp and the label come from the placeholder layer; the figure is the rig.
    const height = RIG_HEIGHT;
    this.fallback.draw(view, { figure: false, height });
    const { left, right, ground, jump } = this.lane;
    for (const [rider, puppet] of this.puppets) puppet.container.visible = rider === view.rider;
    const puppet = this.puppet(view.rider, rig.skeleton);
    puppet.container.visible = true;
    this.figure.visible = true;
    this.figure.position.set(left + view.x * (right - left), ground - view.lift * jump);
    this.figure.scale.set(height / rig.skeleton.height);
    this.figure.alpha = view.alpha;
    const art = mode === 'rig' ? (frame: string) => this.sources.frame(view.rider, frame) : null;
    const { clip, progress } = resolveClip(rig, view.clip);
    puppet.draw(clip, progress, art);
    this.last = { rider: view.rider, mode, clip: clip?.id ?? null, progress };
  }

  private puppet(rider: RiderId, skeleton: Skeleton): Puppet {
    let puppet = this.puppets.get(rider);
    if (puppet === undefined || puppet.skeleton !== skeleton) {
      puppet?.container.destroy({ children: true });
      puppet = new Puppet(skeleton);
      this.puppets.set(rider, puppet);
      this.figure.addChild(puppet.container);
    }
    return puppet;
  }
}
