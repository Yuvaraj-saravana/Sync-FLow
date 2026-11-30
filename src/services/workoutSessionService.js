/**
 * SYNC FLOW – Workout Session Domain & Calculation Service
 * Step 7.3: Interactive Workout Sessions & Real-Time Tracking
 *
 * Pure functions for prescription parsing, session initialization,
 * state validation, and non-prescriptive workout summary calculations.
 */

/**
 * Parses recommended sets/reps string into structured execution parameters.
 * Examples:
 * - "3 sets of 10–12 repetitions" -> type: 'reps', totalSets: 3, targetReps: 12, targetDurationSeconds: null
 * - "2 sets of 45-second holds per leg" -> type: 'duration', totalSets: 2, targetReps: null, targetDurationSeconds: 45
 * - "1 continuous restorative hold of 5–8 minutes" -> type: 'duration', totalSets: 1, targetReps: null, targetDurationSeconds: 300
 */
export function parsePrescription(prescriptionStr = '', fallbackMinutes = 3) {
  if (!prescriptionStr || typeof prescriptionStr !== 'string') {
    return {
      type: 'duration',
      totalSets: 1,
      targetReps: null,
      targetDurationSeconds: Math.max(30, Math.round((Number(fallbackMinutes) || 3) * 60)),
    }
  }

  const str = prescriptionStr.toLowerCase()

  // 1. Detect total sets
  let totalSets = 1
  const setsMatch = str.match(/(\d+)\s*(?:sets|rounds|circuits)/)
  if (setsMatch) {
    totalSets = Math.max(1, parseInt(setsMatch[1], 10))
  }

  // 2. Check for hold / duration in seconds or minutes
  const secondsMatch = str.match(/(\d+)(?:[-–]\d+)?[\s-]*(?:seconds|second|secs|sec)\b/)
  const minutesMatch = str.match(/(\d+)(?:[-–](\d+))?[\s-]*(?:minutes|minute|mins|min)\b/)

  const isDuration =
    str.includes('hold') ||
    str.includes('breath') ||
    str.includes('continuous') ||
    str.includes('second') ||
    str.includes('minute') ||
    str.includes('restorative')

  if (isDuration) {
    let durationSeconds = 45 // sensible default
    if (secondsMatch) {
      durationSeconds = parseInt(secondsMatch[1], 10)
    } else if (minutesMatch) {
      const lowerMin = parseInt(minutesMatch[1], 10)
      const upperMin = minutesMatch[2] ? parseInt(minutesMatch[2], 10) : lowerMin
      durationSeconds = Math.round(((lowerMin + upperMin) / 2) * 60)
    } else if (fallbackMinutes) {
      durationSeconds = Math.max(30, Math.round(Number(fallbackMinutes) * 60))
    }

    return {
      type: 'duration',
      totalSets,
      targetReps: null,
      targetDurationSeconds: Math.max(10, durationSeconds),
    }
  }

  // 3. Check for reps
  const repsMatch = str.match(/(\d+)(?:[-–](\d+))?[\s-]*(?:reps|repetitions|circles|rolls|punches|cycles)\b/)
  let targetReps = 10
  if (repsMatch) {
    targetReps = repsMatch[2] ? parseInt(repsMatch[2], 10) : parseInt(repsMatch[1], 10)
    return {
      type: 'reps',
      totalSets,
      targetReps: Math.max(1, targetReps),
      targetDurationSeconds: null,
    }
  }

  // Fallback: if 'repetition' or 'rep' appears anywhere
  if (str.includes('rep')) {
    return {
      type: 'reps',
      totalSets,
      targetReps: 10,
      targetDurationSeconds: null,
    }
  }

  // Default to duration
  return {
    type: 'duration',
    totalSets,
    targetReps: null,
    targetDurationSeconds: Math.max(30, Math.round((Number(fallbackMinutes) || 3) * 60)),
  }
}

/**
 * Parses rest interval guidance into seconds
 * Examples:
 * - "30 seconds between sets" -> 30
 * - "45 seconds" -> 45
 * - "None" / "None needed" -> 0
 */
export function parseRestSeconds(restGuidance = '', defaultRest = 30) {
  if (!restGuidance || typeof restGuidance !== 'string') return defaultRest
  const str = restGuidance.toLowerCase().trim()

  if (/\b(?:none|zero|0\s*sec)\b/.test(str)) {
    return 0
  }

  const match = str.match(/(\d+)[\s-]*(?:seconds|second|secs|sec)\b/)
  if (match) {
    return Math.max(0, parseInt(match[1], 10))
  }

  return defaultRest
}

/**
 * Initializes a new workout session model from a routine or individual exercise
 */
