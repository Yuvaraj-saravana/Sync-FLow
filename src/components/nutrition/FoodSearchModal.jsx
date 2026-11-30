import { useState, useMemo } from 'react'
import {
  Search,
  Plus,
  X,
  AlertCircle,
  Info,
  Check,
  UtensilsCrossed
} from 'lucide-react'
import { FOOD_CATEGORIES } from '../../data/foodCatalogue'

export default function FoodSearchModal({
  isOpen,
  onClose,
  onSelectFood,
  allAvailableFoods,
  mealCategoryTitle,
  onOpenCustomFood,
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedFood, setSelectedFood] = useState(null)
  const [quantity, setQuantity] = useState(1)

  // Filter foods by search query and category
  const filteredFoods = useMemo(() => {
    if (!allAvailableFoods) return []
    return allAvailableFoods.filter((food) => {
      const matchesSearch =
        food.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (food.cuisine && food.cuisine.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (food.description && food.description.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesCat =
        selectedCategory === 'All' || food.category === selectedCategory

      return matchesSearch && matchesCat
    })
  }, [allAvailableFoods, searchTerm, selectedCategory])

  if (!isOpen) return null

  const handleSelect = (food) => {
    setSelectedFood(food)
    setQuantity(food.defaultPortion || 1)
  }

  const handleConfirmAdd = () => {
    if (!selectedFood) return
    const validQty = Math.max(0.1, Number(quantity) || 1)
    onSelectFood(selectedFood, validQty)
    setSelectedFood(null)
    setQuantity(1)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-xl border border-slate-200/90 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 id="modal-title" className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-purple-700" />
              <span>Add Food to {mealCategoryTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select verified reference items or add your own custom food entry
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Categories */}
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search foods (e.g. Idli, Sambar, Dosa, Rice, Chapati, Dal, Paneer, Chicken...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600 focus:border-purple-600 transition-colors"
              autoFocus
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Food List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredFoods.length > 0 ? (
            filteredFoods.map((food) => {
              const isSelected = selectedFood?.id === food.id
              return (
                <div
                  key={food.id}
                  onClick={() => handleSelect(food)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-600/20'
                      : 'border-slate-200/80 hover:border-purple-300 hover:bg-purple-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {food.name}
                        </span>
                        {food.isCustom && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            Custom Entry
                          </span>
                        )}
                        {food.cuisine && (
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {food.cuisine}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Serving: {food.servingSize}
                      </p>
                      {food.description && (
                        <p className="text-[11px] text-slate-400 italic">
                          {food.description}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs sm:text-sm font-extrabold text-purple-700">
                        {food.nutritionPerUnit.calories} kcal
                      </span>
                      <div className="text-[10px] text-slate-500 space-x-1.5 mt-0.5">
                        <span>P: {food.nutritionPerUnit.protein}g</span>
                        <span>C: {food.nutritionPerUnit.carbohydrates}g</span>
                        <span>F: {food.nutritionPerUnit.fat}g</span>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-0.5">
                        Ref: {food.source}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-8 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-700">No matching food items found</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Can't find what you're looking for? You can enter a custom food item with manual nutrition values.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenCustomFood()
                }}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Custom Food</span>
              </button>
            </div>
          )}
        </div>

        {/* Selected Food & Portion Bar */}
        {selectedFood && (
          <div className="p-4 bg-purple-50/80 border-t border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="text-xs">
              <span className="font-bold text-slate-900">{selectedFood.name}</span>
              <p className="text-slate-600 text-[11px]">
                {Math.round(selectedFood.nutritionPerUnit.calories * (Number(quantity) || 1))} kcal ·{' '}
                Protein: {Math.round(selectedFood.nutritionPerUnit.protein * (Number(quantity) || 1) * 10) / 10}g ·{' '}
                Carbs: {Math.round(selectedFood.nutritionPerUnit.carbohydrates * (Number(quantity) || 1) * 10) / 10}g ·{' '}
                Fat: {Math.round(selectedFood.nutritionPerUnit.fat * (Number(quantity) || 1) * 10) / 10}g
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className="flex items-center gap-1.5">
                <label htmlFor="modal-portion" className="text-xs font-bold text-slate-700">
                  Portion:
                </label>
                <input
                  id="modal-portion"
                  type="number"
                  min="0.1"
                  max="50"
                  step="0.5"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-16 px-2 py-1 text-xs font-bold text-center bg-white border border-purple-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                />
                <span className="text-[11px] text-slate-500">{selectedFood.servingUnit}s</span>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors shadow-xs inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Add to Meal</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer info note */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-purple-600 shrink-0" />
            <span>Catalogue nutrition figures are approximate standard reference values.</span>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenCustomFood()
            }}
            className="text-xs font-bold text-purple-700 hover:text-purple-800 hover:underline shrink-0"
          >
            + Custom Food
          </button>
        </div>
      </div>
    </div>
  )
}
