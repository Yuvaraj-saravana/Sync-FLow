import { useState } from 'react'
import { Plus, Trash2, Edit3, Check, X, Flame } from 'lucide-react'
import { calculateMealTotals, calculateFoodNutrition } from '../../services/nutritionCalculations'

export default function MealCategoryCard({
  categoryKey,
  title,
  icon: Icon,
  description,
  items = [],
  onOpenAddModal,
  onEditItem,
  onRemoveItem,
  date,
}) {
  const [editingItemId, setEditingItemId] = useState(null)
  const [editQuantity, setEditQuantity] = useState(1)

  const totals = calculateMealTotals(items)

  const handleStartEdit = (item) => {
    setEditingItemId(item.id)
    setEditQuantity(item.quantity)
  }

  const handleSaveEdit = (itemId) => {
    const validQty = Math.max(0.1, Number(editQuantity) || 1)
    onEditItem(date, categoryKey, itemId, { quantity: validQty })
    setEditingItemId(null)
  }

  const handleCancelEdit = () => {
    setEditingItemId(null)
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-100 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-100/80">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-[11px] text-slate-400">{description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenAddModal(categoryKey, title)}
            className="px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors inline-flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Food</span>
          </button>
        </div>

        {/* Meal Nutrition Micro-Summary */}
        <div className="py-2.5 px-3 my-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-900">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>{totals.calories} kcal</span>
          </div>
          <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-medium">
            <span>P: <strong className="text-slate-700">{totals.protein}g</strong></span>
            <span>C: <strong className="text-slate-700">{totals.carbohydrates}g</strong></span>
            <span>F: <strong className="text-slate-700">{totals.fat}g</strong></span>
          </div>
        </div>

        {/* Food Items List */}
        {items.length > 0 ? (
          <div className="space-y-2 mt-2">
            {items.map((item) => {
              const itemCalc = calculateFoodNutrition(item, item.quantity)
              const isEditing = editingItemId === item.id

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-white transition-all text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 truncate">
                          {item.name}
                        </span>
                        {item.isCustom && (
                          <span className="text-[9px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-full border border-amber-200">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {item.quantity} × {item.servingSize || 'serving'}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {!isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="p-1 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                            title="Edit Portion"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(date, categoryKey, item.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Remove Food Item"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0.1"
                            max="50"
                            step="0.5"
                            value={editQuantity}
                            onChange={(e) => setEditQuantity(e.target.value)}
                            className="w-14 px-1.5 py-0.5 text-xs font-bold text-center border border-purple-300 rounded bg-purple-50/50"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.id)}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="p-1 text-slate-400 hover:bg-slate-100 rounded"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Micro Nutrients Per Item */}
                  <div className="mt-2 pt-2 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-bold text-purple-700">
                      {itemCalc.calories} kcal
                    </span>
                    <div className="space-x-2">
                      <span>Prot: {itemCalc.protein}g</span>
                      <span>Carb: {itemCalc.carbohydrates}g</span>
                      <span>Fat: {itemCalc.fat}g</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="py-7 text-center space-y-2 border border-dashed border-slate-200 rounded-xl my-2">
            <p className="text-xs text-slate-400">No foods logged for {title.toLowerCase()} yet</p>
            <button
              type="button"
              onClick={() => onOpenAddModal(categoryKey, title)}
              className="text-xs font-semibold text-purple-700 hover:text-purple-800 hover:underline"
            >
              + Log item
            </button>
          </div>
        )}
      </div>

      <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
        <span>{items.length} {items.length === 1 ? 'item' : 'items'} recorded</span>
        <span>Reference estimate</span>
      </div>
    </div>
  )
}
