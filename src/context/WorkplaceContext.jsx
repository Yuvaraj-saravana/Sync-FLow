import { useState, useMemo, useCallback } from 'react'
import { WorkplaceContext } from './workplaceContextDef'
import {
  validateEmployeeTaskUpdate,
  validateWorkplacePreferences,
} from '../services/workplaceValidation'
import { calculateWorkplaceSummary } from '../services/workplaceAnalytics'
import {
  validateLeaderTaskPayload,
  isDuplicateTaskSubmission,
  calculateTeamWorkloadByMember,
  projectSharedAvailability,
  validateLeaderMessage,
} from '../services/workplaceLeaderService'
import {
  DEMO_TEAM_MEMBERS,
  CURRENT_DEMO_LEADER,
  CURRENT_DEMO_EMPLOYEE_ID,
} from '../data/demo/teamMembersDemo'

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

const DEFAULT_LEADER_SETTINGS = {
  defaultProjectName: 'Core Platform',
  deadlineWarningDays: 2,
  meetingCadenceNote: 'Async updates preferred before noon',
  showDemoDatasetBanner: true,
  updatedAt: null,
}

export function WorkplaceProvider({
  children,
  initialTasks = [],
  initialPreferences = null,
  initialMessages = [],
}) {
  // 1. Single shared session-only task source of truth (Zero fabricated tasks by default)
  const [allTasks, setAllTasks] = useState(() =>
    Array.isArray(initialTasks) ? initialTasks : []
  )

  // 2. Session-only employee availability preferences (Elena Rostova / current employee)
  const [availabilityPreferences, setAvailabilityPreferences] = useState(() =>
    initialPreferences
      ? { ...DEFAULT_AVAILABILITY_PREFERENCES, ...initialPreferences, isConfigured: true }
      : { ...DEFAULT_AVAILABILITY_PREFERENCES }
  )

  // 3. Session-only Team Leader workplace messages (Zero external delivery)
  const [messages, setMessages] = useState(() =>
    Array.isArray(initialMessages) ? initialMessages : []
  )

  // 4. Session-only Team Leader hub preferences
  const [leaderSettings, setLeaderSettings] = useState({ ...DEFAULT_LEADER_SETTINGS })

  // Employee-scoped view of shared tasks
  const employeeTasks = useMemo(
    () =>
      allTasks.filter(
        (t) => t && (!t.assignedToId || t.assignedToId === CURRENT_DEMO_EMPLOYEE_ID)
      ),
    [allTasks]
  )

  // Retrieve any task by ID
  const getTaskById = useCallback(
    (taskId) => {
      if (!taskId) return null
      return allTasks.find((t) => t.id === taskId) || null
    },
    [allTasks]
  )

  // EMPLOYEE ACTION: Update permitted progress fields ONLY (status, employeeNotes)
  const updateTaskProgress = useCallback(
    (taskId, updatePayload) => {
      const target = allTasks.find((t) => t.id === taskId)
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

      setAllTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task

          const nextStatus =
            sanitized.status !== undefined ? sanitized.status : task.status
          const nextCompletedAt =
            nextStatus === 'Completed'
              ? task.completedAt || nowIso
              : null

          const nextHistory = Array.isArray(task.history) ? [...task.history] : []
          if (sanitized.status !== undefined && sanitized.status !== task.status) {
            nextHistory.push({
              timestamp: nowIso,
              actor: task.assignedToName || 'Employee',
              role: 'Employee',
              summary: `Status changed from "${task.status}" to "${nextStatus}"`,
            })
          } else if (sanitized.employeeNotes !== undefined && sanitized.employeeNotes !== (task.employeeNotes || '')) {
            nextHistory.push({
              timestamp: nowIso,
              actor: task.assignedToName || 'Employee',
              role: 'Employee',
              summary: 'Updated employee progress notes',
            })
          }

          updatedRecord = {
            ...task,
            status: nextStatus,
            employeeNotes:
              sanitized.employeeNotes !== undefined
                ? sanitized.employeeNotes
                : task.employeeNotes || '',
            completedAt: nextCompletedAt,
            updatedAt: nowIso,
            history: nextHistory,
          }
          return updatedRecord
        })
      )

      return {
        success: true,
        task: updatedRecord,
      }
    },
    [allTasks]
  )

  // TEAM LEADER ACTION: Create & assign a new task into the shared store
  const createTask = useCallback(
    (rawPayload) => {
      const validation = validateLeaderTaskPayload(rawPayload, { isEdit: false })
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors,
        }
      }

      if (isDuplicateTaskSubmission(allTasks, validation.sanitized)) {
        return {
          success: false,
          errors: {
            duplicate:
              'An active task with the same title, assignee, and due date already exists.',
          },
        }
      }

      const nowIso = new Date().toISOString()
      const assignee = DEMO_TEAM_MEMBERS.find(
        (m) => m.id === validation.sanitized.assignedToId
      )

      const newTask = {
        id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...validation.sanitized,
        assignedToName: assignee?.name || validation.sanitized.assignedToName,
        assignedBy: CURRENT_DEMO_LEADER.name,
        employeeNotes: '',
        completedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
        history: [
          {
            timestamp: nowIso,
            actor: CURRENT_DEMO_LEADER.name,
            role: 'Team Leader',
            summary: `Created and assigned to ${assignee?.name || validation.sanitized.assignedToName}`,
          },
        ],
      }

      setAllTasks((prev) => [newTask, ...prev])

      return {
        success: true,
        task: newTask,
      }
    },
    [allTasks]
  )

  // TEAM LEADER ACTION: Edit leader-controlled fields or reassign task
  const updateLeaderTask = useCallback(
    (taskId, rawPayload) => {
      const existing = allTasks.find((t) => t.id === taskId)
      if (!existing) {
        return {
          success: false,
          errors: { task: 'Task not found.' },
        }
      }

      const merged = {
        ...existing,
        ...rawPayload,
      }
      const validation = validateLeaderTaskPayload(merged, { isEdit: true })
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors,
        }
      }

      const nowIso = new Date().toISOString()
      const assignee = DEMO_TEAM_MEMBERS.find(
        (m) => m.id === validation.sanitized.assignedToId
      )
      let updatedRecord = null

      setAllTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task

          const nextHistory = Array.isArray(task.history) ? [...task.history] : []
          const newAssigneeName = assignee?.name || validation.sanitized.assignedToName

          if (validation.sanitized.assignedToId !== task.assignedToId) {
            nextHistory.push({
              timestamp: nowIso,
              actor: CURRENT_DEMO_LEADER.name,
              role: 'Team Leader',
              summary: `Reassigned from ${task.assignedToName || 'Unassigned'} to ${newAssigneeName}`,
            })
          } else {
            nextHistory.push({
              timestamp: nowIso,
              actor: CURRENT_DEMO_LEADER.name,
              role: 'Team Leader',
              summary: 'Updated task specifications',
            })
          }

          const nextStatus = validation.sanitized.status || task.status
          const nextCompletedAt =
            nextStatus === 'Completed'
              ? task.completedAt || nowIso
              : null

          updatedRecord = {
            ...task,
            ...validation.sanitized,
            assignedToName: newAssigneeName,
            status: nextStatus,
            completedAt: nextCompletedAt,
            updatedAt: nowIso,
            history: nextHistory,
          }
          return updatedRecord
        })
      )

      return {
        success: true,
        task: updatedRecord,
      }
    },
    [allTasks]
  )

  // TEAM LEADER ACTION: Delete task (requires UI confirmation before calling)
  const deleteTask = useCallback((taskId) => {
    if (!taskId) return false
    setAllTasks((prev) => prev.filter((t) => t.id !== taskId))
    return true
  }, [])

  // EMPLOYEE ACTION: Save / update workplace availability preferences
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

  const resetAvailabilityPreferences = useCallback(() => {
    setAvailabilityPreferences({ ...DEFAULT_AVAILABILITY_PREFERENCES })
  }, [])

  // TEAM LEADER ACTION: Send session-only workplace message
  const sendTeamMessage = useCallback((rawMsg) => {
    const validation = validateLeaderMessage(rawMsg)
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
      }
    }

    const recipients = validation.sanitized.recipientIds.map((id) => {
      const m = DEMO_TEAM_MEMBERS.find((member) => member.id === id)
      return { id, name: m?.name || id }
    })

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderName: CURRENT_DEMO_LEADER.name,
      senderRole: CURRENT_DEMO_LEADER.roleTitle,
      recipients,
      subject: validation.sanitized.subject,
      body: validation.sanitized.body,
      sentAt: new Date().toISOString(),
      isRead: false,
      isSessionOnly: true,
    }

    setMessages((prev) => [newMsg, ...prev])
    return {
      success: true,
      message: newMsg,
    }
  }, [])

  const markMessageRead = useCallback((messageId) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isRead: true } : m))
    )
  }, [])

  // TEAM LEADER ACTION: Update Leadership Hub settings
  const saveLeaderSettings = useCallback((patch = {}) => {
    setLeaderSettings((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }))
    return { success: true }
  }, [])

  const resetLeaderSettings = useCallback(() => {
    setLeaderSettings({ ...DEFAULT_LEADER_SETTINGS })
  }, [])

  // Real summaries derived from single shared task source
  const workplaceSummary = useMemo(
    () => calculateWorkplaceSummary(employeeTasks),
    [employeeTasks]
  )

  const teamSummary = useMemo(
    () => calculateWorkplaceSummary(allTasks),
    [allTasks]
  )

  const teamWorkload = useMemo(
    () => calculateTeamWorkloadByMember(DEMO_TEAM_MEMBERS, allTasks),
    [allTasks]
  )

  // Consent-gated availability projection (Elena's live consent controls visibility; others default off)
  const sharedAvailabilityList = useMemo(() => {
    return DEMO_TEAM_MEMBERS.map((member) => {
      const prefs = member.isCurrentEmployeePortalUser ? availabilityPreferences : null
      const projection = projectSharedAvailability(prefs)
      return {
        memberId: member.id,
        name: member.name,
        roleTitle: member.roleTitle,
        team: member.team,
        status: member.status,
        isDemo: member.isDemo,
        ...projection,
      }
    })
  }, [availabilityPreferences])

  return (
    <WorkplaceContext.Provider
      value={{
        // Employee-scoped view (backward-compatible with Step 9)
        tasks: employeeTasks,
        getTaskById,
        updateTaskProgress,
        availabilityPreferences,
        saveAvailabilityPreferences,
        resetAvailabilityPreferences,
        workplaceSummary,
        // Shared Team Leader views & actions (Step 10)
        teamMembers: DEMO_TEAM_MEMBERS,
        teamTasks: allTasks,
        teamSummary,
        teamWorkload,
        sharedAvailabilityList,
        createTask,
        updateLeaderTask,
        deleteTask,
        messages,
        sendTeamMessage,
        markMessageRead,
        leaderSettings,
        saveLeaderSettings,
        resetLeaderSettings,
        isSessionOnly: true,
      }}
    >
      {children}
    </WorkplaceContext.Provider>
  )
}
