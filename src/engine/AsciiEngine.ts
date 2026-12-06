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

    this.handleResize();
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
    const { character, fontSizePx, positionX, positionY } = ENGINE_CONFIG.probe;

    this.context.clearRect(0, 0, this.width, this.height);

    this.context.fillStyle = this.accentColor;
    this.context.font = `${fontSizePx}px ${this.fontFamily}`;

    this.context.textAlign = 'center';
    this.context.textBaseline = 'middle';

    this.context.fillText(character, this.width * positionX, this.height * positionY);
  }

  public destroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    window.removeEventListener('resize', this.handleResize);

    this.context.clearRect(0, 0, this.width, this.height);
  }
}
