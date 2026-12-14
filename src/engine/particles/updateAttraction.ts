interface AttractionBody {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
}

interface AttractionTarget {
  readonly x: number;
  readonly y: number;
}

export function updateAttraction(
  particle: AttractionBody,
  target: AttractionTarget,
  deltaTime: number,
  angularFrequency: number,
): void {
  if (deltaTime === 0) {
    return;
  }

  const dx = particle.x - target.x;
  const dy = particle.y - target.y;

  const cx = particle.velocityX + angularFrequency * dx;
  const cy = particle.velocityY + angularFrequency * dy;

  const decay = Math.exp(-angularFrequency * deltaTime);

  particle.x = target.x + (dx + cx * deltaTime) * decay;
  particle.y = target.y + (dy + cy * deltaTime) * decay;

  particle.velocityX = (particle.velocityX - angularFrequency * cx * deltaTime) * decay;
  particle.velocityY = (particle.velocityY - angularFrequency * cy * deltaTime) * decay;
}
