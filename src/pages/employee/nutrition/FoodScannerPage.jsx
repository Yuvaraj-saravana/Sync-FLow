import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ScanLine,
  UploadCloud,
  Camera,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  CalendarCheck,
  Plus,
  Info,
  ShieldCheck,
  Sparkles,
  Flame,
  Utensils
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import NutritionNavigation from '../../../components/nutrition/NutritionNavigation'
import CameraCapture from '../../../components/nutrition/CameraCapture'
import DetectedFoodCard from '../../../components/nutrition/DetectedFoodCard'
import FoodSearchModal from '../../../components/nutrition/FoodSearchModal'
import CustomFoodModal from '../../../components/nutrition/CustomFoodModal'
import { useNutrition } from '../../../context/useNutrition'
import { getTodayDateString } from '../../../utils/dateUtils'
import {
  validateFoodImageFile,
  MAX_FILE_SIZE_LABEL,
} from '../../../services/foodImageValidation'
import {
  analyzeFoodImage,
  getAIProviderStatus,
} from '../../../services/aiFoodAnalysisService'
import { calculateMealTotals } from '../../../services/nutritionCalculations'

export default function FoodScannerPage() {
  const navigate = useNavigate()
  const {
    selectedDate,
    setSelectedDate,
    addFoodToMeal,
    allAvailableFoods,
    addCustomFood,
  } = useNutrition()

  // State: In-memory image file & preview
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [fileError, setFileError] = useState(null)

  // State: Camera Modal
  const [showCamera, setShowCamera] = useState(false)

  // State: Analysis process
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [analysisNotice, setAnalysisNotice] = useState(null)

  // State: Detected or selected food items
  const [detectedItems, setDetectedItems] = useState([])

  // State: Saving target
  const [targetCategory, setTargetCategory] = useState('lunch')
  const [targetDate, setTargetDate] = useState(() => selectedDate || getTodayDateString())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Modals for manual addition
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [customModalOpen, setCustomModalOpen] = useState(false)

  const fileInputRef = useRef(null)

  // Check AI Provider status
  const providerStatus = getAIProviderStatus()

  // Clean up object URLs on unmount or replace
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Handle file selection from file input
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    processImageFile(file)
  }

  // Handle drag and drop
  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    processImageFile(file)
  }

  // Validate and stage image file in memory
  const processImageFile = (file) => {
    setFileError(null)
    setAnalysisError(null)
    setAnalysisNotice(null)
    setSaveSuccess(false)

    const validation = validateFoodImageFile(file)
    if (!validation.isValid) {
      setFileError(validation.error)
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    const newPreview = URL.createObjectURL(file)
    setSelectedFile(file)
    setPreviewUrl(newPreview)
  }

  // Handle camera capture confirmation
  const handleCameraCapture = (file) => {
    setShowCamera(false)
    processImageFile(file)
  }

  // Clear current image
  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedFile(null)
    setPreviewUrl(null)
    setFileError(null)
    setAnalysisError(null)
    setAnalysisNotice(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Analyze image with provider abstraction
  const handleAnalyzeImage = async () => {
    if (!selectedFile) return

    setIsAnalyzing(true)
    setAnalysisError(null)
    setAnalysisNotice(null)

    const result = await analyzeFoodImage({ image: selectedFile })
    setIsAnalyzing(false)

    if (!result.success) {
      if (!result.isConfigured) {
        setAnalysisNotice(result.error)
      } else {
        setAnalysisError(result.error)
      }
      return
    }

    if (result.items && result.items.length > 0) {
      setDetectedItems(result.items)
    } else {
      setAnalysisNotice('No distinct food items could be identified from this image. You can select items manually below.')
    }
  }

  // Detected items manipulation
  const handleUpdateDetectedItem = (index, updatedItem) => {
    setDetectedItems((prev) => {
      const copy = [...prev]
      copy[index] = updatedItem
      return copy
    })
  }

  const handleRemoveDetectedItem = (index) => {
    setDetectedItems((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddManualFood = (food, quantity) => {
    const validQty = Math.max(0.1, Number(quantity) || 1)
    const newItem = {
      foodId: food.id,
      name: food.name,
      category: food.category || '',
      servingSize: food.servingSize || '',
      servingUnit: food.servingUnit || 'serving',
      quantity: Math.round(validQty * 10) / 10,
      nutritionPerUnit: food.nutritionPerUnit,
      source: food.source || 'Manual Catalogue Selection',
      isCustom: Boolean(food.isCustom),
    }
    setDetectedItems((prev) => [...prev, newItem])
  }

  // Calculate totals of items in scanner
  const scannerTotals = calculateMealTotals(detectedItems)

  // Confirm and Save to Meal Planner
  const handleConfirmSaveToMeal = () => {
    if (detectedItems.length === 0 || isSubmitting) return

    setIsSubmitting(true)

    // Save each accepted item into the selected category and date
    for (const item of detectedItems) {
      addFoodToMeal(targetDate, targetCategory, item, item.quantity)
    }

    // Set active date in context so Meal Planner immediately opens on this date
    setSelectedDate(targetDate)

    setIsSubmitting(false)
    setSaveSuccess(true)

    // Clear after save
    setTimeout(() => {
      navigate('/employee/nutrition/meal-planner')
    }, 1200)
  }

  const mealCategoryOptions = [
    { key: 'breakfast', label: 'Breakfast' },
    { key: 'lunch', label: 'Lunch' },
    { key: 'dinner', label: 'Dinner' },
    { key: 'snacks', label: 'Snacks & Beverages' },
  ]

  return (
    <PageContainer
      title="AI Food Scanner & Visual Macro Analysis"
      subtitle="Upload or snap meals, review estimated nutrients, and save directly to your daily Meal Planner"
      badge={
        <Badge variant="purple" size="md">
          <ScanLine className="w-3.5 h-3.5 text-purple-600" />
          <span>Visual Estimation</span>
        </Badge>
      }
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/employee/nutrition/meal-planner"
            className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Open Meal Planner</span>
          </Link>
        </div>
      }
    >
      <NutritionNavigation />

      <div className="space-y-6">
        {/* Banner 1: Privacy & Provider Disclosure */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-100 shrink-0">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">Session-Only Image Handling</span>
                <Badge variant={providerStatus.isConfigured ? 'teal' : 'slate'} size="sm">
                  {providerStatus.isConfigured ? 'Vision Online' : 'Manual / Catalogue Mode'}
                </Badge>
              </div>
              <p className="text-slate-500 mt-0.5 max-w-2xl leading-relaxed">
                Photos stay strictly in temporary memory and are never saved to disk or shared with employers.
                {!providerStatus.isConfigured && ' Automated vision AI is unconfigured; please select foods manually to prevent fabricated data.'}
              </p>
            </div>
          </div>
        </div>

        {/* Row 2: Image Uploader & Preview Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Upload Dropzone & Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-purple-700" />
                <span>Meal Photo Capture</span>
              </h3>

              {!previewUrl ? (
                /* Empty Upload Dropzone */
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/20 hover:bg-purple-50/40 rounded-2xl p-6 text-center space-y-3 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto shadow-2xs">
                    <UploadCloud className="w-6 h-6" />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-purple-700 block">
                      Click to upload meal photo
                    </span>
                    <span className="text-[11px] text-slate-400">
                      or drag and drop here
                    </span>
                  </div>

                  <div className="text-[10px] text-slate-400 pt-1 border-t border-purple-100/60 max-w-xs mx-auto">
                    Supports JPEG, PNG, WebP · Max {MAX_FILE_SIZE_LABEL}
                  </div>
                </div>
              ) : (
                /* Image Preview Container */
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 flex items-center justify-center max-h-[300px]">
                    <img
                      src={previewUrl}
                      alt="Staged food preview"
                      className="object-contain max-h-[300px] w-full"
                    />

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-3 right-3 p-1.5 rounded-xl bg-slate-900/70 hover:bg-rose-600 text-white transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate max-w-[200px] font-medium text-slate-700">
                      {selectedFile?.name}
                    </span>
                    <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleAnalyzeImage}
                      disabled={isAnalyzing}
                      className="flex-1 py-2 px-3 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:bg-purple-300 rounded-xl shadow-xs transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing Visual Nutrients...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Run Image Analysis</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                    >
                      Replace
                    </button>
                  </div>
                </div>
              )}

              {/* Camera Trigger Button */}
              {!previewUrl && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCamera(true)}
                    className="w-full py-2.5 px-3 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Take Photo with Camera</span>
                  </button>
                </div>
              )}

              {/* Validation or Error Messages */}
              {fileError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{fileError}</span>
                </div>
              )}

              {analysisError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{analysisError}</span>
                </div>
              )}

              {analysisNotice && (
                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-amber-800">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Provider Notice</span>
                  </div>
                  <p className="leading-relaxed">{analysisNotice}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Detected & Selected Foods Editor */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-purple-700" />
                    <span>Identified Food Items ({detectedItems.length})</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Review and adjust portions before confirming to your Meal Planner
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchModalOpen(true)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Food</span>
                  </button>
                </div>
              </div>

              {/* Items List */}
              {detectedItems.length > 0 ? (
                <div className="space-y-3">
                  {detectedItems.map((item, idx) => (
                    <DetectedFoodCard
                      key={item.id || `detected_${idx}`}
                      item={item}
                      index={idx}
                      onUpdateItem={handleUpdateDetectedItem}
                      onRemoveItem={handleRemoveDetectedItem}
                    />
                  ))}

                  {/* Micro-Summary Bar */}
                  <div className="p-4 rounded-xl bg-linear-to-r from-purple-50/60 to-teal-50/40 border border-purple-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-purple-700 block">
                        Estimated Nutrition Total
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <Flame className="w-4 h-4 text-amber-500" />
                        <span className="text-xl font-extrabold text-slate-900">
                          {scannerTotals.calories}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">kcal</span>
                      </div>
                    </div>

                    <div className="text-right text-xs text-slate-600 space-y-0.5">
                      <div className="space-x-2">
                        <span>P: <strong className="text-teal-700">{scannerTotals.protein}g</strong></span>
                        <span>C: <strong className="text-purple-700">{scannerTotals.carbohydrates}g</strong></span>
                        <span>F: <strong className="text-amber-700">{scannerTotals.fat}g</strong></span>
                      </div>
                      <span className="text-[10px] text-slate-400 block">
                        Derived from visual portion sizes
                      </span>
                    </div>
                  </div>

                  {/* Save to Meal Planner Target Controls */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <h4 className="text-xs font-bold text-slate-900">
                      Save to Meal Planner
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Meal Category
                        </label>
                        <select
                          value={targetCategory}
                          onChange={(e) => setTargetCategory(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        >
                          {mealCategoryOptions.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Log Date
                        </label>
                        <input
                          type="date"
                          value={targetDate}
                          onChange={(e) => setTargetDate(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        {detectedItems.length} items ready to confirm
                      </span>

                      <button
                        type="button"
                        onClick={handleConfirmSaveToMeal}
                        disabled={isSubmitting || saveSuccess}
                        className="py-2.5 px-4 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:bg-emerald-600 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5"
                      >
                        {saveSuccess ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-white" />
                            <span>Saved to Planner! Redirecting...</span>
                          </>
                        ) : (
                          <>
                            <CalendarCheck className="w-4 h-4" />
                            <span>Confirm & Save to Planner</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty state when no food items detected or added */
                <div className="py-10 text-center space-y-3 border border-dashed border-slate-200 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-700">No Food Items Staged</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Upload a photo and click "Run Image Analysis", or manually add foods from our culturally inclusive food catalogue.
                  </p>
                  <div className="pt-1 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSearchModalOpen(true)}
                      className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition-colors inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Browse Food Catalogue</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Informative Guidance & Boundary Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Visual Estimation & Calorie Boundaries:
            </p>
            <p className="leading-relaxed text-slate-500">
              Image analysis estimates portion sizes based on visible surface area and standard reference weights. Hidden ingredients, cooking oils, sauces, and recipe variations cannot be accurately identified from a photo alone. You are encouraged to adjust portion sizes or nutrition values to match your meal.
            </p>
          </div>
        </div>
      </div>

      {/* Camera Capture Modal */}
      {showCamera && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* Manual Food Search Modal */}
      <FoodSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectFood={handleAddManualFood}
        allAvailableFoods={allAvailableFoods}
        mealCategoryTitle={targetCategory.toUpperCase()}
        onOpenCustomFood={() => setCustomModalOpen(true)}
      />

      {/* Custom Food Creation Modal */}
      <CustomFoodModal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onSaveCustomFood={addCustomFood}
      />
    </PageContainer>
  )
}
