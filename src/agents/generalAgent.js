/**
 * SYNC FLOW – General Assistance & Mobility Coordinator Agent (Step 8)
 *
 * Fifth specialized agent in the SYNC FLOW registry.
 * Handles general onboarding questions, platform capabilities discovery,
 * mutation confirmation safeguards, ambiguous requests, and unsupported queries.
 */

export const GENERAL_AGENT_META = {
  id: 'general',
  name: 'Mobility Coordinator Agent',
  shortLabel: 'Mobility Assistant',
  status: 'available',
  privacyScope: 'Public capability metadata only; does not store or transmit personal health data.',
  description: 'Explains available capabilities, handles greetings, clarifies ambiguous questions, and enforces action confirmation boundaries.',
}

/**
 * Executes the General Assistance Agent.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {object} params.scopedContext - { mode: 'greeting' | 'help' | 'ambiguous' | 'unsupported' | 'mutation_guardrail', mutationAction? }
 * @returns {object} Structured agent response
 */
export function executeGeneralAgent({ query = '', scopedContext = {} } = {}) {
  const {
    mode = 'help',
    mutationDescription = null,
    targetRoutes = [],
  } = scopedContext

  if (mode === 'mutation_guardrail') {
    const actions = targetRoutes.length > 0
      ? targetRoutes
      : [
          { type: 'navigate', label: 'Open Meal Planner', path: '/employee/nutrition/meal-planner' },
          { type: 'navigate', label: 'Open Cycle Dashboard', path: '/employee/cycle' },
          { type: 'navigate', label: 'Open Workout Library', path: '/employee/fitness/workouts' },
        ]

    return {
      agentId: 'general',
      agentName: GENERAL_AGENT_META.name,
      status: 'needs_clarification',
      message: `I cannot automatically modify records, delete logs, create tasks, or send messages on your behalf without an explicit action and confirmation.\n\n- **Requested action:** ${mutationDescription || `"${query}"`}\n- **What happens next:** Use the dedicated workspace screen below to review exact values and confirm your changes directly.`,
      data: {
        intent: 'MUTATION_CONFIRMATION_REQUIRED',
      },
      source: 'Mobility AI Safety & Confirmation Protocol',
      actions,
      clarificationRequired: true,
      clarificationPrompt: 'Please open the corresponding module screen to review and confirm any record updates.',
      safetyNotice: null,
      confirmationRequired: {
        actionName: 'user_data_mutation',
        description: mutationDescription || 'Modifying personal records or sending messages requires explicit user confirmation.',
        requiresExplicitApproval: true,
        executed: false,
      },
    }
  }

  if (mode === 'ambiguous') {
    return {
      agentId: 'general',
      agentName: GENERAL_AGENT_META.name,
      status: 'needs_clarification',
      message:
        'Your question could apply to multiple wellness areas. Could you clarify which area you would like to explore? For example, ask about your **cycle phase & check-ins**, **today\'s meals & nutrition**, or **workouts & movement history**.',
      data: {
        intent: 'AMBIGUOUS_QUERY',
      },
      source: 'Mobility AI Orchestrator',
      actions: [
        { type: 'prompt', label: 'Cycle phase & check-ins', query: 'What is my current estimated cycle phase?' },
        { type: 'prompt', label: 'Today\'s nutrition summary', query: 'How many calories have I recorded today?' },
        { type: 'prompt', label: 'Suggest a workout', query: 'Suggest a workout based on my preferences' },
      ],
      clarificationRequired: true,
      clarificationPrompt: 'Please specify Cycle, Nutrition, Fitness, or a combined overview.',
      safetyNotice: null,
    }
  }

  if (mode === 'unsupported') {
    return {
      agentId: 'general',
      agentName: GENERAL_AGENT_META.name,
      status: 'unavailable',
      message:
        `I cannot assist with "${String(query).slice(0, 80)}" because it falls outside SYNC FLOW's supported employee wellness and workspace capabilities. Right now, I operate as a rule-based orchestrator connected only to your in-memory **Cycle & Wellness**, **Nutrition**, and **Fitness** modules (with **Workplace** queued for a future stage).`,
      data: {
        intent: 'UNSUPPORTED_QUERY',
      },
      source: 'Mobility AI Capability Boundary',
      actions: [
        { type: 'navigate', label: 'Open Employee Dashboard', path: '/employee/dashboard' },
        { type: 'prompt', label: 'What can Mobility AI do?', query: 'What can you help me with?' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // Greeting or General Capability Overview
  const isGreeting = mode === 'greeting'
  return {
    agentId: 'general',
    agentName: GENERAL_AGENT_META.name,
    status: 'success',
    message: isGreeting
      ? 'Hello! I am your SYNC FLOW **Mobility AI Assistant**. I coordinate your private **Cycle & Wellness**, **Nutrition**, and **Fitness** insights in one place, and indicate where upcoming **Workplace** features are planned. What would you like to check first?'
      : 'Here is what I can currently help you with inside SYNC FLOW (deterministic, session-only):\n\n- **Cycle & Wellness (Active):** Estimated cycle phase, recorded periods, cycle insights, and wellness check-in summaries.\n- **Nutrition (Active):** Logged meals, daily calorie & macro totals, hydration logs, and reference food catalogue lookup.\n- **Fitness & Movement (Active):** Preference-based workout suggestions, exercise instructions, workout history, and weekly activity summaries.\n- **Workplace Tasks & Messaging (Upcoming):** Currently unavailable until the Workplace module is built.',
    data: {
      intent: isGreeting ? 'GREETING' : 'CAPABILITIES_OVERVIEW',
    },
    source: 'Mobility AI Central Orchestrator (Session-Only Rule-Based v1)',
    actions: [
      { type: 'navigate', label: 'Open Cycle Dashboard', path: '/employee/cycle' },
      { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
      { type: 'navigate', label: 'Open Fitness Workout Library', path: '/employee/fitness/workouts' },
    ],
    clarificationRequired: false,
    safetyNotice: null,
  }
}
