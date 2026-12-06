import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/* Tres agentes en 3D. `active` ilumina al que está trabajando; `burst` lanza paquetes de evidencia
   (azul = entrega, rojo = rechazo, verde = aprobado) entre agentes. */

const POS = { inv: [-3.1, -0.5, 0], aud: [0, 0.55, 0], red: [3.1, -0.5, 0] }
const COL = { inv: 0x7e9cff, aud: 0xc8a96a, red: 0x4fd1a5 }
const NAME = { inv: 'Investigador', aud: 'Auditor', red: 'Redactor' }

function bend(a, b) {
  const [ax, ay, az] = POS[a]
  const [bx, by, bz] = POS[b]
  const back = a === 'aud' && b === 'inv'
  const mid = new THREE.Vector3((ax + bx) / 2, (ay + by) / 2 + (back ? -1.9 : 1.5), 0.9)
  return new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax, ay, az), mid, new THREE.Vector3(bx, by, bz))
}

export default function AgentScene({ active, burst }) {
  const host = useRef(null)
  const api = useRef({})
  const labels = useRef({})

  useEffect(() => {
    const el = host.current
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0.9, 11.5)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const key = new THREE.PointLight(0xffffff, 1.2, 40)
    key.position.set(2, 6, 8)
    scene.add(key)
    const rim = new THREE.PointLight(0x7e9cff, 0.9, 40)
    rim.position.set(-8, -3, 4)
    scene.add(rim)

    /* polvo de fondo */
    const N = 380
    const arr = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 22
      arr[i * 3 + 1] = (Math.random() - 0.5) * 11
      arr[i * 3 + 2] = -Math.random() * 9
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x9fb3e6, size: 0.045, transparent: true, opacity: 0.55 }))
    scene.add(dust)

    /* agentes */
    const agents = {}
    const make = (id, geo, ring) => {
      const g = new THREE.Group()
      g.position.set(...POS[id])
      const mat = new THREE.MeshStandardMaterial({ color: COL[id], emissive: COL[id], emissiveIntensity: 0.25, flatShading: true, roughness: 0.35, metalness: 0.35 })
      const core = new THREE.Mesh(geo, mat)
      g.add(core)
      const shell = new THREE.Mesh(geo.clone().scale(1.45, 1.45, 1.45), new THREE.MeshBasicMaterial({ color: COL[id], wireframe: true, transparent: true, opacity: 0.22 }))
      g.add(shell)
      let halo = null
      if (ring) {
        halo = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.035, 12, 80), new THREE.MeshBasicMaterial({ color: COL[id], transparent: true, opacity: 0.7 }))
        halo.rotation.x = Math.PI / 2.4
        g.add(halo)
      }
      scene.add(g)
      agents[id] = { g, core, shell, halo, mat, base: POS[id][1], k: 1, e: 0.25 }
    }
    make('inv', new THREE.IcosahedronGeometry(0.78, 0), true)
    make('aud', new THREE.OctahedronGeometry(0.95, 0), true)
    make('red', new THREE.DodecahedronGeometry(0.8, 0), true)

    /* paquetes */
    const packets = []
    const spawn = (from, to, color, delay = 0) => {
      const curve = bend(from, to)
      const dots = []
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.17 - i * 0.021, 14, 14), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 - i * 0.15 }))
        m.visible = false
        scene.add(m)
        dots.push(m)
      }
      packets.push({ curve, dots, t: -delay, speed: 0.42 })
    }
    api.current.spawn = spawn

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.position.z = w < 520 ? 15 : 11.5
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const mouse = { x: 0, y: 0 }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    el.addEventListener('pointermove', onMove)

    let raf
    let last = performance.now()
    const v = new THREE.Vector3()
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const time = now / 1000
      const cur = api.current.active
      Object.keys(agents).forEach((id, i) => {
        const a = agents[id]
        const on = cur === id
        a.k += ((on ? 1.28 : 1) - a.k) * 0.08
        a.e += ((on ? 1.05 : 0.22) - a.e) * 0.08
        a.g.scale.setScalar(a.k)
        a.mat.emissiveIntensity = a.e
        a.g.position.y = a.base + Math.sin(time * 1.1 + i * 2) * 0.12
        a.core.rotation.y += dt * (on ? 1.4 : 0.35)
        a.core.rotation.x += dt * 0.2
        a.shell.rotation.y -= dt * 0.25
        a.shell.rotation.z += dt * 0.12
        if (a.halo) {
          a.halo.rotation.z += dt * (on ? 1.6 : 0.4)
          a.halo.material.opacity += ((on ? 0.95 : 0.35) - a.halo.material.opacity) * 0.08
        }
      })
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]
        p.t += dt * p.speed
        p.dots.forEach((d, j) => {
          const t = p.t - j * 0.035
          d.visible = t > 0 && t < 1
          if (d.visible) d.position.copy(p.curve.getPoint(t))
        })
        if (p.t > 1.4) {
          p.dots.forEach((d) => { scene.remove(d); d.geometry.dispose(); d.material.dispose() })
          packets.splice(i, 1)
        }
      }
      dust.rotation.y += dt * 0.012
      dust.position.x = Math.sin(time * 0.2) * 0.3
      camera.position.x += (mouse.x * 1.1 - camera.position.x) * 0.04
      camera.position.y += (0.9 - mouse.y * 0.7 - camera.position.y) * 0.04
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)

      /* etiquetas HTML ancladas a cada agente */
      const w = el.clientWidth
      const h = el.clientHeight
      Object.keys(agents).forEach((id) => {
        const node = labels.current[id]
        if (!node) return
        v.copy(agents[id].g.position)
        v.y -= 1.65
        v.project(camera)
        node.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%, 0)`
        node.style.opacity = cur === id ? 1 : 0.55
      })
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointermove', onMove)
      scene.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.() })
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => { api.current.active = active }, [active])
  useEffect(() => {
    if (!burst) return
    burst.list.forEach(([a, b, c], i) => api.current.spawn?.(a, b, c, i * 0.55))
  }, [burst])

  return (
    <div ref={host} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 360, touchAction: 'pan-y' }}>
      {Object.keys(NAME).map((id) => (
        <div key={id} ref={(n) => { labels.current[id] = n }} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', textAlign: 'center', transition: 'opacity .3s', willChange: 'transform' }}>
          <b style={{ color: '#' + COL[id].toString(16).padStart(6, '0'), fontSize: '.9rem', letterSpacing: '.02em' }}>{NAME[id]}</b>
        </div>
      ))}
    </div>
  )
}
