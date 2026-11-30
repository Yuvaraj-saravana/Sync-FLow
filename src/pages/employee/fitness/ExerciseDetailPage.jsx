/**
 * SYNC FLOW – Exercise Detail Page
 * Step 7.2: Exercise Library & Guided Workout Routines
 *
 * Detailed instructional view displaying movement mechanics, step-by-step
 * cues, safety guidance, posture illustrations, and modifications.
 */

import { useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Dumbbell,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Layers,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Play
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import { getExerciseById, getAllRoutines } from '../../../services/exerciseService'

export default function ExerciseDetailPage() {
  const { exerciseId } = useParams()
  const navigate = useNavigate()
  const { createWorkoutSession } = useFitness()

  const exercise = useMemo(() => {
    return getExerciseById(exerciseId)
  }, [exerciseId])

  const handleStartExerciseSession = () => {
    if (!exercise) return
    const res = createWorkoutSession({ exercise })
    if (res.success && res.session) {
      navigate(`/employee/fitness/session/${res.session.id}`)
    }
  }

  // Find routines containing this exercise
  const relatedRoutines = useMemo(() => {
    if (!exercise) return []
    const allRoutines = getAllRoutines()
    return allRoutines.filter((rt) =>
      rt.movements.some((m) => m.exerciseId === exercise.id)
    )
  }, [exercise])

  // Category Theme
  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'stretching':
        return 'emerald'
      case 'yoga':
        return 'indigo'
      case 'cardio':
        return 'amber'
      case 'strength':
        return 'purple'
      case 'flexibility':
        return 'teal'
      case 'relaxation':
        return 'blue'
      default:
        return 'slate'
    }
  }

  // Not Found State
  if (!exercise) {
    return (
      <PageContainer
        title="Exercise Not Found"
        subtitle="The requested exercise could not be located in the current catalogue."
        badge={
          <Badge variant="neutral" size="md">
            <span>Unknown Movement</span>
          </Badge>
        }
      >
        <FitnessNavigation />

        <div className="max-w-xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-4 shadow-xs mt-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            Exercise ID &quot;{exerciseId}&quot; Not Found
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            This exercise might have been renamed or does not exist in the catalogue. Please return to the Workout Library to browse available movements.
          </p>
          <div className="pt-2">
            <Link
              to="/employee/fitness/workouts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Workout Library</span>
            </Link>
          </div>
        </div>
      </PageContainer>
    )
  }

  const color = getCategoryColor(exercise.category)

  return (
    <PageContainer
      title={exercise.name}
      subtitle={`Comprehensive movement guide • ${exercise.category} • ${exercise.movementFocus}`}
      badge={
        <Badge variant={color === 'emerald' ? 'green' : color === 'amber' ? 'amber' : color === 'indigo' ? 'indigo' : 'purple'} size="md">
          <Dumbbell className="w-3.5 h-3.5" />
          <span>{exercise.category}</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      {/* Top Breadcrumb & Return Link */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          to="/employee/fitness/workouts"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-purple-700 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Back to Workout Library</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={handleStartExerciseSession}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Start Session</span>
          </button>
          <span className="text-xs text-slate-500 hidden sm:inline">Catalog ID: <code className="bg-slate-100 px-2 py-0.5 rounded-md font-mono text-slate-700">{exercise.id}</code></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Left Column: Overview, Structured Illustration & Step-by-Step Instructions */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Card with Visual Posture Diagram */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  {exercise.difficulty} Level
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                  {exercise.name}
                </h2>
                <p className="text-sm font-medium text-purple-700 mt-1">
                  Movement Focus: {exercise.movementFocus}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  {exercise.durationMinutes} min session
                </span>
              </div>
            </div>

            {/* Structured Instructional Demonstration Layout */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between text-xs text-purple-300 font-semibold uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Posture & Movement Mechanics
                  </span>
                  <span>Desk & Workspace Friendly</span>
                </div>

                <h4 className="text-lg font-bold text-white">
                  {exercise.intendedFocus || exercise.movementFocus}
                </h4>

                <p className="text-xs sm:text-sm text-purple-100/80 leading-relaxed">
                  {exercise.description}
                </p>

                <div className="pt-2 flex flex-wrap gap-2">
                  {exercise.targetMuscles?.map((muscle) => (
                    <span
                      key={muscle}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white"
                    >
                      Target: {muscle}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Step-by-Step Instructions */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center">
                  1..N
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Step-by-Step Execution
                </h3>
              </div>

              <div className="space-y-3.5">
                {exercise.instructions.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors flex items-start gap-3.5"
                  >
                    <span className="w-7 h-7 rounded-full bg-purple-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      {idx + 1}
                    </span>
                    <div className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-0.5">
                      {step}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Safety & Modification Guidelines */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Safety Guidance & Adaptations
              </h3>
            </div>

            {/* Safety instructions */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Form Check & Precautions</span>
              </div>
              <ul className="space-y-1.5 pl-6 list-disc text-xs sm:text-sm text-amber-900/90 leading-relaxed">
                {exercise.safetyInstructions?.map((safety, idx) => (
                  <li key={idx}>{safety}</li>
                ))}
              </ul>
            </div>

            {/* Modifications */}
            {exercise.modifications && exercise.modifications.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recommended Adaptations & Variations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exercise.modifications.map((mod, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{mod}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Parameters, Prescriptions & Related Routines */}
        <div className="space-y-6">
          {/* Movement Specifications Card */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-3">
              Movement Specifications
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 font-medium">Recommended Prescription</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {exercise.recommendedSetsReps}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-medium">Rest Guidance</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {exercise.restIntervalGuidance}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-medium">Equipment Requirement</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {exercise.equipment}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-medium">Workstation Compatibility</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {exercise.isDeskFriendly ? 'Yes, desk / chair friendly' : 'Floor space / mat recommended'}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <button
                onClick={handleStartExerciseSession}
                className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center justify-center gap-2 shadow-2xs"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Interactive Session</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Repeat during workday breaks as comfortable</span>
              </div>
            </div>
          </div>

          {/* Related Routines Card */}
          {relatedRoutines.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Featured in Guided Routines
                </h3>
              </div>

              <div className="space-y-3">
                {relatedRoutines.map((routine) => (
                  <div
                    key={routine.id}
                    className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-100 hover:border-indigo-200 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900">
                        {routine.title}
                      </h4>
                      <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-md">
                        {routine.estimatedMinutes}m
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                      {routine.tagline}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                to="/employee/fitness/workouts"
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-800 pt-1"
              >
                <span>Browse All Routines in Library</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Non-Prescriptive Safety Card */}
          <div className="bg-slate-50 border border-slate-200/70 rounded-3xl p-5 space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>General Wellness Reminder</span>
            </div>
            <p>
              SYNC FLOW provides movement guidance for active breaks and general wellbeing. It does not replace clinical therapy, personalized medical advice, or physical rehabilitation protocols.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
