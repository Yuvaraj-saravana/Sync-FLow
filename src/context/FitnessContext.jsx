import { useState, useMemo, useCallback } from 'react'
import { FitnessContext } from './fitnessContextDef'
import { validateFitnessProfile } from '../services/fitnessProfileValidation'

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
  // Structure ready for future steps: Array of { id, date, workoutId, title, category, durationMinutes, completedAt, notes }
  const [workoutRecords, setWorkoutRecords] = useState([])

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

  return (
    <FitnessContext.Provider
      value={{
        profile,
        saveProfile,
        resetProfile,
        workoutRecords,
        activitySummary,
        isSessionOnly: true,
      }}
    >
      {children}
    </FitnessContext.Provider>
  )
}
