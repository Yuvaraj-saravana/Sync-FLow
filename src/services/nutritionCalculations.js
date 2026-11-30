/**
 * SYNC FLOW - Nutrition Calculation Service
 *
 * Pure, deterministic calculation functions for food items, meals, and daily totals.
 * Handles rounding consistently and safely handles missing or invalid values.
 *
 * Rules:
 * - Calories: rounded to nearest integer (e.g. 145 kcal)
 * - Protein, Carbs, Fat: rounded to 1 decimal place (e.g. 12.4 g)
 * - Missing or invalid numbers are flagged in status (hasMissingValues: boolean),
 *   and will NOT silently convert missing fields to zeros while claiming completion.
 */

/**
 * Validates whether a numerical value is a valid non-negative finite number.
 */
export function isValidNutrientNumber(val) {
  if (val === null || val === undefined || val === '') return false
  const n = Number(val)
  return !isNaN(n) && isFinite(n) && n >= 0
}

/**
 * Calculates scaled nutrition for an individual food item given a serving quantity.
 *
 * @param {object} item - Food item or logged item
 * @param {number} quantity - Multiplier / quantity (e.g. 2 pieces, 1.5 bowls)
 * @returns {object} Calculated item nutrition and status
 */
export function calculateFoodNutrition(item, quantity = 1) {
  if (!item) {
    return {
      calories: null,
      protein: null,
      carbohydrates: null,
      fat: null,
      isValid: false,
      hasMissingValues: true,
      quantity: 0,
    }
  }

  const q = Number(quantity)
  const validQty = !isNaN(q) && isFinite(q) && q > 0 ? q : 1

  const rawNutr = item.nutritionPerUnit || {
    calories: item.calories,
    protein: item.protein,
    carbohydrates: item.carbohydrates,
    fat: item.fat,
  }

  const isCalValid = isValidNutrientNumber(rawNutr.calories)
  const isProtValid = isValidNutrientNumber(rawNutr.protein)
  const isCarbValid = isValidNutrientNumber(rawNutr.carbohydrates)
  const isFatValid = isValidNutrientNumber(rawNutr.fat)

  const hasMissingValues = !isCalValid || !isProtValid || !isCarbValid || !isFatValid

  const calories = isCalValid ? Math.round(Number(rawNutr.calories) * validQty) : null
  const protein = isProtValid ? Math.round(Number(rawNutr.protein) * validQty * 10) / 10 : null
  const carbohydrates = isCarbValid ? Math.round(Number(rawNutr.carbohydrates) * validQty * 10) / 10 : null
  const fat = isFatValid ? Math.round(Number(rawNutr.fat) * validQty * 10) / 10 : null

  return {
    calories,
    protein,
    carbohydrates,
    fat,
    quantity: validQty,
    hasMissingValues,
    isValid: isCalValid, // requires at least valid calories
  }
}

/**
 * Calculates aggregated nutrition totals for a meal (array of food items).
 *
 * @param {Array} items - List of food items logged in the meal
 * @returns {object} Meal level totals
 */
export function calculateMealTotals(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fat: 0,
      itemsCount: 0,
      hasMissingValues: false,
      isEmpty: true,
    }
  }

  let totalCalories = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  let hasMissing = false
  let validItemsCount = 0

  for (const item of items) {
    const itemCalc = calculateFoodNutrition(item, item.quantity ?? 1)
    if (itemCalc.hasMissingValues) {
      hasMissing = true
    }

    if (itemCalc.calories !== null) {
      totalCalories += itemCalc.calories
      validItemsCount += 1
    }
    if (itemCalc.protein !== null) {
      totalProtein += itemCalc.protein
    }
    if (itemCalc.carbohydrates !== null) {
      totalCarbs += itemCalc.carbohydrates
    }
    if (itemCalc.fat !== null) {
      totalFat += itemCalc.fat
    }
  }

  return {
    calories: Math.round(totalCalories),
    protein: Math.round(totalProtein * 10) / 10,
    carbohydrates: Math.round(totalCarbs * 10) / 10,
    fat: Math.round(totalFat * 10) / 10,
    itemsCount: items.length,
    validItemsCount,
    hasMissingValues: hasMissing,
    isEmpty: items.length === 0,
  }
}

/**
 * Calculates daily totals from all 4 meal categories on a given date.
 *
 * @param {object} mealsBySlot - { breakfast: [], lunch: [], dinner: [], snacks: [] }
 * @returns {object} Daily summary totals and breakdown
 */
