/**
 * Automated Test Suite: Step 9 – Workplace AI & Task Management Module
 *
 * Verifies:
 * 1. Employee task update validation & leader-controlled field permission boundaries
 * 2. Task filtering, deadline sorting, and source array non-mutation
 * 3. Local-date deadline calculations & overdue identification
 * 4. Workload analytics, priority/status grouping, and completion trend thresholds
 * 5. Empty-data behavior (zero fabricated tasks or scores)
 * 6. Availability preferences validation & explicit consent flags
 * 7. Workplace AI Agent & Orchestrator integration using real tasks/preferences
 * 8. Strict privacy boundaries (zero Cycle/Nutrition/Fitness leakage into Workplace AI)
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  validateEmployeeTaskUpdate,
  validateWorkplacePreferences,
} from '../src/services/workplaceValidation.js'
import {
  isTaskOverdue,
  getDaysUntilDue,
  filterTasks,
  sortTasks,
  getTasksDueThisWeek,
  getRecommendedNextTasks,
} from '../src/services/workplaceTaskService.js'
import {
  calculateWorkplaceSummary,
  groupTasksByPriority,
  groupTasksByStatus,
  calculateCompletionTrends,
} from '../src/services/workplaceAnalytics.js'
import { executeWorkplaceAgent, WORKPLACE_INTENTS } from '../src/agents/workplaceAgent.js'
import { orchestrateQuery, buildScopedAgentContext, ROUTING_OUTCOMES } from '../src/services/aiOrchestrator.js'

const REF_DATE = '2026-12-12'

function buildSampleTasks() {
  return [
    {
      id: 't1',
      title: 'Finalize Q4 Architecture Spec',
      description: 'Document module boundaries and review diagrams.',
      assignedBy: 'Dr. Sarah Jenkins',
      project: 'Core Platform',
      priority: 'Critical',
      status: 'In Progress',
      startDate: '2026-12-08',
      dueDate: '2026-12-10', // Overdue relative to 2026-12-12
      estimatedEffort: '4h',
      employeeNotes: 'Drafting section 3',
      completedAt: null,
    },
    {
      id: 't2',
      title: 'Accessibility Audit Checklist',
      description: 'Verify keyboard navigation on forms.',
      assignedBy: 'Dr. Sarah Jenkins',
      project: 'UX Innovation',
      priority: 'High',
      status: 'Not Started',
      startDate: '2026-12-11',
      dueDate: '2026-12-15', // Due in 3 days (this week)
      estimatedEffort: '2h',
      employeeNotes: '',
      completedAt: null,
    },
    {
      id: 't3',
      title: 'Update API Changelog',
      description: 'Add v2 endpoints.',
      assignedBy: 'Dr. Sarah Jenkins',
      project: 'Core Platform',
      priority: 'Low',
      status: 'Completed',
      startDate: '2026-12-01',
      dueDate: '2026-12-05', // Past dueDate, but Completed -> NOT overdue
      estimatedEffort: '1h',
      employeeNotes: 'Merged PR #42',
      completedAt: '2026-12-04T15:00:00.000Z',
    },
    {
      id: 't4',
      title: 'Prepare Sprint Retrospective Notes',
      description: 'Collect team blockers.',
      assignedBy: 'Dr. Sarah Jenkins',
      project: 'Core Platform',
      priority: 'Medium',
      status: 'Blocked',
      startDate: '2026-12-12',
      dueDate: '2026-12-25',
      estimatedEffort: '1.5h',
      employeeNotes: 'Waiting on staging logs',
      completedAt: null,
    },
  ]
}

describe('Step 9: Task Validation & Employee Permission Boundaries', () => {
  it('permits updating status and employeeNotes only', () => {
    const task = buildSampleTasks()[0]
    const res = validateEmployeeTaskUpdate(task, {
      status: 'Completed',
      employeeNotes: '  Finished all diagrams  ',
    })
    assert.strictEqual(res.isValid, true)
    assert.strictEqual(res.sanitized.status, 'Completed')
    assert.strictEqual(res.sanitized.employeeNotes, 'Finished all diagrams')
  })

  it('rejects attempts to mutate leader-controlled fields (priority, dueDate, assignedBy, title)', () => {
    const task = buildSampleTasks()[0]
    const res = validateEmployeeTaskUpdate(task, {
      status: 'Completed',
      priority: 'Low',
      dueDate: '2026-12-30',
      assignedBy: 'Myself',
    })
    assert.strictEqual(res.isValid, false)
    assert.ok(res.errors.permission.includes('priority'))
    assert.ok(res.errors.permission.includes('dueDate'))
    assert.ok(res.errors.permission.includes('assignedBy'))
  })

  it('rejects invalid status values and overly long employee notes', () => {
    const task = buildSampleTasks()[0]
    const badStatus = validateEmployeeTaskUpdate(task, { status: 'Archived' })
    assert.strictEqual(badStatus.isValid, false)
    assert.ok(badStatus.errors.status)

    const longNotes = validateEmployeeTaskUpdate(task, { employeeNotes: 'x'.repeat(1001) })
    assert.strictEqual(longNotes.isValid, false)
    assert.ok(longNotes.errors.employeeNotes)
  })
})

describe('Step 9: Task Filtering, Sorting & Deadline Logic', () => {
  it('identifies overdue tasks accurately and never marks Completed tasks overdue', () => {
    const tasks = buildSampleTasks()
    assert.strictEqual(isTaskOverdue(tasks[0], REF_DATE), true) // due 12-10, In Progress
    assert.strictEqual(isTaskOverdue(tasks[1], REF_DATE), false) // due 12-15
    assert.strictEqual(isTaskOverdue(tasks[2], REF_DATE), false) // due 12-05, Completed
    assert.strictEqual(getDaysUntilDue('2026-12-15', REF_DATE), 3)
    assert.strictEqual(getDaysUntilDue('2026-12-10', REF_DATE), -2)
  })

  it('filters by search, priority, status, and overdue toggle', () => {
    const tasks = buildSampleTasks()
    assert.strictEqual(filterTasks(tasks, { priority: 'Critical' }).length, 1)
    assert.strictEqual(filterTasks(tasks, { status: 'Blocked' }).length, 1)
    assert.strictEqual(filterTasks(tasks, { search: 'UX Innovation' }).length, 1)
    assert.strictEqual(filterTasks(tasks, { overdueOnly: true, referenceDate: REF_DATE }).length, 1)
  })

  it('sorts tasks by deadline and priority without mutating the source array', () => {
    const tasks = buildSampleTasks()
    const originalFirstId = tasks[0].id
    const byLatest = sortTasks(tasks, 'deadline_desc')
    assert.strictEqual(byLatest[0].id, 't4')
    assert.strictEqual(tasks[0].id, originalFirstId)

    const dueWeek = getTasksDueThisWeek(tasks, REF_DATE)
    assert.strictEqual(dueWeek.length, 1)
    assert.strictEqual(dueWeek[0].id, 't2')

    const nextRecommended = getRecommendedNextTasks(tasks, REF_DATE, 2)
    assert.strictEqual(nextRecommended[0].id, 't1') // Overdue + Critical
    assert.strictEqual(nextRecommended[1].id, 't2') // Soonest upcoming
  })
})

describe('Step 9: Workload Analytics & Empty Data Behavior', () => {
  it('computes accurate counts, groupings, and insufficient-trend messages', () => {
    const tasks = buildSampleTasks()
    const summary = calculateWorkplaceSummary(tasks, REF_DATE)
    assert.strictEqual(summary.hasTasks, true)
    assert.strictEqual(summary.totalAssigned, 4)
    assert.strictEqual(summary.completedCount, 1)
    assert.strictEqual(summary.pendingCount, 3)
    assert.strictEqual(summary.inProgressCount, 1)
    assert.strictEqual(summary.blockedCount, 1)
    assert.strictEqual(summary.overdueCount, 1)
    assert.strictEqual(summary.completionPercentage, 25)

    const prio = groupTasksByPriority(tasks)
    assert.strictEqual(prio.find((p) => p.priority === 'Critical').count, 1)

    const st = groupTasksByStatus(tasks)
    assert.strictEqual(st.find((s) => s.status === 'Completed').count, 1)

    // Only 1 completed task -> insufficient for trends
    const trends = calculateCompletionTrends(tasks)
    assert.strictEqual(trends.hasEnoughData, false)
  })

  it('returns clean empty metrics without fabricating tasks or scores', () => {
    const emptySummary = calculateWorkplaceSummary([])
    assert.strictEqual(emptySummary.hasTasks, false)
    assert.strictEqual(emptySummary.totalAssigned, 0)
    assert.strictEqual(emptySummary.completionPercentage, null)
  })
})

describe('Step 9: Availability Preferences Validation', () => {
  it('validates working hours, focus periods, and explicit sharing consent', () => {
    const valid = validateWorkplacePreferences({
      workingHoursStart: '08:30',
      workingHoursEnd: '17:00',
      focusPeriods: ['Early Morning (8:00–10:00)'],
      meetingAvailability: 'Afternoon meetings preferred',
      communicationMethod: 'Async Chat',
      workloadPreference: 'Deep focus blocks',
      availabilityNotes: 'Async updates preferred',
      shareWithLeader: true,
    })
    assert.strictEqual(valid.isValid, true)
    assert.strictEqual(valid.sanitized.shareWithLeader, true)

    const invalidHours = validateWorkplacePreferences({
      workingHoursStart: '18:00',
      workingHoursEnd: '09:00',
    })
    assert.strictEqual(invalidHours.isValid, false)
    assert.ok(invalidHours.errors.workingHoursEnd)
  })
})

describe('Step 9: Workplace AI Integration & Privacy Boundaries', () => {
  it('answers task, overdue, deadline, workload, and availability queries from real context', () => {
    const tasks = buildSampleTasks()
    const prefs = {
      isConfigured: true,
      workingHoursStart: '09:00',
      workingHoursEnd: '17:30',
      focusPeriods: ['Early Morning (8:00–10:00)'],
      meetingAvailability: 'Afternoon meetings preferred',
      communicationMethod: 'Async Chat',
      shareWithLeader: false,
    }

    const baseCtx = {
      isAvailable: true,
      tasks,
      availabilityPreferences: prefs,
      referenceDate: REF_DATE,
    }

    const overdueRes = executeWorkplaceAgent({ query: 'Which tasks are overdue?', scopedContext: baseCtx })
    assert.strictEqual(overdueRes.status, 'success')
    assert.strictEqual(overdueRes.data.intent, WORKPLACE_INTENTS.OVERDUE_TASKS)
    assert.ok(overdueRes.message.includes('Finalize Q4 Architecture Spec'))

    const focusRes = executeWorkplaceAgent({
      query: 'What should I focus on next based on deadlines and priority?',
      scopedContext: baseCtx,
    })
    assert.strictEqual(focusRes.data.intent, WORKPLACE_INTENTS.FOCUS_NEXT)
    assert.ok(focusRes.message.includes('Finalize Q4 Architecture Spec'))

    const prefRes = executeWorkplaceAgent({ query: 'What are my availability preferences?', scopedContext: baseCtx })
    assert.ok(prefRes.message.includes('09:00 – 17:30'))
    assert.ok(prefRes.message.includes('Private (Not Shared)'))

    const emptyRes = executeWorkplaceAgent({
      query: 'What are my pending tasks?',
      scopedContext: { isAvailable: true, tasks: [], referenceDate: REF_DATE },
    })
    assert.strictEqual(emptyRes.status, 'success')
    assert.ok(emptyRes.message.includes('0 assigned tasks'))
  })

  it('never leaks Cycle, Nutrition, or Fitness data into Workplace AI context or responses', () => {
    const contexts = {
      cycle: {
        profile: { isConfigured: true, lastPeriodStart: '2026-12-01', cycleLengthDays: 28 },
        periods: [{ id: 'p1', startDate: '2026-12-01' }],
        checkIns: [{ id: 'c1', date: REF_DATE, energy: 'Low' }],
      },
      nutrition: { mealRecords: {} },
      fitness: { workoutRecords: [] },
      workplace: {
        isAvailable: true,
        tasks: buildSampleTasks(),
        referenceDate: REF_DATE,
      },
    }

    const scoped = buildScopedAgentContext('workplace', contexts)
    assert.strictEqual(scoped.cycle, undefined)
    assert.strictEqual(scoped.nutrition, undefined)
    assert.strictEqual(scoped.fitness, undefined)

    const orchestrated = orchestrateQuery({
      query: 'What should I focus on next based on deadlines and priority?',
      contexts,
    })
    assert.strictEqual(orchestrated.routingOutcome, ROUTING_OUTCOMES.WORKPLACE_ONLY)
    const serialized = JSON.stringify(orchestrated).toLowerCase()
    assert.strictEqual(serialized.includes('2026-12-01'), false)
    assert.strictEqual(serialized.includes('menstrual'), false)
    assert.strictEqual(serialized.includes('energy'), false)
  })
})
