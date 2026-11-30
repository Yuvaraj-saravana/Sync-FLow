import { useState } from 'react'
import {
  CalendarCheck,
  Coffee,
  Sun,
  Sunset,
  Cookie,
  Plus,
  Info,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import NutritionNavigation from '../../../components/nutrition/NutritionNavigation'
import MealCategoryCard from '../../../components/nutrition/MealCategoryCard'
import FoodSearchModal from '../../../components/nutrition/FoodSearchModal'
import CustomFoodModal from '../../../components/nutrition/CustomFoodModal'
import { useNutrition } from '../../../context/useNutrition'
import { getTodayDateString } from '../../../utils/dateUtils'

export default function MealPlannerPage() {
  const {
    selectedDate,
    setSelectedDate,
    getMealsForDate,
    addFoodToMeal,
    editFoodInMeal,
    removeFoodFromMeal,
    addCustomFood,
    allAvailableFoods,
    profile,
  } = useNutrition()

  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState({ key: 'breakfast', title: 'Breakfast' })

  // Active date's meal records and calculations
  const dateMealsData = getMealsForDate(selectedDate)
  const { meals, totals } = dateMealsData
  const todayStr = getTodayDateString()
  const isToday = selectedDate === todayStr

  // Date Navigation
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

  const handleSetToday = () => {
    setSelectedDate(todayStr)
  }

  const handleOpenAddModal = (categoryKey, title) => {
    setActiveCategory({ key: categoryKey, title })
    setSearchModalOpen(true)
  }

  const handleSelectFood = (food, quantity) => {
    addFoodToMeal(selectedDate, activeCategory.key, food, quantity)
  }

  const mealCategories = [
    {
      key: 'breakfast',
      title: 'Breakfast',
      icon: Coffee,
      description: 'Morning energy starter (Idli, Dosa, Pongal, Oats, Eggs...)',
      items: meals.breakfast || [],
    },
    {
      key: 'lunch',
      title: 'Lunch',
      icon: Sun,
      description: 'Midday balanced fuel (Rice, Chapati, Dal, Sabzi, Protein...)',
      items: meals.lunch || [],
    },
    {
      key: 'dinner',
      title: 'Dinner',
      icon: Sunset,
      description: 'Restorative evening meal (Roti, Khichdi, Salad, Soups...)',
      items: meals.dinner || [],
    },
    {
      key: 'snacks',
      title: 'Snacks & Beverages',
      icon: Cookie,
      description: 'Workday hydration, fruits, roasted nuts, tea & coffee',
      items: meals.snacks || [],
    },
  ]

  // Formatted date string for header
  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <PageContainer
      title="Daily Meal Planner"
      subtitle="Log, balance, and customize your breakfast, lunch, dinner, and workplace fuel"
      badge={
        <Badge variant="purple" size="md">
          <CalendarCheck className="w-3.5 h-3.5 text-purple-600" />
          <span>Interactive Planner</span>
        </Badge>
      }
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCustomModalOpen(true)}
            className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Custom Food</span>
          </button>
        </div>
      }
    >
      <NutritionNavigation />

      <div className="space-y-6">
        {/* Date Selector & Day Navigation Toolbar */}
        <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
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
              <span className="text-xs font-semibold text-slate-500 hidden md:inline">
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

          <div className="flex items-center gap-2">
            {!isToday && (
              <button
                type="button"
                onClick={handleSetToday}
                className="text-xs font-semibold text-purple-700 hover:underline px-2.5 py-1 rounded-lg hover:bg-purple-50 transition-colors"
              >
                Jump to Today
              </button>
            )}
            <Badge variant="purple" size="sm">
              Session Memory
            </Badge>
          </div>
        </div>

        {/* Daily Caloric & Macronutrient Overview Banner */}
        <div className="p-5 bg-linear-to-r from-purple-50/80 via-white to-teal-50/50 border border-purple-200/80 rounded-2xl shadow-2xs">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  Daily Intake Total
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {totals.totalItemsCount} {totals.totalItemsCount === 1 ? 'food item' : 'food items'} logged
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {totals.calories !== null ? totals.calories : 0}
                </span>
                <span className="text-xs font-bold text-slate-500">kcal total</span>
                {profile.isConfigured && (
                  <span className="text-xs text-slate-400">
                    / approx. 2,000 kcal target
                  </span>
                )}
              </div>
            </div>

            {/* Macros Distribution */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 w-full lg:w-auto">
              {/* Protein */}
              <div className="p-3 bg-white/80 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Protein
                </span>
                <span className="text-sm sm:text-base font-extrabold text-teal-700">
                  {totals.protein !== null ? totals.protein : 0}g
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {totals.macroPercentages?.protein || 0}% energy
                </span>
              </div>

              {/* Carbs */}
              <div className="p-3 bg-white/80 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Carbs
                </span>
                <span className="text-sm sm:text-base font-extrabold text-purple-700">
                  {totals.carbohydrates !== null ? totals.carbohydrates : 0}g
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {totals.macroPercentages?.carbohydrates || 0}% energy
                </span>
              </div>

              {/* Fat */}
              <div className="p-3 bg-white/80 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Fats
                </span>
                <span className="text-sm sm:text-base font-extrabold text-amber-700">
                  {totals.fat !== null ? totals.fat : 0}g
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {totals.macroPercentages?.fat || 0}% energy
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Meal Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mealCategories.map((category) => (
            <MealCategoryCard
              key={category.key}
              categoryKey={category.key}
              title={category.title}
              icon={category.icon}
              description={category.description}
              items={category.items}
              onOpenAddModal={handleOpenAddModal}
              onEditItem={editFoodInMeal}
              onRemoveItem={removeFoodFromMeal}
              date={selectedDate}
            />
          ))}
        </div>

        {/* Informative Guidance & Boundary Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Session Memory & Approximate Calorie Values:
            </p>
            <p className="leading-relaxed text-slate-500">
              Food items, portions, and meal logs are stored strictly in session memory for your private convenience and reset upon a full page reload. Calorie and macronutrient estimates reflect general nutritional reference standards (ICMR-NIN IFCT 2017 & USDA FoodData Central) and are not exact laboratory measurements.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <FoodSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectFood={handleSelectFood}
        allAvailableFoods={allAvailableFoods}
        mealCategoryTitle={activeCategory.title}
        onOpenCustomFood={() => setCustomModalOpen(true)}
      />

      <CustomFoodModal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onSaveCustomFood={addCustomFood}
      />
    </PageContainer>
  )
}
