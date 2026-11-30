/**
 * Automated Test Suite: Step 7.2 Exercise Library & Guided Workout Routines
 *
 * Verifies:
 * 1. Exercise catalogue completeness across all 6 categories (18+ movements)
 * 2. Workout routine templates and valid exercise references
 * 3. Pure exercise querying, filtering, keyword search, and desk-friendly flags
 * 4. Profile-preference matching with graceful fallback and non-prescriptive safety
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  EXERCISES,
  FITNESS_CATEGORIES,
  DIFFICULTY_LEVELS
} from '../src/data/exerciseCatalogue.js'

import {
  WORKOUT_ROUTINES
} from '../src/data/workoutRoutines.js'

import {
  getAllExercises,
  getExerciseById,
  getRoutineById,
  filterExercises,
  getRecommendedExercises,
  getRecommendedRoutines
} from '../src/services/exerciseService.js'

describe('Step 7.2: Exercise Catalogue Completeness & Structure', () => {
  it('should include 18 or more structured exercises', () => {
    assert.ok(Array.isArray(EXERCISES))
    assert.ok(EXERCISES.length >= 18, `Expected at least 18 exercises, got ${EXERCISES.length}`)
  })

  it('should cover all 6 required fitness categories', () => {
    const requiredCategories = ['Stretching', 'Yoga', 'Cardio', 'Strength', 'Flexibility', 'Relaxation']
    const presentCategories = new Set(EXERCISES.map((ex) => ex.category))

    for (const cat of requiredCategories) {
      assert.ok(
        presentCategories.has(cat),
        `Exercise catalogue must include exercises in "${cat}" category`
      )
    }
  })

  it('should ensure all exercise IDs are unique non-empty strings', () => {
    const ids = new Set()
    for (const ex of EXERCISES) {
      assert.ok(typeof ex.id === 'string' && ex.id.length > 0)
      assert.ok(!ids.has(ex.id), `Duplicate exercise ID detected: ${ex.id}`)
      ids.add(ex.id)
    }
  })

  it('should ensure every exercise contains all required instructional specifications', () => {
    const all = getAllExercises()
    for (const ex of all) {
      assert.ok(typeof ex.name === 'string' && ex.name.length > 0, `${ex.id} missing name`)
      assert.ok(FITNESS_CATEGORIES.includes(ex.category), `${ex.id} invalid category ${ex.category}`)
      assert.ok(DIFFICULTY_LEVELS.includes(ex.difficulty), `${ex.id} invalid difficulty ${ex.difficulty}`)
      assert.ok(typeof ex.durationMinutes === 'number' && ex.durationMinutes > 0, `${ex.id} invalid duration`)
      assert.ok(typeof ex.description === 'string' && ex.description.length > 0, `${ex.id} missing description`)
      assert.ok(typeof ex.movementFocus === 'string' && ex.movementFocus.length > 0, `${ex.id} missing movementFocus`)
      assert.ok(Array.isArray(ex.instructions) && ex.instructions.length >= 3, `${ex.id} instructions must have at least 3 steps`)
      assert.ok(typeof ex.recommendedSetsReps === 'string' && ex.recommendedSetsReps.length > 0, `${ex.id} missing recommendedSetsReps`)
      assert.ok(typeof ex.restIntervalGuidance === 'string' && ex.restIntervalGuidance.length > 0, `${ex.id} missing restIntervalGuidance`)
      assert.ok(typeof ex.equipment === 'string' && ex.equipment.length > 0, `${ex.id} missing equipment`)
      assert.ok(Array.isArray(ex.safetyInstructions) && ex.safetyInstructions.length > 0, `${ex.id} missing safetyInstructions`)
      assert.ok(Array.isArray(ex.modifications) && ex.modifications.length > 0, `${ex.id} missing modifications`)
      assert.ok(typeof ex.isDeskFriendly === 'boolean', `${ex.id} missing isDeskFriendly flag`)
    }
  })

  it('should include beginner-friendly workplace desk movements', () => {
    const all = getAllExercises()
    const deskExercises = all.filter((ex) => ex.isDeskFriendly && ex.difficulty === 'Beginner')
    assert.ok(deskExercises.length >= 4, 'Must include at least 4 beginner-friendly desk exercises')
  })
})

describe('Step 7.2: Guided Workout Routines Templates', () => {
  it('should provide the required routine templates with valid metadata', () => {
    assert.ok(Array.isArray(WORKOUT_ROUTINES))
    assert.ok(WORKOUT_ROUTINES.length >= 6, `Expected at least 6 routine templates, got ${WORKOUT_ROUTINES.length}`)

    const requiredTitles = [
      '5-Minute Desk Reset',
      '10-Minute Gentle Stretch',
      'Beginner Full-Body Movement',
      'Yoga & Relaxation Flow',
      'Cardio Starter',
      'Strength Foundations'
    ]

    for (const title of requiredTitles) {
      const found = WORKOUT_ROUTINES.some((rt) => rt.title === title)
      assert.ok(found, `Expected routine "${title}" to exist in WORKOUT_ROUTINES`)
    }
  })

  it('should cross-reference existing exercise IDs in all routine movements', () => {
    const exerciseIdSet = new Set(EXERCISES.map((e) => e.id))

    for (const routine of WORKOUT_ROUTINES) {
      assert.ok(routine.movements.length > 0, `Routine ${routine.id} has no movements`)
      for (const m of routine.movements) {
        assert.ok(
          exerciseIdSet.has(m.exerciseId),
          `Routine ${routine.id} references non-existent exercise ID "${m.exerciseId}"`
        )
        assert.ok(typeof m.guidance === 'string' && m.guidance.length > 0)
        assert.ok(typeof m.restSeconds === 'number')
      }
    }
  })
})

describe('Step 7.2: Exercise Query & Filtering Service', () => {
  it('getExerciseById should return matching exercise or null for invalid IDs', () => {
    const valid = getExerciseById('ex_neck_rolls_01')
    assert.ok(valid !== null)
    assert.strictEqual(valid.name, 'Seated Neck & Cervical Rolls')

    assert.strictEqual(getExerciseById('non_existent_id'), null)
    assert.strictEqual(getExerciseById(null), null)
    assert.strictEqual(getExerciseById(undefined), null)
    assert.strictEqual(getExerciseById(123), null)
  })

  it('getRoutineById should return matching routine or null for invalid IDs', () => {
    const valid = getRoutineById('rt_desk_reset')
    assert.ok(valid !== null)
    assert.strictEqual(valid.title, '5-Minute Desk Reset')

    assert.strictEqual(getRoutineById('fake_routine'), null)
    assert.strictEqual(getRoutineById(null), null)
  })

  it('filterExercises should filter by category', () => {
    const yogaOnly = filterExercises({ category: 'Yoga' })
    assert.ok(yogaOnly.length > 0)
    assert.ok(yogaOnly.every((ex) => ex.category === 'Yoga'))

    const cardioOnly = filterExercises({ category: 'Cardio' })
    assert.ok(cardioOnly.length > 0)
    assert.ok(cardioOnly.every((ex) => ex.category === 'Cardio'))
  })

  it('filterExercises should filter by difficulty', () => {
    const beginnerOnly = filterExercises({ difficulty: 'Beginner' })
    assert.ok(beginnerOnly.length > 0)
    assert.ok(beginnerOnly.every((ex) => ex.difficulty === 'Beginner'))

    const advancedOnly = filterExercises({ difficulty: 'Advanced' })
    assert.ok(advancedOnly.length > 0)
    assert.ok(advancedOnly.every((ex) => ex.difficulty === 'Advanced'))
  })

  it('filterExercises should filter by duration ranges', () => {
    const under5 = filterExercises({ durationFilter: 'under_5' })
    assert.ok(under5.length > 0)
    assert.ok(under5.every((ex) => ex.durationMinutes < 5))

    const between5and10 = filterExercises({ durationFilter: '5_to_10' })
    assert.ok(between5and10.length > 0)
    assert.ok(between5and10.every((ex) => ex.durationMinutes >= 5 && ex.durationMinutes <= 10))
  })

  it('filterExercises should filter by keyword search and desk-friendly flag', () => {
    const neckResults = filterExercises({ search: 'neck' })
    assert.ok(neckResults.length > 0)
    assert.ok(neckResults.some((ex) => ex.name.toLowerCase().includes('neck')))

    const deskOnly = filterExercises({ deskFriendlyOnly: true })
    assert.ok(deskOnly.length > 0)
    assert.ok(deskOnly.every((ex) => ex.isDeskFriendly === true))

    const noMatch = filterExercises({ search: 'xylophone_space_shuttle_movement' })
    assert.strictEqual(noMatch.length, 0)
  })
})

describe('Step 7.2: Fitness Profile Recommendations & Privacy Constraints', () => {
  it('should provide fallback recommendations when profile is unconfigured or null', () => {
    const resultNull = getRecommendedExercises(null)
    assert.strictEqual(resultNull.isPersonalized, false)
    assert.ok(resultNull.exercises.length > 0)
    assert.ok(resultNull.exercises.every((ex) => ex.difficulty === 'Beginner'))

    const resultUnconfigured = getRecommendedExercises({ isConfigured: false })
    assert.strictEqual(resultUnconfigured.isPersonalized, false)
  })

  it('should match user preferred categories when profile is configured', () => {
    const profile = {
      isConfigured: true,
      preferredCategories: ['Yoga', 'Relaxation'],
      experienceLevel: 'Intermediate',
      equipmentAvailability: 'No equipment'
    }

    const rec = getRecommendedExercises(profile, 4)
    assert.strictEqual(rec.isPersonalized, true)
    assert.ok(rec.exercises.length > 0)
    assert.ok(rec.exercises.every((ex) => ['Yoga', 'Relaxation'].includes(ex.category)))
  })

  it('should respect equipment restrictions in recommendations', () => {
    const profile = {
      isConfigured: true,
      preferredCategories: ['Strength'],
      experienceLevel: 'Beginner',
      equipmentAvailability: 'No equipment'
    }

    const rec = getRecommendedExercises(profile, 4)
    assert.strictEqual(rec.isPersonalized, true)
    // All recommended exercises should not require equipment beyond No equipment
    assert.ok(rec.exercises.every((ex) => ex.equipment === 'No equipment'))
  })

  it('should recommend aligned routines based on categories and duration', () => {
    const profile = {
      isConfigured: true,
      preferredCategories: ['Stretching', 'Relaxation'],
      preferredDurationMinutes: 5
    }

    const rec = getRecommendedRoutines(profile, 2)
    assert.strictEqual(rec.isPersonalized, true)
    assert.ok(rec.routines.length > 0)
    // The top routine should be 5-Minute Desk Reset due to category overlap and exact 5 min duration
    assert.strictEqual(rec.routines[0].id, 'rt_desk_reset')
  })
})
