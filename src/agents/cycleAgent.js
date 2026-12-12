/**
 * SYNC FLOW – Cycle AI Agent Adapter (Step 8)
 *
 * Domain-scoped specialized agent for Cycle & Bio-Rhythm inquiries.
 * Strictly accesses only the scoped `cycle` context slice (profile, periods, checkIns)
 * and reuses cycleWellnessAssistantService, cycleCalculator, and cycleAnalytics.
 *
 * Privacy & Uncertainty Rules:
 * - Never assumes a default 28-day cycle.
 * - Never invents missing dates.
 * - Distinguishes recorded entries from estimated phase projections.
 * - Non-diagnostic: never provides medical diagnosis or prescriptions.
 * - Strictly private to the employee; never exposed to Team Leaders or Workplace agents.
 */

import {
  processCycleWellnessQuery,
  INTENTS as CYCLE_INTENTS,
} from '../services/cycleWellnessAssistantService.js'
import {
  calculateCycleHistoryAnalytics,
  calculateWellnessAnalytics,
} from '../services/cycleAnalytics.js'

export const CYCLE_AGENT_META = {
  id: 'cycle',
  name: 'Cycle AI Agent',
  shortLabel: 'Cycle & Wellness',
  status: 'available',
  privacyScope: 'Employee-Private (Session-Only). Strictly isolated from Workplace and Leader hubs.',
  description: 'Explains recorded periods, estimated cycle phases, wellness check-ins, and cycle insights.',
}

/**
 * Executes the Cycle AI Agent against strictly scoped cycle data.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {object} params.scopedContext - Must contain only { profile, periods, checkIns, asOfDate }
 * @returns {object} Structured agent response
 */
