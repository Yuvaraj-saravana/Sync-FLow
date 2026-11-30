/**
 * SYNC FLOW – Fitness AI Assistant Domain Service
 * Step 7.5: Fitness AI Assistant Integration
 *
 * Deterministic intent parser and context-aware conversational engine.
 * Generates verified responses based on FitnessContext profile, catalogue,
 * workout routines, and real in-memory history records.
 *
 * Enforces strict safety guardrails for medical/injury queries.
 * Zero fabricated statistics or fake external LLM claims.
 */

import { getAllExercises, getAllRoutines } from './exerciseService.js'
import {
  calculateActivityTotals,
  getFrequentExercises,
  getWeeklyComparison,
} from './fitnessAnalytics.js'

/**
 * Normalizes input text query for matching
 */
function normalizeQuery(text = '') {
  return String(text).toLowerCase().trim()
}

/**
 * Extract target duration in minutes if present in query
 */
function extractDurationMinutes(text = '') {
  const match = text.match(/(\d+)\s*(?:minute|minutes|min|mins|m\b)/i)
  if (match) {
    return parseInt(match[1], 10)
  }
  return null
}

/**
 * Extract workout category if mentioned in query
 */
function extractCategory(text = '') {
  const lower = text.toLowerCase()
  if (lower.includes('stretch')) return 'Stretching'
  if (lower.includes('yoga')) return 'Yoga'
  if (lower.includes('cardio') || lower.includes('aerobic')) return 'Cardio'
  if (lower.includes('strength') || lower.includes('weight')) return 'Strength'
  if (lower.includes('flexibility') || lower.includes('mobility')) return 'Flexibility'
  if (lower.includes('relax') || lower.includes('breath')) return 'Relaxation'
  return null
}

/**
 * Main Assistant Intent Dispatcher
 */
