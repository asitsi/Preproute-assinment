import { getTestTypeLabel } from '@/utils/format'
import type { Test } from '@/types'

interface CreationBreadcrumbsProps {
  test: Test
  action?: React.ReactNode
}

export function CreationBreadcrumbs({ test, action }: CreationBreadcrumbsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ecf1] bg-white px-6 py-3">
      <p className="text-sm text-[#94a3b8]">
        <span>Test Creation</span>
        <span className="mx-2">/</span>
        <span>Create Test</span>
        <span className="mx-2">/</span>
        <span className="text-[#64748b]">{getTestTypeLabel(test.type)}</span>
      </p>
      {action}
    </div>
  )
}
