/**
 * SYNC FLOW – Workplace Task Service (Step 9)
 *
 * Pure, deterministic helpers for deadline evaluation, overdue detection,
 * filtering, sorting, and priority-deadline focus recommendations.
 * Uses local calendar dates consistently to avoid UTC day-shift bugs.
 */

import { getTodayDateString } from '../utils/dateUtils.js'

const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
}

/**
 * Parses YYYY-MM-DD strictly as a local calendar Date at 00:00:00.
 */
export function parseLocalDateOnly(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const d = new Date(year, month, day)
  if (isNaN(d.getTime()) || d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) {
    return null
  }
  return d
}

/**
 * Determines whether a task is overdue relative to referenceDateStr (defaults to today).
 * Completed tasks are never considered overdue.
 */
export function isTaskOverdue(task, referenceDateStr = getTodayDateString()) {
  if (!task || task.status === 'Completed' || !task.dueDate) {
    return false
  }
  const due = parseLocalDateOnly(task.dueDate)
  const ref = parseLocalDateOnly(referenceDateStr)
  if (!due || !ref) return false
  return due.getTime() < ref.getTime()
}

/**
 * Calculates whole calendar days until dueDate (negative if overdue, 0 if due today).
 */
export function getDaysUntilDue(dueDateStr, referenceDateStr = getTodayDateString()) {
  const due = parseLocalDateOnly(dueDateStr)
  const ref = parseLocalDateOnly(referenceDateStr)
  if (!due || !ref) return null
  return Math.round((due.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24))
}

/**
 * Filters tasks by search term, priority, status, and optional overdue-only toggle.
 */
export function filterTasks(
  tasks = [],
  { search = '', priority = 'All', status = 'All', overdueOnly = false, referenceDate = getTodayDateString() } = {}
) {
  if (!Array.isArray(tasks)) return []
  const q = String(search || '').trim().toLowerCase()

  return tasks.filter((task) => {
    if (!task) return false

    if (q) {
      const hay = `${task.title || ''} ${task.description || ''} ${task.project || ''} ${task.assignedBy || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }

    if (priority && priority !== 'All' && task.priority !== priority) {
      return false
    }

    if (status && status !== 'All' && task.status !== status) {
      return false
    }

    if (overdueOnly && !isTaskOverdue(task, referenceDate)) {
      return false
    }

    return true
  })
}

/**
 * Sorts tasks without mutating the source array.
 * sortMode: 'deadline_asc' | 'deadline_desc' | 'priority_desc'
 */
export function sortTasks(tasks = [], sortMode = 'deadline_asc') {
  if (!Array.isArray(tasks)) return []
  const copy = [...tasks]

  copy.sort((a, b) => {
    if (sortMode === 'priority_desc') {
      const pDiff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
      if (pDiff !== 0) return pDiff
    }

    const da = parseLocalDateOnly(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER
    const db = parseLocalDateOnly(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER

    if (sortMode === 'deadline_desc') {
      return db - da
    }
    return da - db
  })

  return copy
}

/**
 * Returns tasks due within the current 7-day window [today .. today + 7 days] (excluding Completed).
 */
export function getTasksDueThisWeek(tasks = [], referenceDateStr = getTodayDateString()) {
  if (!Array.isArray(tasks)) return []
  return tasks.filter((task) => {
    if (!task || task.status === 'Completed') return false
    const days = getDaysUntilDue(task.dueDate, referenceDateStr)
    return days !== null && days >= 0 && days <= 7
  })
}

/**
 * Ranks non-completed tasks by urgency (overdue first, soonest due date, highest priority)
 * strictly using task metadata—never wellness, cycle, nutrition, or fitness data.
 */
export function getRecommendedNextTasks(tasks = [], referenceDateStr = getTodayDateString(), limit = 3) {
  if (!Array.isArray(tasks)) return []

  const actionable = tasks.filter((t) => t && t.status !== 'Completed')
  const scored = [...actionable].sort((a, b) => {
    const aOverdue = isTaskOverdue(a, referenceDateStr) ? 1 : 0
    const bOverdue = isTaskOverdue(b, referenceDateStr) ? 1 : 0
    if (bOverdue !== aOverdue) return bOverdue - aOverdue

    const aDays = getDaysUntilDue(a.dueDate, referenceDateStr) ?? 9999
    const bDays = getDaysUntilDue(b.dueDate, referenceDateStr) ?? 9999
    if (aDays !== bDays) return aDays - bDays

    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
  })

  return scored.slice(0, limit)
}
