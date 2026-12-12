/**
 * SYNC FLOW – Team Workload Dashboard (Step 10)
 * Route: /leader/workload
 *
 * Workload is calculated strictly from actual assigned task records.
 * Never infers capacity or performance from cycle, wellness, or biological data.
 */

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, PlusCircle, Info } from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'
import { groupTasksByPriority, groupTasksByStatus } from '../../services/workplaceAnalytics'

export default function LeaderWorkloadPage() {
  const { teamTasks, teamWorkload, teamSummary } = useWorkplace()

  const priorityGroups = useMemo(() => groupTasksByPriority(teamTasks), [teamTasks])
  const statusGroups = useMemo(() => groupTasksByStatus(teamTasks), [teamTasks])

  return (
    <PageContainer
      title="Team Workload & Distribution"
      subtitle="Transparent task allocation across team members based solely on actual workplace records"
      badge={
        <Badge variant="teal" size="md">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Workload Balance</span>
        </Badge>
      }
      actions={
        <Link
          to="/leader/tasks/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Assign Task</span>
        </Link>
      }
    >
      <LeaderNavigation />

      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-slate-600">
        <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Balanced Distribution Principle:</strong> Metrics below reflect actual task counts only—never performance scores or wellness/cycle inferences.
        </p>
      </div>

      {!teamSummary.hasTasks ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-3">
          <Briefcase className="w-8 h-8 text-purple-300 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Insufficient Task Data for Workload Analysis</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Assign tasks to team members to view per-member task distribution, priority breakdown, and status balance.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Per-Member Distribution */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
              Tasks per Team Member
            </h2>
            <div className="space-y-4">
              {teamWorkload.map((w) => {
                const sharePct = teamSummary.totalAssigned > 0
                  ? Math.round((w.totalTasks / teamSummary.totalAssigned) * 100)
                  : 0
                return (
                  <div key={w.memberId} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{w.name}</span>
                        <span className="text-slate-400 ml-2">({w.team})</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-600">
                        <span>Total: <strong>{w.totalTasks}</strong></span>
                        <span>Pending: <strong>{w.pendingTasks}</strong></span>
                        <span>In Progress: <strong>{w.inProgressTasks}</strong></span>
                        <span>Completed: <strong className="text-emerald-700">{w.completedTasks}</strong></span>
                        {w.overdueTasks > 0 && (
                          <span className="text-rose-600 font-bold">Overdue: {w.overdueTasks}</span>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-600 h-2.5 rounded-full transition-all"
                        style={{ width: `${sharePct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Priority & Status Distributions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
                Priority Distribution
              </h2>
              {priorityGroups.map((g) => (
                <div key={g.priority} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{g.priority}</span>
                    <span>{g.count} ({g.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${g.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5">
                Status Distribution
              </h2>
              {statusGroups.map((g) => (
                <div key={g.status} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{g.status}</span>
                    <span>{g.count} ({g.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${g.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
