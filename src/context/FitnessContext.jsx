import { useState, useMemo, useCallback } from 'react'
import { FitnessContext } from './fitnessContextDef'
import { validateFitnessProfile } from '../services/fitnessProfileValidation'
import {
  createSessionModel,
  calculateSessionSummary,
} from '../services/workoutSessionService'

export function FitnessProvider({ children }) {
  // 1. Session-only in-memory fitness profile
  const [profile, setProfile] = useState({
    isConfigured: false,
    age: null,
    heightCm: null,
    weightKg: null,
    primaryGoal: '',
    experienceLevel: '',
    preferredCategories: [],
    preferredDurationMinutes: null,
    preferredDays: [],
    equipmentAvailability: '',
    preferredEnvironment: '',
    accessibilityConsiderations: '',
    notes: '',
    completionPercentage: 0,
    updatedAt: null,
  })

  // 2. Session-only in-memory workout records (Zero fabricated logs)
  // Array of { id, date, workoutId, title, category, durationMinutes, completedAt, notes }
  const [workoutRecords, setWorkoutRecords] = useState([])

  // 3. Step 7.3: In-memory active workout sessions dictionary & session summaries
  const [activeSessions, setActiveSessions] = useState({})
  const [sessionSummaries, setSessionSummaries] = useState({})

  // Save / Update profile with validation
  const saveProfile = useCallback((rawProfileData) => {
    const { isValid, errors, sanitized, completionPercentage } = validateFitnessProfile(rawProfileData)
    if (!isValid) {
      return { success: false, errors }
    }

    setProfile({
      ...sanitized,
      isConfigured: true,
      completionPercentage,
      updatedAt: new Date().toISOString(),
    })

    return { success: true, profile: sanitized }
  }, [])

  // Reset profile to default unconfigured state
  const resetProfile = useCallback(() => {
    setProfile({
      isConfigured: false,
      age: null,
      heightCm: null,
      weightKg: null,
      primaryGoal: '',
      experienceLevel: '',
      preferredCategories: [],
      preferredDurationMinutes: null,
      preferredDays: [],
      equipmentAvailability: '',
      preferredEnvironment: '',
      accessibilityConsiderations: '',
      notes: '',
      completionPercentage: 0,
      updatedAt: null,
    })
    setWorkoutRecords([])
    setActiveSessions({})
    setSessionSummaries({})
  }, [])

  // Activity summary derived strictly from actual session logs
  const activitySummary = useMemo(() => {
    const hasRecords = workoutRecords.length > 0
    let totalMinutes = 0
    const categoriesCount = {}

    for (const record of workoutRecords) {
      totalMinutes += Number(record.durationMinutes) || 0
      const cat = record.category || 'General'
      categoriesCount[cat] = (categoriesCount[cat] || 0) + 1
    }

    return {
      hasRecords,
      totalWorkouts: workoutRecords.length,
      totalMinutes: Math.round(totalMinutes),
      categoriesCount,
    }
  }, [workoutRecords])

  // --- Step 7.3: Workout Session Actions ---

  /**
   * Initializes and stores an in-memory workout session
   */
  const createWorkoutSession = useCallback(({ routine, exercise, customTitle, sessionId }) => {
    const { isValid, error, session } = createSessionModel({
      sessionId,
      routine,
      exercise,
      customTitle,
    })

    if (!isValid || !session) {
      return { success: false, error: error || 'Failed to create workout session' }
    }

    setActiveSessions((prev) => ({
      ...prev,
      [session.id]: session,
    }))

    return { success: true, session }
  }, [])

  /**
   * Retrieves an in-memory session by ID
   */
  const getSession = useCallback((sessionId) => {
    if (!sessionId) return null
    return activeSessions[sessionId] || null
  }, [activeSessions])

  /**
   * Updates an in-memory session state
   */
  const updateSessionState = useCallback((sessionId, updaterOrPatch) => {
    if (!sessionId) return
    setActiveSessions((prev) => {
      const current = prev[sessionId]
      if (!current) return prev
      const patch = typeof updaterOrPatch === 'function' ? updaterOrPatch(current) : updaterOrPatch
      return {
        ...prev,
        [sessionId]: {
          ...current,
          ...patch,
        },
      }
    })
  }, [])

  /**
   * Starts a workout session
   */
  const startSession = useCallback((sessionId) => {
    updateSessionState(sessionId, (current) => ({
      status: 'active',
      startedAt: current.startedAt || new Date().toISOString(),
    }))
  }, [updateSessionState])

  /**
   * Pauses an active workout session
   */
  const pauseSession = useCallback((sessionId) => {
    updateSessionState(sessionId, { status: 'paused' })
  }, [updateSessionState])

  /**
   * Resumes a paused workout session
   */
  const resumeSession = useCallback((sessionId) => {
    updateSessionState(sessionId, { status: 'active' })
  }, [updateSessionState])

  /**
   * Records completion of a single set within an exercise
   */
  const completeSet = useCallback((sessionId, exerciseIndex, setIndex, actualReps) => {
    updateSessionState(sessionId, (current) => {
      const movements = [...current.movements]
      const movement = { ...movements[exerciseIndex] }
      if (!movement || !Array.isArray(movement.sets)) return current

      const sets = [...movement.sets]
      const setItem = { ...sets[setIndex] }
      setItem.isCompleted = true
      setItem.completedAt = new Date().toISOString()
      if (typeof actualReps === 'number') {
        setItem.completedReps = actualReps
      }

      sets[setIndex] = setItem
      movement.sets = sets

      // If all sets in this movement are completed, mark the movement completed
      const allSetsDone = sets.every((s) => s.isCompleted)
      if (allSetsDone) {
        movement.isCompleted = true
        movement.isSkipped = false
      }

      movements[exerciseIndex] = movement
      return { movements }
    })
  }, [updateSessionState])

  /**
   * Marks an exercise as completed and updates elapsed time
   */
  const completeExercise = useCallback((sessionId, exerciseIndex, { durationSpentSeconds = 0 } = {}) => {
    updateSessionState(sessionId, (current) => {
      const movements = [...current.movements]
      const movement = { ...movements[exerciseIndex] }
      if (!movement) return current

      movement.isCompleted = true
      movement.isSkipped = false
      movement.durationSpentSeconds = (movement.durationSpentSeconds || 0) + (durationSpentSeconds || 0)

      // Ensure all sets are marked complete
      if (Array.isArray(movement.sets)) {
        movement.sets = movement.sets.map((s) => ({
          ...s,
          isCompleted: true,
          completedAt: s.completedAt || new Date().toISOString(),
          completedReps: s.completedReps !== null ? s.completedReps : s.targetReps,
        }))
      }

      movements[exerciseIndex] = movement
      return { movements }
    })
  }, [updateSessionState])

  /**
   * Marks an exercise as skipped
   */
  const skipExercise = useCallback((sessionId, exerciseIndex, reason = 'Skipped by user') => {
    updateSessionState(sessionId, (current) => {
      const movements = [...current.movements]
      const movement = { ...movements[exerciseIndex] }
      if (!movement) return current

      movement.isSkipped = true
      movement.isCompleted = false
      movement.skipReason = reason

      movements[exerciseIndex] = movement
      return { movements }
    })
  }, [updateSessionState])

  /**
   * Ends a workout session, computes the summary, and logs a real workout record in memory
   */
  const endWorkoutSession = useCallback((sessionId, { status = 'completed' } = {}) => {
    let finalSummary = null

    setActiveSessions((prev) => {
      const current = prev[sessionId]
      if (!current) return prev

      const endedAt = new Date().toISOString()
      const finalizedSession = {
        ...current,
        status,
        endedAt,
      }

      finalSummary = calculateSessionSummary(finalizedSession)

      // Save summary
      setSessionSummaries((prevSummaries) => ({
        ...prevSummaries,
        [sessionId]: finalSummary,
      }))

      // Append completed session record into in-memory workoutRecords
      const primaryCategory = finalizedSession.categories?.[0] || 'General'
      const durationMins = Math.max(1, Math.round((finalizedSession.totalElapsedSeconds || 60) / 60))

      const newRecord = {
        id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        sessionId: finalizedSession.id,
        date: endedAt.split('T')[0],
        workoutId: finalizedSession.sourceId || finalizedSession.id,
        title: finalizedSession.title,
        category: primaryCategory,
        durationMinutes: durationMins,
        totalElapsedSeconds: finalizedSession.totalElapsedSeconds || durationMins * 60,
        completedAt: endedAt,
        status,
        totalExercises: finalSummary.totalExercises || finalizedSession.movements?.length || 0,
        exercisesCompleted: finalSummary.exercisesCompleted || 0,
        exercisesSkipped: finalSummary.exercisesSkipped || 0,
        setsCompleted: finalSummary.setsCompleted || 0,
        totalRepsCompleted: finalSummary.totalRepsCompleted || 0,
        movements: (finalizedSession.movements || []).map((m) => ({
          exerciseId: m.exerciseId,
          name: m.name,
          category: m.category,
          isCompleted: Boolean(m.isCompleted),
          isSkipped: Boolean(m.isSkipped),
          skipReason: m.skipReason || null,
          prescriptionType: m.prescriptionType || 'reps',
          totalSets: m.totalSets || 1,
          sets: (m.sets || []).map((s) => ({
            setNumber: s.setNumber,
            isCompleted: Boolean(s.isCompleted),
            completedReps: s.completedReps,
            targetReps: s.targetReps,
            completedAt: s.completedAt || null,
          })),
          durationSpentSeconds: m.durationSpentSeconds || 0,
        })),
        notes: status === 'partially_completed' ? 'Partially completed workout session' : 'Completed guided workout session',
      }

      setWorkoutRecords((prevRecords) => [newRecord, ...prevRecords])

      return {
        ...prev,
        [sessionId]: finalizedSession,
      }
    })

    return finalSummary
  }, [])

  /**
   * Retrieves a completed session summary by ID
   */
  const getSessionSummary = useCallback((sessionId) => {
    if (!sessionId) return null
    return sessionSummaries[sessionId] || null
  }, [sessionSummaries])

  /**
   * Retrieves an individual workout record by ID
   */
  const getWorkoutRecordById = useCallback((recordId) => {
    if (!recordId) return null
    return workoutRecords.find((r) => r.id === recordId) || null
  }, [workoutRecords])

  return (
    <FitnessContext.Provider
      value={{
        profile,
        saveProfile,
        resetProfile,
        workoutRecords,
        activitySummary,
        isSessionOnly: true,
        // Step 7.3 & 7.4: Session & history actions
        createWorkoutSession,
        getSession,
        updateSessionState,
        startSession,
        pauseSession,
        resumeSession,
        completeSet,
        completeExercise,
        skipExercise,
        endWorkoutSession,
        getSessionSummary,
        getWorkoutRecordById,
      }}
    >
      {children}
    </FitnessContext.Provider>
  )
}
