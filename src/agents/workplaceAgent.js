/**
 * SYNC FLOW – Workplace AI Agent Adapter (Step 8)
 *
 * Domain-scoped adapter interface for future Workplace integration
 * (pending tasks, deadlines, workload balance, availability, and draft communication).
 *
 * Current State:
 * - The Workplace module has NOT been implemented yet (placeholder routes only).
 * - This adapter NEVER invents tasks, deadlines, messages, or Team Leader assignments.
 * - Strictly isolated: NEVER accesses or reads Cycle, Nutrition, or Fitness records.
 * - Any future message drafting requires explicit employee approval before sending.
 */

export const WORKPLACE_AGENT_META = {
  id: 'workplace',
  name: 'Workplace AI Agent',
  shortLabel: 'Workplace (Upcoming)',
  status: 'unavailable',
  privacyScope: 'Strictly isolated from personal health, nutrition, fitness, and cycle records.',
  description: 'Adapter interface ready for future workplace tasks, deadlines, workload summaries, and approved communication drafts.',
}

export const WORKPLACE_INTENTS = {
  PENDING_TASKS: 'pending_tasks',
  TASK_DEADLINES: 'task_deadlines',
  WORKLOAD_SUMMARY: 'workload_summary',
  AVAILABILITY_PREFERENCES: 'availability_preferences',
  DRAFT_MESSAGE: 'draft_message',
  GENERAL_WORKPLACE: 'general_workplace',
}

/**
 * Classifies future workplace intents cleanly for routing & telemetry.
 */
export function detectWorkplaceIntent(rawQuery = '') {
  const q = String(rawQuery || '').toLowerCase().trim()

  if (q.includes('draft') || q.includes('message') || q.includes('email') || q.includes('slack') || q.includes('send') || q.includes('manager') || q.includes('team lead')) {
    return WORKPLACE_INTENTS.DRAFT_MESSAGE
  }
  if (q.includes('deadline') || q.includes('due')) {
    return WORKPLACE_INTENTS.TASK_DEADLINES
  }
  if (q.includes('workload') || q.includes('capacity') || q.includes('sprint')) {
    return WORKPLACE_INTENTS.WORKLOAD_SUMMARY
  }
  if (q.includes('availability') || q.includes('focus hour') || q.includes('schedule') || q.includes('meeting') || q.includes('calendar')) {
    return WORKPLACE_INTENTS.AVAILABILITY_PREFERENCES
  }
  if (q.includes('task') || q.includes('deliverable') || q.includes('project') || q.includes('to-do') || q.includes('todo')) {
    return WORKPLACE_INTENTS.PENDING_TASKS
  }

  return WORKPLACE_INTENTS.GENERAL_WORKPLACE
}

/**
 * Inspects the scoped workplace provider state.
 * Only accepts an explicit authorized workplace provider object.
 */
export function getWorkplaceCapabilityState(workplaceContext = null) {
  const isAvailable = Boolean(
    workplaceContext &&
    workplaceContext.isAvailable === true &&
    typeof workplaceContext.getSnapshot === 'function'
  )

  return {
    isAvailable,
    reason: isAvailable
      ? 'Workplace provider connected.'
      : 'The Workplace Tasks, Schedule, and Messaging module has not been implemented yet.',
  }
}

/**
 * Executes the Workplace AI Agent strictly within its isolated workplace contract.
 * Never accepts or inspects Cycle, Nutrition, or Fitness data.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {object} params.scopedContext - Scoped ONLY to { isAvailable, workplaceProvider? }
 * @returns {object} Structured agent response
 */
export function executeWorkplaceAgent({ query = '', scopedContext = {} } = {}) {
  // Enforce strict domain isolation: explicitly ignore any non-workplace keys
  const safeWorkplaceSlice = {
    isAvailable: Boolean(scopedContext?.isAvailable),
    getSnapshot: typeof scopedContext?.getSnapshot === 'function' ? scopedContext.getSnapshot : null,
  }

  const intent = detectWorkplaceIntent(query)
  const capability = getWorkplaceCapabilityState(safeWorkplaceSlice)

  // Future provider execution hook (when implemented in later steps)
  if (capability.isAvailable) {
    const snapshot = safeWorkplaceSlice.getSnapshot({ intent, query })
    return {
      agentId: 'workplace',
      agentName: WORKPLACE_AGENT_META.name,
      status: 'success',
      message: snapshot?.summary || 'Retrieved workplace information.',
      data: {
        intent,
        ...(snapshot?.data || {}),
      },
      source: 'WorkplaceContext (Authorized Employee Scope)',
      actions: [
        { type: 'navigate', label: 'Open Workplace Tasks', path: '/employee/tasks' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
      confirmationRequired:
        intent === WORKPLACE_INTENTS.DRAFT_MESSAGE
          ? {
              actionName: 'send_workplace_message',
              description: 'Sending external or team messages requires explicit employee review and confirmation.',
              requiresExplicitApproval: true,
              executed: false,
            }
          : null,
    }
  }

  // Current Stage: Workplace module is not implemented yet -> honest unavailable response
  const isDraftMessage = intent === WORKPLACE_INTENTS.DRAFT_MESSAGE
  const q = String(query || '').toLowerCase()
  const isCalendarFocus = q.includes('calendar') || q.includes('schedule') || q.includes('meeting')

  const capabilityExplanation = isDraftMessage
    ? 'Workplace message drafting and team communication are not available yet because the Workplace module and authorized messaging integration have not been implemented. No message has been drafted or sent—when enabled in a future step, sending messages will always require your explicit confirmation.'
    : 'Workplace tasks, deadlines, workload summaries, and schedule integrations are not available yet because the Workplace module has not been implemented. To keep all metrics accurate, SYNC FLOW does not invent sample tasks, deadlines, or Team Leader assignments.'

  return {
    agentId: 'workplace',
    agentName: WORKPLACE_AGENT_META.name,
    status: 'unavailable',
    message: capabilityExplanation,
    data: {
      intent,
      isAvailable: false,
      supportedFutureIntents: Object.values(WORKPLACE_INTENTS),
    },
    source: 'Workplace AI Adapter Interface (Module Not Yet Implemented)',
    actions: [
      isCalendarFocus
        ? { type: 'navigate', label: 'Open Work Calendar (Preview)', path: '/employee/calendar' }
        : { type: 'navigate', label: 'Open Workplace Tasks (Preview)', path: '/employee/tasks' },
    ],
    clarificationRequired: false,
    safetyNotice: null,
    confirmationRequired: isDraftMessage
      ? {
          actionName: 'send_workplace_message',
          description: 'Future workplace messaging will require explicit employee confirmation before anything is sent.',
          requiresExplicitApproval: true,
          executed: false,
        }
      : null,
  }
}
