import { useState, useMemo, useCallback } from 'react'
import { NutritionContext } from './nutritionContextDef'
import { validateNutritionProfile } from '../services/nutritionProfileValidation'
import {
  calculateDailyNutrition,
  validateCustomFood,
} from '../services/nutritionCalculations'
import { FOOD_CATALOGUE } from '../data/foodCatalogue'
import { getTodayDateString } from '../utils/dateUtils'

export function NutritionProvider({ children }) {
  // 1. Session-only in-memory nutrition profile
  const [profile, setProfile] = useState({
    isConfigured: false,
    age: null,
    heightCm: null,
    weightKg: null,
    dietaryPreference: '',
    activityLevel: '',
    nutritionGoal: '',
    allergies: [],
    preferredCuisines: [],
    notes: '',
  })

  // 2. Session-only in-memory meal records dictionary:
  // Shape: { [dateStr: string]: { breakfast: [], lunch: [], dinner: [], snacks: [] } }
  const [mealRecords, setMealRecords] = useState({})

  // 3. User-created custom foods catalogue (in-memory session-only)
  const [customFoods, setCustomFoods] = useState([])

  // 4. Session-only hydration logs by date: { [dateStr: string]: number }
  const [hydrationByDate, setHydrationByDate] = useState({})

  // Selected date for viewing / planning (defaults to today's date)
  const [selectedDate, setSelectedDate] = useState(() => getTodayDateString())

  // Save / Update profile with validation
  const saveProfile = useCallback((rawProfileData) => {
    const { isValid, errors, sanitized } = validateNutritionProfile(rawProfileData)
    if (!isValid) {
      return { success: false, errors }
    }

    setProfile({
      ...sanitized,
      isConfigured: true,
      updatedAt: new Date().toISOString(),
    })

    return { success: true, profile: sanitized }
  }, [])

  // Reset profile to default unconfigured state and clear session records
  const resetProfile = useCallback(() => {
    setProfile({
      isConfigured: false,
      age: null,
      heightCm: null,
      weightKg: null,
      dietaryPreference: '',
      activityLevel: '',
      nutritionGoal: '',
      allergies: [],
      preferredCuisines: [],
      notes: '',
    })
    setMealRecords({})
    setCustomFoods([])
    setHydrationByDate({})
  }, [])

  // Quick session-only hydration logger entry point
  const logHydration = useCallback((amountLiters, date = getTodayDateString()) => {
    const num = Number(amountLiters)
    if (isNaN(num) || num <= 0) return
    setHydrationByDate((prev) => {
      const current = prev[date] || 0
      const nextVal = Math.round((current + num) * 10) / 10
      return {
        ...prev,
        [date]: nextVal,
      }
    })
  }, [])

  // Add food item to a meal category on a specific date
  const addFoodToMeal = useCallback((date, category, foodItem, quantity = 1) => {
    if (!date || !category || !foodItem) {
      return { success: false, error: 'Missing date, meal category, or food item.' }
    }

    const validCat = ['breakfast', 'lunch', 'dinner', 'snacks'].includes(category.toLowerCase())
    if (!validCat) {
      return { success: false, error: 'Invalid meal category.' }
    }

    const catKey = category.toLowerCase()
    const validQty = Math.max(0.1, Number(quantity) || 1)

    const entryId = `meal_item_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
    const newEntry = {
      id: entryId,
      foodId: foodItem.id,
      name: foodItem.name,
      category: foodItem.category || '',
      servingSize: foodItem.servingSize || '',
      servingUnit: foodItem.servingUnit || 'serving',
      quantity: Math.round(validQty * 10) / 10,
      nutritionPerUnit: foodItem.nutritionPerUnit,
      source: foodItem.source || 'Reference Catalogue',
      isCustom: Boolean(foodItem.isCustom),
      loggedAt: new Date().toISOString(),
    }

    setMealRecords((prev) => {
      const dayRecord = prev[date] || { breakfast: [], lunch: [], dinner: [], snacks: [] }
      const currentList = dayRecord[catKey] || []
      return {
        ...prev,
        [date]: {
          ...dayRecord,
          [catKey]: [...currentList, newEntry],
        },
      }
    })

    return { success: true, item: newEntry }
  }, [])

  // Edit logged food item (quantity or details)
  const editFoodInMeal = useCallback((date, category, itemId, updatedFields) => {
    if (!date || !category || !itemId) {
      return { success: false, error: 'Missing parameters.' }
    }

    const catKey = category.toLowerCase()

    setMealRecords((prev) => {
      const dayRecord = prev[date]
      if (!dayRecord || !dayRecord[catKey]) return prev

      const updatedList = dayRecord[catKey].map((item) => {
        if (item.id === itemId) {
          const nextQty = updatedFields.quantity !== undefined
            ? Math.max(0.1, Math.round(Number(updatedFields.quantity) * 10) / 10)
            : item.quantity

          return {
            ...item,
            ...updatedFields,
            quantity: nextQty,
            updatedAt: new Date().toISOString(),
          }
        }
        return item
      })

      return {
        ...prev,
        [date]: {
          ...dayRecord,
          [catKey]: updatedList,
        },
      }
    })

    return { success: true }
  }, [])

  // Remove food item from a meal
  const removeFoodFromMeal = useCallback((date, category, itemId) => {
    if (!date || !category || !itemId) return

    const catKey = category.toLowerCase()

    setMealRecords((prev) => {
      const dayRecord = prev[date]
      if (!dayRecord || !dayRecord[catKey]) return prev

      const updatedList = dayRecord[catKey].filter((item) => item.id !== itemId)

      return {
        ...prev,
        [date]: {
          ...dayRecord,
          [catKey]: updatedList,
        },
      }
    })
  }, [])

  // Create a custom food item
  const addCustomFood = useCallback((customPayload) => {
    const { isValid, errors, sanitized } = validateCustomFood(customPayload)
    if (!isValid) {
      return { success: false, errors }
    }

    setCustomFoods((prev) => [sanitized, ...prev])
    return { success: true, food: sanitized }
  }, [])

  // Get active catalogue (built-in + user-created custom foods)
  const allAvailableFoods = useMemo(() => {
    return [...customFoods, ...FOOD_CATALOGUE]
  }, [customFoods])

  // Get meal summary for a specific date
  const getMealsForDate = useCallback((date) => {
    const dayRecord = mealRecords[date] || { breakfast: [], lunch: [], dinner: [], snacks: [] }
    const dailyCalc = calculateDailyNutrition(dayRecord)
    const hydration = hydrationByDate[date] !== undefined ? hydrationByDate[date] : null

    return {
      date,
      meals: dayRecord,
      totals: dailyCalc,
      hydrationLiters: hydration,
      hasRecords: dailyCalc.hasAnyMeals || (hydration !== null && hydration > 0),
    }
  }, [mealRecords, hydrationByDate])

  // Today's summary (derived directly from real session records)
  const todayDate = getTodayDateString()
  const todayData = useMemo(() => {
    return getMealsForDate(todayDate)
  }, [getMealsForDate, todayDate])

  // Backward-compatible dailySummary object for existing components
  const dailySummary = useMemo(() => {
    return {
      calories: todayData.totals.calories,
      targetCalories: profile.isConfigured ? 2000 : null,
      carbsGrams: todayData.totals.carbohydrates,
      proteinGrams: todayData.totals.protein,
      fatGrams: todayData.totals.fat,
      hydrationLiters: todayData.hydrationLiters,
      targetHydrationLiters: 2.5,
      mealsCount: todayData.totals.totalItemsCount,
      hasLogs: todayData.hasRecords,
      macroPercentages: todayData.totals.macroPercentages,
      hasMissingValues: todayData.totals.hasMissingValues,
    }
  }, [todayData, profile.isConfigured])

  // All recorded dates with meal or hydration logs, sorted descending
  const recordedDates = useMemo(() => {
    const datesSet = new Set([
      ...Object.keys(mealRecords).filter((d) => {
        const r = mealRecords[d]
        return r && (r.breakfast?.length > 0 || r.lunch?.length > 0 || r.dinner?.length > 0 || r.snacks?.length > 0)
      }),
      ...Object.keys(hydrationByDate).filter((d) => hydrationByDate[d] > 0),
    ])
    return Array.from(datesSet).sort((a, b) => b.localeCompare(a))
  }, [mealRecords, hydrationByDate])

  return (
    <NutritionContext.Provider
      value={{
        profile,
        mealRecords,
        customFoods,
        selectedDate,
        setSelectedDate,
        dailySummary,
        saveProfile,
        resetProfile,
        logHydration,
        addFoodToMeal,
        editFoodInMeal,
        removeFoodFromMeal,
        addCustomFood,
        allAvailableFoods,
        getMealsForDate,
        recordedDates,
        isSessionOnly: true,
      }}
    >
      {children}
    </NutritionContext.Provider>
  )
}
