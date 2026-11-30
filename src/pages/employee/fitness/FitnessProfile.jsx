import { useState } from 'react'
import {
  User,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  Info,
  Sparkles,
  Dumbbell,
  Clock,
  HeartHandshake
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import {
  FITNESS_PRIMARY_GOALS,
  FITNESS_EXPERIENCE_LEVELS,
  WORKOUT_CATEGORIES,
  EQUIPMENT_OPTIONS,
  WORKOUT_ENVIRONMENTS,
  DAYS_OF_WEEK,
  SESSION_DURATIONS,
} from '../../../services/fitnessProfileValidation'

export default function FitnessProfile() {
  const { profile, saveProfile, resetProfile } = useFitness()

  // Initialize form state directly from context profile
  const [age, setAge] = useState(() => (profile.isConfigured && profile.age !== null ? String(profile.age) : ''))
  const [heightCm, setHeightCm] = useState(() => (profile.isConfigured && profile.heightCm !== null ? String(profile.heightCm) : ''))
  const [weightKg, setWeightKg] = useState(() => (profile.isConfigured && profile.weightKg !== null ? String(profile.weightKg) : ''))
  const [primaryGoal, setPrimaryGoal] = useState(() => profile.primaryGoal || '')
  const [experienceLevel, setExperienceLevel] = useState(() => profile.experienceLevel || '')
  const [preferredCategories, setPreferredCategories] = useState(() => profile.preferredCategories || [])
  const [preferredDurationMinutes, setPreferredDurationMinutes] = useState(() => (profile.preferredDurationMinutes ? String(profile.preferredDurationMinutes) : ''))
  const [preferredDays, setPreferredDays] = useState(() => profile.preferredDays || [])
  const [equipmentAvailability, setEquipmentAvailability] = useState(() => profile.equipmentAvailability || '')
  const [preferredEnvironment, setPreferredEnvironment] = useState(() => profile.preferredEnvironment || '')
  const [accessibilityConsiderations, setAccessibilityConsiderations] = useState(() => profile.accessibilityConsiderations || '')
  const [notes, setNotes] = useState(() => profile.notes || '')

  const [errors, setErrors] = useState({})
  const [showSuccess, setShowSuccess] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  // Toggle category array
  const handleToggleCategory = (category) => {
    setPreferredCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    )
  }

  // Toggle preferred days array
  const handleToggleDay = (day) => {
    setPreferredDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day]
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})
    setShowSuccess(false)

    const result = saveProfile({
      age,
      heightCm,
      weightKg,
      primaryGoal,
      experienceLevel,
      preferredCategories,
      preferredDurationMinutes,
      preferredDays,
      equipmentAvailability,
      preferredEnvironment,
      accessibilityConsiderations,
      notes,
    })

    if (!result.success) {
      setErrors(result.errors || {})
    } else {
      setShowSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => setShowSuccess(false), 4000)
    }
  }

  const handleConfirmReset = () => {
    resetProfile()
    setAge('')
    setHeightCm('')
    setWeightKg('')
    setPrimaryGoal('')
    setExperienceLevel('')
    setPreferredCategories([])
    setPreferredDurationMinutes('')
    setPreferredDays([])
    setEquipmentAvailability('')
    setPreferredEnvironment('')
    setAccessibilityConsiderations('')
    setNotes('')
    setErrors({})
    setShowResetConfirm(false)
    setShowSuccess(false)
  }

  return (
    <PageContainer
      title="Fitness Profile & Movement Preferences"
      subtitle="Tailor movement routines, duration targets, and equipment preferences to your physical goals"
      badge={
        <Badge variant="purple" size="md">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
          <span>Private to Employee</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Success Alert */}
        {showSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="block font-bold">Fitness Profile Saved Successfully</strong>
                <span>Your movement preferences have been recorded for the current session.</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              className="text-xs font-semibold text-emerald-700 hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Profile Completion Indicator */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 border border-purple-100 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  Profile Status: {profile.isConfigured ? 'Configured' : 'Unconfigured'}
                </span>
                <Badge variant={profile.isConfigured ? 'teal' : 'slate'} size="sm">
                  {profile.isConfigured ? `${profile.completionPercentage}% Complete` : 'Setup Pending'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                All fields are optional. Disclose only what you are comfortable sharing for movement tailoring.
              </p>
            </div>
          </div>

          {profile.isConfigured && (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors inline-flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Profile</span>
            </button>
          )}
        </div>

        {/* Reset Confirmation Dialog */}
        {showResetConfirm && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-3 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <Info className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Reset Fitness Profile?</p>
                <p className="text-rose-700 leading-relaxed">
                  This will clear your fitness goals, duration preferences, and session records. This action cannot be undone for the current session.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Basic Information (Optional) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-100">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Basic Information</h3>
                  <p className="text-[11px] text-slate-400">Completely optional physiological attributes</p>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200">
                Optional
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Age */}
              <div>
                <label htmlFor="fitness-age" className="block text-xs font-bold text-slate-700 mb-1">
                  Age <span className="text-slate-400 font-normal">(Years)</span>
                </label>
                <input
                  id="fitness-age"
                  type="number"
                  min="14"
                  max="120"
                  step="1"
                  placeholder="e.g. 32"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                />
                {errors.age && <p className="text-[11px] text-rose-600 mt-1">{errors.age}</p>}
              </div>

              {/* Height */}
              <div>
                <label htmlFor="fitness-height" className="block text-xs font-bold text-slate-700 mb-1">
                  Height <span className="text-slate-400 font-normal">(cm)</span>
                </label>
                <input
                  id="fitness-height"
                  type="number"
                  min="80"
                  max="250"
                  step="0.5"
                  placeholder="e.g. 170"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                />
                {errors.heightCm && <p className="text-[11px] text-rose-600 mt-1">{errors.heightCm}</p>}
              </div>

              {/* Weight */}
              <div>
                <label htmlFor="fitness-weight" className="block text-xs font-bold text-slate-700 mb-1">
                  Weight <span className="text-slate-400 font-normal">(kg)</span>
                </label>
                <input
                  id="fitness-weight"
                  type="number"
                  min="30"
                  max="300"
                  step="0.5"
                  placeholder="e.g. 68"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                />
                {errors.weightKg && <p className="text-[11px] text-rose-600 mt-1">{errors.weightKg}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Fitness Preferences */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Fitness Preferences & Goals</h3>
                  <p className="text-[11px] text-slate-400">Define what you want to achieve with daily movement</p>
                </div>
              </div>
            </div>

            {/* Primary Goal */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Primary Fitness Goal
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FITNESS_PRIMARY_GOALS.map((goal) => {
                  const isSelected = primaryGoal === goal.key
                  return (
                    <div
                      key={goal.key}
                      onClick={() => setPrimaryGoal(isSelected ? '' : goal.key)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-600/20'
                          : 'border-slate-200/80 hover:border-purple-300 hover:bg-purple-50/20'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-900 block">{goal.label}</span>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">{goal.description}</p>
                    </div>
                  )
                })}
              </div>
              {errors.primaryGoal && <p className="text-[11px] text-rose-600">{errors.primaryGoal}</p>}
            </div>

            {/* Experience Level */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Current Experience Level
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FITNESS_EXPERIENCE_LEVELS.map((exp) => {
                  const isSelected = experienceLevel === exp.key
                  return (
                    <div
                      key={exp.key}
                      onClick={() => setExperienceLevel(isSelected ? '' : exp.key)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-600/20'
                          : 'border-slate-200/80 hover:border-purple-300 hover:bg-purple-50/20'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-900 block">{exp.label}</span>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">{exp.description}</p>
                    </div>
                  )
                })}
              </div>
              {errors.experienceLevel && <p className="text-[11px] text-rose-600">{errors.experienceLevel}</p>}
            </div>

            {/* Preferred Workout Categories */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Preferred Movement Categories <span className="text-slate-400 font-normal">(Select all that apply)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_CATEGORIES.map((cat) => {
                  const isSelected = preferredCategories.includes(cat)
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-purple-700 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
              {errors.preferredCategories && <p className="text-[11px] text-rose-600">{errors.preferredCategories}</p>}
            </div>
          </div>

          {/* Section 3: Workout Preferences & Logistics */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-100">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Workout Schedule & Logistics</h3>
                  <p className="text-[11px] text-slate-400">Duration, preferred days, and environment</p>
                </div>
              </div>
            </div>

            {/* Duration and Environment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fitness-duration" className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Session Duration
                </label>
                <select
                  id="fitness-duration"
                  value={preferredDurationMinutes}
                  onChange={(e) => setPreferredDurationMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                >
                  <option value="">Select duration target...</option>
                  {SESSION_DURATIONS.map((dur) => (
                    <option key={dur.minutes} value={dur.minutes}>
                      {dur.label}
                    </option>
                  ))}
                </select>
                {errors.preferredDurationMinutes && <p className="text-[11px] text-rose-600 mt-1">{errors.preferredDurationMinutes}</p>}
              </div>

              <div>
                <label htmlFor="fitness-env" className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Workout Environment
                </label>
                <select
                  id="fitness-env"
                  value={preferredEnvironment}
                  onChange={(e) => setPreferredEnvironment(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
                >
                  <option value="">Select environment...</option>
                  {WORKOUT_ENVIRONMENTS.map((env) => (
                    <option key={env} value={env}>
                      {env}
                    </option>
                  ))}
                </select>
                {errors.preferredEnvironment && <p className="text-[11px] text-rose-600 mt-1">{errors.preferredEnvironment}</p>}
              </div>
            </div>

            {/* Equipment Availability */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Equipment Availability
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const isSelected = equipmentAvailability === eq.key
                  return (
                    <div
                      key={eq.key}
                      onClick={() => setEquipmentAvailability(isSelected ? '' : eq.key)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-600/20'
                          : 'border-slate-200/80 hover:border-purple-300 hover:bg-purple-50/20'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-900 block">{eq.label}</span>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">{eq.description}</p>
                    </div>
                  )
                })}
              </div>
              {errors.equipmentAvailability && <p className="text-[11px] text-rose-600">{errors.equipmentAvailability}</p>}
            </div>

            {/* Preferred Workout Days */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Preferred Active Days <span className="text-slate-400 font-normal">(Select your routine days)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const isSelected = preferredDays.includes(day)
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleDay(day)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-purple-700 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              {errors.preferredDays && <p className="text-[11px] text-rose-600">{errors.preferredDays}</p>}
            </div>
          </div>

          {/* Section 4: Accessibility & Notes */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-100">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Accessibility & Personal Notes</h3>
                  <p className="text-[11px] text-slate-400">Movement adaptations and personal reminders</p>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="fitness-acc" className="block text-xs font-bold text-slate-700 mb-1">
                Accessibility or Joint/Movement Considerations <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                id="fitness-acc"
                type="text"
                placeholder="e.g. Low-impact only, avoid wrist hyperextension, prefer seated stretches"
                value={accessibilityConsiderations}
                onChange={(e) => setAccessibilityConsiderations(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              />
              {errors.accessibilityConsiderations && <p className="text-[11px] text-rose-600 mt-1">{errors.accessibilityConsiderations}</p>}
            </div>

            <div>
              <label htmlFor="fitness-notes" className="block text-xs font-bold text-slate-700 mb-1">
                Personal Movement Notes <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="fitness-notes"
                rows={3}
                placeholder="e.g. Focus on neck and shoulder tension resets after long design sessions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-purple-600"
              />
              {errors.notes && <p className="text-[11px] text-rose-600 mt-1">{errors.notes}</p>}
            </div>
          </div>

          {/* Form Actions */}
          <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Session-only memory · Resets upon page reload
            </span>

            <button
              type="submit"
              className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-xs transition-colors"
            >
              Save Fitness Profile
            </button>
          </div>
        </form>

        {/* Safety Note & Privacy Boundaries */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Movement Safety Notice & Privacy Boundary:
            </p>
            <p className="leading-relaxed text-slate-500">
              Movement routines in SYNC FLOW are non-prescriptive general wellness activities intended for workplace vitality and desk comfort. They are not medical treatments or rehabilitation protocols. Please listen to your body and stop immediately if you experience sharp pain, dizziness, or shortness of breath. All fitness preferences are private to your employee account and never disclosed to Team Leaders or Administrators.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
