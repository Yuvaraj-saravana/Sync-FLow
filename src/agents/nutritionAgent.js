/**
 * SYNC FLOW – Nutrition AI Agent Adapter (Step 8)
 *
 * Domain-scoped specialized agent for Nutrition, Meal Logs, Hydration, and Food Catalogue queries.
 * Strictly accesses only the scoped `nutrition` context slice and reuses:
 * - nutritionCalculations.js
 * - foodCatalogue.js
 * - aiFoodAnalysisService.js
 *
 * Rules:
 * - Never fabricates consumed calories, macros, or hydration.
 * - Distinguishes reference catalogue approximations vs user-entered custom values.
 * - Respects missing nutrient flags without masking gaps as zero.
 * - Does not claim automated food photo recognition if provider is unconfigured.
 * - Non-prescriptive: never prescribes medical diets.
 */

import {
  calculateDailyNutrition,
  calculateMealTotals,
} from '../services/nutritionCalculations.js'
import { FOOD_CATALOGUE, FOOD_CATEGORIES } from '../data/foodCatalogue.js'
import { getAIProviderStatus } from '../services/aiFoodAnalysisService.js'
import { getTodayDateString } from '../utils/dateUtils.js'

export const NUTRITION_AGENT_META = {
  id: 'nutrition',
  name: 'Nutrition AI Agent',
  shortLabel: 'Nutrition',
  status: 'available',
  privacyScope: 'Employee-Private (Session-Only). Scoped to meal logs, hydration, and dietary preferences.',
  description: 'Summarizes logged meals, calories, macronutrients, hydration, and approximate food catalogue items.',
}

const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner', 'snacks']

function formatSlotLabel(slot) {
  return slot.charAt(0).toUpperCase() + slot.slice(1)
}

function findMatchingFoods(queryLower, allFoods) {
  const cleaned = queryLower
    .replace(/\b(explain|nutrition|information|calories|macro|macros|of|for|about|suggest|food|foods|catalogue|menu|show|me|what|is|in|a|an|the|healthy|quick|15|minutes|minute|meal)\b/g, ' ')
    .trim()

  const tokens = cleaned
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3)

  if (tokens.length === 0) return []

  return allFoods.filter((food) => {
    const haystack = `${food.name} ${food.category} ${food.cuisine || ''} ${food.description || ''}`.toLowerCase()
    return tokens.some((tok) => haystack.includes(tok))
  })
}

/**
 * Executes the Nutrition AI Agent against strictly scoped nutrition context.
 *
 * @param {object} params
 * @param {string} params.query
 * @param {object} params.scopedContext - Scoped nutrition context slice
 * @returns {object} Structured agent response
 */
