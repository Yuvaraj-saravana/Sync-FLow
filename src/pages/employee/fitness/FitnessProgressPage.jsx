/**
 * SYNC FLOW – Fitness Progress & Insights Dashboard
 * Step 7.4: Fitness History, Progress & Analytics
 *
 * Visualizes cumulative activity summaries, weekly breakdown, daily distribution,
 * monthly trends, category breakdown, and most frequent exercises.
 * Uses strictly verified session data with zero fabricated calories or scores.
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  Clock,
  Layers,
  CheckCircle2,
  Calendar,
  Dumbbell,
  ShieldCheck,
  Play,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PieChart,
  BarChart2,
  Sparkles,
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import {
  calculateActivityTotals,
  groupSessionsByWeek,
  getWeeklyComparison,
  groupSessionsByMonth,
  calculateCategoryDistribution,
  getFrequentExercises,
  getRoutineUsage,
  formatMinutesFriendly,
} from '../../../services/fitnessAnalytics'

export default function FitnessProgressPage() {
  const { workoutRecords } = useFitness()

  // Selected month index for monthly inspection
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0)

  // Pure analytics computations
  const totals = useMemo(() => {
    return calculateActivityTotals(workoutRecords)
  }, [workoutRecords])

  const weeklyData = useMemo(() => {
    return groupSessionsByWeek(workoutRecords)
  }, [workoutRecords])

  const weeklyComparison = useMemo(() => {
    return getWeeklyComparison(workoutRecords)
  }, [workoutRecords])

  const monthlyData = useMemo(() => {
    return groupSessionsByMonth(workoutRecords)
  }, [workoutRecords])

  const categoryDistribution = useMemo(() => {
    return calculateCategoryDistribution(workoutRecords)
  }, [workoutRecords])

  const frequentExercises = useMemo(() => {
    return getFrequentExercises(workoutRecords, 5)
  }, [workoutRecords])

  const routineUsage = useMemo(() => {
    return getRoutineUsage(workoutRecords)
  }, [workoutRecords])

  // Active weekly slice (latest week or empty)
  const activeWeek = useMemo(() => {
    if (weeklyData.length === 0) return null
    return weeklyData[weeklyData.length - 1]
  }, [weeklyData])

  // Active monthly slice
  const activeMonth = useMemo(() => {
    if (monthlyData.length === 0) return null
    const safeIdx = Math.min(selectedMonthIndex, monthlyData.length - 1)
    return monthlyData[safeIdx] || null
  }, [monthlyData, selectedMonthIndex])

  // Helper for category badge color
  const getCategoryTheme = (category) => {
    switch (category?.toLowerCase()) {
      case 'stretching':
        return { bg: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      case 'yoga':
        return { bg: 'bg-indigo-500', pill: 'bg-indigo-50 text-indigo-700 border-indigo-200' }
      case 'cardio':
        return { bg: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700 border-amber-200' }
      case 'strength':
        return { bg: 'bg-purple-500', pill: 'bg-purple-50 text-purple-700 border-purple-200' }
      case 'flexibility':
        return { bg: 'bg-teal-500', pill: 'bg-teal-50 text-teal-700 border-teal-200' }
      case 'relaxation':
        return { bg: 'bg-blue-500', pill: 'bg-blue-50 text-blue-700 border-blue-200' }
      default:
        return { bg: 'bg-slate-500', pill: 'bg-slate-50 text-slate-700 border-slate-200' }
    }
  }

  return (
    <PageContainer
      title="Fitness Progress & Analytics"
      subtitle="Objective workplace movement metrics, weekly activity distributions, and category breakdowns"
      badge={
        <Badge variant="purple" size="md">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Progress Trends</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      {/* Non-Prescriptive Movement Notice */}
      <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 sm:p-5 mb-8 flex items-start gap-3.5 shadow-2xs">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-purple-900 leading-relaxed">
          <span className="font-bold">Objective Wellness Metrics: </span>
          All progress analytics reflect actual session records logged during your current browser session.
          SYNC FLOW avoids fabricated calories, heart-rate projections, or body transformation claims.
          Consistent, gentle movement throughout the workday protects joint mobility and mental focus.
        </div>
      </div>

      {!totals.hasData ? (
        /* Empty State: No workout data */
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-700 border border-purple-100 flex items-center justify-center mx-auto shadow-2xs">
            <BarChart2 className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              No Fitness Activity Data Available
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Progress charts and weekly activity trends will automatically populate once you begin completing movement sessions.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/employee/fitness/workouts"
              className="px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-2 shadow-2xs"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Explore Workout Library</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Actual Analytics Dashboard */
        <div className="space-y-8">
          {/* Section 1: Cumulative Activity Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                  <span>Sessions Completed</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mt-2">
                  {totals.completedSessions}
                </div>
              </div>
              <div className="text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span>Total attempts: {totals.totalSessions}</span>
                <span className="font-semibold text-emerald-700">{totals.completionRate}% rate</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                  <span>Recorded Movement Time</span>
                  <Clock className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mt-2">
                  {totals.formattedDuration}
                </div>
              </div>
              <div className="text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-100">
                <span>{totals.totalDurationMinutes} minutes total elapsed</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                  <span>Exercises Logged</span>
                  <Layers className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mt-2">
                  {totals.totalExercisesCompleted}
                </div>
              </div>
              <div className="text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span>Completed movements</span>
                {totals.totalExercisesSkipped > 0 && (
                  <span className="text-amber-600 font-semibold">{totals.totalExercisesSkipped} skipped</span>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                  <span>Sets & Repetitions</span>
                  <Dumbbell className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mt-2">
                  {totals.totalSetsCompleted}
                </div>
              </div>
              <div className="text-[11px] text-slate-500 mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span>Sets verified</span>
                <span className="font-semibold text-slate-700">
                  {totals.totalRepsCompleted > 0 ? `${totals.totalRepsCompleted} reps` : 'Hold sets'}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Weekly Activity Breakdown */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    Weekly Activity Cadence
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Daily workout minutes logged across the current calendar week (Monday to Sunday)
                </p>
              </div>

              {activeWeek && (
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 self-start sm:self-center">
                  {activeWeek.label}
                </span>
              )}
            </div>

            {/* Daily Bar Visualization (Mon - Sun) */}
            {activeWeek ? (
              <div className="space-y-4">
                <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                    const mins = activeWeek.dailyMinutes[day] || 0
                    const sessionCnt = activeWeek.dailySessions[day] || 0
                    const maxDailyMin = Math.max(20, ...Object.values(activeWeek.dailyMinutes))
                    const barHeightPercent = Math.min(100, Math.round((mins / maxDailyMin) * 100))

                    return (
                      <div key={day} className="flex flex-col items-center gap-2">
                        <div className="text-[11px] font-bold text-slate-700">
                          {mins > 0 ? `${mins}m` : '—'}
                        </div>

                        {/* Bar Track */}
                        <div className="w-full max-w-[40px] h-32 bg-slate-100 rounded-2xl flex flex-col justify-end p-1 overflow-hidden">
                          <div
                            className={`w-full rounded-xl transition-all duration-500 ${
                              mins > 0 ? 'bg-purple-600 shadow-2xs' : 'bg-transparent'
                            }`}
                            style={{ height: `${Math.max(mins > 0 ? 15 : 0, barHeightPercent)}%` }}
                          />
                        </div>

                        <span className="text-xs font-semibold text-slate-600">{day}</span>
                        {sessionCnt > 0 && (
                          <span className="text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded-md font-bold">
                            {sessionCnt} sess
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Comparative trend notice */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900">Weekly Insight: </span>
                    {weeklyComparison.message}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                Insufficient data for weekly distribution.
              </div>
            )}
          </div>

          {/* Section 3: Two Columns: Category Breakdown & Frequent Movements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Distribution Card */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-purple-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Category Distribution
                  </h3>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  {categoryDistribution.length} Categories
                </span>
              </div>

              {categoryDistribution.length > 0 ? (
                <div className="space-y-4">
                  {categoryDistribution.map((cat) => {
                    const theme = getCategoryTheme(cat.category)
                    return (
                      <div key={cat.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{cat.category}</span>
                          <span className="text-slate-500 font-medium">
                            {cat.totalMinutes} mins ({cat.percentage}%) • {cat.sessionCount} sessions
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${theme.bg} rounded-full transition-all duration-300`}
                            style={{ width: `${Math.max(5, cat.percentage)}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">
                  No category records available.
                </div>
              )}
            </div>

            {/* Most Frequently Completed Exercises */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Frequently Completed Movements
                  </h3>
                </div>
                <span className="text-xs text-slate-400 font-medium">Top Logged</span>
              </div>

              {frequentExercises.length > 0 ? (
                <div className="space-y-3">
                  {frequentExercises.map((ex, idx) => {
                    const theme = getCategoryTheme(ex.category)
                    return (
                      <div
                        key={ex.exerciseId + idx}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-slate-900">
                              {ex.name}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {ex.category} • {ex.totalSetsDone} sets verified
                            </div>
                          </div>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${theme.pill}`}>
                          {ex.completedCount} {ex.completedCount === 1 ? 'time' : 'times'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">
                  Complete movement sessions to record frequent exercises.
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Monthly Overview & Navigation */}
          {monthlyData.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <h3 className="text-lg font-bold text-slate-900">
                    Monthly Activity Archive
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedMonthIndex((prev) => Math.max(0, prev - 1))}
                    disabled={selectedMonthIndex <= 0}
                    className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none"
                    title="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-700" />
                  </button>

                  <span className="text-xs font-bold text-slate-800 px-2 min-w-[120px] text-center">
                    {activeMonth?.label || 'Select Month'}
                  </span>

                  <button
                    onClick={() => setSelectedMonthIndex((prev) => Math.min(monthlyData.length - 1, prev + 1))}
                    disabled={selectedMonthIndex >= monthlyData.length - 1}
                    className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none"
                    title="Next month"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>
                </div>
              </div>

              {activeMonth && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-bold uppercase">Monthly Sessions</span>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {activeMonth.sessionCount}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {activeMonth.completedCount} completed • {activeMonth.partialCount} partial
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-bold uppercase">Monthly Duration</span>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {formatMinutesFriendly(activeMonth.totalMinutes)}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {activeMonth.totalMinutes} recorded minutes
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 font-bold uppercase">Completion Rate</span>
                    <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                      {activeMonth.sessionCount > 0
                        ? `${Math.round((activeMonth.completedCount / activeMonth.sessionCount) * 100)}%`
                        : '—'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Full routine completions</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section 5: Routine Usage Frequency */}
          {routineUsage.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Workout Routine Engagement
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {routineUsage.map((rt) => (
                  <div key={rt.workoutId} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{rt.category}</span>
                      <h5 className="text-xs font-bold text-slate-900 mt-0.5">{rt.title}</h5>
                    </div>
                    <div className="text-[11px] text-purple-700 font-semibold mt-2">
                      {rt.count} {rt.count === 1 ? 'session' : 'sessions'} logged
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Navigation */}
          <div className="flex items-center justify-between pt-2">
            <Link
              to="/employee/fitness/history"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
            >
              <span>View Full History Records</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/employee/fitness/workouts"
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Start Another Routine</span>
            </Link>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
