import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { getTestById, publishTest } from '@/api'
import type { Test } from '@/types'
import { useTestWizardStore } from '@/store/testWizardStore'
import { CreationBreadcrumbs } from '@/components/test-creation/CreationBreadcrumbs'
import { TestSummaryCard } from '@/components/test-creation/TestSummaryCard'
import { EditTestModal } from '@/components/test-creation/EditTestModal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

const LIVE_UNTIL_OPTIONS = [
  'Always Available',
  '1 Week',
  '2 Weeks',
  '3 Weeks',
  '1 Month',
  'Custom Duration',
] as const

type LiveUntil = (typeof LIVE_UNTIL_OPTIONS)[number]

export function PreviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const reset = useTestWizardStore((s) => s.reset)
  const setTest = useTestWizardStore((s) => s.setTest)

  const [test, setTestLocal] = useState<Test | null>(null)
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now')
  const [liveUntil, setLiveUntil] = useState<LiveUntil>('Custom Duration')
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')

  useEffect(() => {
    if (!id) return
    const load = async () => {
      setLoading(true)
      try {
        const testData = await getTestById(id)
        setTestLocal(testData)
        setTest(testData)
      } catch {
        alert('Failed to load preview')
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, navigate, setTest])

  const handleConfirm = async () => {
    if (!id) return
    setPublishing(true)
    try {
      await publishTest(id)
      reset()
      navigate('/dashboard')
    } catch {
      alert('Failed to publish test.')
    } finally {
      setPublishing(false)
    }
  }

  if (loading || !test) return <LoadingSpinner label="Loading..." />

  const questionCount = test.total_questions

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <CreationBreadcrumbs test={test} />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-[#1e293b]">Test created</h1>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
            <Check size={14} strokeWidth={3} />
            All {questionCount} Questions done
          </span>
        </div>

        <TestSummaryCard test={test} onEdit={() => setEditOpen(true)} />

        <div className="mt-8">
          <div className="inline-flex rounded-lg border border-[#e8ecf1] bg-[#f8fafc] p-1">
            <button
              type="button"
              onClick={() => setPublishMode('now')}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                publishMode === 'now'
                  ? 'bg-white text-[#1e293b] shadow-sm'
                  : 'text-[#94a3b8]'
              }`}
            >
              Publish Now
            </button>
            <button
              type="button"
              onClick={() => setPublishMode('schedule')}
              className={`rounded-md px-4 py-2 text-sm transition ${
                publishMode === 'schedule'
                  ? 'bg-white font-semibold text-[#1e293b] shadow-sm'
                  : 'text-[#94a3b8]'
              }`}
            >
              Schedule Publish
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-[#e8ecf1] bg-white p-6">
          <h3 className="text-sm font-semibold text-[#1e293b]">Live Until</h3>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Choose how long this test should remain available on the platform.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {LIVE_UNTIL_OPTIONS.map((opt) => (
              <label
                key={opt}
                className="flex cursor-pointer items-center gap-2 text-sm text-[#334155]"
              >
                <input
                  type="radio"
                  name="liveUntil"
                  checked={liveUntil === opt}
                  onChange={() => setLiveUntil(opt)}
                  className="h-4 w-4 text-[#4b8bf4]"
                />
                {opt}
              </label>
            ))}
          </div>
          {liveUntil === 'Custom Duration' && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Input
                label="Select End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#4a5568]">
                  Select End Time
                </label>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#d1d5db] px-3 text-sm outline-none focus:border-[#4b8bf4]"
                >
                  <option value="">Select time</option>
                  {['09:00', '12:00', '15:00', '18:00', '21:00'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          {publishMode === 'schedule' && (
            <p className="mt-4 text-xs text-[#94a3b8]">
              Scheduled publishing is shown in the UI; confirm will publish the
              test immediately via the API.
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 justify-end gap-3 border-t border-[#e8ecf1] bg-white px-6 py-4">
        <Button variant="soft" onClick={() => navigate(`/tests/${id}/questions`)}>
          Cancel
        </Button>
        <Button loading={publishing} onClick={handleConfirm}>
          Confirm
        </Button>
      </div>

      <EditTestModal
        test={test}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={(t) => {
          setTestLocal(t)
          setTest(t)
        }}
      />
    </div>
  )
}
