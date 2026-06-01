interface BadgeProps {
  status: string | null
}

export function StatusBadge({ status }: BadgeProps) {
  const normalized = status ?? 'draft'
  const styles: Record<string, string> = {
    live: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    draft: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    scheduled: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    unpublished: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    expired: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  }
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[normalized] ?? 'bg-slate-100 text-slate-600'}`}
    >
      {normalized}
    </span>
  )
}