export function createSessionModel({
  sessionId,
  routine = null,
  exercise = null,
  customTitle = null,
}) {
  if (!routine && !exercise) {
    return { isValid: false, error: 'A valid workout routine or exercise must be provided.' }
  }

  const id = sessionId || `sess_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`

  let title = customTitle || 'Workout Session'
  let sourceType = 'routine'
  let sourceId = ''
  let categories = []
  let rawMovements = []

  if (routine) {
    title = customTitle || routine.title
    sourceType = 'routine'
    sourceId = routine.id
    categories = Array.isArray(routine.categories) ? routine.categories : ['General']
    rawMovements = routine.movements || []
  } else if (exercise) {
    title = customTitle || exercise.name
    sourceType = 'exercise'
    sourceId = exercise.id
    categories = [exercise.category || 'General']
    rawMovements = [
      {
        exerciseId: exercise.id,
        title: exercise.name,
        guidance: exercise.recommendedSetsReps || '1 session',
        restSeconds: parseRestSeconds(exercise.restIntervalGuidance || exercise.restInterval, 30),
        exerciseRef: exercise,
      },
    ]
  }

  if (rawMovements.length === 0) {
    return { isValid: false, error: 'The selected workout contains no movements.' }
  }

  // Build normalized movement sequence with set trackers
  const movements = rawMovements.map((item, index) => {
    const exerciseRef = item.exerciseRef || null
    const prescriptionText = item.guidance || exerciseRef?.recommendedSetsReps || '1 set'
    const fallbackMins = exerciseRef?.durationMinutes || exerciseRef?.estimatedMinutes || 3
    const parsed = parsePrescription(prescriptionText, fallbackMins)

    const restSecs =
      typeof item.restSeconds === 'number'
        ? item.restSeconds
        : parseRestSeconds(exerciseRef?.restIntervalGuidance || exerciseRef?.restInterval, 30)

    // Build sets array
    const sets = Array.from({ length: parsed.totalSets }, (_, setIdx) => ({
      setNumber: setIdx + 1,
      targetReps: parsed.targetReps,
      targetDurationSeconds: parsed.targetDurationSeconds,
      completedReps: parsed.type === 'reps' ? parsed.targetReps : null,
      isCompleted: false,
      completedAt: null,
    }))

    return {
      index,
      exerciseId: item.exerciseId || `ex_${index}`,
      name: item.title || exerciseRef?.name || `Movement ${index + 1}`,
      category: exerciseRef?.category || categories[0] || 'Movement',
      movementFocus: exerciseRef?.movementFocus || 'General Mobility',
      instructions: Array.isArray(exerciseRef?.instructions) ? exerciseRef.instructions : [],
      safetyInstructions: Array.isArray(exerciseRef?.safetyInstructions)
        ? exerciseRef.safetyInstructions
        : exerciseRef?.safetyGuidance
        ? [exerciseRef.safetyGuidance]
        : [],
      modifications: Array.isArray(exerciseRef?.modifications)
        ? exerciseRef.modifications
        : exerciseRef?.modifications
        ? [exerciseRef.modifications]
        : [],
      equipment: exerciseRef?.equipment || exerciseRef?.equipmentRequired || 'No equipment',
      isDeskFriendly: exerciseRef?.isDeskFriendly || false,
      prescriptionType: parsed.type, // 'reps' | 'duration'
      totalSets: parsed.totalSets,
      targetReps: parsed.targetReps,
      targetDurationSeconds: parsed.targetDurationSeconds,
      restSeconds: restSecs,
      sets,
      isCompleted: false,
      isSkipped: false,
      skipReason: null,
      durationSpentSeconds: 0,
    }
  })

  const session = {
    id,
    title,
    sourceType,
    sourceId,
    categories,
    movements,
    currentExerciseIndex: 0,
    currentSetIndex: 0,
    phase: 'exercise', // 'exercise' | 'set_rest' | 'exercise_rest' | 'completed'
    status: 'not_started', // 'not_started' | 'active' | 'paused' | 'completed' | 'partially_completed'
    startedAt: null,
    endedAt: null,
    totalElapsedSeconds: 0,
    createdAt: new Date().toISOString(),
  }

  return { isValid: true, session }
}

/**
 * Calculates a verified, non-prescriptive workout session summary
 */
export function calculateSessionSummary(session) {
  if (!session || !Array.isArray(session.movements)) {
    return null
  }

  const movements = session.movements
  const totalExercises = movements.length

  let exercisesCompleted = 0
  let exercisesSkipped = 0
  let setsCompleted = 0
  let totalRepsCompleted = 0

  movements.forEach((movement) => {
    if (movement.isCompleted) {
      exercisesCompleted += 1
    } else if (movement.isSkipped) {
      exercisesSkipped += 1
    }

    if (Array.isArray(movement.sets)) {
      movement.sets.forEach((set) => {
        if (set.isCompleted) {
          setsCompleted += 1
          if (movement.prescriptionType === 'reps' && typeof set.completedReps === 'number') {
            totalRepsCompleted += set.completedReps
          }
        }
      })
    }
  })

  const elapsedSeconds = Math.max(0, Math.round(session.totalElapsedSeconds || 0))
  const isPartiallyCompleted =
    session.status === 'partially_completed' ||
    (exercisesCompleted < totalExercises && exercisesCompleted + exercisesSkipped < totalExercises)

  const status = isPartiallyCompleted ? 'partially_completed' : 'completed'

  const neutralMessage =
    status === 'completed'
      ? 'Workout session finished. Consistent movement during workdays supports joint mobility and physical well-being.'
      : 'Session ended early. Even brief periods of movement contribute positively to physical reset and posture support.'

  return {
    sessionId: session.id,
    title: session.title,
    sourceType: session.sourceType,
    sourceId: session.sourceId,
    categories: session.categories || [],
    status,
    totalElapsedSeconds: elapsedSeconds,
    formattedDuration: formatTimeMMSS(elapsedSeconds),
    totalExercises,
    exercisesCompleted,
    exercisesSkipped,
    setsCompleted,
    totalRepsCompleted,
    completedAt: session.endedAt || new Date().toISOString(),
    neutralMessage,
    // Zero fabricated metrics
    isSessionOnly: true,
  }
}

/**
 * Formats seconds into MM:SS string
 */
export function formatTimeMMSS(totalSeconds = 0) {
  const safe = Math.max(0, Math.round(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  const mm = mins.toString().padStart(2, '0')
  const ss = secs.toString().padStart(2, '0')
  return `${mm}:${ss}`
}
