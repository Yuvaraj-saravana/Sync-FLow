import { useState } from 'react'
import {
  X,
  Save,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  History,
  FileText,
} from 'lucide-react'
import Badge from '../common/Badge'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../services/workplaceValidation'
import { isTaskOverdue } from '../../services/workplaceTaskService'

export default function LeaderTaskModal({
  task,
  teamMembers = [],
  onClose,
  onSaveEdit,
  onDeleteTask,
}) {
  const [formState, setFormState] = useState(() => ({
    title: task?.title || '',
    description: task?.description || '',
    assignedToId: task?.assignedToId || '',
    project: task?.project || '',
    priority: task?.priority || 'Medium',
    status: task?.status || 'Not Started',
    startDate: task?.startDate || '',
    dueDate: task?.dueDate || '',
    estimatedEffort: task?.estimatedEffort || '',
    leaderInstructions: task?.leaderInstructions || '',
  }))

  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  if (!task) return null

  const overdue = isTaskOverdue(task)

  const handleSave = (e) => {
    e.preventDefault()
    setFeedback(null)

    const assignee = teamMembers.find((m) => m.id === formState.assignedToId)
    const res = onSaveEdit(task.id, {
      ...formState,
      assignedToName: assignee?.name || task.assignedToName,
    })

    if (!res.success) {
      setErrors(res.errors || {})
      return
    }

    setErrors({})
    setFeedback({ type: 'success', text: 'Task updated and synced with employee view.' })
  }

  const handleConfirmDelete = () => {
    onDeleteTask(task.id)
    setConfirmDeleteOpen(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leader-task-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" size="sm">Team Leader Control</Badge>
              {overdue && <Badge variant="rose" size="sm">Overdue</Badge>}
            </div>
            <h2 id="leader-task-modal-title" className="text-lg font-bold text-slate-900">
              Manage Task: {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Employee Progress Notes Viewer (Read-Only for Leader) */}
        <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200/80 space-y-1.5">
          <p className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-teal-700" />
            <span>Employee Progress Notes ({task.assignedToName || 'Assignee'})</span>
          </p>
          <p className="text-xs text-teal-950 leading-relaxed">
            {task.employeeNotes ? task.employeeNotes : 'No progress notes added by employee yet.'}
          </p>
        </div>

        {feedback && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Editable Leader-Controlled Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title</label>
            <input
              type="text"
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Employee (Reassign)
              </label>
              <select
                value={formState.assignedToId}
                onChange={(e) => setFormState((p) => ({ ...p, assignedToId: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.team})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project / Team</label>
              <input
                type="text"
                value={formState.project}
                onChange={(e) => setFormState((p) => ({ ...p, project: e.target.value }))}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.project && <p className="text-xs text-rose-600 mt-1">{errors.project}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formState.priority}
                onChange={(e) => setFormState((p) => ({ ...p, priority: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl"
              >
                {TASK_PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>{pr}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={formState.status}
                onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl"
              >
                {TASK_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={formState.startDate}
                onChange={(e) => setFormState((p) => ({ ...p, startDate: e.target.value }))}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.startDate && <p className="text-xs text-rose-600 mt-1">{errors.startDate}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={formState.dueDate}
                onChange={(e) => setFormState((p) => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
              {errors.dueDate && <p className="text-xs text-rose-600 mt-1">{errors.dueDate}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estimated Effort (Optional)
              </label>
              <input
                type="text"
                value={formState.estimatedEffort}
                onChange={(e) => setFormState((p) => ({ ...p, estimatedEffort: e.target.value }))}
                placeholder="e.g., 4 hours"
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Leader Instructions (Optional)
              </label>
              <input
                type="text"
                value={formState.leaderInstructions}
                onChange={(e) => setFormState((p) => ({ ...p, leaderInstructions: e.target.value }))}
                placeholder="Deliverable expectations..."
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Real Task History (Only when actual history exists) */}
          {Array.isArray(task.history) && task.history.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-purple-600" />
                <span>Recorded Task Activity ({task.history.length})</span>
              </p>
              <div className="space-y-1.5 max-h-28 overflow-y-auto">
                {task.history.map((h, i) => (
                  <div key={i} className="text-[11px] text-slate-600 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3 h-3 text-slate-400" />
                      <strong>{h.actor}:</strong> {h.summary}
                    </span>
                    <span className="text-slate-400 font-mono shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Task</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>

        {/* Delete Confirmation Dialog */}
        {confirmDeleteOpen && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
            <div className="flex items-center gap-2 text-rose-900 font-bold text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Confirm Task Deletion?</span>
            </div>
            <p className="text-xs text-rose-800">
              This will permanently remove "{task.title}" from both Team Leader and Employee task lists.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
