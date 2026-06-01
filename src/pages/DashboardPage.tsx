import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { deleteTest, getTests } from '@/api'
import type { Test } from '@/types'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatDate, getTestTypeLabel } from '@/utils/format'

export function DashboardPage() {
  const navigate = useNavigate()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const loadTests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getTests()
      setTests(data)
    } catch {
      setError('Failed to load tests. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTests()
  }, [loadTests])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return tests
    return tests.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.status ?? 'draft').toLowerCase().includes(q),
    )
  }, [tests, search])

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await deleteTest(id)
      setTests((prev) => prev.filter((t) => t.id !== id))
    } catch {
      alert('Failed to delete test.')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) return <LoadingSpinner label="Loading tests..." />

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1e293b]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#94a3b8]">
            Overview of all your tests
          </p>
        </div>
        <Button onClick={() => navigate('/tests/new')}>
          <Plus size={18} />
          Create New Test
        </Button>
      </div>

      <div className="mb-5 relative max-w-sm">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
        />
        <input
          placeholder="Search tests..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-[#d1d5db] bg-white py-2.5 pr-3 pl-10 text-sm outline-none focus:border-[#4b8bf4] focus:ring-1 focus:ring-[#4b8bf4]"
        />
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#e8ecf1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[#e8ecf1] bg-[#f8fafc]">
              <tr>
                <th className="px-6 py-3.5 text-xs font-semibold text-[#64748b] uppercase">
                  Test Name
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
                  <td colSpan={6} className="px-6 py-16 text-center text-[#94a3b8]">
                    No tests found. Create your first test!
                  </td>
                </tr>
              ) : (
                filtered.map((test) => (
                  <tr
                    key={test.id}
                    className="border-b border-[#e8ecf1] last:border-0 hover:bg-[#f8fafc]"
                  >
                    <td className="px-6 py-4 font-medium text-[#1e293b]">
                      {test.name}
                    </td>
                    <td className="px-6 py-4 text-[#64748b]">{test.subject}</td>
                    <td className="px-6 py-4 text-[#64748b]">
                      {getTestTypeLabel(test.type)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={test.status} />
                    </td>
                    <td className="px-6 py-4 text-[#64748b]">
                      {formatDate(test.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/tests/${test.id}/preview`)}
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/tests/${test.id}/edit`)}
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(test.id, test.name)}
                          loading={deletingId === test.id}
                          className="!text-red-500 hover:!bg-red-50"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
