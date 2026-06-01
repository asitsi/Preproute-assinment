import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  FileQuestion,
  Pencil,
  PlayCircle,
  Search,
} from 'lucide-react'
import { getTests } from '@/api'
import type { Test } from '@/types'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatDate, getTestTypeLabel } from '@/utils/format'
import {
  getProgressPercent,
  getQuestionCount,
  isInProgress,
  matchesTrackingFilter,
  type TrackingFilter,
} from '@/utils/testTracking'

const FILTERS: { id: TrackingFilter; label: string }[] = [
  { id: 'all', label: 'All Tests' },
  { id: 'live', label: 'Live' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'draft', label: 'Draft' },
]

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: number
  icon: typeof BarChart3
  accent: string
}) {
  return (
    <div className="rounded-xl border border-[#e8ecf1] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#94a3b8]">{label}</p>
          <p className="mt-1 text-2xl font-bold text-[#1e293b]">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-[#e8ecf1]">
        <div
          className="h-full rounded-full bg-[#4b8bf4] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs font-medium text-[#64748b]">{percent}%</span>
    </div>
  )
}

export function TestTrackingPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<TrackingFilter>('all')

  const loadTests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setTests(await getTests())
    } catch {
      setError('Failed to load test tracking data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTests()
  }, [loadTests])

  const stats = useMemo(() => {
    const live = tests.filter((t) => t.status === 'live').length
    const inProgress = tests.filter(isInProgress).length
    const draft = tests.filter(
      (t) => (t.status ?? 'draft') !== 'live' && !isInProgress(t),
    ).length
    return { total: tests.length, live, inProgress, draft }
  }, [tests])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tests.filter((t) => {
      if (!matchesTrackingFilter(t, filter)) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        getTestTypeLabel(t.type).toLowerCase().includes(q) ||
        (t.status ?? 'draft').toLowerCase().includes(q)
      )
    })
  }, [tests, search, filter])

  const primaryAction = (test: Test) => {
    const status = test.status ?? 'draft'
    const qCount = getQuestionCount(test)

    if (status === 'live') {
      return {
        label: 'View',
        icon: Eye,
        onClick: () => navigate(`/tests/${test.id}/preview`),
      }
    }
    if (qCount === 0) {
      return {
        label: 'Add Questions',
        icon: FileQuestion,
        onClick: () => navigate(`/tests/${test.id}/questions`),
      }
    }
    if (isInProgress(test)) {
      return {
        label: 'Continue',
        icon: PlayCircle,
        onClick: () => navigate(`/tests/${test.id}/questions`),
      }
    }
    if (qCount >= test.total_questions) {
      return {
        label: 'Publish',
        icon: CheckCircle2,
        onClick: () => navigate(`/tests/${test.id}/preview`),
      }
    }
    return {
      label: 'Continue',
      icon: PlayCircle,
      onClick: () => navigate(`/tests/${test.id}/questions`),
    }
  }

  if (loading) return <LoadingSpinner label="Loading test tracking..." />

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e293b]">Test Tracking</h1>
        <p className="mt-1 text-sm text-[#94a3b8]">
          Monitor test status, question progress, and publishing
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tests"
          value={stats.total}
          icon={BarChart3}
          accent="bg-[#ebf3ff] text-[#4b8bf4]"
        />
        <StatCard
          label="Live"
          value={stats.live}
          icon={CheckCircle2}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="Draft"
          value={stats.draft}
          icon={FileQuestion}
          accent="bg-slate-100 text-slate-600"
        />
      </div>

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === id
                  ? 'bg-[#4b8bf4] text-white'
                  : 'border border-[#e8ecf1] bg-white text-[#64748b] hover:bg-[#f8fafc]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative max-w-sm flex-1">
          <Search
            size={16}
            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8]"
          />
          <input
            placeholder="Search by name, subject, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-[#d1d5db] bg-white py-2.5 pr-3 pl-10 text-sm outline-none focus:border-[#4b8bf4] focus:ring-1 focus:ring-[#4b8bf4]"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#e8ecf1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[#e8ecf1] bg-[#f8fafc]">
              <tr>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Test
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Subject
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Type
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Status
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Progress
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Duration
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Created
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-16 text-center text-[#94a3b8]"
                  >
                    No tests match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((test) => {
                  const qCount = getQuestionCount(test)
                  const percent = getProgressPercent(test)
                  const action = primaryAction(test)
                  const ActionIcon = action.icon

                  return (
                    <tr
                      key={test.id}
                      className="border-b border-[#e8ecf1] last:border-0 hover:bg-[#f8fafc]"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-[#1e293b]">{test.name}</p>
                        <p className="text-xs text-[#94a3b8]">
                          {qCount}/{test.total_questions} questions ·{' '}
                          {test.total_marks} marks
                        </p>
                      </td>
                      <td className="px-6 py-4 text-[#64748b]">{test.subject}</td>
                      <td className="px-6 py-4 text-[#64748b]">
                        {getTestTypeLabel(test.type)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <StatusBadge status={test.status} />
                          {isInProgress(test) && (
                            <span className="text-xs text-amber-600">
                              In progress
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <ProgressBar percent={percent} />
                      </td>
                      <td className="px-6 py-4 text-[#64748b]">
                        {test.total_time} min
                      </td>
                      <td className="px-6 py-4 text-[#64748b]">
                        {formatDate(test.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={action.onClick}
                          >
                            <ActionIcon size={14} />
                            {action.label}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/tests/${test.id}/edit`)}
                            title="Edit test settings"
                          >
                            <Pencil size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
