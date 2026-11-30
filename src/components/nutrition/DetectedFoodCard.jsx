import { useState } from 'react'
import { Trash2, Edit3, Check, X, Sparkles } from 'lucide-react'
import { calculateFoodNutrition } from '../../services/nutritionCalculations'

export default function DetectedFoodCard({
  item,
  index,
  onUpdateItem,
  onRemoveItem,
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(item.name || '')
  const [editPortion, setEditPortion] = useState(item.quantity || 1)
  const [editServingSize, setEditServingSize] = useState(item.servingSize || '1 serving')
  const [editCalories, setEditCalories] = useState(item.nutritionPerUnit?.calories ?? '')
  const [editProtein, setEditProtein] = useState(item.nutritionPerUnit?.protein ?? '')
  const [editCarbs, setEditCarbs] = useState(item.nutritionPerUnit?.carbohydrates ?? '')
  const [editFat, setEditFat] = useState(item.nutritionPerUnit?.fat ?? '')

  // Calculate current nutrition with quantity
  const nutrition = calculateFoodNutrition(item, item.quantity || 1)

  const handleSave = () => {
    const validQty = Math.max(0.1, Number(editPortion) || 1)
    onUpdateItem(index, {
      ...item,
      name: editName.trim() || item.name,
      quantity: validQty,
      servingSize: editServingSize.trim() || item.servingSize,
      nutritionPerUnit: {
        calories: Number(editCalories) || 0,
        protein: Math.round(Number(editProtein) * 10) / 10 || 0,
        carbohydrates: Math.round(Number(editCarbs) * 10) / 10 || 0,
        fat: Math.round(Number(editFat) * 10) / 10 || 0,
      },
      isEditedByUser: true,
    })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditName(item.name || '')
    setEditPortion(item.quantity || 1)
    setEditServingSize(item.servingSize || '1 serving')
    setEditCalories(item.nutritionPerUnit?.calories ?? '')
    setEditProtein(item.nutritionPerUnit?.protein ?? '')
    setEditCarbs(item.nutritionPerUnit?.carbohydrates ?? '')
    setEditFat(item.nutritionPerUnit?.fat ?? '')
    setIsEditing(false)
  }

  return (
    <div className="p-4 bg-white border border-slate-200/90 rounded-2xl shadow-xs space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
            {item.confidence !== undefined && (
              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                {Math.round(item.confidence * 100)}% visual match
              </span>
            )}
            {item.source && (
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {item.source}
              </span>
            )}
            {item.isEditedByUser && (
              <span className="text-[10px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                User Modified
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Portion: <strong className="text-slate-700">{item.quantity}</strong> × {item.servingSize || 'serving'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                title="Edit item & portions"
                aria-label={`Edit ${item.name}`}
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRemoveItem(index)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                title="Remove item"
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSave}
                className="p-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                title="Save changes"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="p-1.5 text-slate-400 bg-slate-100 hover:bg-slate-200 rounded-lg"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* In-Place Edit Mode */}
      {isEditing ? (
        <div className="pt-3 border-t border-slate-100 space-y-3 animate-in fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                Food Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-2.5 py-1 text-xs border border-purple-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                Portion Qty
              </label>
              <input
                type="number"
                min="0.1"
                max="50"
                step="0.5"
                value={editPortion}
                onChange={(e) => setEditPortion(e.target.value)}
                className="w-full px-2.5 py-1 text-xs text-center border border-purple-300 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">Calories (kcal)</label>
              <input
                type="number"
                value={editCalories}
                onChange={(e) => setEditCalories(e.target.value)}
                className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">Protein (g)</label>
              <input
                type="number"
                step="0.1"
                value={editProtein}
                onChange={(e) => setEditProtein(e.target.value)}
                className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">Carbs (g)</label>
              <input
                type="number"
                step="0.1"
                value={editCarbs}
                onChange={(e) => setEditCarbs(e.target.value)}
                className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-0.5">Fat (g)</label>
              <input
                type="number"
                step="0.1"
                value={editFat}
                onChange={(e) => setEditFat(e.target.value)}
                className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Nutrition Micro-breakdown */
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-extrabold text-purple-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{nutrition.calories !== null ? nutrition.calories : 0} kcal</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-600">
            <span>P: <strong className="text-slate-800">{nutrition.protein ?? 0}g</strong></span>
            <span>C: <strong className="text-slate-800">{nutrition.carbohydrates ?? 0}g</strong></span>
            <span>F: <strong className="text-slate-800">{nutrition.fat ?? 0}g</strong></span>
          </div>
        </div>
      )}
    </div>
  )
}
