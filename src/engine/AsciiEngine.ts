import { ENGINE_CONFIG } from './engine.config';

import { ParticleField } from './particles/ParticleField.ts';

import { sampleShape } from './shapes/sampleShape';

import { GlyphCache } from './rendering/GlyphCache';

import type { ShapePoint } from './shapes/shape.types';

export class AsciiEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;

  private resizeObserver: ResizeObserver | null = null;

  private width = 0;
  private height = 0;
  private pixelRatio = 1;

  private formationLoadId = 0;

  private introElapsedSeconds = 0;
  private pendingFormationPoints: readonly ShapePoint[] | null = null;

  private readonly glyphCache: GlyphCache;

  private animationFrameId: number | null = null;
  private lastFrameTimeMs: number | null = null;

  private readonly motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  private readonly particleField: ParticleField;

  constructor(context: CanvasRenderingContext2D) {
    this.context = context;
    this.canvas = context.canvas;

    const styles = getComputedStyle(this.canvas);

    const fontFamily = styles.getPropertyValue('--font-mono').trim();

    const palette = [
      styles.getPropertyValue('--ascii-color-dim').trim(),
      styles.getPropertyValue('--ascii-color-medium').trim(),
      styles.getPropertyValue('--ascii-color-bright').trim(),
      styles.getPropertyValue('--ascii-color-highlight').trim(),
    ] as const;

    this.glyphCache = new GlyphCache(fontFamily, ENGINE_CONFIG.particles.characters, palette);

    this.particleField = new ParticleField(palette);
  }

  public start(): void {
    if (this.resizeObserver !== null) {
      return;
    }

    this.resizeObserver = new ResizeObserver(this.handleResize);

    this.resizeObserver.observe(this.canvas);

    window.addEventListener('resize', this.handleResize);

    this.motionPreference.addEventListener('change', this.handleMotionChange);

    this.handleResize();
    this.handleMotionChange();

    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerout', this.handlePointerOut);
    window.addEventListener('pointercancel', this.handlePointerLeave);
    window.addEventListener('blur', this.handlePointerLeave);
  }

  private readonly handleResize = (): void => {
    const bounds = this.canvas.getBoundingClientRect();

    this.width = bounds.width;
    this.height = bounds.height;

    if (this.width === 0 || this.height === 0) {
      return;
    }

    this.pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      ENGINE_CONFIG.rendering.maxDevicePixelRation,
    );

    const pixelWidth = Math.max(1, Math.round(this.width * this.pixelRatio));

    const pixelHeight = Math.max(1, Math.round(this.height * this.pixelRatio));

    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }

    this.context.setTransform(pixelWidth / this.width, 0, 0, pixelHeight / this.height, 0, 0);

    this.glyphCache.prepare(this.pixelRatio);

    this.particleField.resize(this.width, this.height);

    if (this.motionPreference.matches) {
      this.particleField.snapFormation();
    }

    this.render();
  };

  private render(): void {
    if (this.width === 0 || this.height === 0) {
      return;
    }

    this.context.clearRect(0, 0, this.width, this.height);

    this.particleField.render(this.context, this.glyphCache);
  }

  public destroy(): void {
    this.formationLoadId++;
    this.pendingFormationPoints = null;
    this.introElapsedSeconds = 0;
    this.stopAnimation();
    this.glyphCache.clear();

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    window.removeEventListener('resize', this.handleResize);

    this.motionPreference.removeEventListener('change', this.handleMotionChange);

    this.context.clearRect(0, 0, this.width, this.height);

    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerout', this.handlePointerOut);
    window.removeEventListener('pointercancel', this.handlePointerLeave);
    window.removeEventListener('blur', this.handlePointerLeave);
  }

  private update(deltaTime: number): void {
    this.particleField.update(deltaTime);

    this.introElapsedSeconds += deltaTime;

    if (
      this.pendingFormationPoints !== null &&
      this.introElapsedSeconds >= ENGINE_CONFIG.intro.chaosDurationSeconds
    ) {
      this.activateFormation();
    }
  }

  private readonly tick = (timestamp: number): void => {
    this.animationFrameId = null;

    const deltaTime =
      this.lastFrameTimeMs === null
        ? 0
        : Math.min(
            (timestamp - this.lastFrameTimeMs) / 1000,
            ENGINE_CONFIG.animation.maxDeltaSeconds,
          );

    this.lastFrameTimeMs = timestamp;

    this.update(deltaTime);
    this.render();
    this.animationFrameId = requestAnimationFrame(this.tick);
  };

  private startAnimation(): void {
    if (this.animationFrameId !== null) {
      return;
    }

    this.lastFrameTimeMs = null;
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  private stopAnimation(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.lastFrameTimeMs = null;
  }

  private readonly handleMotionChange = (): void => {
    if (this.motionPreference.matches) {
      this.stopAnimation();
      this.particleField.resetPointerEffects();
      this.activateFormation();
      this.particleField.snapFormation();
      this.render();

      return;
    }

    this.startAnimation();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.motionPreference.matches || event.pointerType === 'touch') {
      return;
    }

    const bounds = this.canvas.getBoundingClientRect();

    this.particleField.setPointer(event.clientX - bounds.left, event.clientY - bounds.top);
  };

  private readonly handlePointerLeave = (): void => {
    this.particleField.clearPointer();
  };

  private readonly handlePointerOut = (event: PointerEvent): void => {
    if (event.relatedTarget === null) {
      this.handlePointerLeave();
    }
  };

  public async loadFormation(imageUrl: string): Promise<void> {
    const loadId = ++this.formationLoadId;

    try {
      const points = await sampleShape(imageUrl, ENGINE_CONFIG.shapeSampling);

      if (loadId !== this.formationLoadId || this.resizeObserver === null) {
        return;
      }

      this.pendingFormationPoints = points;

      if (this.motionPreference.matches) {
        this.activateFormation();
        this.particleField.snapFormation();
      }

      this.render();
    } catch (error) {
      if (loadId === this.formationLoadId && this.resizeObserver !== null) {
        console.error('Failed to load formation shape.', error);
      }
    }
  }

  private activateFormation(): void {
    if (this.pendingFormationPoints === null) {
      return;
    }

    this.particleField.setFormation(this.pendingFormationPoints);
    this.pendingFormationPoints = null;
  }
}
