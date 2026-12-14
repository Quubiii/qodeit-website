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

  const availableIndices = Array.from(
    { length: particles.length },
    (_, index) => index,
  );

  const assignments: ParticleAssignment[] = [];

  for (let targetIndex = 0; targetIndex < targets.length; targetIndex++) {
    const randomIndex = Math.floor(
      Math.random() * availableIndices.length,
    );

    const particleIndex = availableIndices[randomIndex];
    const lastIndex = availableIndices.pop();

    if (particleIndex === undefined || lastIndex === undefined) {
      throw new Error('Failed to select an available particle.');
    }

    if (randomIndex < availableIndices.length) {
      availableIndices[randomIndex] = lastIndex;
    }

    assignments.push({
      particleIndex,
      targetIndex,
    });
  }

  return assignments;
}
