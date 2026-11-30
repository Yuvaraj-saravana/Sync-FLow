/**
 * SYNC FLOW - Fitness Profile Validation Service
 *
 * Validates self-reported employee fitness profile attributes.
 *
 * Rules:
 * - Age, height, weight are optional; when provided, must fall in physiological ranges.
 * - Primary goals, experience levels, equipment, and workout environments must match valid enums if provided.
 * - Preferred workout categories & preferred days must be valid selections.
 * - Sensitive information is never forced; all fields can be skipped or left blank.
 * - Does not make medical or physical suitability claims.
 */

export const FITNESS_PRIMARY_GOALS = [
  {
    key: 'Improve general fitness',
    label: 'Improve general fitness',
    description: 'Build sustainable daily vitality, movement habit, and energy',
  },
  {
    key: 'Build strength',
    label: 'Build strength',
    description: 'Develop muscular strength, posture resilience, and bone density',
  },
  {
    key: 'Improve flexibility',
    label: 'Improve flexibility',
    description: 'Enhance mobility, joint health, and movement freedom',
  },
  {
    key: 'Improve endurance',
    label: 'Improve endurance',
    description: 'Enhance cardiovascular capacity and stamina',
  },
  {
    key: 'Maintain activity',
    label: 'Maintain activity',
    description: 'Keep an active, consistent baseline during busy work weeks',
  },
  {
    key: 'Relaxation and stress management',
    label: 'Relaxation and stress management',
    description: 'Decompress from workplace pressure with restorative movement',
  },
]

export const FITNESS_EXPERIENCE_LEVELS = [
  {
    key: 'Beginner',
    label: 'Beginner',
    description: 'New to intentional exercise or restarting after a prolonged break',
  },
  {
    key: 'Intermediate',
    label: 'Intermediate',
    description: 'Consistently active with comfortable familiarity across common movements',
  },
  {
    key: 'Advanced',
    label: 'Advanced',
    description: 'Experienced with structured training regimens and athletic conditioning',
  },
]

export const WORKOUT_CATEGORIES = [
  'Stretching',
  'Yoga',
  'Cardio',
  'Strength',
  'Flexibility',
  'Relaxation',
]

export const EQUIPMENT_OPTIONS = [
  {
    key: 'No equipment',
    label: 'No equipment',
    description: 'Bodyweight routines, standing stretches, and floor movement',
  },
  {
    key: 'Basic equipment',
    label: 'Basic equipment',
    description: 'Resistance bands, light dumbbells, yoga mat, or foam roller',
  },
  {
    key: 'Full gym access',
    label: 'Full gym access',
    description: 'Barbells, cable machines, racks, and cardiovascular equipment',
  },
]

export const WORKOUT_ENVIRONMENTS = [
  'Home',
  'Gym',
  'Outdoors',
]

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

export const SESSION_DURATIONS = [
  { minutes: 10, label: '10 min (Quick Reset)' },
  { minutes: 15, label: '15 min (Desk Break)' },
  { minutes: 20, label: '20 min (Moderate)' },
  { minutes: 30, label: '30 min (Standard)' },
  { minutes: 45, label: '45 min (Comprehensive)' },
  { minutes: 60, label: '60 min (Full Session)' },
]

/**
 * Validates a fitness profile payload
 *
 * @param {object} profileData - Raw user input
 * @returns {object} { isValid: boolean, errors: object, sanitized: object, completionPercentage: number }
 */
