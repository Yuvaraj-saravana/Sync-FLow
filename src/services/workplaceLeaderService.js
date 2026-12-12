/**
 * SYNC FLOW – Team Leader Domain Service (Step 10)
 *
 * Pure validation, task lifecycle helpers, workload aggregation,
 * consent-gated availability projection, and message validation.
 *
 * STRICT PRIVACY RULES:
 * - Never accepts or processes Cycle, Nutrition, Fitness, or wellness data.
 * - Availability is visible ONLY when employee `shareWithLeader === true`.
 */

import { TASK_PRIORITIES, TASK_STATUSES } from './workplaceValidation.js'
import { isTaskOverdue, parseLocalDateOnly } from './workplaceTaskService.js'
import { getTodayDateString } from '../utils/dateUtils.js'

/**
 * Validates a Team Leader task creation or edit payload.
 */
export function validateLeaderTaskPayload(raw = {}, { isEdit = false } = {}) {
  const errors = {}
  const sanitized = {}

  // 1. Title (required, 3..140 chars)
  const title = raw.title !== undefined ? String(raw.title).trim() : ''
  if (!title) {
    errors.title = 'Task title is required.'
  } else if (title.length < 3 || title.length > 140) {
    errors.title = 'Task title must be between 3 and 140 characters.'
  } else {
    sanitized.title = title
  }

  // 2. Description (required, 10..2000 chars)
  const description = raw.description !== undefined ? String(raw.description).trim() : ''
  if (!description) {
    errors.description = 'Task description is required.'
  } else if (description.length < 10 || description.length > 2000) {
    errors.description = 'Task description must be between 10 and 2,000 characters.'
  } else {
    sanitized.description = description
  }

  // 3. Assigned employee
  const assignedToId = raw.assignedToId ? String(raw.assignedToId).trim() : ''
  const assignedToName = raw.assignedToName ? String(raw.assignedToName).trim() : ''
  if (!assignedToId) {
    errors.assignedToId = 'An employee must be selected for assignment.'
  } else {
    sanitized.assignedToId = assignedToId
    sanitized.assignedToName = assignedToName || assignedToId
  }

  // 4. Project / team
  const project = raw.project !== undefined ? String(raw.project).trim() : ''
  if (!project) {
    errors.project = 'Project or team name is required.'
  } else if (project.length > 100) {
    errors.project = 'Project name cannot exceed 100 characters.'
  } else {
    sanitized.project = project
  }

  // 5. Priority
  if (!TASK_PRIORITIES.includes(raw.priority)) {
    errors.priority = `Priority must be one of: ${TASK_PRIORITIES.join(', ')}.`
  } else {
    sanitized.priority = raw.priority
  }

  // 6. Status (optional on create -> defaults to 'Not Started')
  if (isEdit && raw.status !== undefined) {
    if (!TASK_STATUSES.includes(raw.status)) {
      errors.status = 'Invalid task status.'
    } else {
      sanitized.status = raw.status
    }
  } else if (!isEdit) {
    sanitized.status = 'Not Started'
  }

  // 7. Start date & Due date
  const startDate = raw.startDate ? String(raw.startDate).trim() : ''
  const dueDate = raw.dueDate ? String(raw.dueDate).trim() : ''
  const parsedStart = parseLocalDateOnly(startDate)
  const parsedDue = parseLocalDateOnly(dueDate)

  if (!startDate || !parsedStart) {
    errors.startDate = 'Valid start date (YYYY-MM-DD) is required.'
  } else {
    sanitized.startDate = startDate
  }

  if (!dueDate || !parsedDue) {
    errors.dueDate = 'Valid due date (YYYY-MM-DD) is required.'
  } else {
    sanitized.dueDate = dueDate
  }

  if (parsedStart && parsedDue && parsedDue.getTime() < parsedStart.getTime()) {
    errors.dueDate = 'Due date cannot precede start date.'
  }

  // 8. Optional estimatedEffort & leaderInstructions
  if (raw.estimatedEffort !== undefined && String(raw.estimatedEffort).trim() !== '') {
    const eff = String(raw.estimatedEffort).trim()
    if (eff.length > 50) {
      errors.estimatedEffort = 'Estimated effort cannot exceed 50 characters.'
    } else {
      sanitized.estimatedEffort = eff
    }
  } else {
    sanitized.estimatedEffort = ''
  }

  if (raw.leaderInstructions !== undefined && String(raw.leaderInstructions).trim() !== '') {
    const inst = String(raw.leaderInstructions).trim()
    if (inst.length > 1000) {
      errors.leaderInstructions = 'Leader instructions cannot exceed 1,000 characters.'
    } else {
      sanitized.leaderInstructions = inst
    }
  } else {
    sanitized.leaderInstructions = ''
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: Object.keys(errors).length === 0 ? sanitized : null,
  }
}

