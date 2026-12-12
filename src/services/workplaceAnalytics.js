/**
 * SYNC FLOW – Workplace Analytics Service (Step 9)
 *
 * Pure functions computing personal task workload & completion summaries
 * strictly from actual assigned task records.
 *
 * Rules:
 * - Zero invented workload scores or fabricated historical trends.
 * - Zero wellness, cycle, nutrition, or fitness inference.
 * - Clearly flags empty or insufficient data.
 */

import { getTodayDateString } from '../utils/dateUtils.js'
import { isTaskOverdue, parseLocalDateOnly } from './workplaceTaskService.js'
import { TASK_PRIORITIES, TASK_STATUSES } from './workplaceValidation.js'

/**
 * Computes core task counts and completion rate from actual task records.
 */
export function calculateWorkplaceSummary(tasks = [], referenceDateStr = getTodayDateString()) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return {
      hasTasks: false,
      totalAssigned: 0,
      completedCount: 0,
      inProgressCount: 0,
      notStartedCount: 0,
      blockedCount: 0,
      pendingCount: 0,
      overdueCount: 0,
      completionPercentage: null,
    }
  }

  let completedCount = 0
  let inProgressCount = 0
  let notStartedCount = 0
  let blockedCount = 0
  let overdueCount = 0

  for (const task of tasks) {
    if (!task) continue
    if (task.status === 'Completed') completedCount += 1
    else if (task.status === 'In Progress') inProgressCount += 1
    else if (task.status === 'Blocked') blockedCount += 1
    else notStartedCount += 1

    if (isTaskOverdue(task, referenceDateStr)) {
      overdueCount += 1
    }
  }

  const totalAssigned = tasks.length
  const pendingCount = totalAssigned - completedCount
  const completionPercentage = Math.round((completedCount / totalAssigned) * 100)

  return {
    hasTasks: true,
    totalAssigned,
    completedCount,
    inProgressCount,
    notStartedCount,
    blockedCount,
    pendingCount,
    overdueCount,
    completionPercentage,
  }
}

/**
 * Groups tasks by Priority ('Critical', 'High', 'Medium', 'Low').
 */
export function groupTasksByPriority(tasks = []) {
  const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 }
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return TASK_PRIORITIES.map((p) => ({ priority: p, count: 0, percentage: 0 }))
  }

  for (const t of tasks) {
    if (t && counts[t.priority] !== undefined) {
      counts[t.priority] += 1
    }
  }

  const total = tasks.length
  return [...TASK_PRIORITIES].reverse().map((priority) => ({
    priority,
    count: counts[priority],
    percentage: Math.round((counts[priority] / total) * 100),
  }))
}

/**
 * Groups tasks by Status ('Not Started', 'In Progress', 'Completed', 'Blocked').
 */
export function groupTasksByStatus(tasks = []) {
  const counts = { 'Not Started': 0, 'In Progress': 0, Completed: 0, Blocked: 0 }
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return TASK_STATUSES.map((s) => ({ status: s, count: 0, percentage: 0 }))
  }

  for (const t of tasks) {
    if (t && counts[t.status] !== undefined) {
      counts[t.status] += 1
    }
  }

  const total = tasks.length
  return TASK_STATUSES.map((status) => ({
    status,
    count: counts[status],
    percentage: Math.round((counts[status] / total) * 100),
  }))
}

/**
 * Computes weekly completion trends strictly from tasks with real `completedAt` dates.
 * Returns `hasEnoughData: false` when fewer than 2 completed tasks exist.
 */
export function calculateCompletionTrends(tasks = []) {
  if (!Array.isArray(tasks)) {
    return { hasEnoughData: false, weeks: [], reason: 'No task records available.' }
  }

  const completedWithDates = tasks.filter(
    (t) => t && t.status === 'Completed' && typeof t.completedAt === 'string' && parseLocalDateOnly(t.completedAt.slice(0, 10))
  )

  if (completedWithDates.length < 2) {
    return {
      hasEnoughData: false,
      weeks: [],
      reason:
        completedWithDates.length === 0
          ? 'No completed tasks recorded yet. Completion trends will appear once tasks are completed.'
          : 'At least 2 completed tasks with recorded dates are needed to display completion trends.',
    }
  }

  const weekMap = new Map()
  for (const task of completedWithDates) {
    const d = parseLocalDateOnly(task.completedAt.slice(0, 10))
    const dayOffset = (d.getDay() + 6) % 7
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayOffset)
    const key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`
    if (!weekMap.has(key)) {
      const monthShort = monday.toLocaleString('en-US', { month: 'short' })
      weekMap.set(key, { weekKey: key, label: `Week of ${monthShort} ${monday.getDate()}`, completedCount: 0 })
    }
    weekMap.get(key).completedCount += 1
  }

  const weeks = Array.from(weekMap.values()).sort((a, b) => a.weekKey.localeCompare(b.weekKey))
  return {
    hasEnoughData: true,
    weeks,
    reason: null,
  }
}
