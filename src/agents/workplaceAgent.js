/**
 * SYNC FLOW – Workplace AI Agent Adapter (Step 9)
 *
 * Domain-scoped specialized agent for Employee Workplace Tasks, Deadlines,
 * Workload Summaries, and Availability Preferences.
 *
 * Privacy & Safety Guarantees:
 * - Strictly isolated: NEVER accesses Cycle, Nutrition, or Fitness data.
 * - Never fabricates tasks, deadlines, workload scores, or Team Leader assignments.
 * - Never makes productivity/performance judgments.
 * - Never executes task mutations or sends workplace messages through chat.
 */

import {
  isTaskOverdue,
  getTasksDueThisWeek,
  getRecommendedNextTasks,
} from '../services/workplaceTaskService.js'
import { calculateWorkplaceSummary } from '../services/workplaceAnalytics.js'
import { getTodayDateString } from '../utils/dateUtils.js'

export const WORKPLACE_AGENT_META = {
  id: 'workplace',
  name: 'Workplace AI Agent',
  shortLabel: 'Workplace & Tasks',
  status: 'available',
  privacyScope: 'Scoped strictly to assigned workplace tasks and explicit availability preferences. Zero wellness/cycle access.',
  description: 'Summarizes assigned tasks, deadlines, overdue items, workload counts, and availability preferences.',
}

export const WORKPLACE_INTENTS = {
  PENDING_TASKS: 'pending_tasks',
  OVERDUE_TASKS: 'overdue_tasks',
  FOCUS_NEXT: 'focus_next',
  DUE_THIS_WEEK: 'due_this_week',
  COMPLETED_TASKS: 'completed_tasks',
  TASK_DEADLINES: 'task_deadlines',
  WORKLOAD_SUMMARY: 'workload_summary',
  AVAILABILITY_PREFERENCES: 'availability_preferences',
  DRAFT_MESSAGE: 'draft_message',
  GENERAL_WORKPLACE: 'general_workplace',
}

/**
 * Classifies workplace intents cleanly.
 */
export function detectWorkplaceIntent(rawQuery = '') {
  const q = String(rawQuery || '').toLowerCase().trim()

  if (q.includes('draft') || q.includes('message') || q.includes('email') || q.includes('slack') || q.includes('send')) {
    return WORKPLACE_INTENTS.DRAFT_MESSAGE
  }
  if (q.includes('overdue') || q.includes('past due') || q.includes('late')) {
    return WORKPLACE_INTENTS.OVERDUE_TASKS
  }
  if (q.includes('focus on next') || q.includes('focus next') || q.includes('what should i focus') || q.includes('prioritize')) {
    return WORKPLACE_INTENTS.FOCUS_NEXT
  }
  if (q.includes('due this week') || q.includes('this week')) {
    return WORKPLACE_INTENTS.DUE_THIS_WEEK
  }
  if (q.includes('completed') || q.includes('finished')) {
    return WORKPLACE_INTENTS.COMPLETED_TASKS
  }
  if (q.includes('availability') || q.includes('working hours') || q.includes('focus period') || q.includes('preference')) {
    return WORKPLACE_INTENTS.AVAILABILITY_PREFERENCES
  }
  if (q.includes('workload') || q.includes('capacity') || q.includes('summary')) {
    return WORKPLACE_INTENTS.WORKLOAD_SUMMARY
  }
  if (q.includes('deadline') || q.includes('due')) {
    return WORKPLACE_INTENTS.TASK_DEADLINES
  }
  if (q.includes('task') || q.includes('pending') || q.includes('deliverable') || q.includes('project')) {
    return WORKPLACE_INTENTS.PENDING_TASKS
  }

  return WORKPLACE_INTENTS.GENERAL_WORKPLACE
}

/**
 * Inspects scoped workplace provider readiness.
 */
