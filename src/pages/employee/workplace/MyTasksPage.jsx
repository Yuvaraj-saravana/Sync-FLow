/**
 * SYNC FLOW – My Tasks Page (Step 9)
 * Route: /employee/tasks
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckSquare,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Calendar,
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Bot,
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import WorkplaceNavigation from '../../../components/workplace/WorkplaceNavigation'
import TaskDetailModal from '../../../components/workplace/TaskDetailModal'
import { useWorkplace } from '../../../context/useWorkplace'
import {
  filterTasks,
  sortTasks,
  isTaskOverdue,
} from '../../../services/workplaceTaskService'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../../services/workplaceValidation'

const PRIORITY_BADGE = {
  Critical: 'rose',
  High: 'amber',
  Medium: 'purple',
  Low: 'slate',
}

const STATUS_BADGE = {
  Completed: 'sage',
  'In Progress': 'purple',
  Blocked: 'rose',
  'Not Started': 'slate',
}

export default function MyTasksPage() {
  const { tasks, workplaceSummary, updateTaskProgress } = useWorkplace()

  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortMode, setSortMode] = useState('deadline_asc')
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const filteredAndSorted = useMemo(() => {
    const filtered = filterTasks(tasks, {
      search: searchQuery,
      priority: priorityFilter,
      status: statusFilter,
    })
    return sortTasks(filtered, sortMode)
  }, [tasks, searchQuery, priorityFilter, statusFilter, sortMode])

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  )

  const hasActiveFilters =
    searchQuery.trim() !== '' || priorityFilter !== 'All' || statusFilter !== 'All'

  const handleResetFilters = () => {
    setSearchQuery('')
    setPriorityFilter('All')
    setStatusFilter('All')
    setSortMode('deadline_asc')
  }

  return (
    <PageContainer
      title="My Workplace Tasks"
      subtitle="Track assigned deliverables, update progress status, and manage personal task notes"
      badge={
        <Badge variant="purple" size="md">
          <CheckSquare className="w-3.5 h-3.5" />
          <span>Employee Tasks</span>
        </Badge>
      }
      actions={
        <Link
          to="/employee/mobility/assistant"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 rounded-xl transition-colors"
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Ask Mobility AI</span>
        </Link>
      }
    >
      <WorkplaceNavigation />

      {/* Session-Only & Privacy Notice */}
      <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-purple-900">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Session-Only Workspace &amp; Clear Boundaries:</strong> Task progress and personal notes are stored in browser session memory only. Task assignments, priority, and deadlines are controlled by Team Leaders (coming in a later stage) and are never linked to your private Cycle or Wellness records.
        </p>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 mb-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <Layers className="w-3.5 h-3.5 text-purple-600" />
            <span>Total Assigned</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {workplaceSummary.totalAssigned}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Pending</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {workplaceSummary.pendingCount}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600" />
            <span>In Progress</span>
          </div>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">
            {workplaceSummary.inProgressCount}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Completed</span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            {workplaceSummary.completedCount}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Overdue</span>
          </div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">
            {workplaceSummary.overdueCount}
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs mb-6 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title, project, or assigner..."
            aria-label="Search tasks"
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
            aria-label="Sort tasks"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="deadline_asc">Due Date: Soonest First</option>
            <option value="deadline_desc">Due Date: Latest First</option>
            <option value="priority_desc">Priority: Highest First</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty States vs Task List */}
      {tasks.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">No Assigned Tasks Yet</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Your task list is currently empty. Tasks will appear here once assigned by your Team Leader in a future stage. In the meantime, you can configure your workplace availability preferences.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/employee/settings"
              className="px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors"
            >
              Set Availability Preferences
            </Link>
            <Link
              to="/employee/mobility/assistant"
              className="px-4 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors"
            >
              Open Mobility AI
            </Link>
          </div>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-2xs space-y-3">
          <p className="text-sm font-semibold text-slate-800">No tasks match your current filters.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAndSorted.map((task) => {
            const overdue = isTaskOverdue(task)
            return (
              <div
                key={task.id}
                onClick={() => setSelectedTaskId(task.id)}
                className="bg-white border border-slate-200/80 hover:border-purple-300 rounded-2xl p-5 shadow-2xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={PRIORITY_BADGE[task.priority] || 'slate'} size="sm">
                      {task.priority}
                    </Badge>
                    <Badge variant={STATUS_BADGE[task.status] || 'slate'} size="sm">
                      {task.status}
                    </Badge>
                    {overdue && (
                      <Badge variant="rose" size="sm">Overdue</Badge>
                    )}
                    {task.project && (
                      <span className="text-[11px] font-medium text-slate-500">
                        • {task.project}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className={`w-3.5 h-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`} />
                      Due: {task.dueDate || '—'}
                    </span>
                    <span>• Assigned by: {task.assignedBy || 'Team Leader'}</span>
                    {task.estimatedEffort && <span>• Est: {task.estimatedEffort}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 rounded-xl">
                    <span>Manage</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onUpdateProgress={updateTaskProgress}
        />
      )}
    </PageContainer>
  )
}