/**
 * Checks whether an identical task was already submitted in the current session
 * to prevent accidental duplicate assignments.
 */
export function isDuplicateTaskSubmission(existingTasks = [], candidate = {}) {
  if (!Array.isArray(existingTasks) || !candidate) return false
  const candTitle = String(candidate.title || '').trim().toLowerCase()
  const candEmp = String(candidate.assignedToId || '').trim()
  const candDue = String(candidate.dueDate || '').trim()

  return existingTasks.some((t) => {
    if (!t || t.status === 'Completed') return false
    return (
      String(t.title || '').trim().toLowerCase() === candTitle &&
      String(t.assignedToId || '').trim() === candEmp &&
      String(t.dueDate || '').trim() === candDue
    )
  })
}

/**
 * Computes per-employee workload distribution strictly from actual task records.
 * Never infers capacity or performance from cycle/wellness data.
 */
export function calculateTeamWorkloadByMember(
  teamMembers = [],
  tasks = [],
  referenceDateStr = getTodayDateString()
) {
  if (!Array.isArray(teamMembers) || teamMembers.length === 0) return []

  return teamMembers.map((member) => {
    const memberTasks = (Array.isArray(tasks) ? tasks : []).filter(
      (t) => t && t.assignedToId === member.id
    )

    let completed = 0
    let inProgress = 0
    let pending = 0
    let overdue = 0

    for (const t of memberTasks) {
      if (t.status === 'Completed') {
        completed += 1
      } else {
        pending += 1
        if (t.status === 'In Progress') inProgress += 1
        if (isTaskOverdue(t, referenceDateStr)) overdue += 1
      }
    }

    return {
      memberId: member.id,
      name: member.name,
      roleTitle: member.roleTitle,
      team: member.team,
      status: member.status,
      totalTasks: memberTasks.length,
      pendingTasks: pending,
      inProgressTasks: inProgress,
      completedTasks: completed,
      overdueTasks: overdue,
    }
  })
}

/**
 * Projects an employee's workplace availability preferences for Team Leader visibility.
 * Enforces strict consent gating:
 * - When `shareWithLeader !== true`, returns `{ isShared: false, sharedData: null }`.
 * - Never exposes private or non-workplace fields.
 */
export function projectSharedAvailability(employeePreferences = null) {
  if (!employeePreferences || employeePreferences.shareWithLeader !== true) {
    return {
      isShared: false,
      message: 'Employee has not shared workplace availability preferences.',
      sharedData: null,
    }
  }

  return {
    isShared: true,
    message: 'Explicitly shared by employee.',
    sharedData: {
      workingHoursStart: employeePreferences.workingHoursStart || '09:00',
      workingHoursEnd: employeePreferences.workingHoursEnd || '17:30',
      focusPeriods: Array.isArray(employeePreferences.focusPeriods)
        ? [...employeePreferences.focusPeriods]
        : [],
      meetingAvailability: employeePreferences.meetingAvailability || 'Open to meetings',
      communicationMethod: employeePreferences.communicationMethod || 'Async Chat',
      workloadPreference: employeePreferences.workloadPreference || '',
      availabilityNotes: employeePreferences.availabilityNotes || '',
    },
  }
}

/**
 * Validates a Team Leader workplace communication message.
 */
export function validateLeaderMessage(raw = {}) {
  const errors = {}
  const recipientIds = Array.isArray(raw.recipientIds)
    ? Array.from(new Set(raw.recipientIds.filter(Boolean)))
    : []

  if (recipientIds.length === 0) {
    errors.recipientIds = 'Select at least one team member recipient.'
  }

  const subject = raw.subject !== undefined ? String(raw.subject).trim() : ''
  if (!subject) {
    errors.subject = 'Message subject is required.'
  } else if (subject.length < 3 || subject.length > 150) {
    errors.subject = 'Subject must be between 3 and 150 characters.'
  }

  const body = raw.body !== undefined ? String(raw.body).trim() : ''
  if (!body) {
    errors.body = 'Message body is required.'
  } else if (body.length < 5 || body.length > 2000) {
    errors.body = 'Message body must be between 5 and 2,000 characters.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized:
      Object.keys(errors).length === 0
        ? { recipientIds, subject, body }
        : null,
  }
}