export function getWorkplaceCapabilityState(workplaceContext = null) {
  const isAvailable = Boolean(workplaceContext && workplaceContext.isAvailable === true)
  return {
    isAvailable,
    reason: isAvailable
      ? 'Connected to WorkplaceContext (Session-Only).'
      : 'Workplace context provider is not connected.',
  }
}

/**
 * Executes the Workplace AI Agent strictly within its isolated workplace contract.
 * Explicitly ignores any cycle, nutrition, or fitness keys if ever passed.
 */
export function executeWorkplaceAgent({ query = '', scopedContext = {} } = {}) {
  const safeSlice = {
    isAvailable: Boolean(scopedContext?.isAvailable),
    tasks: Array.isArray(scopedContext?.tasks) ? scopedContext.tasks : [],
    availabilityPreferences: scopedContext?.availabilityPreferences || null,
    referenceDate: scopedContext?.referenceDate || getTodayDateString(),
    getSnapshot: typeof scopedContext?.getSnapshot === 'function' ? scopedContext.getSnapshot : null,
  }

  const intent = detectWorkplaceIntent(query)
  const capability = getWorkplaceCapabilityState(safeSlice)
  const q = String(query || '').toLowerCase()

  // Unavailable fallback (when provider not active)
  if (!capability.isAvailable) {
    const isDraftMessage = intent === WORKPLACE_INTENTS.DRAFT_MESSAGE
    const isCalendarFocus = q.includes('calendar') || q.includes('schedule') || q.includes('meeting')

    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'unavailable',
      message: isDraftMessage
        ? 'Workplace message drafting and team communication are not available yet. No message has been drafted or sent.'
        : 'Workplace tasks, deadlines, and workload data are not available in this context.',
      data: {
        intent,
        isAvailable: false,
      },
      source: 'Workplace AI Adapter Interface',
      actions: [
        isCalendarFocus
          ? { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' }
          : { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
      confirmationRequired: isDraftMessage
        ? {
            actionName: 'send_workplace_message',
            description: 'Future workplace messaging will require explicit employee confirmation before sending.',
            requiresExplicitApproval: true,
            executed: false,
          }
        : null,
    }
  }

  // Optional custom snapshot provider hook
  if (safeSlice.getSnapshot) {
    const snapshot = safeSlice.getSnapshot({ intent, query })
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: snapshot?.summary || 'Retrieved workplace snapshot.',
      data: { intent, ...(snapshot?.data || {}) },
      source: 'WorkplaceContext Provider',
      actions: [{ type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' }],
      clarificationRequired: false,
      safetyNotice: null,
      confirmationRequired: null,
    }
  }

  const { tasks, availabilityPreferences, referenceDate } = safeSlice
  const summary = calculateWorkplaceSummary(tasks, referenceDate)

  // 1. Messaging Draft Boundary (still requires future authorized integration)
  if (intent === WORKPLACE_INTENTS.DRAFT_MESSAGE) {
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'unavailable',
      message:
        'External team messaging is not implemented yet. No message was drafted or sent—future message sending will always require your explicit review and confirmation.',
      data: { intent, isAvailable: false },
      source: 'WorkplaceContext Messaging Boundary',
      actions: [
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
        { type: 'navigate', label: 'Open Workplace Preferences', path: '/employee/settings' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
      confirmationRequired: {
        actionName: 'send_workplace_message',
        description: 'Messaging Team Leaders requires explicit confirmation and a future authorized messaging integration.',
        requiresExplicitApproval: true,
        executed: false,
      },
    }
  }

  // 2. Availability Preferences
  if (intent === WORKPLACE_INTENTS.AVAILABILITY_PREFERENCES) {
    if (!availabilityPreferences || !availabilityPreferences.isConfigured) {
      return {
        agentId: 'workplace',
        agentName: WORKPLACE_AGENT_META.name,
        status: 'success',
        message:
          'You have not customized your workplace availability preferences yet. Default hours are 09:00–17:30 with Team Leader sharing disabled. You can configure your preferences at any time.',
        data: { intent, isConfigured: false },
        source: 'WorkplaceContext Availability Preferences (Session-Only)',
        actions: [
          { type: 'navigate', label: 'Open Availability & Preferences', path: '/employee/settings' },
        ],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const focusText = availabilityPreferences.focusPeriods?.length
      ? availabilityPreferences.focusPeriods.join(', ')
      : 'None specified'

    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `Your current workplace preferences:\n- **Working Hours:** ${availabilityPreferences.workingHoursStart} – ${availabilityPreferences.workingHoursEnd}\n- **Focus Periods:** ${focusText}\n- **Meeting Availability:** ${availabilityPreferences.meetingAvailability}\n- **Communication:** ${availabilityPreferences.communicationMethod}\n- **Leader Sharing Consent:** ${availabilityPreferences.shareWithLeader ? 'Enabled (Explicitly Shared)' : 'Private (Not Shared)'}`,
      data: { intent, isConfigured: true, preferences: availabilityPreferences },
      source: 'WorkplaceContext Availability Preferences (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Edit Availability Preferences', path: '/employee/settings' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 3. Empty Task State (Zero fabricated tasks)
  if (!summary.hasTasks) {
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message:
        'You currently have **0 assigned tasks** in this session. Tasks will appear here once assigned by your Team Leader in a later stage—SYNC FLOW never fabricates sample tasks or deadlines.',
      data: { intent, hasTasks: false, summary },
      source: 'WorkplaceContext (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
        { type: 'navigate', label: 'Configure Availability Preferences', path: '/employee/settings' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 4. Overdue Tasks
  if (intent === WORKPLACE_INTENTS.OVERDUE_TASKS) {
    const overdueList = tasks.filter((t) => isTaskOverdue(t, referenceDate))
    if (overdueList.length === 0) {
      return {
        agentId: 'workplace',
        agentName: WORKPLACE_AGENT_META.name,
        status: 'success',
        message: `You have **0 overdue tasks** as of ${referenceDate}.`,
        data: { intent, overdueCount: 0 },
        source: 'WorkplaceContext & Workplace Task Service',
        actions: [
          { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
          { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' },
        ],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const lines = overdueList.map((t) => `- **${t.title}** (Due: ${t.dueDate}, Priority: ${t.priority}, Status: ${t.status})`)
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `You have **${overdueList.length} overdue task(s)**:\n\n${lines.join('\n')}`,
      data: { intent, overdueCount: overdueList.length, tasks: overdueList },
      source: 'WorkplaceContext & Workplace Task Service',
      actions: [
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
        { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 5. Focus Next Recommendation (Deadlines & Priority ONLY)
  if (intent === WORKPLACE_INTENTS.FOCUS_NEXT) {
    const nextTasks = getRecommendedNextTasks(tasks, referenceDate, 3)
    if (nextTasks.length === 0) {
      return {
        agentId: 'workplace',
        agentName: WORKPLACE_AGENT_META.name,
        status: 'success',
        message: 'All of your assigned tasks are currently marked **Completed**!',
        data: { intent, recommendedCount: 0 },
        source: 'WorkplaceContext & Workplace Task Service',
        actions: [{ type: 'navigate', label: 'Open Workplace Insights', path: '/employee/insights' }],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const lines = nextTasks.map((t, i) => {
      const overdueTag = isTaskOverdue(t, referenceDate) ? ' — Overdue' : ''
      return `${i + 1}. **${t.title}** (${t.priority} priority, due ${t.dueDate || 'unscheduled'}${overdueTag})`
    })

    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `Based strictly on task deadlines and priority:\n\n${lines.join('\n')}\n\nTo update task status or add progress notes, open **My Tasks**.`,
      data: { intent, tasks: nextTasks },
      source: 'WorkplaceContext & Workplace Task Service (Deadline & Priority Order)',
      actions: [
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
        { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 6. Tasks Due This Week
  if (intent === WORKPLACE_INTENTS.DUE_THIS_WEEK) {
    const dueThisWeek = getTasksDueThisWeek(tasks, referenceDate)
    if (dueThisWeek.length === 0) {
      return {
        agentId: 'workplace',
        agentName: WORKPLACE_AGENT_META.name,
        status: 'success',
        message: 'You have **0 incomplete tasks due in the next 7 days**.',
        data: { intent, count: 0 },
        source: 'WorkplaceContext & Workplace Task Service',
        actions: [{ type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' }],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const lines = dueThisWeek.map((t) => `- **${t.title}** (Due: ${t.dueDate}, ${t.priority} priority, ${t.status})`)
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `You have **${dueThisWeek.length} task(s)** due within the next 7 days:\n\n${lines.join('\n')}`,
      data: { intent, count: dueThisWeek.length, tasks: dueThisWeek },
      source: 'WorkplaceContext & Workplace Task Service',
      actions: [
        { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' },
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 7. Completed Tasks
  if (intent === WORKPLACE_INTENTS.COMPLETED_TASKS) {
    const completed = tasks.filter((t) => t.status === 'Completed')
    if (completed.length === 0) {
      return {
        agentId: 'workplace',
        agentName: WORKPLACE_AGENT_META.name,
        status: 'success',
        message: `You have **0 completed tasks** so far out of ${summary.totalAssigned} assigned task(s).`,
        data: { intent, completedCount: 0 },
        source: 'WorkplaceContext',
        actions: [{ type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' }],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const lines = completed.map((t) => `- **${t.title}** (${t.project || 'Workplace'})`)
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `You have completed **${completed.length} task(s)**:\n\n${lines.join('\n')}`,
      data: { intent, completedCount: completed.length, tasks: completed },
      source: 'WorkplaceContext',
      actions: [{ type: 'navigate', label: 'Open Workplace Insights', path: '/employee/insights' }],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 8. Workload / Pending Tasks / General Summary
  if (intent === WORKPLACE_INTENTS.WORKLOAD_SUMMARY) {
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `Your current task workload summary:\n- **Total Assigned:** ${summary.totalAssigned}\n- **Completed:** ${summary.completedCount} (${summary.completionPercentage}%)\n- **In Progress:** ${summary.inProgressCount}\n- **Pending (Not Completed):** ${summary.pendingCount}\n- **Overdue:** ${summary.overdueCount}`,
      data: { intent, summary },
      source: 'WorkplaceContext & Workplace Analytics Service (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Workplace Insights', path: '/employee/insights' },
        { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // Default: Pending Tasks list
  const pending = tasks.filter((t) => t.status !== 'Completed')
  if (pending.length === 0) {
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: `You have **0 pending tasks**—all ${summary.totalAssigned} assigned task(s) are marked Completed.`,
      data: { intent: WORKPLACE_INTENTS.PENDING_TASKS, pendingCount: 0, summary },
      source: 'WorkplaceContext',
      actions: [{ type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' }],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  const lines = pending.slice(0, 5).map((t) => `- **${t.title}** — ${t.status} | ${t.priority} priority | Due: ${t.dueDate || '—'}`)
  return {
    agentId: 'workplace',
    agentName: WORKPLACE_AGENT_META.name,
    status: 'success',
    message: `You have **${pending.length} pending task(s)**:\n\n${lines.join('\n')}`,
    data: { intent: WORKPLACE_INTENTS.PENDING_TASKS, pendingCount: pending.length, tasks: pending },
    source: 'WorkplaceContext & Workplace Task Service',
    actions: [
      { type: 'navigate', label: 'Open My Tasks', path: '/employee/tasks' },
      { type: 'navigate', label: 'Open Workplace Calendar', path: '/employee/calendar' },
    ],
    clarificationRequired: false,
    safetyNotice: null,
  }
}
