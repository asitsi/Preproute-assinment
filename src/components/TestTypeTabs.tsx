import type { TestType } from '@/types'
import { TEST_TYPES } from '@/utils/format'

interface TestTypeTabsProps {
  value: TestType
  onChange: (type: TestType) => void
}

export function TestTypeTabs({ value, onChange }: TestTypeTabsProps) {
  return (
    <div className="mb-8 flex flex-wrap gap-3">
      {TEST_TYPES.map((tab) => {
        const active = value === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
              active
                ? 'border-[#4b8bf4] bg-white text-[#4b8bf4]'
                : 'border-transparent bg-transparent text-[#94a3b8] hover:text-[#64748b]'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
