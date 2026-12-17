"use client"

import { useEffect, useRef, useState } from "react"
import { animate, AnimatePresence, motion } from "framer-motion"
import { BrandLogo } from "@/components/brand-logo"
import { EASE } from "@/lib/motion"
import { FRAG, VERT } from "./shader"
import { INTRO_EVENT, INTRO_KEY, introFinished } from "./use-intro"

// Timings from the Casa Tori loader (docs/redesign-study/01-intro-hero.md).
const MIN_MS = 1800
const FAILSAFE_MS = 6000
const WORDS = ["Merhaba", "Hello", "Bonjour", "Hola", "Hallo", "こんにちは"]
const PAPER = [0.949, 0.922, 0.882] // #F2EBE1
const INK = [0.227, 0.196, 0.169] // #3A322B

type GL = { gl: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null> }

function setupGL(canvas: HTMLCanvasElement): GL | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = sh(gl.VERTEX_SHADER, VERT)
  const fs = sh(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.bindAttribLocation(prog, 0, "p")
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW) // one full-screen triangle
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u: GL["u"] = {}
  for (const k of ["uRes", "uTime", "uInk", "uExit", "uDrops", "uPaper", "uInkCol"]) u[k] = gl.getUniformLocation(prog, k)
  gl.uniform3fv(u.uPaper, PAPER)
  gl.uniform3fv(u.uInkCol, INK)
  return { gl, u }
}

