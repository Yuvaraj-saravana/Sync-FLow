import { useState } from 'react'
import { Plus, X, Info, Sparkles } from 'lucide-react'
import { FOOD_CATEGORIES } from '../../data/foodCatalogue'

export default function CustomFoodModal({ isOpen, onClose, onSaveCustomFood }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Breakfast & Grains')
  const [servingSize, setServingSize] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbohydrates, setCarbohydrates] = useState('')
  const [fat, setFat] = useState('')
  const [errors, setErrors] = useState({})

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})

    const res = onSaveCustomFood({
      name,
      category,
      servingSize: servingSize || '1 standard portion',
      calories,
      protein,
      carbohydrates,
      fat,
    })

    if (!res.success) {
      setErrors(res.errors || {})
    } else {
      // Reset form and close
      setName('')
      setServingSize('')
      setCalories('')
      setProtein('')
      setCarbohydrates('')
      setFat('')
      setErrors({})
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-xl border border-slate-200/90 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-food-title"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 id="custom-food-title" className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-700" />
              <span>Add Custom Food Entry</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter manual nutritional values. Stored strictly in your session memory.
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {/* Label indicating user-entered status */}
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              This item will be saved with a <strong>"User Entered (Custom)"</strong> label in your food catalogue and session records.
            </span>
          </div>

          {/* Food Name */}
          <div>
            <label htmlFor="custom-food-name" className="block text-xs font-bold text-slate-700 mb-1">
              Food Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="custom-food-name"
              type="text"
              placeholder="e.g. Grandma's Ragi Dosa, Homemade Tofu Bowl"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              required
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          {/* Category & Serving Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="custom-food-category" className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="custom-food-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              >
                {FOOD_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-serving-size" className="block text-xs font-bold text-slate-700 mb-1">
                Serving Size Description
              </label>
              <input
                id="custom-serving-size"
                type="text"
                placeholder="e.g. 1 medium bowl (150g)"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          {/* Nutrition Numbers (Calories, P, C, F) */}
          <div className="pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 mb-2">
              Nutritional Values (Per Serving) <span className="text-rose-500">*</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label htmlFor="custom-calories" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Calories (kcal)
                </label>
                <input
                  id="custom-calories"
                  type="number"
                  min="0"
                  max="5000"
                  step="1"
                  placeholder="e.g. 150"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                  required
                />
                {errors.calories && <p className="text-[10px] text-rose-600 mt-0.5">{errors.calories}</p>}
              </div>

              <div>
                <label htmlFor="custom-protein" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Protein (g)
                </label>
                <input
                  id="custom-protein"
                  type="number"
                  min="0"
                  max="500"
                  step="0.1"
                  placeholder="e.g. 6.5"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                  required
                />
                {errors.protein && <p className="text-[10px] text-rose-600 mt-0.5">{errors.protein}</p>}
              </div>

              <div>
                <label htmlFor="custom-carbs" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Carbs (g)
                </label>
                <input
                  id="custom-carbs"
                  type="number"
                  min="0"
                  max="500"
                  step="0.1"
                  placeholder="e.g. 24.0"
                  value={carbohydrates}
                  onChange={(e) => setCarbohydrates(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                  required
                />
                {errors.carbohydrates && <p className="text-[10px] text-rose-600 mt-0.5">{errors.carbohydrates}</p>}
              </div>

              <div>
                <label htmlFor="custom-fat" className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Fat (g)
                </label>
                <input
                  id="custom-fat"
                  type="number"
                  min="0"
                  max="500"
                  step="0.1"
                  placeholder="e.g. 3.0"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                  required
                />
                {errors.fat && <p className="text-[10px] text-rose-600 mt-0.5">{errors.fat}</p>}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors shadow-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save to Catalogue</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
