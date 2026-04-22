'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '@/lib/supabase'
import { SLIDES } from '@/lib/slides'
import WordCloud from '@/components/WordCloud'
import PollResults from '@/components/PollResults'

const TOTAL = SLIDES.length

export default function PresenterPage() {
  const [slideIndex, setSlideIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [votes, setVotes] = useState<Record<number, number>>({})
  const [voteTotal, setVoteTotal] = useState(0)
  const [words, setWords] = useState<string[]>([])
  const [voteUrl, setVoteUrl] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [participantCount, setParticipantCount] = useState(0)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  useEffect(() => {
    setVoteUrl(`${window.location.origin}/vote`)
  }, [])

  const fetchData = useCallback(async (idx: number) => {
    const slide = SLIDES[idx]
    if (slide.type === 'poll') {
      const res = await fetch(`/api/vote?slide=${idx}`)
      const data = await res.json()
      setVotes(data.counts || {})
      setVoteTotal(data.total || 0)
    } else {
      const res = await fetch(`/api/word?slide=${idx}`)
      const data = await res.json()
      setWords(data.words || [])
    }
  }, [])

  useEffect(() => {
    fetchData(slideIndex)
  }, [slideIndex, fetchData])

  useEffect(() => {
    if (channelRef.current) supabase.removeChannel(channelRef.current)

    const channel = supabase
      .channel('realtime-presenter')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes' }, (payload) => {
        const { slide_index, option_index } = payload.new as { slide_index: number; option_index: number }
        if (slide_index === slideIndex) {
          setVotes(prev => ({ ...prev, [option_index]: (prev[option_index] || 0) + 1 }))
          setVoteTotal(prev => prev + 1)
          setParticipantCount(prev => prev + 1)
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'words' }, (payload) => {
        const { slide_index, word } = payload.new as { slide_index: number; word: string }
        if (slide_index === slideIndex) {
          setWords(prev => [...prev, word])
          setParticipantCount(prev => prev + 1)
        }
      })
      .subscribe()

    channelRef.current = channel
    return () => { supabase.removeChannel(channel) }
  }, [slideIndex])

  const goSlide = async (idx: number) => {
    if (idx < 0 || idx >= TOTAL) return
    setSlideIndex(idx)
    setIsRevealed(false)
    setVotes({})
    setVoteTotal(0)
    setWords([])
    setParticipantCount(0)
    await fetch('/api/session', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slide_index: idx, is_revealed: false }),
    })
    fetchData(idx)
  }

  const handleReveal = async () => {
    setIsRevealed(true)
    await fetch('/api/session', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_revealed: true }),
    })
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goSlide(slideIndex + 1)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goSlide(slideIndex - 1)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [slideIndex])

  const slide = SLIDES[slideIndex]

  return (
    <div className="h-screen flex flex-col overflow-hidden grid-bg">
      {/* topbar */}
      <div className="flex items-center justify-between px-8 py-3 bg-white border-b-2 border-[#006FFF] flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-black text-xl text-[#00164F] tracking-tight">
            meta<span className="text-[#006FFF]">.</span>
          </span>
          <div className="w-px h-6 bg-gray-200" />
          <div className="flex items-center gap-2 border border-[#006FFF] rounded-full px-3 py-1">
            <div className="w-2 h-2 rounded-full bg-[#C2DF3B] animate-pulse" />
            <span className="text-xs font-mono text-[#006FFF] font-medium">Ao vivo</span>
          </div>
          <span className="text-sm text-gray-500 font-medium">Workshop CFO · IA Aplicada à Estratégia · IBEF 2026</span>
        </div>
        <div className="flex items-center gap-3">
          {participantCount > 0 && (
            <div className="flex items-center gap-1.5 bg-[#f0f7e6] border border-[#C2DF3B] rounded-full px-3 py-1">
              <span className="text-xs font-mono font-bold text-[#8aac1a]">{participantCount} resposta{participantCount !== 1 ? 's' : ''}</span>
            </div>
          )}
          <button
            onClick={() => setShowQR(!showQR)}
            className="px-4 py-2 border-2 border-[#006FFF] text-[#006FFF] rounded-lg text-sm font-bold hover:bg-[#e6f0ff] transition-colors"
          >
            {showQR ? 'Ocultar QR' : 'Mostrar QR'}
          </button>
          <button onClick={() => goSlide(slideIndex - 1)} disabled={slideIndex === 0}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-500 hover:border-[#006FFF] hover:text-[#006FFF] disabled:opacity-30 transition-colors">
            ← Anterior
          </button>
          <span className="text-xs font-mono text-gray-400">{slideIndex + 1} / {TOTAL}</span>
          <button onClick={() => goSlide(slideIndex + 1)} disabled={slideIndex === TOTAL - 1}
            className="px-4 py-2 bg-[#006FFF] text-white rounded-lg text-sm font-bold hover:bg-[#00164F] disabled:opacity-30 transition-colors">
            Próxima →
          </button>
        </div>
      </div>

      {/* stage */}
      <div className="flex-1 flex items-center justify-center px-8 py-6 overflow-hidden">
        <div className="w-full max-w-3xl flex flex-col items-center gap-6">

          {/* QR overlay */}
          {showQR && voteUrl && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowQR(false)}>
              <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl" onClick={e => e.stopPropagation()}>
                <QRCodeSVG value={voteUrl} size={220} fgColor="#00164F" />
                <p className="text-sm font-mono text-gray-500">{voteUrl}</p>
                <p className="text-xs text-gray-400">Escaneie para participar no celular</p>
                <button onClick={() => setShowQR(false)} className="text-xs text-gray-400 hover:text-gray-600">Fechar</button>
              </div>
            </div>
          )}

          {/* tag */}
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded text-xs font-mono font-bold ${
              slide.type === 'poll' ? 'bg-[#e6f0ff] text-[#006FFF]' : 'bg-[#f0f7e6] text-[#8aac1a]'
            }`}>
              {slide.type === 'poll' ? 'Múltipla escolha' : 'Nuvem de palavras'}
            </span>
            <span className="text-xs text-gray-400 font-mono">{slide.tag}</span>
          </div>

          {/* pergunta */}
          <h1 className="text-4xl font-black text-[#00164F] text-center leading-tight tracking-tight"
            dangerouslySetInnerHTML={{ __html: slide.question.replace(/(dor|IA|receio|valor|piloto|potencial|obstáculo)/gi, '<em class="text-[#006FFF] not-italic">$1</em>') }} />

          {/* conteúdo */}
          {slide.type === 'poll' && slide.options && (
            <PollResults options={slide.options} counts={votes} total={voteTotal} revealed={isRevealed} />
          )}
          {slide.type === 'cloud' && (
            <div className="w-full">
              <WordCloud words={words} />
            </div>
          )}

          {/* ações */}
          <div className="flex items-center gap-3 mt-2">
            {slide.type === 'poll' && !isRevealed && (
              <button onClick={handleReveal}
                className="px-8 py-3 bg-[#006FFF] text-white rounded-xl text-sm font-bold hover:bg-[#00164F] transition-colors">
                Revelar resultado
              </button>
            )}
            {slide.type === 'poll' && isRevealed && (
              <div className="px-6 py-2.5 bg-[#f0f7e6] border border-[#C2DF3B] rounded-xl text-sm font-bold text-[#8aac1a]">
                Resultado revelado ✓
              </div>
            )}
            {!showQR && voteUrl && (
              <button onClick={() => setShowQR(true)}
                className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:border-[#006FFF] hover:text-[#006FFF] transition-colors">
                Ver QR code
              </button>
            )}
          </div>
        </div>
      </div>

      {/* dots */}
      <div className="flex justify-center gap-1.5 pb-4 flex-shrink-0">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => goSlide(i)}
            className={`rounded-full transition-all duration-300 ${
              i === slideIndex ? 'w-5 h-2 bg-[#006FFF]' : 'w-2 h-2 bg-gray-200'
            }`} />
        ))}
      </div>

      {/* barra inferior */}
      <div className="h-1 flex-shrink-0" style={{ background: 'linear-gradient(90deg,#00164F,#006FFF,#C2DF3B)' }} />
    </div>
  )
}
