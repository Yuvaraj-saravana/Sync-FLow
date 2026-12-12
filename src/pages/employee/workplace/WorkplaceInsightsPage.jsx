/**
 * SYNC FLOW – Workplace Insights Page (Step 9)
 * Route: /employee/insights
 *
 * Computes workload and progress analytics strictly from actual assigned task records.
 * Never fabricates workload scores, historical activity, or cycle/wellness correlations.
 */

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  Info,
  TrendingUp,
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import WorkplaceNavigation from '../../../components/workplace/WorkplaceNavigation'
import { useWorkplace } from '../../../context/useWorkplace'
import {
  groupTasksByPriority,
  groupTasksByStatus,
  calculateCompletionTrends,
} from '../../../services/workplaceAnalytics'

export default function WorkplaceInsightsPage() {
  const { tasks, workplaceSummary } = useWorkplace()

  const priorityGroups = useMemo(() => groupTasksByPriority(tasks), [tasks])
  const statusGroups = useMemo(() => groupTasksByStatus(tasks), [tasks])
  const trends = useMemo(() => calculateCompletionTrends(tasks), [tasks])

  return (
    <PageContainer
      title="Workplace Insights"
      subtitle="Objective task workload, priority distribution, and completion progress based on actual assigned records"
      badge={
        <Badge variant="purple" size="md">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Workload Analytics</span>
        </Badge>
      }
    >
      <WorkplaceNavigation />

      {!workplaceSummary.hasTasks ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">Insufficient Task Data for Insights</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              No tasks are currently assigned. SYNC FLOW never invents workload scores, completion rates, or historical productivity trends. Insights will appear automatically once tasks are assigned and tracked.
            </p>
          </div>
          <Link
            to="/employee/tasks"
            className="inline-block px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors"
          >
            View My Tasks
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                <span>Total Tasks</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{workplaceSummary.totalAssigned}</p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Completed</span>
              </div>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">{workplaceSummary.completedCount}</p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Pending</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{workplaceSummary.pendingCount}</p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
                <span>In Progress</span>
              </div>
              <p className="text-2xl font-extrabold text-purple-700 mt-1">{workplaceSummary.inProgressCount}</p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>Overdue</span>
              </div>
              <p className="text-2xl font-extrabold text-rose-700 mt-1">{workplaceSummary.overdueCount}</p>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <BarChart3 className="w-3.5 h-3.5 text-teal-600" />
                <span>Completion Rate</span>
              </div>
              <p className="text-2xl font-extrabold text-teal-700 mt-1">
                {workplaceSummary.completionPercentage}%
              </p>
            </div>
          </div>

          {/* Groupings by Priority & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Tasks by Priority
              </h2>
              <div className="space-y-3">
                {priorityGroups.map((g) => (
                  <div key={g.priority} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>{g.priority}</span>
                      <span>{g.count} ({g.percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all"
                        style={{ width: `${g.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Tasks by Status
              </h2>
              <div className="space-y-3">
                {statusGroups.map((g) => (
                  <div key={g.status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>{g.status}</span>
                      <span>{g.count} ({g.percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-teal-600 h-2 rounded-full transition-all"
                        style={{ width: `${g.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly Completion Trends (Only when sufficient real records exist) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Weekly Completion Trends</h2>
            {!trends.hasEnoughData ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-center gap-2.5">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{trends.reason}</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {trends.weeks.map((wk) => (
                  <div key={wk.weekKey} className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100">
                    <p className="text-[11px] font-semibold text-purple-700">{wk.label}</p>
                    <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                      {wk.completedCount} completed
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  )
}
