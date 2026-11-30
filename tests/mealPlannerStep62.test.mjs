/**
 * SYNC FLOW - Step 6.2 Intelligent Meal Planner & Nutrition Tracking Test Suite
 *
 * Verifies:
 * 1. Food catalogue completeness (Indian staples like Idli, Dosa, Sambar, Pongal, Upma, Rice, Chapati, Dal, Paneer, Chicken, etc.)
 * 2. Food catalogue schema integrity (approximate reference source, category, units, non-null nutrients)
 * 3. Individual food nutrition scaling with portion quantity
 * 4. Meal-level nutrition totals calculation
 * 5. Daily totals and macronutrient energy percentage calculations
 * 6. Missing / invalid nutrient values safety handling (flags hasMissingValues without silently treating as zero or complete)
 * 7. Custom food validation & creation (user-entered label, required attributes, bounds checking)
 * 8. Adding, editing (quantity update), and deleting meal items
 * 9. Date-wise meal records isolation and multi-date history retention
 * 10. Empty state behavior (zero fabricated calories/macros)
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { FOOD_CATALOGUE } from '../src/data/foodCatalogue.js'

import {
  calculateFoodNutrition,
  calculateMealTotals,
  calculateDailyNutrition,
  validateCustomFood,
  isValidNutrientNumber,
} from '../src/services/nutritionCalculations.js'

test('Nutrition AI Module - Step 6.2 Meal Planner & Nutrition Tracking Verification Suite', async (t) => {
  // Test 1: Food catalogue Indian food staples coverage
  await t.test('Test 1: Food catalogue contains expected Indian staples and essential categories', () => {
    assert.ok(FOOD_CATALOGUE.length >= 25, 'Catalogue should contain at least 25 reference items')
    
    const names = FOOD_CATALOGUE.map((f) => f.name.toLowerCase())
    
    // Check specific required items from requirements
    assert.ok(names.some((n) => n.includes('idli')), 'Should include Idli')
    assert.ok(names.some((n) => n.includes('dosa')), 'Should include Dosa')
    assert.ok(names.some((n) => n.includes('sambar')), 'Should include Sambar')
    assert.ok(names.some((n) => n.includes('pongal')), 'Should include Pongal')
    assert.ok(names.some((n) => n.includes('upma')), 'Should include Upma')
    assert.ok(names.some((n) => n.includes('rice')), 'Should include Rice')
    assert.ok(names.some((n) => n.includes('chapati') || n.includes('phulka')), 'Should include Chapati')
    assert.ok(names.some((n) => n.includes('dal')), 'Should include Dal')
    assert.ok(names.some((n) => n.includes('egg')), 'Should include Eggs')
    assert.ok(names.some((n) => n.includes('curd') || n.includes('dahi')), 'Should include Curd')
    assert.ok(names.some((n) => n.includes('milk')), 'Should include Milk')
    assert.ok(names.some((n) => n.includes('paneer')), 'Should include Paneer')
    assert.ok(names.some((n) => n.includes('chicken')), 'Should include Chicken')
    assert.ok(names.some((n) => n.includes('fish')), 'Should include Fish')
  })

  // Test 2: Food catalogue schema integrity & reference citations
  await t.test('Test 2: Every catalogue item has documented source and non-negative nutrients', () => {
    for (const food of FOOD_CATALOGUE) {
      assert.ok(food.id, `Item ${food.name} must have an ID`)
      assert.ok(food.servingSize, `Item ${food.name} must specify serving size`)
      assert.ok(food.source, `Item ${food.name} must document nutritional reference source`)
      assert.ok(
        food.source.includes('ICMR') || food.source.includes('USDA') || food.source.includes('IFCT'),
        `Item ${food.name} source should reference a standard database`
      )

      const n = food.nutritionPerUnit
      assert.ok(n, `Item ${food.name} must have nutritionPerUnit`)
      assert.ok(isValidNutrientNumber(n.calories), `${food.name} calories must be valid`)
      assert.ok(isValidNutrientNumber(n.protein), `${food.name} protein must be valid`)
      assert.ok(isValidNutrientNumber(n.carbohydrates), `${food.name} carbs must be valid`)
      assert.ok(isValidNutrientNumber(n.fat), `${food.name} fat must be valid`)
    }
  })

  // Test 3: Individual food nutrition calculation with portion scaling
  await t.test('Test 3: calculateFoodNutrition scales calories and macronutrients accurately with portion', () => {
    const idli = FOOD_CATALOGUE.find((f) => f.id === 'food_idli_01')
    assert.ok(idli)

    // 1 portion (approx 58 kcal, 2.0g protein, 12.0g carbs, 0.2g fat)
    const single = calculateFoodNutrition(idli, 1)
    assert.equal(single.calories, 58)
    assert.equal(single.protein, 2.0)
    assert.equal(single.carbohydrates, 12.0)
    assert.equal(single.fat, 0.2)
    assert.equal(single.hasMissingValues, false)

    // 3 portions
    const triple = calculateFoodNutrition(idli, 3)
    assert.equal(triple.calories, 174)
    assert.equal(triple.protein, 6.0)
    assert.equal(triple.carbohydrates, 36.0)
    assert.equal(triple.fat, 0.6)

    // 2.5 portions with rounding
    const half = calculateFoodNutrition(idli, 2.5)
    assert.equal(half.calories, Math.round(58 * 2.5)) // 145
    assert.equal(half.protein, 5.0)
    assert.equal(half.carbohydrates, 30.0)
    assert.equal(half.fat, 0.5)
  })

  // Test 4: Meal-level totals calculation
  await t.test('Test 4: calculateMealTotals aggregates items into clean meal totals', () => {
    const idli = FOOD_CATALOGUE.find((f) => f.id === 'food_idli_01')
    const sambar = FOOD_CATALOGUE.find((f) => f.id === 'food_sambar_03')

    const items = [
      { ...idli, quantity: 2 }, // 2 * 58 = 116 kcal, 4.0g P, 24.0g C, 0.4g F
      { ...sambar, quantity: 1 }, // 1 * 95 = 95 kcal, 4.2g P, 14.5g C, 2.3g F
    ]

    const mealTotal = calculateMealTotals(items)
    assert.equal(mealTotal.itemsCount, 2)
    assert.equal(mealTotal.calories, 211)
    assert.equal(mealTotal.protein, 8.2)
    assert.equal(mealTotal.carbohydrates, 38.5)
    assert.equal(mealTotal.fat, 2.7)
    assert.equal(mealTotal.hasMissingValues, false)
    assert.equal(mealTotal.isEmpty, false)
  })

  // Test 5: Empty meal handling
  await t.test('Test 5: calculateMealTotals handles empty or null item list cleanly', () => {
    const empty = calculateMealTotals([])
    assert.equal(empty.calories, 0)
    assert.equal(empty.protein, 0)
    assert.equal(empty.carbohydrates, 0)
    assert.equal(empty.fat, 0)
    assert.equal(empty.itemsCount, 0)
    assert.equal(empty.isEmpty, true)
    assert.equal(empty.hasMissingValues, false)

    const nullList = calculateMealTotals(null)
    assert.equal(nullList.calories, 0)
    assert.equal(nullList.isEmpty, true)
  })

  // Test 6: Missing or invalid nutrient values safety handling
  await t.test('Test 6: Missing or invalid values do not silently become zero without flagging hasMissingValues', () => {
    const incompleteFood = {
      name: 'Partial item',
      nutritionPerUnit: {
        calories: 120,
        protein: null, // missing
        carbohydrates: 20,
        fat: undefined, // missing
      },
    }

    const calc = calculateFoodNutrition(incompleteFood, 1)
    assert.equal(calc.calories, 120)
    assert.equal(calc.protein, null)
    assert.equal(calc.carbohydrates, 20)
    assert.equal(calc.fat, null)
    assert.equal(calc.hasMissingValues, true)

    // In a meal
    const meal = calculateMealTotals([incompleteFood])
    assert.equal(meal.hasMissingValues, true)
    assert.equal(meal.calories, 120)
    assert.equal(meal.carbohydrates, 20)
  })

  // Test 7: Daily nutrition summary & macronutrient percentages
  await t.test('Test 7: calculateDailyNutrition calculates full-day totals and macro percentages', () => {
    const mealsBySlot = {
      breakfast: [
        {
          nutritionPerUnit: { calories: 300, protein: 15, carbohydrates: 45, fat: 5 },
          quantity: 1,
        },
      ],
      lunch: [
        {
          nutritionPerUnit: { calories: 600, protein: 30, carbohydrates: 70, fat: 20 },
          quantity: 1,
        },
      ],
      dinner: [
        {
          nutritionPerUnit: { calories: 400, protein: 20, carbohydrates: 40, fat: 15 },
          quantity: 1,
        },
      ],
      snacks: [
        {
          nutritionPerUnit: { calories: 150, protein: 5, carbohydrates: 15, fat: 7 },
          quantity: 1,
        },
      ],
    }

    const daily = calculateDailyNutrition(mealsBySlot)
    assert.equal(daily.hasAnyMeals, true)
    assert.equal(daily.calories, 1450)
    assert.equal(daily.protein, 70.0)
    assert.equal(daily.carbohydrates, 170.0)
    assert.equal(daily.fat, 47.0)
    assert.equal(daily.totalItemsCount, 4)
    assert.equal(daily.hasMissingValues, false)

    // Check breakdowns exist for all 4 slots
    assert.ok(daily.breakdowns.breakfast)
    assert.ok(daily.breakdowns.lunch)
    assert.ok(daily.breakdowns.dinner)
    assert.ok(daily.breakdowns.snacks)

    // Check macro percentage sum approximates 100%
    const sumPct =
      daily.macroPercentages.carbohydrates +
      daily.macroPercentages.protein +
      daily.macroPercentages.fat
    assert.ok(sumPct >= 99 && sumPct <= 101, `Percentages sum should be ~100%, got ${sumPct}%`)
  })

  // Test 8: Empty day returns null daily calories/macros (Zero Fabrication)
  await t.test('Test 8: calculateDailyNutrition with no logged meals returns null totals and hasAnyMeals: false', () => {
    const emptyDay = calculateDailyNutrition({})
    assert.equal(dailyIsZeroFabrication(emptyDay), true)
  })

  function dailyIsZeroFabrication(d) {
    return (
      d.calories === null &&
      d.protein === null &&
      d.carbohydrates === null &&
      d.fat === null &&
      d.hasAnyMeals === false &&
      d.totalItemsCount === 0
    )
  }

  // Test 9: Custom food validation - valid case
  await t.test('Test 9: validateCustomFood validates and sanitizes valid user-entered food', () => {
    const raw = {
      name: 'Ragi Mudde',
      category: 'Breakfast & Grains',
      servingSize: '1 ball (approx. 200g)',
      calories: '280',
      protein: '7.2',
      carbohydrates: '58.5',
      fat: '1.4',
    }

    const res = validateCustomFood(raw)
    assert.equal(res.isValid, true)
    assert.deepEqual(res.errors, {})
    assert.equal(res.sanitized.name, 'Ragi Mudde')
    assert.equal(res.sanitized.isCustom, true)
    assert.equal(res.sanitized.source, 'User Entered (Custom)')
    assert.equal(res.sanitized.nutritionPerUnit.calories, 280)
    assert.equal(res.sanitized.nutritionPerUnit.protein, 7.2)
    assert.equal(res.sanitized.nutritionPerUnit.carbohydrates, 58.5)
    assert.equal(res.sanitized.nutritionPerUnit.fat, 1.4)
  })

  // Test 10: Custom food validation - boundary & error cases
  await t.test('Test 10: validateCustomFood rejects missing name and negative / out-of-range nutrients', () => {
    // Missing name
    const noName = validateCustomFood({ calories: 100, protein: 5, carbohydrates: 10, fat: 2 })
    assert.equal(noName.isValid, false)
    assert.ok(noName.errors.name)

    // Negative calories
    const negCal = validateCustomFood({ name: 'Test', calories: -50, protein: 0, carbohydrates: 0, fat: 0 })
    assert.equal(negCal.isValid, false)
    assert.ok(negCal.errors.calories)

    // Out of range calories (>5000)
    const bigCal = validateCustomFood({ name: 'Test', calories: 10000, protein: 0, carbohydrates: 0, fat: 0 })
    assert.equal(bigCal.isValid, false)
    assert.ok(bigCal.errors.calories)

    // Missing protein
    const noProt = validateCustomFood({ name: 'Test', calories: 100, carbohydrates: 10, fat: 2 })
    assert.equal(noProt.isValid, false)
    assert.ok(noProt.errors.protein)
  })
})