export function IntroLoader() {
  const [mounted, setMounted] = useState(true)
  const [word, setWord] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const html = document.documentElement
    let seen = true
    try {
      seen = !!sessionStorage.getItem(INTRO_KEY)
      sessionStorage.setItem(INTRO_KEY, "1")
    } catch {}
    if (introFinished() || seen) {
      // Safety net if the head gate did not run: unlock and let the page enter.
      if (!introFinished()) {
        html.dataset.intro = "skip"
        window.dispatchEvent(new Event(INTRO_EVENT))
      }
      return setMounted(false)
    }

    const started = performance.now()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const stops: Array<() => void> = []
    const timers: ReturnType<typeof setTimeout>[] = []
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))
    const run = (c: { stop: () => void }) => stops.push(() => c.stop())

    const finishPage = () => {
      html.dataset.intro = "done"
      window.dispatchEvent(new Event(INTRO_EVENT))
    }

    // Wait for fonts + window load + the minimum time; failsafe at 9s.
    const loaded = new Promise<void>((res) =>
      document.readyState === "complete" ? res() : window.addEventListener("load", () => res(), { once: true }),
    )
    const whenReady = (fn: () => void) => {
      let fired = false
      const go = () => !fired && ((fired = true), fn())
      Promise.all([document.fonts.ready, loaded]).then(() =>
        later(Math.max(0, MIN_MS - (performance.now() - started)), go),
      )
      later(FAILSAFE_MS, go)
    }

    // Reduced motion: logo shows, then a plain fade.
    if (reduce) {
      if (logoRef.current) logoRef.current.style.cssText = "opacity:1"
      whenReady(() => {
        finishPage()
        run(animate(rootRef.current!, { opacity: 0 }, { duration: 0.6, onComplete: () => setMounted(false) }))
      })
      return () => {
        stops.forEach((s) => s())
        timers.forEach(clearTimeout)
      }
    }

    const canvas = canvasRef.current!
    const g = setupGL(canvas)
    if (g) rootRef.current!.classList.add("is-gl")
    else canvas.style.display = "none"

    let w = 0,
      h = 0,
      dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      g?.gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener("resize", resize, { passive: true })

    // Drops (in CSS px; converted to device px when drawn). Max 8 live, oldest out.
    let clock = 0
    const drops: { x: number; y: number; t: number; a: number }[] = []
    const drop = (x: number, y: number, a: number) => {
      drops.push({ x, y, t: clock, a })
      if (drops.length > 8) drops.shift()
    }
    let lastMoveDrop = 0
    const onMove = (e: PointerEvent) => {
      if (clock - lastMoveDrop < 0.12) return
      lastMoveDrop = clock
      drop(e.clientX, e.clientY, 0.55)
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    const state = { ink: 0, exit: 0 }
    const buf = new Float32Array(32)
    let raf = 0,
      last = 0
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
      last = now
      clock += dt
      if (g) {
        const { gl, u } = g
        for (let i = 0; i < 8; i++) {
          const d = drops[i]
          buf.set(d ? [d.x * dpr, d.y * dpr, d.t, d.a] : [0, 0, 0, 0], i * 4)
        }
        gl.uniform2f(u.uRes, canvas.width, canvas.height)
        gl.uniform1f(u.uTime, clock)
        gl.uniform1f(u.uInk, state.ink)
        gl.uniform1f(u.uExit, state.exit)
        gl.uniform4fv(u.uDrops, buf)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // Entrance
    run(animate(logoRef.current!, { opacity: [0, 1], scale: [0.97, 1], filter: ["blur(8px)", "blur(0px)"] }, { duration: 1.1, ease: EASE.outPower2, delay: 0.25 }))
    run(animate(state, { ink: 1 }, { duration: 1.8, ease: "easeOut", delay: 0.15 }))
    later(200, () => drop(w / 2, h / 2, 1))
    later(800, () => drop(w / 2 + 60, h / 2 - 30, 0.45))
    later(600, () => setWord(0))
    const fill = (v: number) => fillRef.current && (fillRef.current.style.width = `${v}%`)
    const bar = { v: 0 }
    run(animate(bar, { v: 88 }, { duration: 1.7, ease: EASE.outPower2, delay: 0.1, onUpdate: () => fill(bar.v) }))

    // Exit: bar to 100, last drop, logo blurs out, paper dissolves from the center.
    const cleanup = () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("resize", resize)
      g?.gl.getExtension("WEBGL_lose_context")?.loseContext()
      setMounted(false)
    }
    whenReady(() => {
      stops.forEach((s) => s())
      run(
        animate(bar, { v: 100 }, {
          duration: 0.35,
          ease: EASE.outPower2,
          onUpdate: () => fill(bar.v),
          onComplete: () => {
            drop(w / 2, h / 2, 1.1)
            setWord(-1)
            run(animate(logoRef.current!, { opacity: 0, scale: 1.04, filter: "blur(6px)" }, { duration: 0.7, ease: EASE.inPower2 }))
            run(animate(barRef.current!, { opacity: 0 }, { duration: 0.4 }))
            later(350, finishPage) // the page starts entering while the water opens
            if (g) run(animate(state, { exit: 1 }, { duration: 1.1, ease: EASE.inOutPower2, delay: 0.1, onComplete: cleanup }))
            else run(animate(rootRef.current!, { opacity: 0 }, { duration: 1, ease: EASE.inOutPower2, delay: 0.25, onComplete: cleanup }))
          },
        }),
      )
    })

    return () => {
      stops.forEach((s) => s())
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("resize", resize)
    }
  }, [])

  // Greeting words: in 0.55s, hold 1s, out 0.55s, then the next.
  useEffect(() => {
    if (word < 0) return
    const t = setTimeout(() => setWord((i) => (i < 0 ? i : (i + 1) % WORDS.length)), 2100)
    return () => clearTimeout(t)
  }, [word])

  if (!mounted) return null
  return (
    <div ref={rootRef} className="intro" aria-hidden>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center text-ink">
        <div ref={logoRef} style={{ opacity: 0 }}>
          <BrandLogo className="h-[min(150px,22vh)] w-auto" />
        </div>
        <div className="mt-7 h-4 text-[10px] uppercase tracking-[0.28em] text-ink/60">
          <AnimatePresence mode="wait">
            {word >= 0 && (
              <motion.span
                key={word}
                className="block"
                initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease: EASE.outPower2 } }}
                exit={{ opacity: 0, y: -5, filter: "blur(3px)", transition: { duration: 0.55, ease: EASE.inPower2 } }}
              >
                {WORDS[word]}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div ref={barRef} className="absolute bottom-9 left-1/2 z-[3] h-px w-[min(420px,72vw)] -translate-x-1/2 bg-ink/10">
        <div ref={fillRef} className="h-full w-0 bg-ink/60" />
      </div>
    </div>
  )
}
