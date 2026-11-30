/**
 * SYNC FLOW – Exercise Query & Recommendation Service
 * Step 7.2: Exercise Library & Guided Workout Routines
 *
 * Pure querying, filtering, and preference-based recommendation logic.
 * Note: Recommendations are strictly based on self-reported preferences
 * and never infer medical capacity or physical readiness.
 */

import { EXERCISES, FITNESS_CATEGORIES, DIFFICULTY_LEVELS } from '../data/exerciseCatalogue.js';
import { WORKOUT_ROUTINES } from '../data/workoutRoutines.js';

/**
 * Standardize exercise object structure across various property name conventions
 */
export function normalizeExercise(exercise) {
  if (!exercise) return null;
  const duration = exercise.durationMinutes || exercise.estimatedMinutes || 5;
  const equipment = exercise.equipment || exercise.equipmentRequired || 'No equipment';
  const description = exercise.description || exercise.shortDescription || exercise.overview || '';
  const restGuidance = exercise.restIntervalGuidance || exercise.restInterval || '30 seconds';

  let safety = [];
  if (Array.isArray(exercise.safetyInstructions)) {
    safety = exercise.safetyInstructions;
  } else if (typeof exercise.safetyGuidance === 'string') {
    safety = [exercise.safetyGuidance];
  } else if (typeof exercise.safetyInstructions === 'string') {
    safety = [exercise.safetyInstructions];
  }

  let mods = [];
  if (Array.isArray(exercise.modifications)) {
    mods = exercise.modifications;
  } else if (typeof exercise.modifications === 'string') {
    mods = [exercise.modifications];
  }

  return {
    ...exercise,
    durationMinutes: duration,
    estimatedMinutes: duration,
    equipment,
    equipmentRequired: equipment,
    description,
    shortDescription: description,
    restIntervalGuidance: restGuidance,
    restInterval: restGuidance,
    safetyInstructions: safety,
    safetyGuidance: typeof exercise.safetyGuidance === 'string' ? exercise.safetyGuidance : safety[0] || '',
    modifications: mods
  };
}

/**
 * Retrieve all catalogue exercises normalized
 */
export function getAllExercises() {
  return EXERCISES.map(normalizeExercise);
}

/**
 * Retrieve a single exercise by unique identifier
 */
export function getExerciseById(exerciseId) {
  if (!exerciseId || typeof exerciseId !== 'string') return null;
  const raw = EXERCISES.find((ex) => ex.id === exerciseId);
  return raw ? normalizeExercise(raw) : null;
}

/**
 * Retrieve all routine templates
 */
export function getAllRoutines() {
  return [...WORKOUT_ROUTINES];
}

/**
 * Retrieve a routine template by ID
 */
export function getRoutineById(routineId) {
  if (!routineId || typeof routineId !== 'string') return null;
  return WORKOUT_ROUTINES.find((rt) => rt.id === routineId) || null;
}

/**
 * Filter exercises by search keyword, category, difficulty, duration, and equipment
 */
