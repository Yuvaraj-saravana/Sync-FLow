/**
 * SYNC FLOW – Workplace Calendar Page (Step 9)
 * Route: /employee/calendar
 *
 * Displays task start dates and deadlines strictly from actual assigned tasks.
 * Never fabricates placeholder task dates.
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CheckSquare,
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import WorkplaceNavigation from '../../../components/workplace/WorkplaceNavigation'
import TaskDetailModal from '../../../components/workplace/TaskDetailModal'
import { useWorkplace } from '../../../context/useWorkplace'
import { isTaskOverdue } from '../../../services/workplaceTaskService'
import { getTodayDateString } from '../../../utils/dateUtils'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export default function WorkplaceCalendarPage() {
  const { tasks, updateTaskProgress } = useWorkplace()
  const todayStr = useMemo(() => getTodayDateString(), [])

  const [viewDate, setViewDate] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedDateStr, setSelectedDateStr] = useState(() => getTodayDateString())
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  )

  const monthLabel = useMemo(() => {
    return new Date(viewDate.year, viewDate.month, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    })
  }, [viewDate])

  // Build calendar day cells
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewDate.year, viewDate.month, 1)
    const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate()
    const leadingBlanks = firstDay.getDay()

    const cells = []
    for (let i = 0; i < leadingBlanks; i += 1) {
      cells.push(null)
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = toDateStr(viewDate.year, viewDate.month, day)
      const dueTasks = tasks.filter((t) => t.dueDate === dateStr)
      const startTasks = tasks.filter((t) => t.startDate === dateStr)
      const hasOverdue = dueTasks.some((t) => isTaskOverdue(t, todayStr))
      cells.push({
        day,
        dateStr,
        dueCount: dueTasks.length,
        startCount: startTasks.length,
        hasOverdue,
      })
    }
    return cells
  }, [viewDate, tasks, todayStr])

  const selectedDayTasks = useMemo(() => {
    const due = tasks
      .filter((t) => t.dueDate === selectedDateStr)
      .map((t) => ({ ...t, calendarRelation: 'Deadline' }))
    const starting = tasks
      .filter((t) => t.startDate === selectedDateStr && t.dueDate !== selectedDateStr)
      .map((t) => ({ ...t, calendarRelation: 'Start Date' }))
    return [...due, ...starting]
  }, [tasks, selectedDateStr])

  const handlePrevMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 }
      return { year: prev.year, month: prev.month - 1 }
    })
  }

  const handleNextMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 }
      return { year: prev.year, month: prev.month + 1 }
    })
  }

  const handleGoToday = () => {
    const now = new Date()
    setViewDate({ year: now.getFullYear(), month: now.getMonth() })
    setSelectedDateStr(todayStr)
  }

  return (
    <PageContainer
      title="Workplace Calendar"
      subtitle="View actual assigned task start dates, deadlines, and overdue deliverables"
      badge={
        <Badge variant="purple" size="md">
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>Task Schedule</span>
        </Badge>
      }
    >
      <WorkplaceNavigation />

      {tasks.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">No Task Deadlines Scheduled</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Your workplace calendar displays real task start dates and deadlines once tasks are assigned. No placeholder deadlines are generated.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/employee/tasks"
              className="px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors"
            >
              Go to My Tasks
            </Link>
            <Link
              to="/employee/settings"
              className="px-4 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors"
            >
              Configure Availability Preferences
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">{monthLabel}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGoToday}
                  className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 border-b border-slate-100 pb-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                Deadline Due
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                Task Start Date
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Overdue
              </span>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="py-1">{wd}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`blank-${idx}`} className="h-16 sm:h-20 rounded-xl bg-slate-50/40" />
                }

                const isToday = cell.dateStr === todayStr
                const isSelected = cell.dateStr === selectedDateStr

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDateStr(cell.dateStr)}
                    className={`h-16 sm:h-20 p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-200'
                        : isToday
                        ? 'border-purple-300 bg-purple-50/30'
                        : 'border-slate-200/70 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`text-xs font-bold ${
                        isSelected || isToday ? 'text-purple-800' : 'text-slate-700'
                      }`}
                    >
                      {cell.day}
                    </span>

                    <div className="flex items-center gap-1 flex-wrap">
                      {cell.hasOverdue && (
                        <span className="w-2 h-2 rounded-full bg-rose-500" title="Overdue deadline" />
                      )}
                      {cell.dueCount > 0 && !cell.hasOverdue && (
                        <span className="w-2 h-2 rounded-full bg-purple-600" title={`${cell.dueCount} due`} />
                      )}
                      {cell.startCount > 0 && (
                        <span className="w-2 h-2 rounded-full bg-teal-500" title={`${cell.startCount} starting`} />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Selected Day Task List */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Selected Date
              </p>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedDateStr}</h3>
            </div>

            {selectedDayTasks.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <CheckSquare className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">No tasks starting or due on {selectedDateStr}.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayTasks.map((task) => {
                  const overdue = isTaskOverdue(task, todayStr)
                  return (
                    <div
                      key={`${task.id}-${task.calendarRelation}`}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="p-3.5 rounded-xl border border-slate-200/80 hover:border-purple-300 bg-slate-50/50 cursor-pointer space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={task.calendarRelation === 'Deadline' ? 'purple' : 'teal'} size="sm">
                          {task.calendarRelation}
                        </Badge>
                        {overdue ? (
                          <Badge variant="rose" size="sm">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Overdue</span>
                          </Badge>
                        ) : task.status === 'Completed' ? (
                          <Badge variant="sage" size="sm">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Completed</span>
                          </Badge>
                        ) : (
                          <Badge variant="slate" size="sm">
                            <Clock className="w-3 h-3" />
                            <span>{task.status}</span>
                          </Badge>
                        )}
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{task.title}</h4>
                      <p className="text-[11px] text-slate-500">
                        Priority: {task.priority} • {task.project || 'Workplace'}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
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
