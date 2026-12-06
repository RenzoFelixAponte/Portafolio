import { useEffect } from 'react'

/* Añade .in a cada .ag-rv dentro de `root` cuando entra en pantalla. */
export function useReveal(root) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }),
      { threshold: 0.12 }
    )
    ;(root?.current ?? document).querySelectorAll('.ag-rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [root])
}
