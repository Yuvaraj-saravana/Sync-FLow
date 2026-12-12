import { useState } from 'react'
import {
  X,
  Calendar,
  User,
  Briefcase,
  Clock,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Play,
  Ban,
  Save,
} from 'lucide-react'
import Badge from '../common/Badge'
import { isTaskOverdue } from '../../services/workplaceTaskService'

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

export default function TaskDetailModal({ task, onClose, onUpdateProgress }) {
  const [notes, setNotes] = useState(task?.employeeNotes || '')
  const [feedback, setFeedback] = useState(null)

  if (!task) return null

  const overdue = isTaskOverdue(task)

  const handleStatusChange = (nextStatus) => {
    const res = onUpdateProgress(task.id, { status: nextStatus, employeeNotes: notes })
    if (res.success) {
      setFeedback({ type: 'success', text: `Task marked as "${nextStatus}".` })
    } else {
      const firstErr = Object.values(res.errors || {})[0] || 'Unable to update task status.'
      setFeedback({ type: 'error', text: firstErr })
    }
  }

  const handleSaveNotes = (e) => {
    e.preventDefault()
    const res = onUpdateProgress(task.id, { employeeNotes: notes })
    if (res.success) {
      setFeedback({ type: 'success', text: 'Personal progress notes saved.' })
    } else {
      const firstErr = Object.values(res.errors || {})[0] || 'Unable to save notes.'
      setFeedback({ type: 'error', text: firstErr })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={PRIORITY_BADGE[task.priority] || 'slate'} size="sm">
                {task.priority} Priority
              </Badge>
              <Badge variant={STATUS_BADGE[task.status] || 'slate'} size="sm">
                {task.status}
              </Badge>
              {overdue && (
                <Badge variant="rose" size="sm">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Overdue</span>
                </Badge>
              )}
            </div>
            <h2 id="task-modal-title" className="text-lg font-bold text-slate-900">
              {task.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Task Description
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            {task.description || 'No description provided.'}
          </p>
        </div>

        {/* Read-Only Leader-Controlled Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <User className="w-4 h-4 text-purple-600 shrink-0" />
            <span>
              <strong>Assigned By:</strong> {task.assignedBy || 'Team Leader'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Briefcase className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              <strong>Project / Team:</strong> {task.project || '—'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              <strong>Start Date:</strong> {task.startDate || '—'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Calendar className={`w-4 h-4 shrink-0 ${overdue ? 'text-rose-600' : 'text-purple-600'}`} />
            <span>
              <strong>Due Date:</strong> {task.dueDate || '—'}
            </span>
          </div>
          {task.estimatedEffort && (
            <div className="flex items-center gap-2 text-slate-700 sm:col-span-2">
              <Clock className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                <strong>Estimated Effort:</strong> {task.estimatedEffort}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Assignment source, priority, and deadlines are leader-controlled and read-only.</span>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Permitted Status Actions */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Update Task Status
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleStatusChange('In Progress')}
              disabled={task.status === 'In Progress'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Mark as In Progress</span>
            </button>

            <button
              type="button"
              onClick={() => handleStatusChange('Completed')}
              disabled={task.status === 'Completed'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark as Completed</span>
            </button>

            <button
              type="button"
              onClick={() => handleStatusChange('Blocked')}
              disabled={task.status === 'Blocked'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Mark as Blocked</span>
            </button>
          </div>
        </div>

        {/* Permitted Employee Progress Notes */}
        <form onSubmit={handleSaveNotes} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label htmlFor="employee-task-notes" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Personal Progress Notes
            </label>
            <span className="text-[11px] text-slate-400">{notes.length} / 1000</span>
          </div>
          <textarea
            id="employee-task-notes"
            rows={3}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add personal progress notes, blockers, or next steps..."
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors shadow-2xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Notes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
