'use client'
import { useEffect, useState, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { SLIDES } from '@/lib/slides'

const KEYS = ['A', 'B', 'C', 'D']

type State = 'waiting' | 'voting' | 'voted'

export default function VotePage() {
  const [slideIndex, setSlideIndex] = useState(0)
  const [state, setState] = useState<State>('waiting')
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [wordInput, setWordInput] = useState('')
  const [submittedWord, setSubmittedWord] = useState('')
  const [loading, setLoading] = useState(false)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  const fetchSession = useCallback(async () => {
    const res = await fetch('/api/session')
    const data = await res.json()
    if (data && typeof data.slide_index === 'number') {
      setSlideIndex(data.slide_index)
      setState('voting')
    }
  }, [])

  useEffect(() => {
    fetchSession()
  }, [fetchSession])

  useEffect(() => {
    if (channelRef.current) supabase.removeChannel(channelRef.current)

    const channel = supabase
      .channel('realtime-vote')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'session' }, (payload) => {
        const newIdx = payload.new.slide_index as number
        if (newIdx !== slideIndex) {
          setSlideIndex(newIdx)
          setState('voting')
          setSelectedOption(null)
          setWordInput('')
          setSubmittedWord('')
        }
      })
      .subscribe()

    channelRef.current = channel
    return () => { supabase.removeChannel(channel) }
  }, [slideIndex])

  const handleVote = async (optionIndex: number) => {
    if (state === 'voted' || loading) return
    setLoading(true)
    setSelectedOption(optionIndex)
    const res = await fetch('/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slide_index: slideIndex, option_index: optionIndex }),
    })
    if (res.ok) setState('voted')
    setLoading(false)
  }

  const handleWord = async () => {
    const w = wordInput.trim()
    if (!w || loading) return
    setLoading(true)
    const res = await fetch('/api/word', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slide_index: slideIndex, word: w }),
    })
    if (res.ok) {
      setSubmittedWord(w)
      setState('voted')
      setWordInput('')
    }
    setLoading(false)
  }

  const slide = SLIDES[slideIndex]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f4f6fb' }}>
      {/* header */}
      <div className="px-5 py-4 bg-white border-b-2 border-[#006FFF]">
        <div className="flex items-center gap-2">
          <span className="font-black text-lg text-[#00164F]">
            meta<span className="text-[#006FFF]">.</span>
          </span>
          <div className="w-px h-4 bg-gray-200" />
          <span className="text-xs text-gray-500 font-medium">Workshop CFO · IBEF 2026</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col px-5 py-6 gap-5">

        {/* tag */}
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
            slide.type === 'poll' ? 'bg-[#e6f0ff] text-[#006FFF]' : 'bg-[#f0f7e6] text-[#8aac1a]'
          }`}>
            {slide.type === 'poll' ? 'Enquete' : 'Palavra'}
          </span>
          <span className="text-xs text-gray-400">{slideIndex + 1} de {SLIDES.length}</span>
        </div>

        {/* pergunta */}
        <h2 className="text-2xl font-black text-[#00164F] leading-tight tracking-tight">
          {slide.question}
        </h2>

        {/* POLL */}
        {slide.type === 'poll' && slide.options && (
          <div className="flex flex-col gap-3 flex-1">
            {state !== 'voted' ? (
              slide.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleVote(i)}
                  disabled={loading}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all active:scale-98 ${
                    selectedOption === i
                      ? 'border-[#006FFF] bg-[#e6f0ff]'
                      : 'border-gray-200 bg-white hover:border-[#006FFF]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-bold flex-shrink-0 ${
                    selectedOption === i ? 'bg-[#006FFF] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {KEYS[i]}
                  </div>
                  <span className="text-sm font-semibold text-[#00164F]">{opt}</span>
                </button>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 py-8">
                <div className="w-16 h-16 rounded-full bg-[#f0f7e6] border-2 border-[#C2DF3B] flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <p className="text-lg font-bold text-[#00164F] text-center">Resposta registrada!</p>
                {selectedOption !== null && (
                  <div className="bg-white border border-gray-200 rounded-xl p-4 w-full">
                    <p className="text-xs text-gray-400 font-mono mb-1">Sua resposta</p>
                    <p className="text-sm font-semibold text-[#006FFF]">
                      {KEYS[selectedOption]}) {slide.options[selectedOption]}
                    </p>
                  </div>
                )}
                <p className="text-sm text-gray-400 text-center">Aguarde a próxima pergunta no telão</p>
              </div>
            )}
          </div>
        )}

        {/* CLOUD */}
        {slide.type === 'cloud' && (
          <div className="flex-1 flex flex-col gap-4">
            {state !== 'voted' ? (
              <>
                <p className="text-sm text-gray-500">Digite <strong>uma palavra</strong> que representa sua resposta</p>
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={wordInput}
                    onChange={e => setWordInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleWord() }}
                    placeholder="ex: planilha, prazo, conciliação..."
                    maxLength={30}
                    className="w-full px-4 py-3.5 bg-white border-2 border-gray-200 rounded-xl text-base text-[#00164F] font-semibold outline-none focus:border-[#006FFF] transition-colors"
                    autoFocus
                  />
                  <button
                    onClick={handleWord}
                    disabled={!wordInput.trim() || loading}
                    className="w-full py-3.5 bg-[#006FFF] text-white rounded-xl text-base font-bold disabled:opacity-40 active:bg-[#00164F] transition-colors"
                  >
                    {loading ? 'Enviando...' : 'Enviar palavra'}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 py-8">
                <div className="w-16 h-16 rounded-full bg-[#f0f7e6] border-2 border-[#C2DF3B] flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <p className="text-lg font-bold text-[#00164F] text-center">Palavra registrada!</p>
                <div className="bg-white border border-gray-200 rounded-xl p-4 w-full text-center">
                  <p className="text-xs text-gray-400 font-mono mb-1">Sua palavra</p>
                  <p className="text-2xl font-black text-[#006FFF]">{submittedWord}</p>
                </div>
                <p className="text-sm text-gray-400 text-center">Ela já aparece na nuvem no telão</p>
                <p className="text-sm text-gray-400 text-center">Aguarde a próxima pergunta</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* barra inferior */}
      <div className="h-1" style={{ background: 'linear-gradient(90deg,#00164F,#006FFF,#C2DF3B)' }} />
    </div>
  )
}