export function filterExercises(options = {}) {
  const {
    search = '',
    category = 'All',
    difficulty = 'All',
    durationFilter = 'All', // 'All', 'under_5', '5_to_10', 'over_10'
    equipment = 'All',
    deskFriendlyOnly = false
  } = options;

  const normalizedSearch = search ? search.trim().toLowerCase() : '';

  return getAllExercises().filter((exercise) => {
    // 1. Text search on name, description, movementFocus, and keywords
    if (normalizedSearch) {
      const matchName = exercise.name ? exercise.name.toLowerCase().includes(normalizedSearch) : false;
      const matchDesc = exercise.description ? exercise.description.toLowerCase().includes(normalizedSearch) : false;
      const matchFocus = exercise.movementFocus ? exercise.movementFocus.toLowerCase().includes(normalizedSearch) : false;
      const matchKeywords = Array.isArray(exercise.keywords)
        ? exercise.keywords.some((kw) => kw && kw.toLowerCase().includes(normalizedSearch))
        : false;

      if (!matchName && !matchDesc && !matchFocus && !matchKeywords) {
        return false;
      }
    }

    // 2. Category filter
    if (category && category !== 'All') {
      if (exercise.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
    }

    // 3. Difficulty filter
    if (difficulty && difficulty !== 'All') {
      if (exercise.difficulty.toLowerCase() !== difficulty.toLowerCase()) {
        return false;
      }
    }

    // 4. Duration filter (minutes)
    if (durationFilter && durationFilter !== 'All') {
      const mins = exercise.durationMinutes || 0;
      if (durationFilter === 'under_5' && mins >= 5) return false;
      if (durationFilter === '5_to_10' && (mins < 5 || mins > 10)) return false;
      if (durationFilter === 'over_10' && mins <= 10) return false;
    }

    // 5. Equipment filter
    if (equipment && equipment !== 'All') {
      if (exercise.equipment.toLowerCase() !== equipment.toLowerCase()) {
        return false;
      }
    }

    // 6. Desk friendly flag
    if (deskFriendlyOnly && !exercise.isDeskFriendly) {
      return false;
    }

    return true;
  });
}

/**
 * Compute preference-matched exercise recommendations based on the user's Fitness Profile.
 *
 * Fallback: If no profile or no preferences configured, returns foundational beginner-friendly movements.
 * Disclaimers: Preference-based only; does not infer physical capability.
 */
export function getRecommendedExercises(profile = null, limit = 4) {
  const normalizedList = getAllExercises();

  // Check if profile exists and has preferences
  const hasPreferences =
    profile &&
    profile.isConfigured &&
    Array.isArray(profile.preferredCategories) &&
    profile.preferredCategories.length > 0;

  if (!hasPreferences) {
    // Default fallback: return diverse beginner-friendly & desk-friendly movements
    const defaults = normalizedList.filter((ex) => ex.difficulty === 'Beginner').slice(0, limit);
    return {
      isPersonalized: false,
      reason: 'Showing foundational beginner exercises. Complete your Fitness Profile to tailor suggestions.',
      exercises: defaults
    };
  }

  const { preferredCategories, experienceLevel, equipmentAvailability } = profile;

  // Filter exercises matching category preferences
  const matched = normalizedList.filter((ex) => {
    const categoryMatch = preferredCategories.some(
      (cat) => cat.toLowerCase() === ex.category.toLowerCase()
    );
    if (!categoryMatch) return false;

    // Respect equipment limitations if user only has "No equipment"
    if (equipmentAvailability === 'No equipment' && ex.equipment !== 'No equipment') {
      return false;
    }

    return true;
  });

  // Sort matched: prioritize user's experience level, then desk friendly / popular
  const sorted = [...matched].sort((a, b) => {
    const aLevelMatch = a.difficulty.toLowerCase() === (experienceLevel || 'beginner').toLowerCase() ? 1 : 0;
    const bLevelMatch = b.difficulty.toLowerCase() === (experienceLevel || 'beginner').toLowerCase() ? 1 : 0;
    return bLevelMatch - aLevelMatch;
  });

  const finalExercises = sorted.length > 0 ? sorted.slice(0, limit) : normalizedList.slice(0, limit);

  return {
    isPersonalized: true,
    reason: `Matched to your preferred categories: ${preferredCategories.join(', ')}`,
    exercises: finalExercises
  };
}

/**
 * Compute preference-matched routine recommendations
 */
export function getRecommendedRoutines(profile = null, limit = 3) {
  const hasPreferences =
    profile &&
    profile.isConfigured &&
    Array.isArray(profile.preferredCategories) &&
    profile.preferredCategories.length > 0;

  if (!hasPreferences) {
    return {
      isPersonalized: false,
      reason: 'Foundational wellness and desk-reset routines for all employees.',
      routines: WORKOUT_ROUTINES.slice(0, limit)
    };
  }

  const { preferredCategories, preferredDurationMinutes } = profile;

  // Score routines based on category overlap and duration proximity
  const scored = WORKOUT_ROUTINES.map((routine) => {
    let score = 0;
    // Category match
    routine.categories.forEach((cat) => {
      if (preferredCategories.some((pCat) => pCat.toLowerCase() === cat.toLowerCase())) {
        score += 2;
      }
    });

    // Duration proximity if preferredDurationMinutes is specified
    if (preferredDurationMinutes) {
      const diff = Math.abs(routine.estimatedMinutes - preferredDurationMinutes);
      if (diff <= 5) score += 2;
      else if (diff <= 10) score += 1;
    }

    return { routine, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    isPersonalized: true,
    reason: `Recommended routines aligned with your interests in ${preferredCategories.slice(0, 2).join(' & ')}`,
    routines: scored.slice(0, limit).map((s) => s.routine)
  };
}

export { FITNESS_CATEGORIES, DIFFICULTY_LEVELS };