export function executeNutritionAgent({ query = '', scopedContext = {} } = {}) {
  const q = String(query || '').toLowerCase().trim()
  const {
    profile = {},
    mealRecords = {},
    customFoods = [],
    hydrationByDate = {},
    todayDate = getTodayDateString(),
    providerStatus = getAIProviderStatus(),
  } = scopedContext

  const dayRecord = mealRecords[todayDate] || { breakfast: [], lunch: [], dinner: [], snacks: [] }
  const dailyTotals = calculateDailyNutrition(dayRecord)
  const hydrationLiters = hydrationByDate[todayDate] !== undefined ? hydrationByDate[todayDate] : null
  const allFoods = [...(customFoods || []), ...FOOD_CATALOGUE]

  // 1. Medical / Clinical Diet Prescription Guardrail
  const clinicalTerms = ['diabetes', 'kidney disease', 'hypertension', 'prescribe', 'cure', 'treatment diet', 'eating disorder', 'medical diet', 'anemia']
  if (clinicalTerms.some((t) => q.includes(t))) {
    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'safety_notice',
      message:
        'I can help you review your recorded meals and look up approximate reference nutrition from the SYNC FLOW catalogue, **but I do not prescribe medical diets or nutritional treatments**. Please consult a registered dietitian or physician for clinical nutrition guidance.',
      data: { intent: 'NUTRITION_SAFETY_BOUNDARY' },
      source: 'NutritionContext Safety Boundary',
      actions: [
        { type: 'navigate', label: 'Open Nutrition Overview', path: '/employee/nutrition' },
      ],
      clarificationRequired: false,
      safetyNotice: 'General wellness information only; does not replace clinical dietary care.',
    }
  }

  // 2. Food Scanner / Photo Recognition Status Inquiry
  if (q.includes('scan') || q.includes('photo') || q.includes('camera') || q.includes('image') || q.includes('picture')) {
    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message: providerStatus.isConfigured
        ? 'You can upload or capture a meal photo on the **Food Scanner** page. Remember that image-based estimates remain approximate and require your review before saving to the Meal Planner.'
        : `**Automated food image recognition is currently not configured** (${providerStatus.statusMessage}). However, you can still use the Food Scanner page to preview a meal image in memory and manually log matching items from our reference food catalogue—no calories are fabricated.`,
      data: {
        intent: 'FOOD_SCANNER_STATUS',
        providerConfigured: providerStatus.isConfigured,
        providerName: providerStatus.providerName,
      },
      source: 'AI Food Analysis Service & NutritionContext',
      actions: [
        { type: 'navigate', label: 'Open Food Scanner', path: '/employee/nutrition/food-scanner' },
        { type: 'navigate', label: 'Open Meal Planner', path: '/employee/nutrition/meal-planner' },
      ],
      clarificationRequired: false,
      safetyNotice: 'Image-derived estimates cannot guarantee hidden oil, sauce, or portion accuracy.',
    }
  }

  // 3. Hydration Inquiry
  if (q.includes('water') || q.includes('hydrat') || q.includes('drink') || q.includes('fluid')) {
    const hasWater = hydrationLiters !== null && hydrationLiters > 0
    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message: hasWater
        ? `You have recorded **${hydrationLiters} L** of water today (${todayDate}).`
        : `You have not recorded any water intake yet for today (${todayDate}). You can log hydration quickly from the **Nutrition Overview** page.`,
      data: {
        intent: 'HYDRATION_SUMMARY',
        date: todayDate,
        hydrationLiters,
        recorded: hasWater,
      },
      source: 'NutritionContext Hydration Log (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Nutrition Overview', path: '/employee/nutrition' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 4. Specific Meal Slot Query (Breakfast / Lunch / Dinner / Snacks)
  const mentionedSlot = MEAL_SLOTS.find((slot) => q.includes(slot) || (slot === 'snacks' && q.includes('snack')))
  if (mentionedSlot && (q.includes('record') || q.includes('log') || q.includes('eat') || q.includes('ate') || q.includes('what did i') || q.includes('show') || q.includes('summarize'))) {
    const items = Array.isArray(dayRecord[mentionedSlot]) ? dayRecord[mentionedSlot] : []
    const slotTotals = calculateMealTotals(items)

    if (items.length === 0) {
      return {
        agentId: 'nutrition',
        agentName: NUTRITION_AGENT_META.name,
        status: 'success',
        message: `You have not recorded any items for **${formatSlotLabel(mentionedSlot)}** today (${todayDate}). Open the **Meal Planner** to add foods from the catalogue or enter a custom meal.`,
        data: {
          intent: 'MEAL_SLOT_EMPTY',
          date: todayDate,
          slot: mentionedSlot,
          itemsCount: 0,
        },
        source: 'NutritionContext & Nutrition Calculation Service (Session-Only)',
        actions: [
          { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
        ],
        clarificationRequired: false,
        safetyNotice: null,
      }
    }

    const itemLines = items.map((it) => {
      const originLabel = it.isCustom ? 'User-entered' : `Approx. (${it.source || 'Catalogue'})`
      return `- **${it.name}** (×${it.quantity}) — ${originLabel}`
    })

    const missingNote = slotTotals.hasMissingValues
      ? ' Note: Some items have missing nutrient fields, so totals reflect available entries only.'
      : ''

    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message: `For **${formatSlotLabel(mentionedSlot)}** today (${todayDate}), you logged **${items.length} item(s)** totaling approx. **${slotTotals.calories} kcal** (${slotTotals.protein}g protein, ${slotTotals.carbohydrates}g carbs, ${slotTotals.fat}g fat).${missingNote}\n\n${itemLines.join('\n')}`,
      data: {
        intent: 'MEAL_SLOT_SUMMARY',
        date: todayDate,
        slot: mentionedSlot,
        itemsCount: items.length,
        totals: slotTotals,
      },
      source: 'NutritionContext & Nutrition Calculation Service (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Meal Planner', path: '/employee/nutrition/meal-planner' },
        { type: 'navigate', label: 'Open Nutrition History', path: '/employee/nutrition/history' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 5. Food Catalogue Lookup / Nutrition Explanation for a Selected Food / Suggestions
  const matchedFoods = findMatchingFoods(q, allFoods)
  const isCatalogueLookup =
    (q.includes('explain') || q.includes('nutrition') || q.includes('calories of') || q.includes('suggest') || q.includes('recommend') || q.includes('catalogue') || q.includes('meal-planning') || q.includes('meal planning')) &&
    !q.includes('recorded today') &&
    !q.includes('have i recorded') &&
    !q.includes('my recorded')

  if (matchedFoods.length > 0 || isCatalogueLookup) {
    let candidates = matchedFoods
    let selectionReason = 'Matched from the SYNC FLOW reference food catalogue.'

    if (candidates.length === 0) {
      // Filter gently by dietary preference if set
      const pref = String(profile?.dietaryPreference || '').toLowerCase()
      let pool = allFoods
      if (pref.includes('vegan')) {
        pool = pool.filter((f) => f.isVegan)
      } else if (pref.includes('vegetarian')) {
        pool = pool.filter((f) => f.isVegetarian)
      }
      candidates = pool.slice(0, 4)
      selectionReason = profile?.dietaryPreference
        ? `Suggestions from catalogue aligned with your "${profile.dietaryPreference}" preference.`
        : 'Sample options from the SYNC FLOW reference food catalogue.'
    } else {
      candidates = candidates.slice(0, 4)
    }

    const formatted = candidates.map((food) => {
      const n = food.nutritionPerUnit || {}
      const origin = food.isCustom ? 'User-entered custom food' : `Approximate (${food.source || 'Reference Database'})`
      return `- **${food.name}** (${food.servingSize}): ~${n.calories ?? '—'} kcal | ${n.protein ?? '—'}g P | ${n.carbohydrates ?? '—'}g C | ${n.fat ?? '—'}g F — *${origin}*`
    })

    const mealPlanHint = q.includes('meal-planning') || q.includes('15 minute') || q.includes('plan')
      ? '\n\nQuick action: Open the **Meal Planner** to select portion sizes and add any item to Breakfast, Lunch, Dinner, or Snacks.'
      : ''

    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message: `${selectionReason}\n\n${formatted.join('\n')}${mealPlanHint}`,
      data: {
        intent: 'FOOD_CATALOGUE_LOOKUP',
        items: candidates.map((f) => ({
          id: f.id,
          name: f.name,
          category: f.category,
          servingSize: f.servingSize,
          nutritionPerUnit: f.nutritionPerUnit,
          source: f.isCustom ? 'User Entered (Custom)' : f.source,
          isApproximate: !f.isCustom,
        })),
        categoriesCount: FOOD_CATEGORIES.length - 1,
      },
      source: 'SYNC FLOW Food Catalogue (ICMR-NIN IFCT 2017 / USDA FDC & Custom Entries)',
      actions: [
        { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
        { type: 'navigate', label: 'Open Nutrition Overview', path: '/employee/nutrition' },
      ],
      clarificationRequired: false,
      safetyNotice: 'Reference food values are approximate estimates per listed serving size.',
    }
  }

  // 6. Show Meal Planner Navigation Request
  if (q.includes('meal planner') || q.includes('open planner') || q.includes('where can i log')) {
    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message:
        'You can plan meals, adjust serving quantities, and add custom foods on the **Meal Planner** page, or inspect previous days in **Nutrition History**.',
      data: {
        intent: 'MEAL_PLANNER_NAVIGATION',
        todayItemsCount: dailyTotals.totalItemsCount,
      },
      source: 'NutritionContext Navigation',
      actions: [
        { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
        { type: 'navigate', label: 'Open Nutrition History', path: '/employee/nutrition/history' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  // 7. Default / Recorded Daily Calories & Meal Summary
  if (!dailyTotals.hasAnyMeals) {
    return {
      agentId: 'nutrition',
      agentName: NUTRITION_AGENT_META.name,
      status: 'success',
      message: `No meals or foods have been recorded yet for today (${todayDate}).${hydrationLiters ? ` You have recorded ${hydrationLiters} L of water.` : ' No water intake has been recorded yet either.'} Add items in the **Meal Planner** to view your daily calorie and macronutrient summary.`,
      data: {
        intent: 'DAILY_NUTRITION_EMPTY',
        date: todayDate,
        hasAnyMeals: false,
        calories: null,
        hydrationLiters,
      },
      source: 'NutritionContext & Nutrition Calculation Service (Session-Only)',
      actions: [
        { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
        { type: 'navigate', label: 'Open Nutrition Overview', path: '/employee/nutrition' },
      ],
      clarificationRequired: false,
      safetyNotice: null,
    }
  }

  const slotSummaries = MEAL_SLOTS
    .filter((slot) => !dailyTotals.breakdowns[slot].isEmpty)
    .map((slot) => {
      const b = dailyTotals.breakdowns[slot]
      return `${formatSlotLabel(slot)}: ${b.itemsCount} item(s) (~${b.calories} kcal)`
    })

  const incompleteDisclaimer = dailyTotals.hasMissingValues
    ? ' *(Incomplete totals: one or more logged foods have missing nutrient values and were not silently treated as zero.)*'
    : ''

  return {
    agentId: 'nutrition',
    agentName: NUTRITION_AGENT_META.name,
    status: 'success',
    message: `For today (${todayDate}), you recorded **${dailyTotals.totalItemsCount} food item(s)** totaling approx. **${dailyTotals.calories} kcal** (${dailyTotals.protein}g protein, ${dailyTotals.carbohydrates}g carbohydrates, ${dailyTotals.fat}g fat).${incompleteDisclaimer}\n\n- **Breakdown:** ${slotSummaries.join(' • ')}${hydrationLiters ? `\n- **Hydration:** ${hydrationLiters} L recorded` : ''}`,
    data: {
      intent: 'DAILY_NUTRITION_SUMMARY',
      date: todayDate,
      hasAnyMeals: true,
      hasMissingValues: dailyTotals.hasMissingValues,
      totals: {
        calories: dailyTotals.calories,
        protein: dailyTotals.protein,
        carbohydrates: dailyTotals.carbohydrates,
        fat: dailyTotals.fat,
        totalItemsCount: dailyTotals.totalItemsCount,
      },
      hydrationLiters,
    },
    source: 'NutritionContext & Nutrition Calculation Service (Session-Only)',
    actions: [
      { type: 'navigate', label: 'Open Nutrition Meal Planner', path: '/employee/nutrition/meal-planner' },
      { type: 'navigate', label: 'Open Nutrition Overview', path: '/employee/nutrition' },
      { type: 'navigate', label: 'Open Nutrition History', path: '/employee/nutrition/history' },
    ],
    clarificationRequired: false,
    safetyNotice: dailyTotals.hasMissingValues
      ? 'Totals exclude missing nutrient fields on incomplete custom items.'
      : null,
  }
}