export function processFitnessAssistantQuery({
  query = '',
  profile = null,
  workoutRecords = [],
} = {}) {
  const q = normalizeQuery(query)

  if (!q) {
    return {
      intent: 'empty',
      text: 'Hello! I am your SYNC FLOW Fitness Assistant. Ask me to discover desk-friendly exercises, recommend routines based on your preferences, explain how to perform a movement, or review your session history.',
      actions: [
        { label: 'Suggest desk exercises', query: 'Show me desk-friendly exercises' },
        { label: 'Recommend routine', query: 'Suggest a routine based on my preferences' },
        { label: 'Summarize my history', query: 'How many workouts have I completed?' },
      ],
    }
  }

  // --- 1. MEDICAL / INJURY SAFETY GUARDRAILS (Highest Priority) ---
  const injuryTerms = [
    'pain', 'hurt', 'hurts', 'injur', 'sprain', 'strain', 'tear', 'torn',
    'sharp pain', 'pinching', 'doctor', 'physio', 'rehab', 'sore back',
    'knee pain', 'back pain', 'chest pain', 'dizziness', 'dizzy', 'swollen',
  ]
  const isInjuryQuery = injuryTerms.some((term) => q.includes(term))

  if (isInjuryQuery) {
    return {
      intent: 'safety_warning',
      text: `### Movement Safety Notice & Medical Boundary
**I am an enterprise wellness information assistant, not a doctor or medical professional.**

If you are experiencing sharp pain, pinching, swelling, dizziness, or any acute joint or back discomfort:
1. **Stop exercising immediately.** Never push or work through sharp physical pain.
2. Rest in a neutral, supported posture.
3. Consult a qualified medical practitioner or licensed physiotherapist for personalized diagnostic assessment and treatment protocols.

SYNC FLOW movement routines are intended exclusively for general employee wellness and ergonomic micro-breaks. They cannot treat or rehabilitate clinical injuries.`,
      data: { isSafetyNotice: true },
      actions: [
        { label: 'Browse Gentle Stretches', path: '/employee/fitness/workouts', type: 'link' },
        { label: 'View Fitness Overview', path: '/employee/fitness', type: 'link' },
      ],
    }
  }

  // --- 2. WORKOUT HISTORY & PROGRESS QUERIES ---
  const historyKeywords = [
    'how many workout', 'my workout', 'my session', 'last workout', 'recent workout',
    'workout history', 'summarize my activity', 'activity this week', 'frequent exercise',
    'most often', 'how much time', 'completed workout', 'stats', 'progress',
  ]
  const isHistoryQuery = historyKeywords.some((term) => q.includes(term))

  if (isHistoryQuery) {
    const totals = calculateActivityTotals(workoutRecords)
    const frequent = getFrequentExercises(workoutRecords, 3)
    const latest = workoutRecords?.[0] || null
    const weeklyComp = getWeeklyComparison(workoutRecords)

    if (!totals.hasData) {
      return {
        intent: 'history_summary',
        text: `### Session Activity Summary
You have not logged any workout sessions during this application session yet.

In accordance with SYNC FLOW session-only privacy conventions, activity is tracked in application memory. Once you complete or partially complete a routine in the Workout Library, verified metrics (duration, completed sets, reps) will appear here.`,
        actions: [
          { label: 'Explore Workout Library', path: '/employee/fitness/workouts', type: 'link' },
          { label: 'Start 5-Min Desk Reset', path: '/employee/fitness/session/rt_desk_reset', type: 'start_routine', id: 'rt_desk_reset' },
        ],
      }
    }

    // Has actual data!
    let detailsText = `### Your Current Fitness History
- **Total Sessions Recorded:** ${totals.totalSessions} (${totals.completedSessions} completed, ${totals.partiallyCompletedSessions} partial)
- **Total Recorded Time:** ${totals.formattedDuration} (${totals.totalDurationMinutes} minutes)
- **Exercises Completed:** ${totals.totalExercisesCompleted} movements across ${totals.totalSetsCompleted} sets`

    if (totals.totalRepsCompleted > 0) {
      detailsText += `\n- **Repetitions Logged:** ${totals.totalRepsCompleted} reps`
    }

    if (latest) {
      detailsText += `\n- **Most Recent Session:** ${latest.title} (${latest.durationMinutes}m on ${new Date(latest.completedAt || latest.date).toLocaleDateString()})`
    }

    if (frequent.length > 0) {
      detailsText += `\n- **Most Frequent Exercise:** ${frequent[0].name} (completed ${frequent[0].completedCount} times)`
    }

    if (weeklyComp.hasEnoughData) {
      detailsText += `\n\n*Weekly trend:* ${weeklyComp.message}`
    }

    return {
      intent: 'history_summary',
      text: detailsText,
      data: { totals, latest, frequent },
      actions: [
        { label: 'View Full History Log', path: '/employee/fitness/history', type: 'link' },
        { label: 'View Insights Dashboard', path: '/employee/fitness/progress', type: 'link' },
      ],
    }
  }

  // --- 3. SPECIFIC EXERCISE INSTRUCTION QUERY ---
  const allExercises = getAllExercises()
  const matchingSpecificExercise = allExercises.find((ex) => {
    const nameLower = ex.name.toLowerCase()
    return q.includes(nameLower) ||
      (q.includes('how to perform') && nameLower.split(' ').some((word) => word.length > 4 && q.includes(word))) ||
      (q.includes('chair squat') && ex.id.includes('chair_squats')) ||
      (q.includes('neck roll') && ex.id.includes('neck_rolls')) ||
      (q.includes('pushup') && ex.id.includes('pushups')) ||
      (q.includes('cat cow') && ex.id.includes('cat_cow')) ||
      (q.includes('box breathing') && ex.id.includes('box_breathing')) ||
      (q.includes('bridge') && ex.id.includes('bridge'))
  })

  if (matchingSpecificExercise && (q.includes('how') || q.includes('explain') || q.includes('perform') || q.includes('instructions') || q.includes('tell me about'))) {
    const stepsFormatted = (matchingSpecificExercise.instructions || [])
      .map((step, idx) => `${idx + 1}. ${step}`)
      .join('\n')

    return {
      intent: 'exercise_instruction',
      text: `### How to Perform: ${matchingSpecificExercise.name}
**Category:** ${matchingSpecificExercise.category} • **Difficulty:** ${matchingSpecificExercise.difficulty} • **Duration:** ~${matchingSpecificExercise.durationMinutes}m

**Intended Movement Focus:**
${matchingSpecificExercise.movementFocus}

**Step-by-Step Instructions:**
${stepsFormatted}

**Form Guidance:**
${matchingSpecificExercise.safetyInstructions?.[0] || 'Perform smoothly without jerking. Discontinue if discomfort arises.'}`,
      data: { exercise: matchingSpecificExercise },
      actions: [
        { label: 'View Exercise Details', path: `/employee/fitness/exercise/${matchingSpecificExercise.id}`, type: 'link' },
        { label: 'Start Movement Session', path: `/employee/fitness/session/${matchingSpecificExercise.id}`, type: 'start_exercise', id: matchingSpecificExercise.id },
      ],
    }
  }

  // --- 4. ROUTINE RECOMMENDATION QUERY ---
  const allRoutines = getAllRoutines()
  const isRoutineQuery =
    q.includes('routine') ||
    q.includes('workout program') ||
    q.includes('suggest a workout') ||
    q.includes('recommend a workout') ||
    q.includes('help me choose') ||
    q.includes('what routines')

  if (isRoutineQuery) {
    const targetMin = extractDurationMinutes(q) || profile?.preferredDurationMinutes || null
    const requestedCat = extractCategory(q)
    const preferredCats = requestedCat
      ? [requestedCat]
      : (profile?.preferredCategories?.length ? profile.preferredCategories : ['Stretching', 'Yoga'])

    // Find best matching routine
    let matchedRoutine = allRoutines.find((rt) => {
      if (requestedCat && !rt.categories.some((c) => c.toLowerCase() === requestedCat.toLowerCase())) {
        return false
      }
      if (targetMin && Math.abs(rt.estimatedMinutes - targetMin) > 5) {
        return false
      }
      return true
    })

    if (!matchedRoutine) {
      matchedRoutine = allRoutines.find((rt) =>
        rt.categories.some((c) => preferredCats.some((pc) => pc.toLowerCase() === c.toLowerCase()))
      ) || allRoutines[0]
    }

    const whySelected = requestedCat
      ? `Selected because you requested a ${requestedCat} routine.`
      : profile?.isConfigured
      ? `Selected to align with your profile preferences: ${preferredCats.join(', ')}${targetMin ? ` and ${targetMin} min duration` : ''}.`
      : 'Foundational beginner routine recommended for workplace movement.'

    return {
      intent: 'routine_recommendation',
      text: `### Recommended Routine: ${matchedRoutine.title}
*${whySelected}*

- **Duration:** ~${matchedRoutine.estimatedMinutes} minutes
- **Difficulty:** ${matchedRoutine.difficulty}
- **Categories:** ${matchedRoutine.categories.join(', ')}
- **Equipment:** ${matchedRoutine.equipment}
- **Desk Friendly:** ${matchedRoutine.isDeskFriendly ? 'Yes (Can be performed at workstation)' : 'Floor space / mat recommended'}

**Overview:**
${matchedRoutine.description}

**Movements Included (${matchedRoutine.movements.length}):**
${matchedRoutine.movements.map((m, idx) => `${idx + 1}. ${m.title} (${m.guidance})`).join('\n')}`,
      data: { routine: matchedRoutine },
      actions: [
        { label: 'Start Guided Workout', path: `/employee/fitness/session/${matchedRoutine.id}`, type: 'start_routine', id: matchedRoutine.id },
        { label: 'Browse All Routines', path: '/employee/fitness/workouts', type: 'link' },
      ],
    }
  }

  // --- 5. EXERCISE DISCOVERY QUERY (Desk-friendly, No Equipment, Duration, Beginner) ---
  const isDiscoveryQuery =
    q.includes('desk') ||
    q.includes('exercise') ||
    q.includes('suggest') ||
    q.includes('beginner') ||
    q.includes('no equipment') ||
    q.includes('without equipment') ||
    q.includes('quick') ||
    extractDurationMinutes(q) !== null ||
    extractCategory(q) !== null

  if (isDiscoveryQuery) {
    const isDeskOnly = q.includes('desk') || q.includes('chair') || q.includes('workstation')
    const noEquip = q.includes('no equipment') || q.includes('without equipment') || profile?.equipmentAvailability === 'No equipment'
    const requestedCat = extractCategory(q)
    const targetMin = extractDurationMinutes(q)

    let matches = allExercises.filter((ex) => {
      if (isDeskOnly && !ex.isDeskFriendly) return false
      if (noEquip && ex.equipment !== 'No equipment') return false
      if (requestedCat && ex.category.toLowerCase() !== requestedCat.toLowerCase()) return false
      if (targetMin && ex.durationMinutes > targetMin) return false
      return true
    })

    if (matches.length === 0) {
      matches = allExercises.filter((ex) => ex.difficulty === 'Beginner')
    }

    const topMatches = matches.slice(0, 3)

    return {
      intent: 'exercise_discovery',
      text: `### Recommended Movements for You
Here are ${topMatches.length} tailored exercises matching your criteria:

${topMatches.map((ex, idx) => `**${idx + 1}. [${ex.name}](/employee/fitness/exercise/${ex.id})**
- Category: ${ex.category} • Duration: ~${ex.durationMinutes}m • Level: ${ex.difficulty}
- Movement Focus: ${ex.movementFocus}
- Equipment: ${ex.equipment}${ex.isDeskFriendly ? ' • *Desk Friendly*' : ''}`).join('\n\n')}

*Reminder: Move smoothly and stop immediately if you experience pain or pinching.*`,
      data: { exercises: topMatches },
      actions: [
        { label: `View ${topMatches[0].name}`, path: `/employee/fitness/exercise/${topMatches[0].id}`, type: 'link' },
        { label: 'Browse Workout Library', path: '/employee/fitness/workouts', type: 'link' },
      ],
    }
  }

  // --- 6. SESSION RUNNER & TRACKER GUIDANCE ---
  if (q.includes('how do i start') || q.includes('how to start') || q.includes('track rep') || q.includes('timer') || q.includes('rest interval')) {
    return {
      intent: 'session_guidance',
      text: `### How Interactive Workout Sessions Work in SYNC FLOW
1. **Starting a Workout:** Open any routine in the **Workout Library** or exercise detail page and click **"Start Routine"** or **"Start Session"**.
2. **Reviewing Sequence:** You will see a pre-start screen outlining all included movements, equipment, and recommended sets. Click **"Begin Workout"** to launch.
3. **Tracking Sets & Reps:**
   - **Repetition Exercises:** Use the plus/minus stepper to confirm actual completed reps, then click **"Complete Set"**.
   - **Hold/Duration Exercises:** Use the interactive countdown timer with Start, Pause, and Reset controls.
4. **Rest Intervals:** Rest countdown screens automatically appear between sets. You can catch your breath or click **"Skip Rest & Continue"** at any time.
5. **Finishing or Exiting:** Click **"End Session"** to review your verified session summary. You can finish early with saved partial progress or discard without saving.`,
      actions: [
        { label: 'Try 5-Minute Desk Reset', path: '/employee/fitness/session/rt_desk_reset', type: 'start_routine', id: 'rt_desk_reset' },
        { label: 'Browse Workout Library', path: '/employee/fitness/workouts', type: 'link' },
      ],
    }
  }

  // --- 7. GENERAL EDUCATIONAL QUESTIONS ---
  const isFitnessEducationQuery =
    (q.includes('difference') || q.includes('what is') || q.includes('benefit') || q.includes('why') || q.includes('concept')) &&
    (q.includes('stretch') || q.includes('cardio') || q.includes('yoga') || q.includes('strength') || q.includes('flexibility') || q.includes('mobility') || q.includes('workout') || q.includes('exercise') || q.includes('movement') || q.includes('pacing'))

  if (isFitnessEducationQuery) {
    return {
      intent: 'educational',
      text: `### Movement Concepts & Pacing
- **Stretching:** Restores natural resting length to shortened muscles (such as neck, chest, and hip flexors) caused by prolonged seated posture.
- **Yoga & Mobility:** Combines breath regulation with multi-joint coordination to improve active range of motion and down-regulate the nervous system.
- **Cardio Conditioning:** Low-impact rhythmic movement (marching, step-touches) that stimulates peripheral circulation and oxygen delivery without joint jarring.
- **Strength Foundations:** Functional bodyweight resistance (chair squats, wall push-ups) to strengthen joint stabilizers and core posture resilience.

*Pacing Principle: Gentle, consistent movement distributed throughout the workday supports focus and spinal health far more sustainably than sporadic high-intensity strain.*`,
      actions: [
        { label: 'Browse Movements by Category', path: '/employee/fitness/workouts', type: 'link' },
        { label: 'Configure Profile Preferences', path: '/employee/fitness/profile', type: 'link' },
      ],
    }
  }

  // --- 8. GRACEFUL FALLBACK ---
  return {
    intent: 'fallback',
    text: `I'm here to assist with your workplace movement and fitness questions. I can help you:
- **Discover exercises:** *"Show me desk-friendly stretches"* or *"Exercises with no equipment"*
- **Recommend routines:** *"Suggest a 10-minute beginner routine"*
- **Explain techniques:** *"How do I perform a chair squat?"*
- **Review your progress:** *"How many workouts have I completed?"*
- **Explain workout flow:** *"How do I start a workout session?"*

How can I help support your movement today?`,
    actions: [
      { label: 'Desk-Friendly Stretches', query: 'Show me desk-friendly exercises' },
      { label: 'Recommend a Routine', query: 'Suggest a routine based on my preferences' },
      { label: 'Check Workout History', query: 'How many workouts have I completed?' },
    ],
  }
}

/**
 * Common quick prompts presented as chips in the assistant interface
 */
export const SUGGESTED_ASSISTANT_QUERIES = [
  'Show me desk-friendly stretches',
  'Suggest a 10-minute beginner routine',
  'How to perform chair squats?',
  'How many workouts have I completed?',
  'Exercises with no equipment',
  'How do I start a workout session?'
]
