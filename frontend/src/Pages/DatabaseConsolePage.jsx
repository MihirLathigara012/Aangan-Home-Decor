import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../api/client'
import { useStore } from '../context/useStore'
import {
  PortalWorkspaceLayout,
  RestrictedAccessView,
} from '../Components/PortalShell'
import { AlertBanner, StatCard } from '../Components/ui/Primitives'
import {
  ArrowLeft,
  Database,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'

const GROUP_ORDER = ['Users', 'Interior & AI', 'Products', 'Shopping', 'Paisa']

/**
 * Strictly Admin-Only 20-Collection Database Explorer (/admin/database).
 * Never reachable or sign-in shortcutted for guests, customers, or sellers.
 */
function DatabaseConsolePage() {
  const { user, logout } = useStore()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const [selectedTable, setSelectedTable] = useState('products')
  const [records, setRecords] = useState([])
  const [loadingRecords, setLoadingRecords] = useState(false)

  const isAdmin = user?.role === 'admin'

  const loadSummary = useCallback(async () => {
    if (!isAdmin) return
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await adminApi.getDatabaseSummary()
      setSummary(res)
    } catch (err) {
      setErrorMsg(err.message || 'Could not load database summary.')
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  const loadRecords = useCallback(
    async (collectionName) => {
      if (!isAdmin) {
        setRecords([])
        return
      }
      setLoadingRecords(true)
      try {
        const res = await adminApi.getCollectionRecords(collectionName)
        setRecords(res.records || [])
      } catch (err) {
        setErrorMsg(err.message)
      } finally {
        setLoadingRecords(false)
      }
    },
    [isAdmin]
  )

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true)
        return adminApi.getDatabaseSummary()
      })
      .then((res) => {
        if (active) setSummary(res)
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Could not load database summary.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAdmin])

  useEffect(() => {
    if (!selectedTable || !isAdmin) return undefined
    let active = true
    adminApi
      .getCollectionRecords(selectedTable)
      .then((res) => {
        if (active) setRecords(res.records || [])
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message)
      })
      .finally(() => {
        if (active) setLoadingRecords(false)
      })
    return () => {
      active = false
    }
  }, [selectedTable, isAdmin])

  if (!isAdmin) {
    return (
      <RestrictedAccessView
        title="System Database Restricted"
        message="Database schema inspection and live collection rows are strictly restricted to platform administrators."
        currentRole={user?.role}
        onLogout={user ? logout : undefined}
      />
    )
  }

  const tables = summary?.tables || []
  const totalDocuments = tables.reduce((sum, t) => sum + (t.count || 0), 0)

  const navItems = [
    { id: 'back', label: 'Back to Admin Console', icon: ArrowLeft, to: '/admin' },
    { id: 'database', label: 'System Database', icon: Database },
  ]

  return (
    <PortalWorkspaceLayout
      portalTitle="System Database"
      portalBadge="Admin Only"
      user={user}
      onLogout={logout}
      navItems={navItems}
      activeNavId="database"
      onSelectNav={() => {}}
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
              20-Collection MongoDB Inspector
            </h1>
            <p className="mt-1 text-sm text-[#68594E]">
              Live collection counts, field schemas, and document rows across Aangan&apos;s database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              loadSummary()
              loadRecords(selectedTable)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#2C241E] hover:bg-[#E8DED1]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Live Data</span>
          </button>
        </div>

        <AlertBanner type="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Collections"
            value={summary?.totalTables ?? 20}
            icon={Database}
          />
          <StatCard label="Total Documents" value={totalDocuments} />
          <StatCard
            label="Access Guard"
            value="Admin Verified"
            hint={user.email}
            icon={ShieldCheck}
          />
        </div>

        {loading ? (
          <p className="text-sm text-[#68594E]">Loading schema summary...</p>
        ) : (
          <div className="space-y-8">
            {GROUP_ORDER.map((groupName) => {
              const groupTables = tables.filter((t) => t.group === groupName)
              if (groupTables.length === 0) return null
              return (
                <div key={groupName}>
                  <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                    {groupName} ({groupTables.length})
                  </h2>
                  <div className="mt-3 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {groupTables.map((table) => {
                      const active = selectedTable === table.collection
                      return (
                        <button
                          key={table.collection}
                          type="button"
                          onClick={() => setSelectedTable(table.collection)}
                          className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? 'border-[#5E3C2A] bg-[#E8DED1]'
                              : 'border-[#E3D8CB] bg-[#FBF9F5] hover:border-[#B7855A]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#2C241E]">
                              {table.collection}
                            </span>
                            <span className="rounded-full bg-[#5E3C2A] px-2.5 py-0.5 text-[10px] font-semibold text-[#FBF9F5]">
                              {table.count} row{table.count === 1 ? '' : 's'}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#8A6246]">Model: {table.model}</p>
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {table.fields.map((f) => (
                              <span
                                key={f}
                                className="rounded border border-[#E3D8CB] bg-[#F7F3EC] px-1.5 py-0.5 font-mono text-[10px] text-[#68594E]"
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
            Collection Inspector
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-[#2C241E]">
            Records in <span className="font-mono">{selectedTable}</span>
          </h2>

          {loadingRecords ? (
            <p className="mt-4 text-sm text-[#68594E]">Loading records...</p>
          ) : records.length === 0 ? (
            <p className="mt-4 text-sm text-[#68594E]">
              No records stored in <code>{selectedTable}</code>.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3D8CB] text-[#8A6246]">
                    {Object.keys(records[0])
                      .filter((k) => k !== 'id')
                      .map((col) => (
                        <th
                          key={col}
                          className="whitespace-nowrap px-3 py-2 font-mono font-semibold"
                        >
                          {col}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3D8CB]">
                  {records.map((row) => (
                    <tr key={row._id} className="hover:bg-[#F7F3EC]">
                      {Object.keys(records[0])
                        .filter((k) => k !== 'id')
                        .map((col) => {
                          const val = row[col]
                          const display =
                            val === null || val === undefined
                              ? 'null'
                              : typeof val === 'object'
                                ? JSON.stringify(val)
                                : String(val)
                          return (
                            <td
                              key={col}
                              className="max-w-[240px] truncate whitespace-nowrap px-3 py-2 font-mono text-[#2C241E]"
                              title={display}
                            >
                              {display}
                            </td>
                          )
                        })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PortalWorkspaceLayout>
  )
}

export default DatabaseConsolePage
