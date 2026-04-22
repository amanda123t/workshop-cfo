'use client'
import { useEffect, useRef } from 'react'

const COLORS = ['#006FFF', '#00164F', '#1a7a3c', '#b36a00', '#8aac1a', '#0052cc', '#334466', '#005cb3']

type Props = { words: string[] }

export default function WordCloud({ words }: Props) {
  const canvasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = canvasRef.current
    if (!container) return
    container.innerHTML = ''

    const freq: Record<string, number> = {}
    words.forEach(w => { freq[w] = (freq[w] || 0) + 1 })
    const entries = Object.entries(freq).sort((a, b) => b[1] - a[1])
    if (!entries.length) return

    const maxF = entries[0][1]
    const cw = container.offsetWidth || 700
    const ch = container.offsetHeight || 280
    const placed: { x: number; y: number; w: number; h: number }[] = []

    entries.forEach(([word, count], idx) => {
      const sz = Math.round(14 + (count / maxF) * 38)
      const el = document.createElement('span')
      el.textContent = count > 1 ? `${word} (${count})` : word
      el.style.cssText = `
        position:absolute;font-family:'Noto Sans',sans-serif;font-weight:900;
        font-size:${sz}px;color:${COLORS[idx % COLORS.length]};
        line-height:1;cursor:default;user-select:none;transition:transform 0.3s;
      `
      el.onmouseenter = () => { el.style.transform = 'scale(1.1)' }
      el.onmouseleave = () => { el.style.transform = 'scale(1)' }
      container.appendChild(el)

      const w2 = el.offsetWidth, h2 = el.offsetHeight
      let ok = false
      for (let a = 0; a < 150; a++) {
        const ang = (a / 150) * Math.PI * 8, rad = a * 3
        const cx = cw / 2 + Math.cos(ang) * rad - w2 / 2
        const cy = ch / 2 + Math.sin(ang) * rad - h2 / 2
        const x = Math.max(4, Math.min(cw - w2 - 4, cx))
        const y = Math.max(4, Math.min(ch - h2 - 4, cy))
        const overlaps = placed.some(p => !(x > p.x + p.w || x + w2 < p.x || y > p.y + p.h || y + h2 < p.y))
        if (!overlaps) {
          el.style.left = `${x}px`; el.style.top = `${y}px`
          placed.push({ x, y, w: w2, h: h2 }); ok = true; break
        }
      }
      if (!ok) {
        el.style.left = `${Math.random() * (cw - w2 - 8) + 4}px`
        el.style.top = `${Math.random() * (ch - h2 - 8) + 4}px`
      }
    })
  }, [words])

  if (!words.length) {
    return (
      <div className="w-full h-64 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center">
        <p className="text-gray-400 font-mono text-sm">Aguardando respostas...</p>
      </div>
    )
  }

  return (
    <div
      ref={canvasRef}
      className="w-full h-64 relative bg-white border border-gray-200 rounded-2xl overflow-hidden"
    />
  )
}
