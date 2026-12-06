import { ENGINE_CONFIG } from './engine.config';

export class AsciiEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;

  private resizeObserver: ResizeObserver | null = null;

  private width = 0;
  private height = 0;
  private pixelRatio = 1;

  private readonly accentColor: string;
  private readonly fontFamily: string;

  private animationFrameId: number | null = null;
  private lastFrameTimeMs: number | null = null;
  private elapsedSeconds = 0;

  private readonly motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(context: CanvasRenderingContext2D) {
    this.context = context;
    this.canvas = context.canvas;

    const styles = getComputedStyle(this.canvas);

    this.accentColor = styles.getPropertyValue('--color-accent-hover').trim();

    this.fontFamily = styles.getPropertyValue('--font-mono').trim();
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

    this.render();
  };

  private render(): void {
    if (this.width === 0 || this.height === 0) {
      return;
    }

    const { character, fontSizePx, positionX, positionY, edgePaddingPx, angularSpeed } =
      ENGINE_CONFIG.probe;

    this.context.clearRect(0, 0, this.width, this.height);

    this.context.fillStyle = this.accentColor;
    this.context.font = `${fontSizePx}px ${this.fontFamily}`;
    this.context.textAlign = 'center';
    this.context.textBaseline = 'middle';

    const metrics = this.context.measureText(character);

    const halfWidth = Math.max(
      metrics.width / 2,
      metrics.actualBoundingBoxLeft,
      metrics.actualBoundingBoxRight,
    );

    const centerX = this.width * positionX;

    const amplitude = Math.max(
      0,
      Math.min(centerX, this.width - centerX) - halfWidth - edgePaddingPx,
    );

    const oscillation = Math.sin(this.elapsedSeconds * angularSpeed);

    const x = centerX + oscillation * amplitude;
    const y = this.height * positionY;

    this.context.fillText(character, x, y);
  }

  public destroy(): void {
    this.stopAnimation();

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    window.removeEventListener('resize', this.handleResize);

    this.motionPreference.removeEventListener('change', this.handleMotionChange);

    this.context.clearRect(0, 0, this.width, this.height);
  }

  private update(deltaTime: number): void {
    this.elapsedSeconds += deltaTime;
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
      this.elapsedSeconds = 0;
      this.render();

      return;
    }

    this.startAnimation();
  };
}
