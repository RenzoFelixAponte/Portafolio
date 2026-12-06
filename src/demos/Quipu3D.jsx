import { useEffect, useRef, useState } from 'react'

/* Vitrina del visor de la hackatón: el video primero y luego una sección por funcionalidad.
   El dibujo usa el visor 3D original (src/quipu3d, copiado del repo); el resto son capturas reales de la app. */

function LiveViewer({ id }) {
  const canvas = useRef()
  const box = useRef()
  const [state, setState] = useState('esperando')
  useEffect(() => {
    let scene, alive = true
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      setState('cargando')
      const [{ QuipuScene }, data] = await Promise.all([
        import('../quipu3d/adapters/three/QuipuScene.js'),
        fetch(`/quipus3d/${id}.json`).then((r) => r.json()),
      ])
      if (!alive) return
      scene = new QuipuScene(canvas.current, {})
      await scene.load(`/quipus3d/${id}.glb`, data.groups, { expanded: data.layout === 'expanded' })
      if (!alive) return
      setState('listo')
      scene.seek(1)
      scene.play()
    }, { threshold: .25 })
    io.observe(box.current)
    return () => { alive = false; io.disconnect(); scene?.dispose() }
  }, [id])
  return (
    <div ref={box} className="qs-live">
      <canvas ref={canvas} />
      {state !== 'listo' && <div className="q3d-wait mono">{state === 'cargando' ? 'cargando modelo 3D…' : ''}</div>}
    </div>
  )
}

const FEATURES = [
  ['live', 'Cada quipu se dibuja solo', 'La cuerda principal aparece primero; luego cada colgante crece desde su nudo de amarre y sus nudos aparecen uno a uno, en el orden de lectura. Puedes pausar, avanzar cuerda por cuerda o cambiar la velocidad.', 'En vivo · arrastra para girar'],
  ['completo', 'Cuerdas que parecen cuerdas', 'Textura de hilo trenzado, sombras suaves sobre la pared y cuerdas que se balancean como resortes: puedes jalar una cuerda o pulsar «Wave».', '65 cuerdas · colores registrados'],
  ['etiquetas', 'Los nudos se leen solos', 'Cada cuerda muestra el número que codifican sus nudos, sin solaparse aunque el quipu tenga cientos de cuerdas.', 'Etiquetas de valores'],
  ['grupo', 'Grupos de cuerdas', 'Un clic en un grupo lo resalta con un panel sombreado y la cámara vuela hasta él.', 'Grupo G2 seleccionado'],
  ['cuerdas', 'Todo el registro, cuerda por cuerda', 'Un panel lateral con la ficha del quipu, la lista de cuerdas con sus valores y los conjuntos que vas armando.', 'Panel de datos'],
  ['similares', 'Encuentra grupos parecidos', 'Para cada grupo busca en los 600 quipus los más parecidos con cinco métricas: forma, nudos, ramas, totales y color.', 'Grupos similares'],
  ['comparar', 'Comparación lado a lado', 'Dos grupos en 3D, frente a frente, con una tabla que marca qué valores coinciden en proporción.', 'KH0457 frente a KH0001'],
  ['huanuco-g5', 'Contraste con el registro de Huánuco', 'Cada grupo del registro colonial de 1549 frente a su mejor candidato arqueológico, con un carrusel de coincidencias.', 'Página Huánuco'],
  ['oscuro', 'Modo oscuro', 'El mismo visor en negro, pensado para presentar en sala.', 'Tema oscuro'],
]

export default function QuipuShowcase() {
  return (
    <>
      <section className="qs-video"><div className="wrap">
        <div className="frame reveal" style={{ background: '#000' }}>
          <div className="bar"><i /><i /><i /><small className="mono">demo del equipo · 59 s</small></div>
          <video src="/quipu-demo.mp4" controls muted autoPlay loop playsInline poster="/img/quipu/drawing.jpg" style={{ width: '100%', display: 'block' }} />
        </div>
      </div></section>

      <section className="qs"><div className="wrap">
        <div className="sec-head reveal"><h2>El visor, <em>funcionalidad por funcionalidad</em></h2><p>Todo lo que hace la app que presentamos en la hackatón. Capturas reales.</p></div>
        {FEATURES.map(([img, t, d, cap], i) => (
          <div key={img} className={'qs-row' + (i % 2 ? ' flip' : '')}>
            <div className="qs-text reveal">
              <span className="qs-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
            <figure className="qs-media reveal">
              {img === 'live' ? <LiveViewer id="KH0457" /> : <img src={`/img/quipu/app/${img}.jpg`} alt={t} loading="lazy" />}
              <figcaption className="mono">{cap}</figcaption>
            </figure>
          </div>
        ))}
      </div></section>
    </>
  )
}
