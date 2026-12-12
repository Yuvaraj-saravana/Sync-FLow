/**
 * SYNC FLOW – Parameterized Team Leader Task Management List (Step 10)
 *
 * Powers:
 * - /leader/tasks (mode = 'all')
 * - /leader/tasks/assigned (mode = 'assigned')
 * - /leader/tasks/completed (mode = 'completed')
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckSquare,
  Search,
  PlusCircle,
  Calendar,
  RotateCcw,
  ChevronRight,
  User,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import LeaderTaskModal from '../../components/leader/LeaderTaskModal'
import { useWorkplace } from '../../context/useWorkplace'
import { filterTasks, sortTasks, isTaskOverdue } from '../../services/workplaceTaskService'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../services/workplaceValidation'

const MODE_META = {
  all: {
    title: 'All Team Tasks',
    subtitle: 'Full overview of every task created and managed across your team',
    badge: 'All Tasks',
    emptyTitle: 'No Team Tasks Found',
    emptyDesc: 'Create and assign a task to start tracking team deliverables.',
  },
  assigned: {
    title: 'Active Assigned Tasks',
    subtitle: 'Monitor in-progress, not-started, and blocked tasks currently assigned to employees',
    badge: 'Active Queue',
    emptyTitle: 'No Active Assigned Tasks',
    emptyDesc: 'All assigned tasks are either completed or none have been created yet.',
  },
  completed: {
    title: 'Completed Team Tasks',
    subtitle: 'Audit completed deliverables, completion timestamps, and employee notes',
    badge: 'Completed',
    emptyTitle: 'No Completed Tasks Yet',
    emptyDesc: 'Completed tasks will appear here once team members mark deliverables as Completed.',
  },
}

const PRIORITY_BADGE = { Critical: 'rose', High: 'amber', Medium: 'purple', Low: 'slate' }
const STATUS_BADGE = { Completed: 'sage', 'In Progress': 'purple', Blocked: 'rose', 'Not Started': 'slate' }

export default function LeaderTasksListPage({ mode = 'all' }) {
  const { teamTasks, teamMembers, updateLeaderTask, deleteTask } = useWorkplace()
  const meta = MODE_META[mode] || MODE_META.all

  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [employeeFilter, setEmployeeFilter] = useState('All')
  const [sortMode, setSortMode] = useState('deadline_asc')
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const baseTasks = useMemo(() => {
    if (mode === 'completed') return teamTasks.filter((t) => t.status === 'Completed')
    if (mode === 'assigned') return teamTasks.filter((t) => t.status !== 'Completed')
    return teamTasks
  }, [teamTasks, mode])

  const filteredTasks = useMemo(() => {
    let list = filterTasks(baseTasks, {
      search: searchQuery,
      priority: priorityFilter,
      status: mode === 'completed' ? 'Completed' : statusFilter,
    })
    if (employeeFilter !== 'All') {
      list = list.filter((t) => t.assignedToId === employeeFilter)
    }
    return sortTasks(list, sortMode)
  }, [baseTasks, searchQuery, priorityFilter, statusFilter, employeeFilter, sortMode, mode])

  const selectedTask = useMemo(
    () => teamTasks.find((t) => t.id === selectedTaskId) || null,
    [teamTasks, selectedTaskId]
  )

  const handleReset = () => {
    setSearchQuery('')
    setPriorityFilter('All')
    setStatusFilter('All')
    setEmployeeFilter('All')
    setSortMode('deadline_asc')
  }

  return (
    <PageContainer
      title={meta.title}
      subtitle={meta.subtitle}
      badge={
        <Badge variant="teal" size="md">
          <CheckSquare className="w-3.5 h-3.5" />
          <span>{meta.badge}</span>
        </Badge>
      }
      actions={
        <Link
          to="/leader/tasks/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Task</span>
        </Link>
      }
    >
      <LeaderNavigation />

      {/* Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs mb-6 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by task title, project, or assignee..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
            aria-label="Filter by employee"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="All">All Employees</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {mode !== 'completed' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
            aria-label="Sort tasks"
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="deadline_asc">Due Date: Soonest</option>
            <option value="deadline_desc">Due Date: Latest</option>
            <option value="priority_desc">Priority: Highest</option>
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Empty or List */}
      {baseTasks.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-3">
          <CheckSquare className="w-8 h-8 text-purple-300 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">{meta.emptyTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">{meta.emptyDesc}</p>
          <Link
            to="/leader/tasks/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Task</span>
          </Link>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-sm text-slate-500">
          No tasks match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const overdue = isTaskOverdue(task)
            return (
              <div
                key={task.id}
                onClick={() => setSelectedTaskId(task.id)}
                className="bg-white border border-slate-200/80 hover:border-purple-300 rounded-2xl p-5 shadow-2xs cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={PRIORITY_BADGE[task.priority] || 'slate'} size="sm">{task.priority}</Badge>
                    <Badge variant={STATUS_BADGE[task.status] || 'slate'} size="sm">{task.status}</Badge>
                    {overdue && <Badge variant="rose" size="sm">Overdue</Badge>}
                    {task.project && <span className="text-[11px] text-slate-500">• {task.project}</span>}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{task.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-purple-600" />
                      {task.assignedToName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className={`w-3.5 h-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`} />
                      Due: {task.dueDate}
                    </span>
                    {task.completedAt && (
                      <span>• Completed: {new Date(task.completedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 rounded-xl shrink-0 self-end sm:self-center">
                  <span>Edit / Manage</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            )
          })}
        </div>
      )}

      {selectedTask && (
        <LeaderTaskModal
          task={selectedTask}
          teamMembers={teamMembers}
          onClose={() => setSelectedTaskId(null)}
          onSaveEdit={updateLeaderTask}
          onDeleteTask={deleteTask}
        />
      )}
    </PageContainer>
  )
}
