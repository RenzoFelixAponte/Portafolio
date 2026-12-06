// Exporta la animación de /post/agentes a un MP4 listo para LinkedIn (1080 × 1350, 30 fps, H.264).
// Uso: con el servidor de desarrollo encendido →  node scripts/export-post.mjs [url] [salida.mp4]
// Captura cuadro por cuadro moviendo la animación a tiempos exactos, así el video sale nítido y sin saltos.
import { chromium } from 'playwright-core'
import ffmpeg from 'ffmpeg-static'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

const URL = process.argv[2] ?? 'http://localhost:5180/post/agentes?clean'
const OUT = process.argv[3] ?? 'agentes-que-se-revisan.mp4'
const FPS = 30
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)

const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 })
await page.goto(URL, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForFunction(() => window.__post)
const duration = await page.evaluate(() => window.__post.duration)
const frames = Math.ceil(duration * FPS)
console.log(`Duración ${duration.toFixed(1)} s · ${frames} cuadros`)

const enc = spawn(ffmpeg, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'ignore', 'inherit'] })

const stage = page.locator('.pp-stage')
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.__post.seek(t), i / FPS)
  enc.stdin.write(await stage.screenshot({ type: 'png' }))
  if (i % FPS === 0) process.stdout.write(`\r${Math.round((i / frames) * 100)} %`)
}
enc.stdin.end()
await new Promise((r) => enc.on('close', r))
await browser.close()
console.log(`\nListo: ${OUT}`)
