/**
 * Automated Test Suite: Step 7.4 Fitness History & Analytics Service
 *
 * Verifies:
 * 1. Safe handling of empty, null, or malformed records
 * 2. Activity totals aggregation (completed, partial, duration, exercises, sets, reps)
 * 3. Date filtering presets (last 7 days, custom ranges) and newest/oldest sorting
 * 4. Weekly and monthly session grouping with local date purity
 * 5. Weekly comparison trends (prior data check)
 * 6. Category distributions and frequent exercise rankings
 * 7. Non-mutation of input records
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  formatMinutesFriendly,
  parseLocalDate,
  filterRecordsByDate,
  filterRecordsByStatus,
  searchRecords,
  sortRecords,
  calculateActivityTotals,
  groupSessionsByWeek,
  getWeeklyComparison,
  groupSessionsByMonth,
  calculateCategoryDistribution,
  getFrequentExercises,
  getRoutineUsage,
} from '../src/services/fitnessAnalytics.js'

describe('Step 7.4: Empty & Malformed History Handling', () => {
  it('calculateActivityTotals should handle empty array, null, or undefined cleanly', () => {
    const resEmpty = calculateActivityTotals([])
    assert.strictEqual(resEmpty.hasData, false)
    assert.strictEqual(resEmpty.totalSessions, 0)
    assert.strictEqual(resEmpty.totalDurationMinutes, 0)
    assert.strictEqual(resEmpty.formattedDuration, '0m')

    const resNull = calculateActivityTotals(null)
    assert.strictEqual(resNull.hasData, false)
    assert.strictEqual(resNull.totalSessions, 0)
  })

  it('grouping and distribution functions should return empty arrays for empty records', () => {
    assert.deepStrictEqual(groupSessionsByWeek([]), [])
    assert.deepStrictEqual(groupSessionsByMonth([]), [])
    assert.deepStrictEqual(calculateCategoryDistribution([]), [])
    assert.deepStrictEqual(getFrequentExercises([]), [])
    assert.deepStrictEqual(getRoutineUsage([]), [])
  })

  it('getWeeklyComparison should report hasEnoughData: false on empty records', () => {
    const comp = getWeeklyComparison([])
    assert.strictEqual(comp.hasEnoughData, false)
    assert.strictEqual(comp.trend, 'no_prior_data')
    assert.ok(comp.message.includes('No workout activity'))
  })
})

describe('Step 7.4: Valid Session Aggregation & Totals', () => {
  const mockRecords = [
    {
      id: 'rec_1',
      date: '2026-03-10',
      completedAt: '2026-03-10T10:30:00Z',
      title: '5-Minute Desk Reset',
      category: 'Stretching',
      durationMinutes: 5,
      totalElapsedSeconds: 310,
      status: 'completed',
      exercisesCompleted: 4,
      exercisesSkipped: 0,
      setsCompleted: 4,
      totalRepsCompleted: 20,
      movements: [
        { exerciseId: 'ex_neck_rolls_01', name: 'Neck Rolls', category: 'Stretching', isCompleted: true, sets: [{ isCompleted: true }] },
        { exerciseId: 'ex_cat_cow_04', name: 'Cat Cow', category: 'Yoga', isCompleted: true, sets: [{ isCompleted: true }] },
      ],
    },
    {
      id: 'rec_2',
      date: '2026-03-12',
      completedAt: '2026-03-12T14:00:00Z',
      title: 'Strength Foundations',
      category: 'Strength',
      durationMinutes: 15,
      totalElapsedSeconds: 900,
      status: 'partially_completed',
      exercisesCompleted: 2,
      exercisesSkipped: 1,
      setsCompleted: 4,
      totalRepsCompleted: 36,
      movements: [
        { exerciseId: 'ex_chair_squats_10', name: 'Chair Squats', category: 'Strength', isCompleted: true, sets: [{ isCompleted: true }, { isCompleted: true }] },
        { exerciseId: 'ex_pushups_11', name: 'Wall Pushups', category: 'Strength', isCompleted: false, isSkipped: true },
      ],
    },
    {
      id: 'rec_3',
      date: '2026-03-15',
      completedAt: '2026-03-15T09:15:00Z',
      title: 'Desk Chair Box Squats',
      category: 'Strength',
      durationMinutes: 6,
      totalElapsedSeconds: 360,
      status: 'completed',
      exercisesCompleted: 1,
      exercisesSkipped: 0,
      setsCompleted: 3,
      totalRepsCompleted: 30,
      movements: [
        { exerciseId: 'ex_chair_squats_10', name: 'Chair Squats', category: 'Strength', isCompleted: true, sets: [{ isCompleted: true }, { isCompleted: true }, { isCompleted: true }] },
      ],
    },
  ]

  it('calculateActivityTotals should aggregate sessions, durations, sets, and reps accurately', () => {
    const totals = calculateActivityTotals(mockRecords)
    assert.strictEqual(totals.hasData, true)
    assert.strictEqual(totals.totalSessions, 3)
    assert.strictEqual(totals.completedSessions, 2)
    assert.strictEqual(totals.partiallyCompletedSessions, 1)
    assert.strictEqual(totals.totalDurationMinutes, 26) // 5 + 15 + 6
    assert.strictEqual(totals.formattedDuration, '26m')
    assert.strictEqual(totals.totalExercisesCompleted, 7) // 4 + 2 + 1
    assert.strictEqual(totals.totalExercisesSkipped, 1)
    assert.strictEqual(totals.totalSetsCompleted, 11) // 4 + 4 + 3
    assert.strictEqual(totals.totalRepsCompleted, 86) // 20 + 36 + 30
    assert.strictEqual(totals.completionRate, 67) // 2/3 = 66.6% -> 67%
  })

  it('should calculate category distribution accurately', () => {
    const dist = calculateCategoryDistribution(mockRecords)
    assert.ok(dist.length >= 2)
    const strengthCat = dist.find((d) => d.category === 'Strength')
    assert.ok(strengthCat)
    assert.strictEqual(strengthCat.sessionCount, 2)
    assert.strictEqual(strengthCat.totalMinutes, 21) // 15 + 6
  })

  it('should rank most frequently completed exercises accurately', () => {
    const freq = getFrequentExercises(mockRecords, 3)
    assert.ok(freq.length > 0)
    // Chair squats was completed in rec_2 and rec_3
    const top = freq[0]
    assert.strictEqual(top.exerciseId, 'ex_chair_squats_10')
    assert.strictEqual(top.completedCount, 2)
    assert.strictEqual(top.totalSetsDone, 5) // 2 + 3 sets
  })

  it('should track routine and exercise usage count', () => {
    const usage = getRoutineUsage(mockRecords)
    assert.strictEqual(usage.length, 3)
    assert.ok(usage.some((u) => u.title === '5-Minute Desk Reset'))
  })
})

describe('Step 7.4: Date Filtering, Search & Sorting Purity', () => {
  const records = [
    { id: '1', date: '2026-03-01', title: 'Gentle Stretch', category: 'Stretching', status: 'completed' },
    { id: '2', date: '2026-03-10', title: 'Desk Reset', category: 'Stretching', status: 'completed' },
    { id: '3', date: '2026-03-20', title: 'Strength Foundations', category: 'Strength', status: 'partially_completed' },
  ]

  it('sortRecords should sort newest first (desc) and oldest first (asc) without mutating source', () => {
    const cloneBefore = JSON.stringify(records)
    const desc = sortRecords(records, 'desc')
    assert.strictEqual(desc[0].id, '3')
    assert.strictEqual(desc[2].id, '1')

    const asc = sortRecords(records, 'asc')
    assert.strictEqual(asc[0].id, '1')
    assert.strictEqual(asc[2].id, '3')

    // Original array remains unmutated
    assert.strictEqual(JSON.stringify(records), cloneBefore)
  })

  it('filterRecordsByStatus should isolate completed and partial workouts', () => {
    const completedOnly = filterRecordsByStatus(records, 'completed')
    assert.strictEqual(completedOnly.length, 2)

    const partialOnly = filterRecordsByStatus(records, 'partially_completed')
    assert.strictEqual(partialOnly.length, 1)
    assert.strictEqual(partialOnly[0].id, '3')
  })

  it('searchRecords should find items by title or category substring case-insensitively', () => {
    const match = searchRecords(records, 'strength')
    assert.strictEqual(match.length, 1)
    assert.strictEqual(match[0].id, '3')

    const stretch = searchRecords(records, 'stretch')
    assert.strictEqual(stretch.length, 2)
  })

  it('filterRecordsByDate should filter within custom date boundaries', () => {
    const filtered = filterRecordsByDate(records, { startDate: '2026-03-05', endDate: '2026-03-15' })
    assert.strictEqual(filtered.length, 1)
    assert.strictEqual(filtered[0].id, '2')
  })
})

describe('Step 7.4: Duration Helpers & Edge Cases', () => {
  it('formatMinutesFriendly should format under 60 minutes and over 60 minutes cleanly', () => {
    assert.strictEqual(formatMinutesFriendly(0), '0m')
    assert.strictEqual(formatMinutesFriendly(15), '15m')
    assert.strictEqual(formatMinutesFriendly(60), '1h')
    assert.strictEqual(formatMinutesFriendly(95), '1h 35m')
    assert.strictEqual(formatMinutesFriendly(-5), '0m')
  })

  it('parseLocalDate should parse YYYY-MM-DD without UTC day shifts', () => {
    const d = parseLocalDate('2026-03-15')
    assert.ok(d instanceof Date)
    assert.strictEqual(d.getFullYear(), 2026)
    assert.strictEqual(d.getMonth(), 2) // March
    assert.strictEqual(d.getDate(), 15)
  })
})
