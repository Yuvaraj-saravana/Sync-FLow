import {
  Dumbbell,
  TrendingUp,
  History,
  ShieldCheck,
  ArrowRight,
  Info
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'

export function WorkoutLibraryPlaceholder() {
  return (
    <PageContainer
      title="Workout Library & Movement Routines"
      subtitle="Curated library of guided stretching, yoga flows, cardio conditioning, and strength workouts"
      badge={
        <Badge variant="purple" size="md">
          <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
          <span>Exercise Library</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center mx-auto shadow-2xs">
            <Dumbbell className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
              Scheduled for Step 7.2
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-3">
              Guided Workout Library Coming in Step 7.2
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
              In upcoming development steps, the Workout Library will feature customizable desk posture resets, restorative stretches, yoga flows, and strength circuits filtered by your fitness profile preferences.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 max-w-md mx-auto text-xs text-slate-500 flex items-start gap-2.5 text-left">
            <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            <span>
              Get ready by setting up your Fitness Profile now. Your target session duration, available equipment, and preferred movement categories will directly tailor future recommendations.
            </span>
          </div>

          <div className="pt-2">
            <Link
              to="/employee/fitness/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-xs"
            >
              <span>Configure Fitness Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

export function FitnessProgressPlaceholder() {
  return (
    <PageContainer
      title="Fitness Progress & Activity Trends"
      subtitle="Track your movement consistency, weekly active minutes, and habit reflections"
      badge={
        <Badge variant="purple" size="md">
          <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
          <span>Consistency Trends</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 text-teal-700 flex items-center justify-center mx-auto shadow-2xs">
            <TrendingUp className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Zero-Fabrication Metric
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-3">
              No Fitness Activity Records Yet
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
              SYNC FLOW adheres to strict data integrity standards and never simulates completed workout counts, active minutes, or arbitrary progress streaks. Your actual session records will display here as workouts are completed.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 max-w-md mx-auto text-xs text-slate-500 flex items-start gap-2.5 text-left">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              All fitness records exist strictly in your current session memory and are never shared with Team Leaders or Administrators.
            </span>
          </div>

          <div className="pt-2">
            <Link
              to="/employee/fitness"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <span>Back to Fitness Overview</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}

export function FitnessHistoryPlaceholder() {
  return (
    <PageContainer
      title="Workout History & Day Logs"
      subtitle="Chronological timeline of completed exercises, movement duration, and physical comfort ratings"
      badge={
        <Badge variant="purple" size="md">
          <History className="w-3.5 h-3.5 text-purple-600" />
          <span>Session Logs</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-2xs">
            <History className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Session Memory Only
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-3">
              No Completed Workouts in Current Session
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
              Once workout routines are launched in upcoming Step 7.2, every completed session and ergonomic reset will be chronologically logged here for your personal review.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              to="/employee/fitness/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-xs"
            >
              <span>Configure Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
