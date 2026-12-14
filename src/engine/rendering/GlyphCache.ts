import { ENGINE_CONFIG } from '../engine.config';

interface GlyphRow {
  y: number;
  cellWidth: number;
  cellHeight: number;
}

const MIN_FONT_SIZE_PX = Math.min(
  ENGINE_CONFIG.particles.minFontSizePx,
  ENGINE_CONFIG.formation.minFontSizePx,
);

const MAX_FONT_SIZE_PX = Math.max(
  ENGINE_CONFIG.particles.maxFontSizePx,
  ENGINE_CONFIG.formation.maxFontSizePx,
);

const GLYPH_PADDING_PX = 2;

export class GlyphCache {
  private readonly canvas = document.createElement('canvas');

  private readonly rows = new Map<number, GlyphRow>();
  private readonly characterIndices = new Map<string, number>();
  private readonly colorIndices = new Map<string, number>();

  private readonly characters: string[];
  private readonly palette: string[];
  private readonly fontFamily: string;

  private pixelRatio = 0;

  constructor(fontFamily: string, characters: string, palette: readonly string[]) {
    this.fontFamily = fontFamily;
    this.characters = [...new Set(characters)];
    this.palette = [...new Set(palette)];

    this.characters.forEach((character, index) => {
      this.characterIndices.set(character, index);
    });

    this.palette.forEach((color, index) => {
      this.colorIndices.set(color, index);
    });
  }

  public prepare(pixelRatio: number): void {
    if (this.pixelRatio === pixelRatio) {
      return;
    }

    const context = this.canvas.getContext('2d');

    if (context === null) {
      throw new Error('Failed to create glyph cache context.');
    }

    this.rows.clear();

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    let atlasWidth = 0;
    let atlasHeight = 0;

    for (let fontSizePx = MIN_FONT_SIZE_PX; fontSizePx <= MAX_FONT_SIZE_PX; fontSizePx++) {
      context.font = `${fontSizePx}px ${this.fontFamily}`;

      let halfWidth = 0;
      let halfHeight = 0;

      for (const character of this.characters) {
        const metrics = context.measureText(character);

        halfWidth = Math.max(
          halfWidth,
          metrics.actualBoundingBoxLeft,
          metrics.actualBoundingBoxRight,
        );

        halfHeight = Math.max(
          halfHeight,
          metrics.actualBoundingBoxAscent,
          metrics.actualBoundingBoxDescent,
        );
      }

      const cellWidth = 2 * (Math.ceil(halfWidth * pixelRatio) + GLYPH_PADDING_PX);

      const cellHeight = 2 * (Math.ceil(halfHeight * pixelRatio) + GLYPH_PADDING_PX);

      this.rows.set(fontSizePx, {
        y: atlasHeight,
        cellWidth,
        cellHeight,
      });

      atlasWidth = Math.max(atlasWidth, cellWidth * this.characters.length);

      atlasHeight += cellHeight * this.palette.length;
    }

    this.canvas.width = Math.max(1, atlasWidth);
    this.canvas.height = Math.max(1, atlasHeight);

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (const [fontSizePx, row] of this.rows) {
      context.font = `${fontSizePx}px ${this.fontFamily}`;

      this.palette.forEach((color, colorIndex) => {
        context.fillStyle = color;

        this.characters.forEach((character, characterIndex) => {
          const x = characterIndex * row.cellWidth + row.cellWidth / 2;

          const y = row.y + colorIndex * row.cellHeight + row.cellHeight / 2;

          context.fillText(character, x / pixelRatio, y / pixelRatio);
        });
      });
    }

    this.pixelRatio = pixelRatio;
  }

  public draw(
    context: CanvasRenderingContext2D,
    character: string,
    color: string,
    fontSizePx: number,
    x: number,
    y: number,
  ): void {
    const cachedFontSizePx = Math.max(
      MIN_FONT_SIZE_PX,
      Math.min(MAX_FONT_SIZE_PX, Math.round(fontSizePx)),
    );

    const row = this.rows.get(cachedFontSizePx);
    const characterIndex = this.characterIndices.get(character);
    const colorIndex = this.colorIndices.get(color);

    if (row === undefined || characterIndex === undefined || colorIndex === undefined) {
      context.font = `${fontSizePx}px ${this.fontFamily}`;
      context.fillStyle = color;
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      context.fillText(character, x, y);

      return;
    }

    const sourceX = characterIndex * row.cellWidth;
    const sourceY = row.y + colorIndex * row.cellHeight;

    const scale = fontSizePx / cachedFontSizePx;

    const width = (row.cellWidth / this.pixelRatio) * scale;
    const height = (row.cellHeight / this.pixelRatio) * scale;

    context.drawImage(
      this.canvas,
      sourceX,
      sourceY,
      row.cellWidth,
      row.cellHeight,
      x - width / 2,
      y - height / 2,
      width,
      height,
    );
  }

  public clear(): void {
    this.rows.clear();
    this.pixelRatio = 0;

    this.canvas.width = 1;
    this.canvas.height = 1;
  }
}
