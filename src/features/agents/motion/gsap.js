import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/* Punto único de entrada a GSAP: registra los plugins una sola vez. */
gsap.registerPlugin(ScrollTrigger)
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export { gsap, ScrollTrigger }