export function calculateDailyNutrition(mealsBySlot = {}) {
  const categories = ['breakfast', 'lunch', 'dinner', 'snacks']
  const breakdowns = {}

  let grandCalories = 0
  let grandProtein = 0
  let grandCarbs = 0
  let grandFat = 0
  let totalItemsCount = 0
  let hasMissing = false
  let hasAnyMeals = false

  for (const cat of categories) {
    const mealList = Array.isArray(mealsBySlot[cat]) ? mealsBySlot[cat] : []
    const catTotals = calculateMealTotals(mealList)
    breakdowns[cat] = catTotals

    if (!catTotals.isEmpty) {
      hasAnyMeals = true
    }
    if (catTotals.hasMissingValues) {
      hasMissing = true
    }

    grandCalories += catTotals.calories
    grandProtein += catTotals.protein
    grandCarbs += catTotals.carbohydrates
    grandFat += catTotals.fat
    totalItemsCount += catTotals.itemsCount
  }

  // Calculate macronutrient energy percentages (Carbs: 4 kcal/g, Protein: 4 kcal/g, Fat: 9 kcal/g)
  const proteinKcal = grandProtein * 4
  const carbsKcal = grandCarbs * 4
  const fatKcal = grandFat * 9
  const macroKcalSum = proteinKcal + carbsKcal + fatKcal

  const macroPercentages = {
    carbohydrates: macroKcalSum > 0 ? Math.round((carbsKcal / macroKcalSum) * 100) : 0,
    protein: macroKcalSum > 0 ? Math.round((proteinKcal / macroKcalSum) * 100) : 0,
    fat: macroKcalSum > 0 ? Math.round((fatKcal / macroKcalSum) * 100) : 0,
  }

  return {
    calories: hasAnyMeals ? Math.round(grandCalories) : null,
    protein: hasAnyMeals ? Math.round(grandProtein * 10) / 10 : null,
    carbohydrates: hasAnyMeals ? Math.round(grandCarbs * 10) / 10 : null,
    fat: hasAnyMeals ? Math.round(grandFat * 10) / 10 : null,
    totalItemsCount,
    hasAnyMeals,
    hasMissingValues: hasMissing,
    breakdowns,
    macroPercentages,
  }
}

/**
 * Validates a custom user-entered food payload.
 *
 * @param {object} customData
 * @returns {object} { isValid: boolean, errors: object, sanitized: object }
 */
export function validateCustomFood(customData = {}) {
  const errors = {}
  const sanitized = {
    id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: '',
    category: 'Snacks & Beverages',
    servingSize: '',
    servingUnit: 'serving',
    defaultPortion: 1,
    isCustom: true,
    source: 'User Entered (Custom)',
    nutritionPerUnit: {
      calories: null,
      protein: null,
      carbohydrates: null,
      fat: null,
    },
  }

  // Name
  if (!customData.name || String(customData.name).trim() === '') {
    errors.name = 'Food name is required.'
  } else {
    sanitized.name = String(customData.name).trim().slice(0, 100)
  }

  // Category
  if (customData.category && String(customData.category).trim() !== '') {
    sanitized.category = String(customData.category).trim()
  }

  // Serving Size description
  if (customData.servingSize && String(customData.servingSize).trim() !== '') {
    sanitized.servingSize = String(customData.servingSize).trim().slice(0, 80)
  } else {
    sanitized.servingSize = '1 standard serving'
  }

  // Calories (Required non-negative number <= 5000)
  if (customData.calories === undefined || customData.calories === null || String(customData.calories).trim() === '') {
    errors.calories = 'Calories value is required.'
  } else {
    const cal = Number(customData.calories)
    if (isNaN(cal) || cal < 0 || cal > 5000) {
      errors.calories = 'Calories must be a number between 0 and 5,000 kcal.'
    } else {
      sanitized.nutritionPerUnit.calories = Math.round(cal)
    }
  }

  // Protein (Required non-negative number <= 500)
  if (customData.protein === undefined || customData.protein === null || String(customData.protein).trim() === '') {
    errors.protein = 'Protein value is required (enter 0 if none).'
  } else {
    const prot = Number(customData.protein)
    if (isNaN(prot) || prot < 0 || prot > 500) {
      errors.protein = 'Protein must be between 0 and 500 grams.'
    } else {
      sanitized.nutritionPerUnit.protein = Math.round(prot * 10) / 10
    }
  }

  // Carbs (Required non-negative number <= 500)
  if (customData.carbohydrates === undefined || customData.carbohydrates === null || String(customData.carbohydrates).trim() === '') {
    errors.carbohydrates = 'Carbohydrates value is required (enter 0 if none).'
  } else {
    const carb = Number(customData.carbohydrates)
    if (isNaN(carb) || carb < 0 || carb > 500) {
      errors.carbohydrates = 'Carbohydrates must be between 0 and 500 grams.'
    } else {
      sanitized.nutritionPerUnit.carbohydrates = Math.round(carb * 10) / 10
    }
  }

  // Fat (Required non-negative number <= 500)
  if (customData.fat === undefined || customData.fat === null || String(customData.fat).trim() === '') {
    errors.fat = 'Fat value is required (enter 0 if none).'
  } else {
    const fatVal = Number(customData.fat)
    if (isNaN(fatVal) || fatVal < 0 || fatVal > 500) {
      errors.fat = 'Fat must be between 0 and 500 grams.'
    } else {
      sanitized.nutritionPerUnit.fat = Math.round(fatVal * 10) / 10
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  }
}
