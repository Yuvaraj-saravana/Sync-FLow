/**
 * SYNC FLOW – Create & Assign Task Page (Step 10)
 * Route: /leader/tasks/create
 *
 * Tasks created here are stored in the shared WorkplaceContext and immediately
 * become visible in the assigned employee's `/employee/tasks` page.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'
import { TASK_PRIORITIES } from '../../services/workplaceValidation'
import { getTodayDateString } from '../../utils/dateUtils'

export default function CreateTaskPage() {
  const navigate = useNavigate()
  const { teamMembers, leaderSettings, createTask } = useWorkplace()
  const todayStr = getTodayDateString()

  const [formState, setFormState] = useState({
    title: '',
    description: '',
    assignedToId: teamMembers[0]?.id || '',
    project: leaderSettings?.defaultProjectName || 'Core Platform',
    priority: 'Medium',
    startDate: todayStr,
    dueDate: todayStr,
    estimatedEffort: '',
    leaderInstructions: '',
  })

  const [errors, setErrors] = useState({})
  const [createdTask, setCreatedTask] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    setCreatedTask(null)

    const assignee = teamMembers.find((m) => m.id === formState.assignedToId)
    const res = createTask({
      ...formState,
      assignedToName: assignee?.name || '',
    })

    setIsSubmitting(false)

    if (!res.success) {
      setErrors(res.errors || {})
      return
    }

    setErrors({})
    setCreatedTask(res.task)
    setFormState((prev) => ({
      ...prev,
      title: '',
      description: '',
      estimatedEffort: '',
      leaderInstructions: '',
    }))
  }

  return (
    <PageContainer
      title="Create & Assign Task"
      subtitle="Assign a new deliverable to a team member; updates sync immediately to the employee workspace"
      badge={
        <Badge variant="teal" size="md">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Task Assignment</span>
        </Badge>
      }
      actions={
        <Link
          to="/leader/tasks"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tasks</span>
        </Link>
      }
    >
      <LeaderNavigation />

      <div className="max-w-3xl space-y-6">
        <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-purple-950">
          <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Shared Employee–Leader Task Store:</strong> Tasks assigned to <strong>Elena Rostova</strong> appear immediately in the Employee Portal&apos;s <em>My Tasks</em> and <em>Workplace Calendar</em> pages. Session state resets on page reload.
          </p>
        </div>

        {createdTask && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Task Assigned: &quot;{createdTask.title}&quot; → {createdTask.assignedToName}</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('/leader/tasks/assigned')}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-emerald-200 rounded-lg text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                View Assigned Tasks
              </button>
              <button
                type="button"
                onClick={() => navigate('/employee/tasks')}
                className="px-3 py-1.5 text-xs font-semibold bg-purple-700 text-white rounded-lg hover:bg-purple-800 cursor-pointer"
              >
                Switch to Employee Tasks View
              </button>
            </div>
          </div>
        )}

        {errors.duplicate && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errors.duplicate}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-5">
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Task Title *
            </label>
            <input
              id="task-title"
              type="text"
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Complete Accessibility Audit for Onboarding"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Task Description *
            </label>
            <textarea
              id="task-desc"
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              placeholder="Provide clear scope, deliverable criteria, and context..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-assignee" className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Employee *
              </label>
              <select
                id="task-assignee"
                value={formState.assignedToId}
                onChange={(e) => setFormState((p) => ({ ...p, assignedToId: e.target.value }))}
                className="w-full px-3 py-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="">Select an employee...</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.team} ({m.status})
                  </option>
                ))}
              </select>
              {errors.assignedToId && <p className="text-xs text-rose-600 mt-1">{errors.assignedToId}</p>}
            </div>

            <div>
              <label htmlFor="task-project" className="block text-xs font-semibold text-slate-700 mb-1">
                Project or Team *
              </label>
              <input
                id="task-project"
                type="text"
                value={formState.project}
                onChange={(e) => setFormState((p) => ({ ...p, project: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.project && <p className="text-xs text-rose-600 mt-1">{errors.project}</p>}
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold text-slate-700 mb-1">
                Priority *
              </label>
              <select
                id="task-priority"
                value={formState.priority}
                onChange={(e) => setFormState((p) => ({ ...p, priority: e.target.value }))}
                className="w-full px-3 py-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl"
              >
                {TASK_PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>{pr}</option>
                ))}
              </select>
              {errors.priority && <p className="text-xs text-rose-600 mt-1">{errors.priority}</p>}
            </div>

            <div>
              <label htmlFor="task-effort" className="block text-xs font-semibold text-slate-700 mb-1">
                Estimated Effort (Optional)
              </label>
              <input
                id="task-effort"
                type="text"
                value={formState.estimatedEffort}
                onChange={(e) => setFormState((p) => ({ ...p, estimatedEffort: e.target.value }))}
                placeholder="e.g., 3 hours"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="task-start" className="block text-xs font-semibold text-slate-700 mb-1">
                Start Date *
              </label>
              <input
                id="task-start"
                type="date"
                value={formState.startDate}
                onChange={(e) => setFormState((p) => ({ ...p, startDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.startDate && <p className="text-xs text-rose-600 mt-1">{errors.startDate}</p>}
            </div>

            <div>
              <label htmlFor="task-due" className="block text-xs font-semibold text-slate-700 mb-1">
                Due Date *
              </label>
              <input
                id="task-due"
                type="date"
                value={formState.dueDate}
                onChange={(e) => setFormState((p) => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.dueDate && <p className="text-xs text-rose-600 mt-1">{errors.dueDate}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="task-instructions" className="block text-xs font-semibold text-slate-700 mb-1">
              Leader Instructions / Additional Notes (Optional)
            </label>
            <textarea
              id="task-instructions"
              rows={2}
              value={formState.leaderInstructions}
              onChange={(e) => setFormState((p) => ({ ...p, leaderInstructions: e.target.value }))}
              placeholder="Optional milestones, review links, or collaboration notes..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <Link
              to="/leader/tasks"
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-50 rounded-xl shadow-2xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Assign Task</span>
            </button>
          </div>
        </form>
      </div>
    </PageContainer>
  )
}
