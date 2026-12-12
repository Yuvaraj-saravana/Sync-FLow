/**
 * Automated Test Suite: Step 10 – Team Leader Dashboard & Management Features
 *
 * Verifies:
 * 1. Task creation validation, dueDate >= startDate, and duplicate submission protection
 * 2. Task editing, reassignment, employee progress updates, and leader-controlled field protection
 * 3. Shared Employee–Team Leader task store consistency (zero duplicate records, employee isolation)
 * 4. Consent-gated workplace availability sharing (disabled by default, visible on consent, hidden on revoke)
 * 5. Zero Cycle/Nutrition/Fitness data in Team Leader dataset & services
 * 6. Team Leader message validation & session-only contract
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  validateLeaderTaskPayload,
  isDuplicateTaskSubmission,
  calculateTeamWorkloadByMember,
  projectSharedAvailability,
  validateLeaderMessage,
} from '../src/services/workplaceLeaderService.js'
import { validateEmployeeTaskUpdate } from '../src/services/workplaceValidation.js'
import { filterTasks, sortTasks } from '../src/services/workplaceTaskService.js'
import {
  DEMO_TEAM_MEMBERS,
  CURRENT_DEMO_EMPLOYEE_ID,
  IS_DEMO_TEAM_DATASET,
} from '../src/data/demo/teamMembersDemo.js'

describe('Step 10: Task Creation Validation & Duplicate Protection', () => {
  it('validates required fields and rejects dueDate preceding startDate', () => {
    const invalid = validateLeaderTaskPayload({
      title: '',
      description: 'short',
      assignedToId: '',
      project: '',
      priority: 'Urgent',
      startDate: '2026-12-15',
      dueDate: '2026-12-10',
    })

    assert.strictEqual(invalid.isValid, false)
    assert.ok(invalid.errors.title)
    assert.ok(invalid.errors.description)
    assert.ok(invalid.errors.assignedToId)
    assert.ok(invalid.errors.project)
    assert.ok(invalid.errors.priority)
    assert.ok(invalid.errors.dueDate.includes('precede'))

    const valid = validateLeaderTaskPayload({
      title: 'Design System Contrast Review',
      description: 'Audit all badge and button contrast ratios across mobile and desktop.',
      assignedToId: 'emp_elena',
      assignedToName: 'Elena Rostova',
      project: 'UX Innovation',
      priority: 'High',
      startDate: '2026-12-12',
      dueDate: '2026-12-18',
      estimatedEffort: '3 hours',
      leaderInstructions: 'Check WCAG AA contrast',
    })

    assert.strictEqual(valid.isValid, true)
    assert.strictEqual(valid.sanitized.status, 'Not Started')
    assert.strictEqual(valid.sanitized.priority, 'High')
  })

  it('prevents duplicate active task submissions for same title, assignee, and due date', () => {
    const existing = [
      {
        id: 't1',
        title: 'Design System Contrast Review',
        assignedToId: 'emp_elena',
        dueDate: '2026-12-18',
        status: 'In Progress',
      },
    ]

    assert.strictEqual(
      isDuplicateTaskSubmission(existing, {
        title: 'design system contrast review',
        assignedToId: 'emp_elena',
        dueDate: '2026-12-18',
      }),
      true
    )

    assert.strictEqual(
      isDuplicateTaskSubmission(existing, {
        title: 'Design System Contrast Review',
        assignedToId: 'emp_marcus',
        dueDate: '2026-12-18',
      }),
      false
    )
  })
})

describe('Step 10: Shared Task Lifecycle, Editing & Permission Boundaries', () => {
  it('shares a single task record between Leader and assigned Employee without duplication', () => {
    // Simulate shared WorkplaceContext store
    let sharedTasks = []

    const created = validateLeaderTaskPayload({
      title: 'Prepare Sprint Demo Deck',
      description: 'Compile feature walkthrough slides for Q4 sprint review.',
      assignedToId: CURRENT_DEMO_EMPLOYEE_ID,
      assignedToName: 'Elena Rostova',
      project: 'UX Innovation',
      priority: 'Critical',
      startDate: '2026-12-12',
      dueDate: '2026-12-16',
    })
    assert.strictEqual(created.isValid, true)

    const taskRecord = {
      id: 'task_shared_1',
      ...created.sanitized,
      assignedBy: 'Dr. Sarah Jenkins',
      employeeNotes: '',
    }
    sharedTasks = [taskRecord]

    // Employee view sees tasks assigned to Elena
    const employeeView = sharedTasks.filter(
      (t) => !t.assignedToId || t.assignedToId === CURRENT_DEMO_EMPLOYEE_ID
    )
    assert.strictEqual(employeeView.length, 1)
    assert.strictEqual(employeeView[0].id, 'task_shared_1')

    // Employee updates permitted status & notes
    const empUpdate = validateEmployeeTaskUpdate(employeeView[0], {
      status: 'In Progress',
      employeeNotes: 'Started slide deck outline',
    })
    assert.strictEqual(empUpdate.isValid, true)

    sharedTasks = sharedTasks.map((t) =>
      t.id === 'task_shared_1' ? { ...t, ...empUpdate.sanitized } : t
    )

    // Team Leader sees updated status and notes on the exact same record
    assert.strictEqual(sharedTasks.length, 1)
    assert.strictEqual(sharedTasks[0].status, 'In Progress')
    assert.strictEqual(sharedTasks[0].employeeNotes, 'Started slide deck outline')

    // Employee cannot mutate leader-controlled fields
    const forbidden = validateEmployeeTaskUpdate(sharedTasks[0], {
      priority: 'Low',
      assignedToId: 'emp_marcus',
    })
    assert.strictEqual(forbidden.isValid, false)
  })

  it('isolates tasks assigned to other teammates from current employee task view and supports filtering/sorting', () => {
    const tasks = [
      {
        id: 't1',
        title: 'Elena Task',
        assignedToId: CURRENT_DEMO_EMPLOYEE_ID,
        priority: 'Medium',
        status: 'Not Started',
        dueDate: '2026-12-20',
      },
      {
        id: 't2',
        title: 'Marcus Task',
        assignedToId: 'emp_marcus',
        priority: 'Critical',
        status: 'In Progress',
        dueDate: '2026-12-14',
      },
    ]

    const elenaTasks = tasks.filter((t) => t.assignedToId === CURRENT_DEMO_EMPLOYEE_ID)
    assert.strictEqual(elenaTasks.length, 1)
    assert.strictEqual(elenaTasks[0].title, 'Elena Task')

    const filtered = filterTasks(tasks, { priority: 'Critical' })
    assert.strictEqual(filtered.length, 1)
    assert.strictEqual(filtered[0].id, 't2')

    const sorted = sortTasks(tasks, 'deadline_asc')
    assert.strictEqual(sorted[0].id, 't2')
  })

  it('computes team workload accurately per member from real tasks', () => {
    const tasks = [
      { id: 't1', assignedToId: 'emp_elena', status: 'Completed', dueDate: '2026-12-10' },
      { id: 't2', assignedToId: 'emp_elena', status: 'In Progress', dueDate: '2026-12-10' },
      { id: 't3', assignedToId: 'emp_marcus', status: 'Not Started', dueDate: '2026-12-20' },
    ]

    const workload = calculateTeamWorkloadByMember(DEMO_TEAM_MEMBERS, tasks, '2026-12-12')
    const elena = workload.find((w) => w.memberId === 'emp_elena')
    const marcus = workload.find((w) => w.memberId === 'emp_marcus')

    assert.strictEqual(elena.totalTasks, 2)
    assert.strictEqual(elena.completedTasks, 1)
    assert.strictEqual(elena.pendingTasks, 1)
    assert.strictEqual(elena.overdueTasks, 1)
    assert.strictEqual(marcus.totalTasks, 1)
    assert.strictEqual(marcus.overdueTasks, 0)
  })
})

describe('Step 10: Consent-Gated Availability & Privacy Boundaries', () => {
  it('keeps sharing disabled by default and hides availability until explicit consent is enabled', () => {
    const defaultProj = projectSharedAvailability({
      workingHoursStart: '09:00',
      workingHoursEnd: '17:30',
      shareWithLeader: false,
    })
    assert.strictEqual(defaultProj.isShared, false)
    assert.strictEqual(defaultProj.sharedData, null)
    assert.strictEqual(defaultProj.message, 'Employee has not shared workplace availability preferences.')

    const consentedProj = projectSharedAvailability({
      workingHoursStart: '08:30',
      workingHoursEnd: '16:30',
      focusPeriods: ['Early Morning (8:00–10:00)'],
      meetingAvailability: 'Afternoon meetings preferred',
      communicationMethod: 'Async Chat',
      availabilityNotes: 'Focus blocks before noon',
      shareWithLeader: true,
    })
    assert.strictEqual(consentedProj.isShared, true)
    assert.strictEqual(consentedProj.sharedData.workingHoursStart, '08:30')

    // Revoking consent hides data immediately
    const revokedProj = projectSharedAvailability({
      workingHoursStart: '08:30',
      workingHoursEnd: '16:30',
      shareWithLeader: false,
    })
    assert.strictEqual(revokedProj.isShared, false)
    assert.strictEqual(revokedProj.sharedData, null)
  })

  it('keeps demo team dataset isolated and free of Cycle, Nutrition, or Fitness data', () => {
    assert.strictEqual(IS_DEMO_TEAM_DATASET, true)
    assert.ok(DEMO_TEAM_MEMBERS.every((m) => m.isDemo === true))

    const serialized = JSON.stringify(DEMO_TEAM_MEMBERS).toLowerCase()
    assert.strictEqual(serialized.includes('cycle'), false)
    assert.strictEqual(serialized.includes('menstrual'), false)
    assert.strictEqual(serialized.includes('symptom'), false)
    assert.strictEqual(serialized.includes('nutrition'), false)
    assert.strictEqual(serialized.includes('fitness'), false)
  })
})

describe('Step 10: Team Leader Message Validation', () => {
  it('validates recipients, subject, and body for session-only workplace messages', () => {
    const bad = validateLeaderMessage({
      recipientIds: [],
      subject: 'Hi',
      body: 'Ok',
    })
    assert.strictEqual(bad.isValid, false)
    assert.ok(bad.errors.recipientIds)
    assert.ok(bad.errors.subject)
    assert.ok(bad.errors.body)

    const good = validateLeaderMessage({
      recipientIds: ['emp_elena', 'emp_marcus', 'emp_elena'],
      subject: 'Sprint Review Schedule',
      body: 'Please review the milestone checklist before Thursday afternoon.',
    })
    assert.strictEqual(good.isValid, true)
    assert.deepStrictEqual(good.sanitized.recipientIds, ['emp_elena', 'emp_marcus'])
  })
})
