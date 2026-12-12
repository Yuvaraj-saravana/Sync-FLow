/**
 * SYNC FLOW – Fitness AI Agent Adapter (Step 8)
 *
 * Domain-scoped specialized agent for Fitness, Exercise Discovery, Guided Routines,
 * Workout History, and Activity Analytics.
 *
 * Strictly accesses only the scoped `fitness` context slice:
 * { profile (preferences only), workoutRecords, activitySummary }.
 * Never accesses age, weight, height, medical notes, or CycleContext data.
 */

import { processFitnessAssistantQuery } from '../services/fitnessAssistantService.js'
import {
  calculateActivityTotals,
  getWeeklyComparison,
} from '../services/fitnessAnalytics.js'
import { getAllRoutines } from '../services/exerciseService.js'

export const FITNESS_AGENT_META = {
  id: 'fitness',
  name: 'Fitness AI Agent',
  shortLabel: 'Fitness & Movement',
  status: 'available',
  privacyScope: 'Employee-Private (Session-Only). Uses stated fitness preferences & workout logs only; zero cycle data.',
  description: 'Recommends exercises & routines from preferences, explains form, and summarizes recorded workout sessions.',
}

/**
 * Maps internal fitnessAssistantService actions into normalized orchestrator action contracts.
 */
function mapFitnessActions(actions = [], data = null) {
  const mapped = (actions || [])
    .filter((a) => a.path)
    .map((a) => {
      if (a.type === 'start_routine' && a.id) {
        return {
          type: 'start_workout',
          label: a.label,
          routineId: a.id,
          path: '/employee/fitness/workouts',
        }
      }
      if (a.type === 'start_exercise' && a.id) {
        return {
          type: 'start_workout',
          label: a.label,
          exerciseId: a.id,
          path: `/employee/fitness/exercise/${a.id}`,
        }
      }
      return {
        type: 'navigate',
        label: a.label,
        path: a.path,
      }
    })

  // Ensure default navigation exists
  if (mapped.length === 0) {
    if (data?.routine?.id) {
      mapped.push({
        type: 'start_workout',
        label: `Start ${data.routine.title}`,
        routineId: data.routine.id,
        path: '/employee/fitness/workouts',
      })
    }
    mapped.push({
      type: 'navigate',
      label: 'Open Fitness Workout Library',
      path: '/employee/fitness/workouts',
    })
  }

  return mapped
}

/**
 * Executes the Fitness AI Agent against strictly scoped fitness preferences and logs.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {object} params.scopedContext - Must contain only { profile (preferences), workoutRecords, activitySummary }
 * @returns {object} Structured agent response
 */
