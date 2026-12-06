import { ENGINE_CONFIG } from '../engine.config';

import type { Particle } from './particle.types';

type ParticlePalette = readonly [string, ...string[]];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export class ParticleField {
  private readonly particles: Particle[] = [];
  private readonly palette: ParticlePalette;

  private width = 0;
  private height = 0;

  constructor(palette: ParticlePalette) {
    this.palette = palette;
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    if (this.width > 0 && this.height > 0) {
      const scaleX = width / this.width;
      const scaleY = height / this.height;

      for (const particle of this.particles) {
        particle.x *= scaleX;
        particle.y *= scaleY;
      }
    }

    this.width = width;
    this.height = height;

    const { pixelsPerParticle, maxCount } = ENGINE_CONFIG.particles;

    const targetCount = Math.min(Math.floor((width * height) / pixelsPerParticle), maxCount);

    if (this.particles.length > targetCount) {
      this.particles.length = targetCount;
    }

    while (this.particles.length < targetCount) {
      this.particles.push(this.createParticle());
    }
  }

  private createParticle(): Particle {
    const { characters, minSpeed, maxSpeed, minOpacity, maxOpacity } = ENGINE_CONFIG.particles;

    const angle = Math.random() * Math.PI * 2;
    const speed = randomBetween(minSpeed, maxSpeed);

    const characterIndex = Math.floor(Math.random() * characters.length);

    const colorIndex = Math.floor(Math.random() * this.palette.length);

    return {
      x: randomBetween(0, this.width),
      y: randomBetween(0, this.height),

      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,

      character: characters.charAt(characterIndex),
      color: this.palette[colorIndex] ?? this.palette[0],
      opacity: randomBetween(minOpacity, maxOpacity),
    };
  }

  public update(deltaTime: number): void {
    for (const particle of this.particles) {
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;

      this.wrapParticle(particle);
    }
  }

  private wrapParticle(particle: Particle): void {
    const padding = ENGINE_CONFIG.particles.fontSizePx;

    if (particle.x < -padding) {
      particle.x = this.width + padding;
    } else if (particle.x > this.width + padding) {
      particle.x = -padding;
    }

    if (particle.y < -padding) {
      particle.y = this.height + padding;
    } else if (particle.y > this.height + padding) {
      particle.y = -padding;
    }
  }

  public render(context: CanvasRenderingContext2D, fontFamily: string): void {
    const { fontSizePx } = ENGINE_CONFIG.particles;

    context.font = `${fontSizePx}px ${fontFamily}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (const particle of this.particles) {
      context.fillStyle = particle.color;
      context.globalAlpha = particle.opacity;

      context.fillText(particle.character, particle.x, particle.y);
    }

    context.globalAlpha = 1;
  }
}
