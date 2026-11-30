/**
 * SYNC FLOW – Workout Library & Guided Routines Page
 * Step 7.2: Exercise Library & Guided Workout Routines
 *
 * Full exercise catalog with multi-filter search, desk-break routines,
 * and preference-matched recommendations from Fitness Profile.
 */

import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Dumbbell,
  Search,
  SlidersHorizontal,
  Clock,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Monitor,
  Activity,
  Layers,
  ChevronRight,
  X,
  AlertTriangle,
  Play
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import {
  getAllExercises,
  getAllRoutines,
  getExerciseById,
  filterExercises,
  getRecommendedExercises,
  getRecommendedRoutines,
  FITNESS_CATEGORIES,
  DIFFICULTY_LEVELS
} from '../../../services/exerciseService'

export default function WorkoutLibraryPage() {
  const navigate = useNavigate()
  const { profile, createWorkoutSession } = useFitness()

  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedDuration, setSelectedDuration] = useState('All')
  const [deskFriendlyOnly, setDeskFriendlyOnly] = useState(false)
  const [selectedRoutineForModal, setSelectedRoutineForModal] = useState(null)

  // Start workout routine session handler
  const handleStartRoutine = (routine) => {
    if (!routine) return
    const movementsWithRef = (routine.movements || []).map((m) => {
      const exerciseRef = getExerciseById(m.exerciseId)
      return {
        ...m,
        exerciseRef,
      }
    })

    const res = createWorkoutSession({
      routine: {
        ...routine,
        movements: movementsWithRef,
      },
    })

    if (res.success && res.session) {
      navigate(`/employee/fitness/session/${res.session.id}`)
    }
  }

  // Recommendation queries based on user profile
  const recommendedExercisesData = useMemo(() => {
    return getRecommendedExercises(profile, 4)
  }, [profile])

  const recommendedRoutinesData = useMemo(() => {
    return getRecommendedRoutines(profile, 3)
  }, [profile])

  const allRoutines = useMemo(() => getAllRoutines(), [])

  // Filtered exercises list
  const filteredList = useMemo(() => {
    return filterExercises({
      search: searchQuery,
      category: selectedCategory,
      difficulty: selectedDifficulty,
      durationFilter: selectedDuration,
      deskFriendlyOnly
    })
  }, [searchQuery, selectedCategory, selectedDifficulty, selectedDuration, deskFriendlyOnly])

  const isFilterActive =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All' ||
    selectedDuration !== 'All' ||
    deskFriendlyOnly

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setSelectedDifficulty('All')
    setSelectedDuration('All')
    setDeskFriendlyOnly(false)
  }

  // Helper for category badge color
  const getCategoryTheme = (category) => {
    switch (category?.toLowerCase()) {
      case 'stretching':
        return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' }
      case 'yoga':
        return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' }
      case 'cardio':
        return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' }
      case 'strength':
        return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' }
      case 'flexibility':
        return { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' }
      case 'relaxation':
        return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' }
      default:
        return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' }
    }
  }

  return (
    <PageContainer
      title="Exercise Library & Guided Routines"
      subtitle="Explore workplace-friendly stretches, guided yoga postures, cardio intervals, and functional bodyweight strength"
      badge={
        <Badge variant="purple" size="md">
          <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
          <span>Exercise Library</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      {/* Non-Prescriptive Safety Banner */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 mb-8 flex items-start gap-3.5 shadow-2xs">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
          <span className="font-bold">Movement Safety Reminder: </span>
          All exercises and routine sequences are designed for general wellness and workplace activity.
          Always stop immediately if you experience sharp pain, pinching, dizziness, or joint discomfort.
          Work within your comfortable range of motion and adapt or skip any movement as needed.
        </div>
      </div>

      {/* Section 1: Profile-Matched Suggestions Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 mb-10 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-400/30">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="text-xs uppercase tracking-wider font-bold text-purple-200">
                {recommendedExercisesData.isPersonalized ? 'Personalized Match' : 'Recommended Starters'}
              </span>
            </div>

            <Link
              to="/employee/fitness/profile"
              className="text-xs text-purple-200 hover:text-white transition-colors flex items-center gap-1 underline underline-offset-4"
            >
              <span>{profile?.isConfigured ? 'Adjust Profile Preferences' : 'Configure Profile for Tailored Matches'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2">
            {recommendedExercisesData.isPersonalized
              ? 'Exercises Aligned with Your Preferences'
              : 'Popular Foundational Workplace Movements'}
          </h3>

          <p className="text-xs sm:text-sm text-purple-200/80 max-w-2xl mb-6">
            {recommendedExercisesData.reason}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommendedExercisesData.exercises.map((exercise) => {
              const theme = getCategoryTheme(exercise.category)
              return (
                <Link
                  key={exercise.id}
                  to={`/employee/fitness/exercise/${exercise.id}`}
                  className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 rounded-2xl p-4 transition-all hover:scale-[1.01] hover:border-white/30 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.bg} ${theme.text}`}>
                        {exercise.category}
                      </span>
                      <span className="text-[11px] text-purple-200 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {exercise.durationMinutes}m
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-200 transition-colors line-clamp-1">
                      {exercise.name}
                    </h4>
                    <p className="text-xs text-purple-100/70 mt-1 line-clamp-2 leading-relaxed">
                      {exercise.movementFocus}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-xs text-purple-300 group-hover:text-white font-medium">
                    <span>{exercise.difficulty}</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Section 2: Guided Workout Routines Templates */}
      <div className="mb-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                <Layers className="w-4 h-4" />
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Guided Workout Routines
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Curated sequences pairing complimentary movements for focused desk resets or restorative full-body sessions.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {allRoutines.length} Routine Templates Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allRoutines.map((routine) => {
            const isPersonalMatch = recommendedRoutinesData.routines.some((r) => r.id === routine.id)
            return (
              <div
                key={routine.id}
                className="bg-white border border-slate-200/80 hover:border-indigo-300 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      {routine.categories.map((cat) => (
                        <span
                          key={cat}
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                    {routine.isDeskFriendly && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Monitor className="w-3 h-3" />
                        Desk Friendly
                      </span>
                    )}
                  </div>

                  <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {routine.title}
                  </h4>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">
                    {routine.tagline}
                  </p>
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed line-clamp-3">
                    {routine.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {routine.estimatedMinutes} mins
                    </span>
                    <span className="flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-slate-400" />
                      {routine.difficulty}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {routine.movements.length} movements
                    </span>
                  </div>
                </div>

                <div className="pt-5 mt-4 flex items-center gap-2">
                  <button
                    onClick={() => handleStartRoutine(routine)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-2xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Routine</span>
                  </button>

                  <button
                    onClick={() => setSelectedRoutineForModal(routine)}
                    className="px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    title="View Routine Sequence"
                  >
                    <span>Details</span>
                  </button>
                </div>

                {isPersonalMatch && (
                  <div className="absolute -top-2.5 right-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                    Recommended For You
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Section 3: Exercise Library Filter Controls */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by exercise name, body focus, or keyword (e.g. neck, spine, glute, breathing)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Desk Friendly Toggle */}
            <button
              onClick={() => setDeskFriendlyOnly(!deskFriendlyOnly)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
                deskFriendlyOnly
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desk / Chair Friendly</span>
            </button>

            {isFilterActive && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="space-y-4">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Category
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', ...FITNESS_CATEGORIES].map((category) => {
                const isSelected = selectedCategory.toLowerCase() === category.toLowerCase()
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-purple-700 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Difficulty & Duration Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Difficulty Level
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', ...DIFFICULTY_LEVELS].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
                      selectedDifficulty.toLowerCase() === diff.toLowerCase()
                        ? 'bg-slate-900 text-white font-bold'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Session Duration
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All Durations', val: 'All' },
                  { label: 'Under 5 min', val: 'under_5' },
                  { label: '5–10 min', val: '5_to_10' },
                  { label: '10+ min', val: 'over_10' }
                ].map((item) => (
                  <button
                    key={item.val}
                    onClick={() => setSelectedDuration(item.val)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
                      selectedDuration === item.val
                        ? 'bg-slate-900 text-white font-bold'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Exercise Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
          <span>
            Showing <strong className="text-slate-900">{filteredList.length}</strong> of{' '}
            <strong className="text-slate-900">{getAllExercises().length}</strong> movements
          </span>
          {isFilterActive && (
            <span className="text-purple-600 font-semibold">Active filter applied</span>
          )}
        </div>

        {filteredList.length === 0 ? (
          /* Empty Search/Filter State */
          <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                No matching exercises found
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1">
                No movements match your current search and filter combination. Try clearing your filters or exploring another category.
              </p>
            </div>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredList.map((exercise) => {
              const theme = getCategoryTheme(exercise.category)
              return (
                <div
                  key={exercise.id}
                  className="bg-white border border-slate-200/80 hover:border-purple-300 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${theme.bg} ${theme.text} border ${theme.border}`}>
                        {exercise.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {exercise.isDeskFriendly && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1" title="Desk / Workstation Friendly">
                            <Monitor className="w-2.5 h-2.5" />
                            Desk
                          </span>
                        )}
                        <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {exercise.durationMinutes}m
                        </span>
                      </div>
                    </div>

                    {/* Exercise Name */}
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                      {exercise.name}
                    </h4>

                    {/* Movement Focus Tagline */}
                    <p className="text-xs font-semibold text-purple-600 mt-0.5">
                      {exercise.movementFocus}
                    </p>

                    {/* Description Excerpt */}
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed line-clamp-3">
                      {exercise.description}
                    </p>

                    {/* Meta Info (Difficulty & Equipment) */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-4 pt-3 border-t border-slate-100">
                      <span className="font-medium">
                        Level: <strong className="text-slate-700">{exercise.difficulty}</strong>
                      </span>
                      <span>•</span>
                      <span className="font-medium">
                        Gear: <strong className="text-slate-700">{exercise.equipment}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="pt-5 mt-4">
                    <Link
                      to={`/employee/fitness/exercise/${exercise.id}`}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
                    >
                      <span>View Step-by-Step Details</span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Routine Detail Modal */}
      {selectedRoutineForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Guided Routine Template
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {selectedRoutineForModal.estimatedMinutes} minutes total
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedRoutineForModal.title}
                </h3>
                <p className="text-xs text-indigo-600 font-medium">
                  {selectedRoutineForModal.tagline}
                </p>
              </div>

              <button
                onClick={() => setSelectedRoutineForModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {selectedRoutineForModal.description}
            </p>

            {/* Movements List */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Included Movements ({selectedRoutineForModal.movements.length})
              </h4>
              <div className="space-y-3">
                {selectedRoutineForModal.movements.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-slate-900">
                          {item.title}
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          {item.guidance}
                          {item.restSeconds > 0 && ` • Rest ${item.restSeconds}s`}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/employee/fitness/exercise/${item.exerciseId}`}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 shrink-0"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => setSelectedRoutineForModal(null)}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Close Preview
              </button>

              <button
                onClick={() => {
                  const routineToStart = selectedRoutineForModal
                  setSelectedRoutineForModal(null)
                  handleStartRoutine(routineToStart)
                }}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors inline-flex items-center gap-2 shadow-2xs"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Guided Workout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
