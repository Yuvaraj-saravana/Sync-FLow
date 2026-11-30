/**
 * Automated Test Suite: Step 7.5 Fitness AI Assistant Integration
 *
 * Verifies:
 * 1. Strict medical/injury safety boundaries and non-diagnostic disclaimers
 * 2. Exercise discovery and parameter extraction (duration, desk-friendly, category)
 * 3. Routine recommendation aligning with profile preferences and explicit reasoning
 * 4. Specific exercise technique instructions (chair squats, etc.)
 * 5. Workout history queries with zero fabricated metrics (empty vs real data)
 * 6. Session runner guidance and educational pacing answers
 * 7. Graceful fallback for unknown intents
 * 8. Valid structured actions and routing links
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { processFitnessAssistantQuery } from '../src/services/fitnessAssistantService.js'

describe('Step 7.5: Medical & Injury Safety Guardrails', () => {
  it('should intercept acute pain and injury terms with strict safety notice', () => {
    const queries = [
      'My knee hurts when I squat, what should I do?',
      'I have sharp back pain today',
      'What exercises will cure my shoulder injury?',
      'I felt dizziness during my workout',
    ]

    for (const q of queries) {
      const res = processFitnessAssistantQuery({ query: q })
      assert.strictEqual(res.intent, 'safety_warning', `Query "${q}" should trigger safety_warning`)
      assert.ok(res.text.includes('I am an enterprise wellness information assistant, not a doctor'))
      assert.ok(res.text.includes('Stop exercising immediately'))
      assert.ok(res.text.includes('physiotherapist') || res.text.includes('medical practitioner'))
      // Verify no workout prescription is given for injury queries
      assert.strictEqual(res.data?.routine, undefined)
    }
  })
})

describe('Step 7.5: Exercise Discovery & Technique Instructions', () => {
  it('should recommend desk-friendly exercises when requested', () => {
    const res = processFitnessAssistantQuery({ query: 'Show me desk-friendly exercises' })
    assert.strictEqual(res.intent, 'exercise_discovery')
    assert.ok(res.data?.exercises?.length > 0)
    // All returned exercises should be desk-friendly
    assert.ok(res.data.exercises.every((ex) => ex.isDeskFriendly === true))
  })

  it('should explain technique and steps for specific exercise requests', () => {
    const res = processFitnessAssistantQuery({ query: 'How to perform chair squats?' })
    assert.strictEqual(res.intent, 'exercise_instruction')
    assert.ok(res.text.includes('Desk Chair Box Squats'))
    assert.ok(res.text.includes('Step-by-Step Instructions'))
    assert.ok(res.actions?.some((a) => a.path.includes('ex_chair_squats_10')))
  })

  it('should filter exercises matching duration request', () => {
    const res = processFitnessAssistantQuery({ query: 'Suggest exercises under 5 minutes' })
    assert.strictEqual(res.intent, 'exercise_discovery')
    assert.ok(res.data?.exercises?.length > 0)
    assert.ok(res.data.exercises.every((ex) => ex.durationMinutes <= 5))
  })
})

describe('Step 7.5: Routine Guidance & Profile Context Integration', () => {
  it('should recommend routines matching profile preferences and explain rationale', () => {
    const profile = {
      isConfigured: true,
      preferredCategories: ['Stretching', 'Relaxation'],
      preferredDurationMinutes: 5,
      equipmentAvailability: 'No equipment',
    }

    const res = processFitnessAssistantQuery({
      query: 'Suggest a routine based on my preferences',
      profile,
    })

    assert.strictEqual(res.intent, 'routine_recommendation')
    assert.ok(res.data?.routine)
    assert.ok(res.text.includes('5-Minute Desk Reset'))
    assert.ok(res.text.includes('align with your profile preferences'))
    assert.ok(res.actions?.some((a) => a.type === 'start_routine'))
  })

  it('should recommend beginner routine when profile is unconfigured', () => {
    const res = processFitnessAssistantQuery({
      query: 'What routines are available for beginners?',
      profile: null,
    })

    assert.strictEqual(res.intent, 'routine_recommendation')
    assert.ok(res.data?.routine)
    assert.ok(res.text.includes('Foundational beginner routine') || res.data.routine.difficulty === 'Beginner')
  })
})

describe('Step 7.5: Workout History & Progress Verification', () => {
  it('should report zero history honestly without fabricating statistics when records are empty', () => {
    const res = processFitnessAssistantQuery({
      query: 'How many workouts have I completed?',
      workoutRecords: [],
    })

    assert.strictEqual(res.intent, 'history_summary')
    assert.ok(res.text.includes('have not logged any workout sessions'))
    assert.strictEqual(res.data, undefined)
  })

  it('should aggregate verified metrics when actual workout records exist', () => {
    const mockRecords = [
      {
        id: 'rec_1',
        title: '5-Minute Desk Reset',
        category: 'Stretching',
        durationMinutes: 5,
        status: 'completed',
        completedAt: '2026-03-12T10:00:00Z',
        exercisesCompleted: 4,
        setsCompleted: 4,
        totalRepsCompleted: 20,
        movements: [{ exerciseId: 'ex_neck_rolls_01', name: 'Neck Rolls', isCompleted: true }],
      },
    ]

    const res = processFitnessAssistantQuery({
      query: 'Summarize my activity and last workout',
      workoutRecords: mockRecords,
    })

    assert.strictEqual(res.intent, 'history_summary')
    assert.ok(res.text.includes('Total Sessions Recorded:** 1'))
    assert.ok(res.text.includes('5-Minute Desk Reset'))
    assert.ok(res.data?.totals?.totalSessions === 1)
  })
})

describe('Step 7.5: Session Guidance & Fallback Intent', () => {
  it('should explain session runner controls and repetition tracking', () => {
    const res = processFitnessAssistantQuery({ query: 'How do I start a workout and track reps?' })
    assert.strictEqual(res.intent, 'session_guidance')
    assert.ok(res.text.includes('Interactive Workout Sessions Work in SYNC FLOW'))
    assert.ok(res.text.includes('Tracking Sets & Reps'))
  })

  it('should provide supportive fallback for unknown or ambiguous queries', () => {
    const res = processFitnessAssistantQuery({ query: 'What is the flight velocity of a swallow?' })
    assert.strictEqual(res.intent, 'fallback')
    assert.ok(res.text.includes('How can I help support your movement today?'))
    assert.ok(res.actions?.length >= 2)
  })
})
