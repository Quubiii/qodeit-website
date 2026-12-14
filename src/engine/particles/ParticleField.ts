import { ENGINE_CONFIG } from '../engine.config';
import { lerp } from '../math/lerp';
import type { Particle } from './particle.types';
import type { ShapePoint} from "../shapes/shape.types";
import { selectShapePoints} from "../shapes/selectShapePoints";
import { assignParticles} from "./assignParticles";
import { updateAttraction} from "./updateAttraction";

type ParticlePalette = readonly [string, ...string[]];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

interface PointerPosition {
  x: number;
  y: number;
}

export class ParticleField {
  private readonly particles: Particle[] = [];
  private readonly palette: ParticlePalette;

  private width = 0;
  private height = 0;

  private pointer: PointerPosition | null = null;

  private formationPoints: readonly ShapePoint[] = [];

  private readonly formationTargets = new Map<Particle, ShapePoint>();

  private formationFontSizePx: number = ENGINE_CONFIG.formation.minFontSizePx;

  constructor(palette: ParticlePalette) {
    this.palette = palette;
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    if (width === this.width && height === this.height) {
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

    while (this.particles.length > targetCount) {
      const index = Math.floor(Math.random() * this.particles.length);

      this.particles.splice(index, 1);
    }

    while (this.particles.length < targetCount) {
      this.particles.push(this.createParticle());
    }

    this.particles.sort((a, b) => a.depth - b.depth);
    this.rebuildFormationTargets();
  }

  private createParticle(): Particle {
    const {
      characters,
      minSpeed,
      maxSpeed,
      minOpacity,
      maxOpacity,
      minFontSizePx,
      maxFontSizePx,
      depthDistribution,
    } = ENGINE_CONFIG.particles;

    const { minAmplitudeRad, maxAmplitudeRad, minAngularSpeed, maxAngularSpeed } =
      ENGINE_CONFIG.drift;

    const depth = Math.random() ** depthDistribution;

    const fontSizePx = Math.round(lerp(minFontSizePx, maxFontSizePx, depth));

    const opacity = lerp(minOpacity, maxOpacity, depth);

    const speedPxPerSecond = lerp(minSpeed, maxSpeed, depth);

    const baseDirectionRad = Math.random() * Math.PI * 2;

    const driftPhaseRad = Math.random() * Math.PI * 2;

    const driftAmplitudeRad = randomBetween(minAmplitudeRad, maxAmplitudeRad);

    const driftAngularSpeed = randomBetween(minAngularSpeed, maxAngularSpeed);

    const direction = baseDirectionRad + Math.sin(driftPhaseRad) * driftAmplitudeRad;

    const characterIndex = Math.floor(Math.random() * characters.length);

    const colorIndex = Math.floor(Math.random() * this.palette.length);

    return {
      x: randomBetween(0, this.width),
      y: randomBetween(0, this.height),

      velocityX: Math.cos(direction) * speedPxPerSecond,
      velocityY: Math.sin(direction) * speedPxPerSecond,

      baseDirectionRad,
      speedPxPerSecond,

      driftPhaseRad,
      driftAmplitudeRad,
      driftAngularSpeed,

      offsetX: 0,
      offsetY: 0,

      depth,

      baseFontSizePx: fontSizePx,
      baseOpacity: opacity,

      fontSizePx,
      opacity,

      character: characters.charAt(characterIndex),
      color: this.palette[colorIndex] ?? this.palette[0],

      hoverIntensity: 0,
    };
  }

  public update(deltaTime: number): void {
    const { responsePerSecond } = ENGINE_CONFIG.interaction;

    const pointerSmoothing =
      1 - Math.exp(-responsePerSecond * deltaTime);

    const appearanceSmoothing =
      1 -
      Math.exp(
        -ENGINE_CONFIG.formation.appearanceResponsePerSecond *
        deltaTime,
      );

    for (const particle of this.particles) {
      const target = this.formationTargets.get(particle);

      if (target !== undefined) {
        this.updateFormationParticle(
          particle,
          target,
          deltaTime,
          appearanceSmoothing,
        );

        continue;
      }

      this.updateDrift(particle, deltaTime);

      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;

      this.wrapParticle(particle);
      this.updatePointerEffect(particle, pointerSmoothing);

      particle.fontSizePx = lerp(
        particle.fontSizePx,
        particle.baseFontSizePx,
        appearanceSmoothing,
      );

      particle.opacity = lerp(
        particle.opacity,
        particle.baseOpacity,
        appearanceSmoothing,
      );
    }
  }

  private wrapParticle(particle: Particle): void {
    const padding = particle.fontSizePx + ENGINE_CONFIG.interaction.maxDisplacementPx;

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
    const { opacityBoost } = ENGINE_CONFIG.interaction;

    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (const particle of this.particles) {
      context.font = `${particle.fontSizePx}px ${fontFamily}`;
      context.fillStyle = particle.color;

      context.globalAlpha = Math.min(1, particle.opacity + particle.hoverIntensity * opacityBoost);

      context.fillText(
        particle.character,
        particle.x + particle.offsetX,
        particle.y + particle.offsetY,
      );
    }

    context.globalAlpha = 1;
  }

  public setPointer(x: number, y: number): void {
    this.pointer = { x, y };
  }

  public clearPointer(): void {
    this.pointer = null;
  }

  public resetPointerEffects(): void {
    this.clearPointer();

    for (const particle of this.particles) {
      particle.offsetX = 0;
      particle.offsetY = 0;
      particle.hoverIntensity = 0;
    }
  }

  private updatePointerEffect(particle: Particle, smoothing: number): void {
    const { radiusPx, maxDisplacementPx } = ENGINE_CONFIG.interaction;

    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let targetIntensity = 0;

    if (this.pointer !== null) {
      const dx = particle.x - this.pointer.x;
      const dy = particle.y - this.pointer.y;

      const distance = Math.hypot(dx, dy);

      if (distance < radiusPx) {
        const proximity = 1 - distance / radiusPx;

        const influence = proximity * proximity * (3 - 2 * proximity);

        targetIntensity = influence;

        if (distance > 0) {
          targetOffsetX = (dx / distance) * influence * maxDisplacementPx;
          targetOffsetY = (dy / distance) * influence * maxDisplacementPx;
        }
      }
    }

    particle.offsetX += (targetOffsetX - particle.offsetX) * smoothing;
    particle.offsetY += (targetOffsetY - particle.offsetY) * smoothing;
    particle.hoverIntensity += (targetIntensity - particle.hoverIntensity) * smoothing;
  }

  private updateDrift(particle: Particle, deltaTime: number): void {
    particle.driftPhaseRad =
      (particle.driftPhaseRad + particle.driftAngularSpeed * deltaTime) % (Math.PI * 2);

    const direction =
      particle.baseDirectionRad + Math.sin(particle.driftPhaseRad) * particle.driftAmplitudeRad;

    particle.velocityX = Math.cos(direction) * particle.speedPxPerSecond;
    particle.velocityY = Math.sin(direction) * particle.speedPxPerSecond;
  }

  public setFormation(points: readonly ShapePoint[]): void {
    this.formationPoints = points;
    this.rebuildFormationTargets();
  }

  private rebuildFormationTargets(): void {
    this.formationTargets.clear();

    if (
      this.formationPoints.length === 0 ||
      this.width <= 0 ||
      this.height <= 0
    ) {
      return;
    }

    const {
      viewportRatio,
      maxSizePx,
      maxParticleShare,
      minFontSizePx,
      maxFontSizePx
    } = ENGINE_CONFIG.formation;

    const maxCount = Math.floor(this.particles.length * maxParticleShare);

    const points = selectShapePoints(this.formationPoints, maxCount);

    if (points.length === 0) {
      return;
    }

    const shapeSize = Math.min(Math.min(this.width, this.height) * viewportRatio, maxSizePx);

    const centerX = this.width / 2;
    const centerY = this.height / 2;

    const { spacingPx, resolutionPx } = ENGINE_CONFIG.shapeSampling;

    const densityScale = Math.sqrt(this.formationPoints.length / points.length);

    const pointSpacing = (spacingPx / resolutionPx) * shapeSize * densityScale;

    this.formationFontSizePx = Math.max(minFontSizePx, Math.min(maxFontSizePx, Math.round(pointSpacing)));

    const targets = points.map((point) => ({
      x: centerX + point.x * shapeSize,
      y: centerY + point.y * shapeSize
    }));

    const assignments = assignParticles(this.particles, targets);

    for (const assignment of assignments) {
      const particle = this.particles[assignment.particleIndex];
      const target = targets[assignment.targetIndex];

      if (particle !== undefined && target !== undefined) {
        this.formationTargets.set(particle, target);
      }
    }
  }

  private updateFormationParticle(particle: Particle, target: ShapePoint, deltaTime: number, smoothing: number): void {
    updateAttraction(particle, target, deltaTime, ENGINE_CONFIG.attraction.angularFrequency);

    particle.offsetX = lerp(particle.offsetX, 0, smoothing);
    particle.offsetY = lerp(particle.offsetY, 0, smoothing);

    particle.hoverIntensity = lerp(particle.hoverIntensity, 0, smoothing);

    particle.fontSizePx = lerp(particle.fontSizePx, this.formationFontSizePx, smoothing);

    particle.opacity = lerp(particle.opacity, ENGINE_CONFIG.formation.opacity, smoothing);
  }

  public snapFormation(): void {
    for (const particle of this.particles) {
      const target = this.formationTargets.get(particle);

      if (target === undefined) {
        particle.fontSizePx = particle.baseFontSizePx;
        particle.opacity = particle.baseOpacity;

        continue;
      }

      particle.x = target.x;
      particle.y = target.y;

      particle.velocityX = 0;
      particle.velocityY = 0;

      particle.offsetX = 0;
      particle.offsetY = 0;
      particle.hoverIntensity = 0;

      particle.fontSizePx = this.formationFontSizePx;
      particle.opacity = ENGINE_CONFIG.formation.opacity;
    }
  }
}