export function validateFitnessProfile(profileData = {}) {
  const errors = {}
  const sanitized = {
    age: null,
    heightCm: null,
    weightKg: null,
    primaryGoal: '',
    experienceLevel: '',
    preferredCategories: [],
    preferredDurationMinutes: null,
    preferredDays: [],
    equipmentAvailability: '',
    preferredEnvironment: '',
    accessibilityConsiderations: '',
    notes: '',
  }

  // 1. Age (Optional, 14 - 120)
  if (profileData.age !== undefined && profileData.age !== null && String(profileData.age).trim() !== '') {
    const ageNum = Number(profileData.age)
    if (isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < 14 || ageNum > 120) {
      errors.age = 'Age must be a valid whole number between 14 and 120 years.'
    } else {
      sanitized.age = ageNum
    }
  }

  // 2. Height (Optional, 80 - 250 cm)
  if (profileData.heightCm !== undefined && profileData.heightCm !== null && String(profileData.heightCm).trim() !== '') {
    const hNum = Number(profileData.heightCm)
    if (isNaN(hNum) || hNum < 80 || hNum > 250) {
      errors.heightCm = 'Height must be between 80 cm and 250 cm.'
    } else {
      sanitized.heightCm = Math.round(hNum * 10) / 10
    }
  }

  // 3. Weight (Optional, 30 - 300 kg)
  if (profileData.weightKg !== undefined && profileData.weightKg !== null && String(profileData.weightKg).trim() !== '') {
    const wNum = Number(profileData.weightKg)
    if (isNaN(wNum) || wNum < 30 || wNum > 300) {
      errors.weightKg = 'Weight must be between 30 kg and 300 kg.'
    } else {
      sanitized.weightKg = Math.round(wNum * 10) / 10
    }
  }

  // 4. Primary Goal (Optional enum)
  if (profileData.primaryGoal) {
    const goal = String(profileData.primaryGoal).trim()
    const validGoals = FITNESS_PRIMARY_GOALS.map((g) => g.key)
    if (goal && !validGoals.includes(goal)) {
      errors.primaryGoal = 'Please select a valid fitness goal option.'
    } else {
      sanitized.primaryGoal = goal
    }
  }

  // 5. Experience Level (Optional enum)
  if (profileData.experienceLevel) {
    const exp = String(profileData.experienceLevel).trim()
    const validExp = FITNESS_EXPERIENCE_LEVELS.map((e) => e.key)
    if (exp && !validExp.includes(exp)) {
      errors.experienceLevel = 'Please select a valid experience level.'
    } else {
      sanitized.experienceLevel = exp
    }
  }

  // 6. Preferred Categories (Optional array or comma-separated string)
  if (profileData.preferredCategories) {
    let cats = []
    if (Array.isArray(profileData.preferredCategories)) {
      cats = profileData.preferredCategories.map((c) => String(c).trim()).filter(Boolean)
    } else if (typeof profileData.preferredCategories === 'string') {
      cats = profileData.preferredCategories.split(',').map((c) => c.trim()).filter(Boolean)
    }

    const invalidCats = cats.filter((c) => !WORKOUT_CATEGORIES.includes(c))
    if (invalidCats.length > 0) {
      errors.preferredCategories = `Invalid categories selected: ${invalidCats.join(', ')}.`
    } else {
      sanitized.preferredCategories = cats
    }
  }

  // 7. Preferred Duration Minutes (Optional: 5 - 180)
  if (profileData.preferredDurationMinutes !== undefined && profileData.preferredDurationMinutes !== null && String(profileData.preferredDurationMinutes).trim() !== '') {
    const durNum = Number(profileData.preferredDurationMinutes)
    if (isNaN(durNum) || durNum < 5 || durNum > 180) {
      errors.preferredDurationMinutes = 'Preferred duration must be between 5 and 180 minutes.'
    } else {
      sanitized.preferredDurationMinutes = Math.round(durNum)
    }
  }

  // 8. Preferred Days (Optional array of day names)
  if (profileData.preferredDays) {
    let days = []
    if (Array.isArray(profileData.preferredDays)) {
      days = profileData.preferredDays.map((d) => String(d).trim()).filter(Boolean)
    } else if (typeof profileData.preferredDays === 'string') {
      days = profileData.preferredDays.split(',').map((d) => d.trim()).filter(Boolean)
    }

    const invalidDays = days.filter((d) => !DAYS_OF_WEEK.includes(d))
    if (invalidDays.length > 0) {
      errors.preferredDays = `Invalid days selected: ${invalidDays.join(', ')}.`
    } else {
      sanitized.preferredDays = days
    }
  }

  // 9. Equipment Availability (Optional enum)
  if (profileData.equipmentAvailability) {
    const eq = String(profileData.equipmentAvailability).trim()
    const validEq = EQUIPMENT_OPTIONS.map((e) => e.key)
    if (eq && !validEq.includes(eq)) {
      errors.equipmentAvailability = 'Please select a valid equipment option.'
    } else {
      sanitized.equipmentAvailability = eq
    }
  }

  // 10. Preferred Environment (Optional enum)
  if (profileData.preferredEnvironment) {
    const env = String(profileData.preferredEnvironment).trim()
    if (env && !WORKOUT_ENVIRONMENTS.includes(env)) {
      errors.preferredEnvironment = 'Please select a valid workout environment.'
    } else {
      sanitized.preferredEnvironment = env
    }
  }

  // 11. Accessibility Considerations (Optional string max 500 chars)
  if (profileData.accessibilityConsiderations) {
    const acc = String(profileData.accessibilityConsiderations).trim()
    if (acc.length > 500) {
      errors.accessibilityConsiderations = 'Accessibility considerations cannot exceed 500 characters.'
    } else {
      sanitized.accessibilityConsiderations = acc
    }
  }

  // 12. Notes (Optional string max 1000 chars)
  if (profileData.notes) {
    const n = String(profileData.notes).trim()
    if (n.length > 1000) {
      errors.notes = 'Personal notes cannot exceed 1000 characters.'
    } else {
      sanitized.notes = n
    }
  }

  // Calculate profile completion percentage based on core preference fields
  const keyPreferenceFields = [
    Boolean(sanitized.primaryGoal),
    Boolean(sanitized.experienceLevel),
    sanitized.preferredCategories.length > 0,
    Boolean(sanitized.preferredDurationMinutes),
    sanitized.preferredDays.length > 0,
    Boolean(sanitized.equipmentAvailability),
    Boolean(sanitized.preferredEnvironment),
  ]
  const completedCount = keyPreferenceFields.filter(Boolean).length
  const completionPercentage = Math.round((completedCount / keyPreferenceFields.length) * 100)

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
    completionPercentage,
  }
}
