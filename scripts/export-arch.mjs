// Exporta /post/arquitectura (el diagrama recorriendo sus tres casos) a MP4 1920 × 1080, 30 fps.
// Usa un reloj simulado: cada cuadro avanza exactamente 1/30 s, así el video sale fluido aunque la PC sea lenta.
import { chromium } from 'playwright-core'
import ffmpeg from 'ffmpeg-static'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'

const URL = process.argv[2] ?? 'http://localhost:5180/post/arquitectura'
const OUT = process.argv[3] ?? 'exports/arquitectura-agentes.mp4'
const FPS = 30, MAX = 120 * FPS
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
mkdirSync('exports', { recursive: true })

const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
await page.clock.install()
await page.goto(URL, { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50)) // congela el reloj: solo avanza con runFor

const enc = spawn(ffmpeg, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'ignore', 'inherit'] })

let i = 0
for (; i < MAX; i++) {
  await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms }), (i * 1000) / FPS)
  enc.stdin.write(await page.screenshot({ type: 'png' }))
  if (await page.evaluate(() => window.__archDone)) break
  await page.clock.runFor(1000 / FPS)
  if (i % FPS === 0) process.stdout.write(`\r${(i / FPS).toFixed(0)} s`)
}
enc.stdin.end()
await new Promise((r) => enc.on('close', r))
await browser.close()
console.log(`\nListo: ${OUT} · ${(i / FPS).toFixed(1)} s`)
