/**
 * SYNC FLOW – Workplace Validation Service (Step 9)
 *
 * Validates employee task progress updates, permitted field boundaries,
 * and voluntary workplace availability preferences.
 * Zero wellness, cycle, nutrition, or fitness data is collected or inspected.
 */

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
export const TASK_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Blocked']

export const MEETING_AVAILABILITY_OPTIONS = [
  'Open to meetings',
  'Morning meetings preferred',
  'Afternoon meetings preferred',
  'Limited meetings / Focus priority',
]

export const COMMUNICATION_METHODS = [
  'Async Chat',
  'Email',
  'Video Call',
  'In-Person / Hybrid',
]

export const WORKLOAD_PREFERENCES = [
  'Balanced steady pace',
  'Deep focus blocks',
  'Collaborative sprints',
  'Flexible',
]

export const FOCUS_PERIOD_OPTIONS = [
  'Early Morning (8:00–10:00)',
  'Late Morning (10:00–12:00)',
  'Early Afternoon (13:00–15:00)',
  'Late Afternoon (15:00–17:30)',
]

// Fields strictly controlled by Team Leaders (immutable to employees)
export const LEADER_CONTROLLED_FIELDS = [
  'id',
  'title',
  'description',
  'assignedBy',
  'project',
  'team',
  'priority',
  'startDate',
  'dueDate',
  'estimatedEffort',
]

/**
 * Validates whether an employee task update contains only permitted fields
 * and valid status / notes values.
 */
export function validateEmployeeTaskUpdate(currentTask, updatePayload = {}) {
  const errors = {}

  if (!currentTask || typeof currentTask !== 'object') {
    return {
      isValid: false,
      errors: { task: 'Task record not found.' },
      sanitized: null,
    }
  }

  if (!updatePayload || typeof updatePayload !== 'object') {
    return {
      isValid: false,
      errors: { payload: 'Invalid update payload.' },
      sanitized: null,
    }
  }

  // Enforce employee permission boundary: reject attempts to alter leader-controlled fields
  const attemptedRestricted = LEADER_CONTROLLED_FIELDS.filter(
    (field) => updatePayload[field] !== undefined && updatePayload[field] !== currentTask[field]
  )
  if (attemptedRestricted.length > 0) {
    return {
      isValid: false,
      errors: {
        permission: `Employees cannot modify leader-controlled fields: ${attemptedRestricted.join(', ')}.`,
      },
      sanitized: null,
    }
  }

  const sanitized = {}

  // Validate status if provided
  if (updatePayload.status !== undefined) {
    if (!TASK_STATUSES.includes(updatePayload.status)) {
      errors.status = `Invalid task status. Allowed values: ${TASK_STATUSES.join(', ')}.`
    } else {
      sanitized.status = updatePayload.status
    }
  }

  // Validate employeeNotes if provided
  if (updatePayload.employeeNotes !== undefined) {
    const rawNotes = String(updatePayload.employeeNotes)
    if (rawNotes.length > 1000) {
      errors.employeeNotes = 'Personal progress notes cannot exceed 1,000 characters.'
    } else {
      sanitized.employeeNotes = rawNotes.trim()
    }
  }

  if (Object.keys(sanitized).length === 0 && Object.keys(errors).length === 0) {
    errors.empty = 'No permitted progress changes were provided.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: Object.keys(errors).length === 0 ? sanitized : null,
  }
}

/**
 * Validates voluntary employee workplace availability & focus preferences.
 */
export function validateWorkplacePreferences(raw = {}) {
  const errors = {}
  const sanitized = {
    workingHoursStart: '09:00',
    workingHoursEnd: '17:30',
    focusPeriods: [],
    meetingAvailability: 'Open to meetings',
    communicationMethod: 'Async Chat',
    workloadPreference: 'Balanced steady pace',
    availabilityNotes: '',
    shareWithLeader: false,
  }

  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

  if (raw.workingHoursStart !== undefined && raw.workingHoursStart !== '') {
    if (!timeRegex.test(String(raw.workingHoursStart))) {
      errors.workingHoursStart = 'Start time must use valid HH:MM 24-hour format.'
    } else {
      sanitized.workingHoursStart = String(raw.workingHoursStart)
    }
  }

  if (raw.workingHoursEnd !== undefined && raw.workingHoursEnd !== '') {
    if (!timeRegex.test(String(raw.workingHoursEnd))) {
      errors.workingHoursEnd = 'End time must use valid HH:MM 24-hour format.'
    } else {
      sanitized.workingHoursEnd = String(raw.workingHoursEnd)
    }
  }

  if (!errors.workingHoursStart && !errors.workingHoursEnd) {
    if (sanitized.workingHoursStart >= sanitized.workingHoursEnd) {
      errors.workingHoursEnd = 'Working hours end time must be after start time.'
    }
  }

  if (Array.isArray(raw.focusPeriods)) {
    const invalidFocus = raw.focusPeriods.filter((fp) => !FOCUS_PERIOD_OPTIONS.includes(fp))
    if (invalidFocus.length > 0) {
      errors.focusPeriods = 'One or more focus periods are invalid.'
    } else {
      sanitized.focusPeriods = Array.from(new Set(raw.focusPeriods))
    }
  }

  if (raw.meetingAvailability !== undefined && raw.meetingAvailability !== '') {
    if (!MEETING_AVAILABILITY_OPTIONS.includes(raw.meetingAvailability)) {
      errors.meetingAvailability = 'Invalid meeting availability option.'
    } else {
      sanitized.meetingAvailability = raw.meetingAvailability
    }
  }

  if (raw.communicationMethod !== undefined && raw.communicationMethod !== '') {
    if (!COMMUNICATION_METHODS.includes(raw.communicationMethod)) {
      errors.communicationMethod = 'Invalid communication method.'
    } else {
      sanitized.communicationMethod = raw.communicationMethod
    }
  }

  if (raw.workloadPreference !== undefined && raw.workloadPreference !== '') {
    if (!WORKLOAD_PREFERENCES.includes(raw.workloadPreference)) {
      errors.workloadPreference = 'Invalid workload preference.'
    } else {
      sanitized.workloadPreference = raw.workloadPreference
    }
  }

  if (raw.availabilityNotes !== undefined) {
    const notes = String(raw.availabilityNotes)
    if (notes.length > 500) {
      errors.availabilityNotes = 'Availability notes cannot exceed 500 characters.'
    } else {
      sanitized.availabilityNotes = notes.trim()
    }
  }

  sanitized.shareWithLeader = Boolean(raw.shareWithLeader)

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: Object.keys(errors).length === 0 ? sanitized : null,
  }
}
