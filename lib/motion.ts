// Shared motion values for the redesign (see docs/redesign-study/02-motion-system.md).
// GSAP easings from Casa Tori, as cubic-bezier for framer-motion.
export const EASE = {
  outExpo: [0.16, 1, 0.3, 1],
  outPower3: [0.215, 0.61, 0.355, 1],
  inOutPower3: [0.645, 0.045, 0.355, 1],
  outPower2: [0.25, 1, 0.5, 1],
  inPower2: [0.5, 0, 0.75, 0],
  inOutPower2: [0.45, 0, 0.55, 1],
} as const satisfies Record<string, [number, number, number, number]>

// Spring that feels like GSAP `scrub: 0.4` (short catch-up lag).
export const SCRUB_SPRING = { stiffness: 120, damping: 30, mass: 0.4 } as const

/** Turn each word's offsetTop into a line index (0, 1, 2 …). Words on the same visual line share an index. */
export function groupLines(offsetTops: number[], tolerance = 2): number[] {
  const out: number[] = []
  let line = -1
  let lastTop = -Infinity
  for (const top of offsetTops) {
    if (top - lastTop > tolerance) {
      line++
      lastTop = top
    }
    out.push(line)
  }
  return out
}
