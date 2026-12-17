import type { Ref } from 'vue'
import { useIntersectionObserver, usePreferredReducedMotion } from '@vueuse/core'

/** Present the content by default; animate it once if the visitor allows motion. */
export function useMotionReveal(target: Ref<HTMLElement | null>, reveal: () => void) {
  const motion = usePreferredReducedMotion()
  const { stop } = useIntersectionObserver(target, (entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return
    stop()
    if (motion.value !== 'reduce') reveal()
  })
}
