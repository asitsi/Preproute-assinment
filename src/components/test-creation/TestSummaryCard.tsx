import { BookOpen, Clock, FileQuestion, Pencil, Trophy } from 'lucide-react'
import { getTestTypeLabel } from '@/utils/format'
import type { Test } from '@/types'

interface TestSummaryCardProps {
  test: Test
  onEdit?: () => void
}

export function TestSummaryCard({ test, onEdit }: TestSummaryCardProps) {
  return (
    <div className="relative rounded-lg border border-[#e8ecf1] bg-white p-5">
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-[#4b8bf4] hover:bg-[#ebf3ff]"
          aria-label="Edit test"
        >
          <Pencil size={18} />
        </button>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-[#1e3a5f] px-2.5 py-1 text-xs font-semibold text-white">
          {getTestTypeLabel(test.type)}
        </span>
        <span className="flex items-center gap-1 text-sm font-semibold text-[#1e293b]">
          <BookOpen size={16} className="text-[#64748b]" />
          {test.name}
        </span>
        <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium capitalize text-emerald-700">
          {test.difficulty}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-6 text-sm">
        <div>
          <span className="text-[#94a3b8]">Subject · </span>
          <span className="font-medium text-[#4b8bf4]">{test.subject}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#94a3b8]">Topic ·</span>
          {test.topics.map((t) => (
            <span
              key={t}
              className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-800"
            >
              {t}
            </span>
          ))}
        </div>
        {test.sub_topics.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#94a3b8]">Sub Topic ·</span>
            {test.sub_topics.map((s) => (
              <span
                key={s}
                className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs text-amber-800"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-6 text-sm text-[#64748b]">
        <span className="flex items-center gap-1.5">
          <Clock size={16} />
          {test.total_time} Min
        </span>
        <span className="flex items-center gap-1.5">
          <FileQuestion size={16} />
          {test.total_questions} Q&apos;s
        </span>
        <span className="flex items-center gap-1.5">
          <Trophy size={16} />
          {test.total_marks} Marks
        </span>
      </div>
    </div>
  )
}
