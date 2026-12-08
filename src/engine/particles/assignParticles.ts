interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface ParticleAssignment {
  readonly particleIndex: number;
  readonly targetIndex: number;
}

export function assignParticles(
  particles: readonly ScreenPoint[],
  targets: readonly ScreenPoint[],
): ParticleAssignment[] {
  if (targets.length > particles.length) {
    throw new Error('Not enough particles to cover all targets.');
  }

  const assignments: ParticleAssignment[] = [];
  const usedParticleIndices = new Set<number>();

  for (const [targetIndex, target] of targets.entries()) {
    let nearestParticleIndex = -1;
    let nearestDistanceSquared = Infinity;

    for (const [particleIndex, particle] of particles.entries()) {
      if (usedParticleIndices.has(particleIndex)) {
        continue;
      }

      const dx = particle.x - target.x;
      const dy = particle.y - target.y;

      const distanceSquared = dx * dx + dy * dy;

      if (distanceSquared < nearestDistanceSquared) {
        nearestDistanceSquared = distanceSquared;
        nearestParticleIndex = particleIndex;
      }
    }

    if (nearestParticleIndex === -1) {
      throw new Error('Failed to find a particle for the target.');
    }

    usedParticleIndices.add(nearestParticleIndex);

    assignments.push({
      particleIndex: nearestParticleIndex,
      targetIndex,
    });
  }

  return assignments;
}