export function executeFitnessAgent({ query = '', scopedContext = {} } = {}) {
  const q = String(query || '').toLowerCase().trim()
  const {
    profile = null,
    workoutRecords = [],
  } = scopedContext

  // Handle explicit "How many sets did I complete?" or set-count queries cleanly
  if (q.includes('set') && (q.includes('complete') || q.includes('how many') || q.includes('did i') || q.includes('logged'))) {
    const totals = calculateActivityTotals(workoutRecords)
    if (!totals.hasData) {
      return {
        agentId: 'fitness',
        agentName: FITNESS_AGENT_META.name,
        status: 'success',
        message:
          'You have not completed any workout sets in this session yet (0 sessions recorded). Start a guided routine or individual movement to log completed sets.',
        data: {
          intent: 'SETS_SUMMARY_EMPTY',
          totalSessions: 0,
          totalSetsCompleted: 0,
        },
        source: 'FitnessContext & Fitness Analytics Service (Session-Only)',
        actions: [
          { type: 'navigate', label: 'Open Fitness Workout Library', path: '/employee/fitness/workouts' },
          { type: 'navigate', label: 'Open Fitness History', path: '/employee/fitness/history' },
        ],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    return {
      agentId: 'fitness',
      agentName: FITNESS_AGENT_META.name,
      status: 'success',
      message: `Across **${totals.totalSessions} session(s)** recorded in this session, you completed **${totals.totalSetsCompleted} set(s)**${totals.totalRepsCompleted > 0 ? ` and logged **${totals.totalRepsCompleted} repetition(s)**` : ''} (${totals.totalExercisesCompleted} exercises finished, ${totals.formattedDuration} total time).`,
      data: {
        intent: 'SETS_SUMMARY',
        totalSessions: totals.totalSessions,
        totalSetsCompleted: totals.totalSetsCompleted,
        totalRepsCompleted: totals.totalRepsCompleted,
        totalExercisesCompleted: totals.totalExercisesCompleted,
      },
      source: 'FitnessContext & Fitness Analytics Service (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Fitness History', path: '/employee/fitness/history' },
        { type: 'navigate', label: 'Open Fitness Insights', path: '/employee/fitness/progress' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // Handle explicit "this week" or multi-domain "activity / fitness summary / overview" queries
  if (
    q.includes('this week') ||
    q.includes('weekly') ||
    ((q.includes('summarize') || q.includes('summary') || q.includes('overview')) &&
      (q.includes('activity') || q.includes('fitness') || q.includes('wellness')))
  ) {
    const totals = calculateActivityTotals(workoutRecords)
    const weeklyComp = getWeeklyComparison(workoutRecords)

    if (!totals.hasData) {
      return {
        agentId: 'fitness',
        agentName: FITNESS_AGENT_META.name,
        status: 'success',
        message:
          'No workout sessions have been logged yet in the current session. All statistics stay strictly tied to actual completed workouts.',
        data: {
          intent: 'WEEKLY_ACTIVITY_EMPTY',
          totalSessions: 0,
        },
        source: 'FitnessContext & Fitness Analytics Service (Session-Only)',
        actions: [
          { type: 'navigate', label: 'Open Fitness Workout Library', path: '/employee/fitness/workouts' },
          { type: 'navigate', label: 'Open Fitness Insights', path: '/employee/fitness/progress' },
        ],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    return {
      agentId: 'fitness',
      agentName: FITNESS_AGENT_META.name,
      status: 'success',
      message: `In this session, you have recorded **${totals.totalSessions} workout session(s)** (${totals.formattedDuration} total, ${totals.totalSetsCompleted} sets, ${totals.totalExercisesCompleted} completed exercises). This week: **${weeklyComp.currentWeekSessions} session(s)** totaling **${weeklyComp.currentWeekMinutes} minutes**.`,
      data: {
        intent: 'FITNESS_ACTIVITY_SUMMARY',
        totals,
        currentWeekSessions: weeklyComp.currentWeekSessions,
        currentWeekMinutes: weeklyComp.currentWeekMinutes,
        hasComparison: weeklyComp.hasEnoughData,
      },
      source: 'FitnessContext & Fitness Analytics Service (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Fitness Insights', path: '/employee/fitness/progress' },
        { type: 'navigate', label: 'Open Fitness History', path: '/employee/fitness/history' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // Handle explicit "start a guided routine" query
  if ((q.includes('start') || q.includes('launch')) && (q.includes('routine') || q.includes('guided'))) {
    const routines = getAllRoutines()
    const prefCats = profile?.preferredCategories || []
    const matched =
      routines.find((rt) =>
        rt.categories.some((c) => prefCats.some((pc) => pc.toLowerCase() === c.toLowerCase()))
      ) || routines[0]

    return {
      agentId: 'fitness',
      agentName: FITNESS_AGENT_META.name,
      status: 'success',
      message: `Ready to begin **${matched.title}** (~${matched.estimatedMinutes} min, ${matched.difficulty}, ${matched.movements.length} movements). You can launch the interactive workout session directly or review the full Workout Library first.`,
      data: {
        intent: 'START_GUIDED_ROUTINE',
        routine: matched,
      },
      source: 'Fitness Routine Catalogue & FitnessContext',
      actions: [
        {
          type: 'start_workout',
          label: `Start ${matched.title}`,
          routineId: matched.id,
          path: '/employee/fitness/workouts',
        },
        {
          type: 'navigate',
          label: 'Open Fitness Workout Library',
          path: '/employee/fitness/workouts',
        },
      ],
      clarificationRequired: false,
      safetyNotice: 'Stop immediately if you feel sharp pain, dizziness, or unusual discomfort.',
    }
  }

  // Delegate standard queries to existing fitnessAssistantService
  const result = processFitnessAssistantQuery({
    query,
    profile,
    workoutRecords,
  })

  const isSafety = result.intent === 'safety_warning'
  const isFallback = result.intent === 'fallback'

  return {
    agentId: 'fitness',
    agentName: FITNESS_AGENT_META.name,
    status: isSafety ? 'safety_notice' : isFallback ? 'needs_clarification' : 'success',
    message: result.text,
    data: {
      intent: result.intent,
      ...(result.data || {}),
    },
    source: 'FitnessContext, Exercise Catalogue & Fitness Analytics (Session-Only)',
    actions: mapFitnessActions(result.actions, result.data),
    clarificationRequired: isFallback,
    clarificationPrompt: isFallback
      ? 'Try asking for desk-friendly stretches, a routine matching your preferences, exercise instructions, or your workout history.'
      : undefined,
    safetyNotice: isSafety
      ? 'Not a medical diagnosis: discontinue exercises that cause pain and consult a clinician.'
      : null,
  }
}
