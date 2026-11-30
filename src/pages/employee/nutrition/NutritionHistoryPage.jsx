import { Link } from 'react-router-dom'
import {
  History,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Droplets,
  ArrowRight,
  Info,
  CalendarCheck,
  Trash2
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import NutritionNavigation from '../../../components/nutrition/NutritionNavigation'
import { useNutrition } from '../../../context/useNutrition'
import { getTodayDateString } from '../../../utils/dateUtils'
import { calculateFoodNutrition } from '../../../services/nutritionCalculations'

export default function NutritionHistoryPage() {
  const {
    getMealsForDate,
    selectedDate,
    setSelectedDate,
    recordedDates,
    removeFoodFromMeal,
  } = useNutrition()

  const todayStr = getTodayDateString()
  const dateMealsData = getMealsForDate(selectedDate)
  const { meals, totals, hydrationLiters, hasRecords } = dateMealsData

  const handlePrevDay = () => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() - 1)
    setSelectedDate(d.toISOString().split('T')[0])
  }

  const handleNextDay = () => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + 1)
    setSelectedDate(d.toISOString().split('T')[0])
  }

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const mealSlots = [
    { key: 'breakfast', label: 'Breakfast', items: meals.breakfast || [] },
    { key: 'lunch', label: 'Lunch', items: meals.lunch || [] },
    { key: 'dinner', label: 'Dinner', items: meals.dinner || [] },
    { key: 'snacks', label: 'Snacks & Beverages', items: meals.snacks || [] },
  ]

  return (
    <PageContainer
      title="Nutrition History & Day Logs"
      subtitle="Review chronological records of meals, calories, macronutrients, and hydration"
      badge={
        <Badge variant="purple" size="md">
          <History className="w-3.5 h-3.5 text-purple-600" />
          <span>Session Logs</span>
        </Badge>
      }
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/employee/nutrition/meal-planner"
            className="text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 px-3.5 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-xs"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Open Meal Planner</span>
          </Link>
        </div>
      }
    >
      <NutritionNavigation />

      <div className="space-y-6">
        {/* Date Selector and Recorded Dates Navigation */}
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Day stepping buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevDay}
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="Previous Day"
              aria-label="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-700" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-xs sm:text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              />
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                ({formattedDate})
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextDay}
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="Next Day"
              aria-label="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Quick-Jump to recorded dates pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full md:w-auto pb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Recorded Days:
            </span>
            {recordedDates.length > 0 ? (
              recordedDates.map((dateStr) => (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0 transition-colors ${
                    selectedDate === dateStr
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dateStr === todayStr ? 'Today' : dateStr}
                </button>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">None yet in this session</span>
            )}
          </div>
        </div>

        {/* Selected Date Summary Cards */}
        {hasRecords ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Daily Energy Summary */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-amber-500" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Total Daily Energy
                      </h3>
                    </div>
                    <Badge variant="amber" size="sm">
                      {totals.calories} kcal
                    </Badge>
                  </div>

                  <div className="py-4 text-center">
                    <span className="text-3xl font-black text-slate-900">
                      {totals.calories}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">kcal consumed</span>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {totals.totalItemsCount} food {totals.totalItemsCount === 1 ? 'item' : 'items'} logged across meals
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between">
                  <span>Actual Record</span>
                  <span>Non-Fabricated</span>
                </div>
              </div>

              {/* Daily Macronutrients */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Macronutrient Totals
                      </h3>
                    </div>
                    <Badge variant="purple" size="sm">
                      Calculated
                    </Badge>
                  </div>

                  <div className="py-3 space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-600">Protein:</span>
                      <strong className="text-teal-700">{totals.protein}g ({totals.macroPercentages?.protein || 0}%)</strong>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-600">Carbohydrates:</span>
                      <strong className="text-purple-700">{totals.carbohydrates}g ({totals.macroPercentages?.carbohydrates || 0}%)</strong>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-600">Fats:</span>
                      <strong className="text-amber-700">{totals.fat}g ({totals.macroPercentages?.fat || 0}%)</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between">
                  <span>Macro Pacing</span>
                  <span>4:4:9 kcal ratio</span>
                </div>
              </div>

              {/* Daily Hydration */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-teal-600" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Hydration Total
                      </h3>
                    </div>
                    <Badge variant={hydrationLiters ? 'teal' : 'slate'} size="sm">
                      {hydrationLiters ? 'Recorded' : 'None'}
                    </Badge>
                  </div>

                  <div className="py-4 text-center">
                    <span className="text-3xl font-black text-teal-700">
                      {hydrationLiters !== null ? hydrationLiters : '0.0'}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">/ 2.5 L</span>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Target cellular water balance
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between">
                  <span>Fluid Balance</span>
                  <span>Session Log</span>
                </div>
              </div>
            </div>

            {/* Categorized Meal Logs for this Date */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Meal Breakdown for {formattedDate}</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mealSlots.map((slot) => {
                  const slotTotals = totals.breakdowns ? totals.breakdowns[slot.key] : null

                  return (
                    <div
                      key={slot.key}
                      className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{slot.label}</h4>
                          <span className="text-[10px] text-slate-400">
                            {slot.items.length} {slot.items.length === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                        {slotTotals && !slotTotals.isEmpty && (
                          <div className="text-right text-[11px]">
                            <span className="font-bold text-purple-700">
                              {slotTotals.calories} kcal
                            </span>
                            <span className="text-slate-400 block text-[10px]">
                              P: {slotTotals.protein}g · C: {slotTotals.carbohydrates}g · F: {slotTotals.fat}g
                            </span>
                          </div>
                        )}
                      </div>

                      {slot.items.length > 0 ? (
                        <div className="space-y-1.5">
                          {slot.items.map((item) => {
                            const itemCalc = calculateFoodNutrition(item, item.quantity)
                            return (
                              <div
                                key={item.id}
                                className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-slate-900">{item.name}</span>
                                    {item.isCustom && (
                                      <span className="text-[9px] font-bold text-amber-800 bg-amber-50 px-1 rounded-sm border border-amber-200">
                                        Custom
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-slate-500">
                                    {item.quantity} × {item.servingSize || 'serving'}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-purple-700 text-xs">
                                    {itemCalc.calories} kcal
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeFoodFromMeal(selectedDate, slot.key, item.id)}
                                    className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                    title="Delete from log"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic py-2 text-center">
                          No foods logged for {slot.label.toLowerCase()}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-10 shadow-xs text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <History className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                No Meals or Hydration Logged for {formattedDate}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                SYNC FLOW never shows fabricated meal records. You can open the meal planner to record your foods and hydration for this date.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/employee/nutrition/meal-planner"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-xs"
              >
                <span>Plan Meals for {selectedDate === todayStr ? 'Today' : selectedDate}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Footer Policy Reminder */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Session Memory & Data Privacy:
            </p>
            <p className="leading-relaxed text-slate-500">
              All history and day logs exist exclusively in your current session memory. No data is sent to external servers or persisted in browser local storage. Refreshing the browser resets the session.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