export function executeCycleAgent({ query = '', scopedContext = {} } = {}) {
  const q = String(query || '').toLowerCase().trim()
  const {
    profile = {},
    periods = [],
    checkIns = [],
    asOfDate = new Date(),
  } = scopedContext

  // 1. Handle explicit settings / update cycle information queries
  if (
    q.includes('where') &&
    (q.includes('update') || q.includes('edit') || q.includes('change') || q.includes('configure') || q.includes('settings')) &&
    (q.includes('cycle') || q.includes('period') || q.includes('profile'))
  ) {
    return {
      agentId: 'cycle',
      agentName: CYCLE_AGENT_META.name,
      status: 'success',
      message:
        'You can update your cycle profile, cycle length regularity, and baseline start date in **Cycle Settings**, or log and edit individual period entries directly from the **Cycle Overview** or **Cycle History** pages. All cycle records remain private and session-only.',
      data: {
        intent: 'UPDATE_CYCLE_INFO',
        cards: [
          { label: 'Profile Status', value: profile?.isConfigured ? 'Configured' : 'Not Configured' },
          { label: 'Recorded Periods', value: `${periods.length} entries` },
        ],
      },
      source: 'CycleContext & Cycle Profile Settings (Employee-Private, Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Cycle Settings', path: '/employee/cycle/settings' },
        { type: 'navigate', label: 'Open Cycle Overview', path: '/employee/cycle' },
        { type: 'navigate', label: 'View Cycle History', path: '/employee/cycle/history' },
      ],
      clarificationRequired: false,
      safetyNotice: 'Cycle information is private to you and resets when the browser session reloads.',
    }
  }

  // 2. Handle explicit "Explain my cycle insights" or holistic "overview of my wellness activity"
  if (
    ((q.includes('explain') || q.includes('what are') || q.includes('understand')) && q.includes('insight')) ||
    ((q.includes('overview') || q.includes('summarize')) && q.includes('wellness') && !q.includes('check-in') && !q.includes('checkin') && !q.includes('month'))
  ) {
    const cycleAnalytics = calculateCycleHistoryAnalytics(periods, profile)
    const wellnessAnalytics = calculateWellnessAnalytics(checkIns)

    const hasCycleData = cycleAnalytics.hasEnoughData
    const hasWellnessData = wellnessAnalytics.hasData

    const parts = []
    if (hasCycleData) {
      parts.push(
        `Your recorded cycle intervals show an average of **${cycleAnalytics.averageInterval} days** across ${cycleAnalytics.validIntervalCount} measured interval(s) (range: ${cycleAnalytics.shortestInterval}–${cycleAnalytics.longestInterval} days).`
      )
    } else {
      parts.push(
        `Cycle interval insights require at least 2 recorded period start dates (currently recorded: ${periods.length}). SYNC FLOW never assumes a default 28-day cycle.`
      )
    }

    if (hasWellnessData) {
      parts.push(
        `You have logged **${wellnessAnalytics.totalCheckIns} wellness check-in(s)**${wellnessAnalytics.averageSleep ? ` with an average self-reported sleep of ${wellnessAnalytics.averageSleep} hours` : ''}.`
      )
    } else {
      parts.push('No daily wellness check-ins are recorded in this session yet.')
    }

    return {
      agentId: 'cycle',
      agentName: CYCLE_AGENT_META.name,
      status: 'success',
      message: `${parts.join(' ')} Insights summarize observed patterns in your own logs without clinical diagnosis.`,
      data: {
        intent: 'CYCLE_INSIGHTS_OVERVIEW',
        cards: [
          {
            label: 'Recorded Periods',
            value: `${periods.length}`,
          },
          {
            label: 'Average Interval',
            value: hasCycleData ? `${cycleAnalytics.averageInterval} days (Recorded)` : 'Needs 2+ periods',
          },
          {
            label: 'Wellness Check-ins',
            value: `${checkIns.length}`,
          },
        ],
      },
      source: 'Cycle Analytics Service & CycleContext (Employee-Private, Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Cycle Insights', path: '/employee/cycle/insights' },
        { type: 'navigate', label: 'Open Cycle Dashboard', path: '/employee/cycle' },
      ],
      clarificationRequired: false,
      safetyNotice: 'Insights are observational summaries only and not medical assessments.',
    }
  }

  // 3. Delegate standard queries to the existing Cycle Wellness Assistant Service
  const serviceResult = processCycleWellnessQuery(query, {
    profile,
    periods,
    checkIns,
    asOfDate,
  })

  const isMedical = serviceResult.intent === CYCLE_INTENTS.MEDICAL_SYMPTOMS
  const isUnknown = serviceResult.intent === CYCLE_INTENTS.UNKNOWN

  let finalMessage = serviceResult.response
  if (serviceResult.additionalNotes) {
    finalMessage += `\n\n${serviceResult.additionalNotes}`
  }

  const actions = (serviceResult.links || []).map((lnk) => ({
    type: 'navigate',
    label: lnk.text,
    path: lnk.path,
  }))

  // Ensure default Cycle Hub action if none returned
  if (actions.length === 0) {
    actions.push({ type: 'navigate', label: 'Open Cycle Dashboard', path: '/employee/cycle' })
  }

  return {
    agentId: 'cycle',
    agentName: CYCLE_AGENT_META.name,
    status: isMedical ? 'safety_notice' : isUnknown ? 'needs_clarification' : 'success',
    message: finalMessage,
    data: {
      intent: serviceResult.intent,
      title: serviceResult.title,
      dataStatus: serviceResult.dataStatus || 'ok',
      cards: serviceResult.cards || [],
      tags: serviceResult.tags || [],
    },
    source: 'CycleContext & Cycle Wellness Assistant Service (Employee-Private, Session-Only)',
    actions,
    clarificationRequired: isUnknown,
    clarificationPrompt: isUnknown
      ? 'Try asking about your estimated cycle phase, last recorded period, cycle history, or wellness check-ins.'
      : undefined,
    safetyNotice: isMedical
      ? 'Non-diagnostic advisory: consult a qualified healthcare professional for severe or unusual symptoms.'
      : null,
  }
}
