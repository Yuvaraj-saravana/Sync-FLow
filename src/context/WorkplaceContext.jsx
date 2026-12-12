import { useState, useMemo, useCallback } from 'react'
import { WorkplaceContext } from './workplaceContextDef'
import {
  validateEmployeeTaskUpdate,
  validateWorkplacePreferences,
} from '../services/workplaceValidation'
import { calculateWorkplaceSummary } from '../services/workplaceAnalytics'

const DEFAULT_AVAILABILITY_PREFERENCES = {
  isConfigured: false,
  workingHoursStart: '09:00',
  workingHoursEnd: '17:30',
  focusPeriods: [],
  meetingAvailability: 'Open to meetings',
  communicationMethod: 'Async Chat',
  workloadPreference: 'Balanced steady pace',
  availabilityNotes: '',
  shareWithLeader: false,
  updatedAt: null,
}

export function WorkplaceProvider({
  children,
  initialTasks = [],
  initialPreferences = null,
}) {
  // 1. Session-only in-memory assigned tasks (Zero fabricated tasks by default)
  const [tasks, setTasks] = useState(() =>
    Array.isArray(initialTasks) ? initialTasks : []
  )

  // 2. Session-only in-memory employee availability preferences
  const [availabilityPreferences, setAvailabilityPreferences] = useState(() =>
    initialPreferences
      ? { ...DEFAULT_AVAILABILITY_PREFERENCES, ...initialPreferences, isConfigured: true }
      : { ...DEFAULT_AVAILABILITY_PREFERENCES }
  )

  // Retrieve a task by ID
  const getTaskById = useCallback(
    (taskId) => {
      if (!taskId) return null
      return tasks.find((t) => t.id === taskId) || null
    },
    [tasks]
  )

  // Update permitted employee progress fields ONLY (status, employeeNotes)
  const updateTaskProgress = useCallback(
    (taskId, updatePayload) => {
      const target = tasks.find((t) => t.id === taskId)
      const validation = validateEmployeeTaskUpdate(target, updatePayload)

      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors,
        }
      }

      const nowIso = new Date().toISOString()
      const sanitized = validation.sanitized
      let updatedRecord = null

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task

          const nextStatus =
            sanitized.status !== undefined ? sanitized.status : task.status
          const nextCompletedAt =
            nextStatus === 'Completed'
              ? task.completedAt || nowIso
              : null

          updatedRecord = {
            ...task,
            status: nextStatus,
            employeeNotes:
              sanitized.employeeNotes !== undefined
                ? sanitized.employeeNotes
                : task.employeeNotes || '',
            completedAt: nextCompletedAt,
            updatedAt: nowIso,
          }
          return updatedRecord
        })
      )

      return {
        success: true,
        task: updatedRecord,
      }
    },
    [tasks]
  )

  // Save / update employee workplace availability preferences
  const saveAvailabilityPreferences = useCallback((rawPreferences) => {
    const validation = validateWorkplacePreferences(rawPreferences)
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
      }
    }

    const saved = {
      ...validation.sanitized,
      isConfigured: true,
      updatedAt: new Date().toISOString(),
    }
    setAvailabilityPreferences(saved)

    return {
      success: true,
      preferences: saved,
    }
  }, [])

  // Reset availability preferences back to unconfigured defaults
  const resetAvailabilityPreferences = useCallback(() => {
    setAvailabilityPreferences({ ...DEFAULT_AVAILABILITY_PREFERENCES })
  }, [])

  // Real summary derived strictly from assigned tasks
  const workplaceSummary = useMemo(
    () => calculateWorkplaceSummary(tasks),
    [tasks]
  )

  return (
    <WorkplaceContext.Provider
      value={{
        tasks,
        getTaskById,
        updateTaskProgress,
        availabilityPreferences,
        saveAvailabilityPreferences,
        resetAvailabilityPreferences,
        workplaceSummary,
        isSessionOnly: true,
      }}
    >
      {children}
    </WorkplaceContext.Provider>
  )
}
