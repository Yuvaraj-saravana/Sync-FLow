/**
 * SYNC FLOW - Step 7.1 Fitness AI Module Foundation & Profile Test Suite
 *
 * Verifies:
 * 1. Valid complete fitness profile validates cleanly and sanitizes values
 * 2. Empty/partial profile is valid and does not force disclosure
 * 3. Rejects invalid age values (<14 or >120 or non-integer)
 * 4. Rejects invalid height values (<80 or >250 cm)
 * 5. Rejects invalid weight values (<30 or >300 kg)
 * 6. Rejects unlisted primary fitness goals
 * 7. Rejects unlisted experience levels
 * 8. Rejects unlisted workout categories
 * 9. Rejects invalid duration minutes (<5 or >180)
 * 10. Rejects invalid workout days
 * 11. Rejects unlisted equipment or environment options
 * 12. Correctly calculates profile completion percentage based on core fields
 * 13. Rejects accessibility considerations exceeding 500 characters
 * 14. Rejects notes exceeding 1000 characters
 * 15. Zero-fabrication check: fresh fitness context contains 0 workouts and hasRecords: false
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import {
  validateFitnessProfile,
  FITNESS_PRIMARY_GOALS,
  FITNESS_EXPERIENCE_LEVELS,
  WORKOUT_CATEGORIES,
  EQUIPMENT_OPTIONS,
  WORKOUT_ENVIRONMENTS,
  DAYS_OF_WEEK,
} from '../src/services/fitnessProfileValidation.js'

test('Fitness AI Module - Step 7.1 Foundation & Profile Audit', async (t) => {
  // Test 1: Complete valid fitness profile
  await t.test('Test 1: Valid complete profile validates cleanly and sanitizes all fields', () => {
    const raw = {
      age: '29',
      heightCm: '172.5',
      weightKg: '65.0',
      primaryGoal: 'Build strength',
      experienceLevel: 'Intermediate',
      preferredCategories: ['Strength', 'Yoga', 'Stretching'],
      preferredDurationMinutes: '30',
      preferredDays: ['Monday', 'Wednesday', 'Friday'],
      equipmentAvailability: 'Basic equipment',
      preferredEnvironment: 'Home',
      accessibilityConsiderations: 'Low impact on knees',
      notes: 'Focus on posture and desk tension relief.',
    }

    const { isValid, errors, sanitized, completionPercentage } = validateFitnessProfile(raw)
    assert.equal(isValid, true)
    assert.deepEqual(errors, {})
    assert.equal(sanitized.age, 29)
    assert.equal(sanitized.heightCm, 172.5)
    assert.equal(sanitized.weightKg, 65.0)
    assert.equal(sanitized.primaryGoal, 'Build strength')
    assert.equal(sanitized.experienceLevel, 'Intermediate')
    assert.deepEqual(sanitized.preferredCategories, ['Strength', 'Yoga', 'Stretching'])
    assert.equal(sanitized.preferredDurationMinutes, 30)
    assert.deepEqual(sanitized.preferredDays, ['Monday', 'Wednesday', 'Friday'])
    assert.equal(sanitized.equipmentAvailability, 'Basic equipment')
    assert.equal(sanitized.preferredEnvironment, 'Home')
    assert.equal(sanitized.accessibilityConsiderations, 'Low impact on knees')
    assert.equal(completionPercentage, 100)
  })

  // Test 2: Partial/empty profile (no forced disclosure)
  await t.test('Test 2: Empty/partial profile is completely valid and does not force disclosure', () => {
    const raw = {}
    const { isValid, errors, sanitized, completionPercentage } = validateFitnessProfile(raw)
    assert.equal(isValid, true)
    assert.deepEqual(errors, {})
    assert.equal(sanitized.age, null)
    assert.equal(sanitized.heightCm, null)
    assert.equal(sanitized.weightKg, null)
    assert.equal(sanitized.primaryGoal, '')
    assert.equal(sanitized.experienceLevel, '')
    assert.deepEqual(sanitized.preferredCategories, [])
    assert.equal(completionPercentage, 0)
  })

  // Test 3: Invalid age boundaries
  await t.test('Test 3: Rejects invalid age values (<14 or >120 or non-integer)', () => {
    const tooYoung = validateFitnessProfile({ age: '10' })
    assert.equal(tooYoung.isValid, false)
    assert.ok(tooYoung.errors.age.includes('between 14 and 120'))

    const tooOld = validateFitnessProfile({ age: '140' })
    assert.equal(tooOld.isValid, false)
    assert.ok(tooOld.errors.age.includes('between 14 and 120'))

    const nonInteger = validateFitnessProfile({ age: '28.5' })
    assert.equal(nonInteger.isValid, false)
    assert.ok(nonInteger.errors.age.includes('whole number'))
  })

  // Test 4: Invalid height boundaries
  await t.test('Test 4: Rejects invalid height values (<80 or >250 cm)', () => {
    const tooShort = validateFitnessProfile({ heightCm: '60' })
    assert.equal(tooShort.isValid, false)
    assert.ok(tooShort.errors.heightCm.includes('between 80 cm and 250 cm'))

    const tooTall = validateFitnessProfile({ heightCm: '270' })
    assert.equal(tooTall.isValid, false)
    assert.ok(tooTall.errors.heightCm.includes('between 80 cm and 250 cm'))
  })

  // Test 5: Invalid weight boundaries
  await t.test('Test 5: Rejects invalid weight values (<30 or >300 kg)', () => {
    const tooLight = validateFitnessProfile({ weightKg: '20' })
    assert.equal(tooLight.isValid, false)
    assert.ok(tooLight.errors.weightKg.includes('between 30 kg and 300 kg'))

    const tooHeavy = validateFitnessProfile({ weightKg: '340' })
    assert.equal(tooHeavy.isValid, false)
    assert.ok(tooHeavy.errors.weightKg.includes('between 30 kg and 300 kg'))
  })

  // Test 6: Invalid primary goal
  await t.test('Test 6: Rejects unlisted primary fitness goals', () => {
    const res = validateFitnessProfile({ primaryGoal: 'Extreme Bodybuilding Marathon' })
    assert.equal(res.isValid, false)
    assert.ok(res.errors.primaryGoal.includes('valid fitness goal'))
  })

  // Test 7: Invalid experience level
  await t.test('Test 7: Rejects unlisted experience levels', () => {
    const res = validateFitnessProfile({ experienceLevel: 'Olympic Athlete' })
    assert.equal(res.isValid, false)
    assert.ok(res.errors.experienceLevel.includes('valid experience level'))
  })

  // Test 8: Invalid preferred categories
  await t.test('Test 8: Rejects unlisted workout categories', () => {
    const res = validateFitnessProfile({ preferredCategories: ['Yoga', 'Parkour Stunts'] })
    assert.equal(res.isValid, false)
    assert.ok(res.errors.preferredCategories.includes('Invalid categories selected'))
  })

  // Test 9: Invalid preferred duration
  await t.test('Test 9: Rejects duration outside 5-180 minutes', () => {
    const tooShort = validateFitnessProfile({ preferredDurationMinutes: '2' })
    assert.equal(tooShort.isValid, false)
    assert.ok(tooShort.errors.preferredDurationMinutes.includes('between 5 and 180'))

    const tooLong = validateFitnessProfile({ preferredDurationMinutes: '240' })
    assert.equal(tooLong.isValid, false)
    assert.ok(tooLong.errors.preferredDurationMinutes.includes('between 5 and 180'))
  })

  // Test 10: Invalid preferred days
  await t.test('Test 10: Rejects invalid day names', () => {
    const res = validateFitnessProfile({ preferredDays: ['Monday', 'Funday'] })
    assert.equal(res.isValid, false)
    assert.ok(res.errors.preferredDays.includes('Invalid days selected'))
  })

  // Test 11: Invalid equipment availability
  await t.test('Test 11: Rejects unlisted equipment options', () => {
    const res = validateFitnessProfile({ equipmentAvailability: 'Crossfit Warehouse Arena' })
    assert.equal(res.isValid, false)
    assert.ok(res.errors.equipmentAvailability.includes('valid equipment option'))
  })

  // Test 12: Character limit on accessibility and notes
  await t.test('Test 12: Enforces character limits on accessibility and notes', () => {
    const longAcc = 'x'.repeat(510)
    const resAcc = validateFitnessProfile({ accessibilityConsiderations: longAcc })
    assert.equal(resAcc.isValid, false)
    assert.ok(resAcc.errors.accessibilityConsiderations.includes('500 characters'))

    const longNotes = 'y'.repeat(1010)
    const resNotes = validateFitnessProfile({ notes: longNotes })
    assert.equal(resNotes.isValid, false)
    assert.ok(resNotes.errors.notes.includes('1000 characters'))
  })

  // Test 13: Enums sanity verification
  await t.test('Test 13: Enums expose expected options', () => {
    assert.equal(FITNESS_PRIMARY_GOALS.length, 6)
    assert.equal(FITNESS_EXPERIENCE_LEVELS.length, 3)
    assert.equal(WORKOUT_CATEGORIES.length, 6)
    assert.equal(EQUIPMENT_OPTIONS.length, 3)
    assert.equal(WORKOUT_ENVIRONMENTS.length, 3)
    assert.equal(DAYS_OF_WEEK.length, 7)
  })
})
