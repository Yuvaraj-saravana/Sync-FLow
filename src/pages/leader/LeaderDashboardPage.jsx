/**
 * SYNC FLOW – Team Leader Dashboard (Step 10)
 * Route: /leader/dashboard
 */

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'
import { getTasksDueThisWeek, isTaskOverdue } from '../../services/workplaceTaskService'

export default function LeaderDashboardPage() {
  const {
    teamMembers,
    teamTasks,
    teamSummary,
    teamWorkload,
  } = useWorkplace()

  const recentAssignments = useMemo(() => teamTasks.slice(0, 4), [teamTasks])
  const approachingDeadlines = useMemo(() => getTasksDueThisWeek(teamTasks).slice(0, 4), [teamTasks])
  const recentlyCompleted = useMemo(
    () => teamTasks.filter((t) => t.status === 'Completed').slice(0, 4),
    [teamTasks]
  )

  return (
    <PageContainer
      title="Team Leadership & Workload Hub"
      subtitle="Monitor team task assignments, upcoming deadlines, and balanced workload using actual task records"
      badge={
        <Badge variant="teal" size="md">
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Team Leader</span>
        </Badge>
      }
      actions={
        <Link
          to="/leader/tasks/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Task</span>
        </Link>
      }
    >
      <LeaderNavigation />

      {/* Privacy & Session-Only Banner */}
      <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-purple-950">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Strict Privacy &amp; Session-Only State:</strong> Team Leader views display workplace task records and explicitly shared availability only. Personal cycle, symptom, nutrition, and fitness data are never accessible here. Session data resets on full page reload.
        </p>
      </div>

      {/* 6 Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <Users className="w-3.5 h-3.5 text-teal-600" />
            <span>Team Members</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{teamMembers.length}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Demo Roster</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <CheckSquare className="w-3.5 h-3.5 text-purple-600" />
            <span>Assigned Tasks</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{teamSummary.totalAssigned}</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Pending</span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{teamSummary.pendingCount}</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600" />
            <span>In Progress</span>
          </div>
          <p className="text-2xl font-extrabold text-purple-700 mt-1">{teamSummary.inProgressCount}</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Completed</span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{teamSummary.completedCount}</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Overdue</span>
          </div>
          <p className="text-2xl font-extrabold text-rose-700 mt-1">{teamSummary.overdueCount}</p>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Link
          to="/leader/tasks/create"
          className="bg-white hover:bg-purple-50/50 border border-slate-200/80 hover:border-purple-300 rounded-2xl p-4 shadow-2xs transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-900">Create Task</p>
            <p className="text-[11px] text-slate-500">Assign to employee</p>
          </div>
          <PlusCircle className="w-5 h-5 text-purple-600" />
        </Link>

        <Link
          to="/leader/team"
          className="bg-white hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-300 rounded-2xl p-4 shadow-2xs transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-900">View Team</p>
            <p className="text-[11px] text-slate-500">{teamMembers.length} members</p>
          </div>
          <Users className="w-5 h-5 text-teal-600" />
        </Link>

        <Link
          to="/leader/tasks/assigned"
          className="bg-white hover:bg-purple-50/50 border border-slate-200/80 hover:border-purple-300 rounded-2xl p-4 shadow-2xs transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-900">Assigned Tasks</p>
            <p className="text-[11px] text-slate-500">{teamSummary.pendingCount} active</p>
          </div>
          <CheckSquare className="w-5 h-5 text-purple-600" />
        </Link>

        <Link
          to="/leader/workload"
          className="bg-white hover:bg-rose-50/40 border border-slate-200/80 hover:border-rose-200 rounded-2xl p-4 shadow-2xs transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-900">View Workload</p>
            <p className="text-[11px] text-slate-500">Task distribution</p>
          </div>
          <Briefcase className="w-5 h-5 text-rose-600" />
        </Link>
      </div>

      {/* Main Dashboard Sections */}
      {!teamSummary.hasTasks ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">No Team Tasks Assigned Yet</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Create and assign your first task to a team member. Assigned tasks immediately appear in the employee&apos;s Workplace module.
            </p>
          </div>
          <Link
            to="/leader/tasks/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create First Task</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Task Assignments */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Recent Task Assignments</h2>
              <Link to="/leader/tasks" className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
                <span>All Tasks</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {recentAssignments.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{t.title}</p>
                    <p className="text-[11px] text-slate-500">
                      Assignee: {t.assignedToName} • Due: {t.dueDate}
                    </p>
                  </div>
                  <Badge variant={isTaskOverdue(t) ? 'rose' : t.status === 'Completed' ? 'sage' : 'purple'} size="sm">
                    {t.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Approaching Deadlines */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Tasks Approaching Deadlines (Next 7 Days)</h2>
              <Link to="/leader/tasks/assigned" className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
                <span>Assigned</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {approachingDeadlines.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No incomplete tasks due in the next 7 days.</p>
            ) : (
              <div className="space-y-2.5">
                {approachingDeadlines.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{t.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.assignedToName} • Due: {t.dueDate}
                      </p>
                    </div>
                    <Badge variant={t.priority === 'Critical' ? 'rose' : 'amber'} size="sm">
                      {t.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Team Workload Overview */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Team Workload Overview</h2>
              <Link to="/leader/workload" className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
                <span>Details</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {teamWorkload.map((w) => (
                <div key={w.memberId} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <p className="font-bold text-slate-800">{w.name}</p>
                    <p className="text-[11px] text-slate-500">{w.team}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900">{w.totalTasks} tasks</span>
                    <p className="text-[11px] text-slate-500">
                      {w.pendingTasks} pending • {w.completedTasks} done
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recently Completed Tasks */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Recently Completed Tasks</h2>
              <Link to="/leader/tasks/completed" className="text-xs font-semibold text-purple-700 hover:underline flex items-center gap-1">
                <span>Completed</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {recentlyCompleted.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No completed tasks recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentlyCompleted.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{t.title}</p>
                      <p className="text-[11px] text-slate-500">Completed by {t.assignedToName}</p>
                    </div>
                    <Badge variant="sage" size="sm">Completed</Badge>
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
