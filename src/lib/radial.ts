/** A radial token's centre, relative to the emblem's centre. Stage 10 scales the radius per item. */
export function tokenPoint(angleDeg: number, radius: number) {
  const a = (angleDeg * Math.PI) / 180
  return { x: Math.cos(a) * radius, y: Math.sin(a) * radius }
}
