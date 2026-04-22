'use client'

type Props = {
  options: string[]
  counts: Record<number, number>
  total: number
  revealed: boolean
}

const KEYS = ['A', 'B', 'C', 'D']

export default function PollResults({ options, counts, total, revealed }: Props) {
  const maxCount = Math.max(...Object.values(counts), 1)

  return (
    <div className="flex flex-col gap-3 w-full max-w-2xl">
      {options.map((opt, i) => {
        const count = counts[i] || 0
        const pct = total > 0 ? Math.round((count / total) * 100) : 0
        const isWinner = revealed && count === maxCount && total > 0

        return (
          <div
            key={i}
            className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${
              isWinner
                ? 'border-[#C2DF3B] bg-[#f0f7e6]'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-bold flex-shrink-0 ${
              isWinner ? 'bg-[#C2DF3B] text-[#00164F]' : 'bg-gray-100 text-gray-500'
            }`}>
              {KEYS[i]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#00164F]">{opt}</p>
              {revealed && (
                <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isWinner ? 'bg-[#8aac1a]' : 'bg-[#006FFF]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
            </div>
            {revealed && (
              <span className={`font-mono text-sm font-bold flex-shrink-0 ${
                isWinner ? 'text-[#8aac1a]' : 'text-gray-500'
              }`}>
                {pct}%
              </span>
            )}
          </div>
        )
      })}
      {revealed && total > 0 && (
        <p className="text-center text-xs text-gray-400 font-mono mt-1">{total} resposta{total !== 1 ? 's' : ''}</p>
      )}
    </div>
  )
}
