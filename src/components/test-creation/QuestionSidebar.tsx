import { Check, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { useState } from 'react'
import { useTestWizardStore } from '@/store/testWizardStore'

export function QuestionSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { currentTest, questionSlots, activeQuestionIndex, setActiveQuestionIndex } =
    useTestWizardStore()

  const total = currentTest?.total_questions ?? (questionSlots.length || 50)

  if (collapsed) {
    return (
      <div className="flex w-10 shrink-0 flex-col border-r border-[#e8ecf1] bg-white">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex h-12 items-center justify-center text-[#94a3b8] hover:text-[#4b8bf4]"
          aria-label="Expand question list"
        >
          <ChevronsRight size={18} />
        </button>
      </div>
    )
  }

  return (
    <aside className="flex w-[200px] shrink-0 flex-col border-r border-[#e8ecf1] bg-white">
      <div className="flex items-center justify-between border-b border-[#e8ecf1] px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-[#1e293b]">Question creation</p>
          <p className="text-xs text-[#94a3b8]">Total Questions · {total}</p>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="text-[#94a3b8] hover:text-[#4b8bf4]"
          aria-label="Collapse"
        >
          <ChevronsLeft size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {Array.from({ length: total }, (_, i) => {
          const slot = questionSlots[i]
          const filled = Boolean(slot?.question?.trim())
          const active = activeQuestionIndex === i
          return (
            <button
              key={i}
              type="button"
              onClick={() => setActiveQuestionIndex(i)}
              className={`mb-1.5 flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                active
                  ? 'border-[#4b8bf4] bg-[#ebf3ff] text-[#4b8bf4]'
                  : filled
                    ? 'border-[#e8ecf1] bg-white text-[#334155]'
                    : 'border-[#e8ecf1] bg-white text-[#94a3b8]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  filled
                    ? 'bg-emerald-500 text-white'
                    : 'border border-[#d1d5db] bg-white'
                }`}
              >
                {filled && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="font-medium">Question {i + 1}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
