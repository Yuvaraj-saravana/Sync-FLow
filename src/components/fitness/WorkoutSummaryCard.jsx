/**
 * SYNC FLOW – Workout Session Summary Component
 * Step 7.3: Interactive Workout Sessions & Real-Time Tracking
 *
 * Displays verified post-workout metrics from the in-memory session.
 * Contains strictly actual session records (zero fabricated calories/scores).
 */

import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Repeat,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  Calendar,
  Layers,
} from 'lucide-react'
import Badge from '../common/Badge'

export default function WorkoutSummaryCard({ summary, onRestart = null }) {
  if (!summary) return null

  const isCompleted = summary.status === 'completed'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-4">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-2xs ${
            isCompleted
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {isCompleted ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
        </div>

        <div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Badge variant={isCompleted ? 'sage' : 'amber'} size="md">
              <span>{isCompleted ? 'Session Completed' : 'Partially Completed'}</span>
            </Badge>
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {summary.categories?.join(', ') || 'Movement'}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {summary.title}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
            {summary.neutralMessage}
          </p>
        </div>

        {/* Real Metrics Grid (Strictly Measured Values) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-left">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>Elapsed Time</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {summary.formattedDuration}
            </div>
            <div className="text-[11px] text-slate-400">Actual duration</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Exercises</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {summary.exercisesCompleted} / {summary.totalExercises}
            </div>
            <div className="text-[11px] text-slate-400">
              {summary.exercisesSkipped > 0 ? `${summary.exercisesSkipped} skipped` : 'All completed'}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Dumbbell className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sets Done</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {summary.setsCompleted}
            </div>
            <div className="text-[11px] text-slate-400">Completed sets</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Repeat className="w-3.5 h-3.5 text-amber-600" />
              <span>Reps Logged</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900 mt-1">
              {summary.totalRepsCompleted > 0 ? summary.totalRepsCompleted : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-400">
              {summary.totalRepsCompleted > 0 ? 'Repetition total' : 'Duration-based'}
            </div>
          </div>
        </div>

        {/* Timestamp */}
        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Calendar className="w-3.5 h-3.5" />
          <span>Completed on {new Date(summary.completedAt).toLocaleString()}</span>
        </div>
      </div>

      {/* In-Memory Session Notice & Privacy */}
      <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/80 flex items-start gap-3 shadow-2xs">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div className="text-xs text-purple-900 leading-relaxed">
          <span className="font-bold">Session Memory Notice: </span>
          This workout record has been logged in your temporary session activity summary.
          In accordance with SYNC FLOW session-only privacy principles, fitness session records are held in application memory only and are not saved to disk or persistent databases.
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {onRestart && (
          <button
            onClick={onRestart}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Session</span>
          </button>
        )}

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <Link
            to="/employee/fitness/workouts"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center justify-center gap-2 shadow-2xs"
          >
            <span>Back to Workout Library</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
