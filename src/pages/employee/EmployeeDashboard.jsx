import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  HeartHandshake,
  Utensils,
  Dumbbell,
  Play,
  Bot,
  Camera,
  Calendar,
  Clock,
  ShieldCheck,
  Lock,
  ArrowRight,
  CheckCircle2,
  Circle,
  TrendingUp,
  Info
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import { useCycle } from '../../context/useCycle'
import { useNutrition } from '../../context/useNutrition'
import { useFitness } from '../../context/useFitness'
import { getTodayDateString } from '../../utils/dateUtils'
import { getAllRoutines } from '../../services/exerciseService'

export default function EmployeeDashboard() {
  const navigate = useNavigate()

  // Real context bindings (session-only, private to employee)
  const { profile: cycleProfile, cycleSummary, checkIns } = useCycle()
  const { mealRecords } = useNutrition()
  const { workoutRecords, startWorkoutSession } = useFitness()

  // Date and greeting
  const [currentDate] = useState(() => new Date())
  const todayStr = useMemo(() => getTodayDateString(), [])
  const todayFormatted = useMemo(() => {
    return currentDate.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
  }, [currentDate])

  const greeting = useMemo(() => {
    const hour = currentDate.getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }, [currentDate])

  // Derived real stats
  const todayCheckIn = useMemo(() => {
    return checkIns?.find((c) => c.date === todayStr) || null
  }, [checkIns, todayStr])

  const todayMeals = useMemo(() => {
    const records = mealRecords?.[todayStr] || {}
    const b = records.breakfast || []
    const l = records.lunch || []
    const d = records.dinner || []
    const s = records.snacks || []
    const all = [...b, ...l, ...d, ...s]
    const totalCals = all.reduce((sum, item) => sum + (Number(item.calories) || 0), 0)
    return {
      count: all.length,
      calories: totalCals,
      hasRecords: all.length > 0
    }
  }, [mealRecords, todayStr])

  const fitnessSummary = useMemo(() => {
    const records = workoutRecords || []
    const todaySessions = records.filter((r) => {
      const recDate = r.date || (r.completedAt ? r.completedAt.slice(0, 10) : '')
      return recDate === todayStr
    })
    const totalMinutesToday = todaySessions.reduce((sum, r) => sum + (Number(r.durationMinutes) || 0), 0)
    return {
      totalOverall: records.length,
      todayCount: todaySessions.length,
      todayMinutes: totalMinutesToday,
      latest: records[0] || null
    }
  }, [workoutRecords, todayStr])

  // Quick 1-click start for 5-Min Desk Reset
  const handleQuickDeskReset = () => {
    const routines = getAllRoutines()
    const deskRoutine = routines.find((r) => r.id === 'rt_desk_reset') || routines[0]
    if (deskRoutine) {
      const session = startWorkoutSession(deskRoutine.title, deskRoutine.movements, {
        routineId: deskRoutine.id,
        category: deskRoutine.categories?.[0] || 'Stretching',
        estimatedMinutes: deskRoutine.estimatedMinutes
      })
      if (session?.id) {
        navigate(`/employee/fitness/session/${session.id}`)
      }
    }
  }

  // Quick checklist completion states
  const checklist = [
    {
      id: 'checkin',
      title: 'Daily Wellness Check-In',
      subtitle: todayCheckIn
        ? `Logged (${todayCheckIn.energy || 'Good'} energy)`
        : 'Track your daily energy, focus & comfort',
      done: Boolean(todayCheckIn),
      actionText: todayCheckIn ? 'Review' : 'Check In',
      link: '/employee/cycle/check-in'
    },
    {
      id: 'nutrition',
      title: 'Workday Nutrition Log',
      subtitle: todayMeals.hasRecords
        ? `${todayMeals.count} food items logged (~${todayMeals.calories} kcal)`
        : 'Plan or record breakfast, lunch & snacks',
      done: todayMeals.hasRecords,
      actionText: todayMeals.hasRecords ? 'Add Item' : 'Plan Meal',
      link: '/employee/nutrition/meal-planner'
    },
    {
      id: 'movement',
      title: 'Ergonomic Desk Break',
      subtitle: fitnessSummary.todayCount > 0
        ? `${fitnessSummary.todayCount} session completed (${fitnessSummary.todayMinutes} mins)`
        : '5-minute micro-stretch to relieve neck & back',
      done: fitnessSummary.todayCount > 0,
      actionText: fitnessSummary.todayCount > 0 ? 'Start Another' : 'Start 5-Min',
      onClick: handleQuickDeskReset
    }
  ]

  return (
    <PageContainer>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* 1. Header: Warm Greeting, Date & Privacy Status */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-700 mb-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{todayFormatted}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {greeting}, Welcome back
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Your private dashboard for personal bio-rhythm, nutrition, and workplace movement.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Private & Confidential</span>
              </span>
            </div>
          </div>
        </div>

        {/* 2. One-Touch Quick Action Bar (Top Essentials) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            to="/employee/cycle/check-in"
            className="group bg-white hover:bg-purple-50/50 border border-slate-200/80 hover:border-purple-300 rounded-2xl p-4 transition-all duration-200 shadow-2xs flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-purple-900">
                Daily Check-In
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {todayCheckIn ? 'Update check-in' : 'Log energy & mood'}
              </p>
            </div>
          </Link>

          <Link
            to="/employee/nutrition/meal-planner"
            className="group bg-white hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-300 rounded-2xl p-4 transition-all duration-200 shadow-2xs flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-teal-900">
                Log Meals
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {todayMeals.hasRecords ? `${todayMeals.count} items recorded` : 'Plan meals & snacks'}
              </p>
            </div>
          </Link>

          <button
            onClick={handleQuickDeskReset}
            className="group bg-white hover:bg-indigo-50/50 border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-4 transition-all duration-200 shadow-2xs flex flex-col justify-between text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-indigo-900">
                5-Min Desk Reset
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Start instant stretch
              </p>
            </div>
          </button>

          <Link
            to="/employee/fitness/assistant"
            className="group bg-white hover:bg-rose-50/50 border border-slate-200/80 hover:border-rose-300 rounded-2xl p-4 transition-all duration-200 shadow-2xs flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-rose-900">
                Fitness AI Assistant
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Ask routines & technique
              </p>
            </div>
          </Link>
        </div>

        {/* 3. The 3 Primary Wellness Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card A: Cycle & Bio-Rhythm */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-purple-200 transition-colors">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-purple-50 text-purple-700 rounded-xl">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Cycle & Bio-Rhythm</h2>
                </div>
                <Badge variant="purple" size="sm">
                  {cycleProfile?.isConfigured
                    ? (cycleSummary?.phaseName || 'Active')
                    : 'Confidential'}
                </Badge>
              </div>

              <div className="p-3.5 bg-purple-50/40 rounded-xl border border-purple-100/60 text-xs text-purple-950 space-y-1">
                {cycleProfile?.isConfigured ? (
                  <>
                    <p className="font-semibold">
                      Cycle Day {cycleSummary?.cycleDay || 1} • {cycleSummary?.phaseName || 'Tracking'}
                    </p>
                    <p className="text-purple-800 text-[11px] leading-relaxed">
                      {cycleSummary?.description || 'Your cycle phase is estimated based on your recorded timeline.'}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">Voluntary Cycle Tracking</p>
                    <p className="text-purple-800 text-[11px] leading-relaxed">
                      Optionally configure your cycle timeline to view estimated phase patterns and rhythm guidance.
                    </p>
                  </>
                )}
              </div>

              <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
                <span>Today's Check-in:</span>
                <span className={`font-semibold ${todayCheckIn ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {todayCheckIn ? '✓ Logged' : 'Pending'}
                </span>
              </div>
            </div>

            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
              <Link
                to="/employee/cycle/check-in"
                className="text-purple-700 hover:text-purple-900 transition-colors"
              >
                Log Check-In
              </Link>
              <Link
                to="/employee/cycle"
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
              >
                <span>Cycle Hub</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Card B: Nutrition & Fuel */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-teal-200 transition-colors">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                    <Utensils className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Nutrition & Fuel</h2>
                </div>
                <Badge variant="teal" size="sm">
                  {todayMeals.hasRecords ? `${todayMeals.count} Logged` : 'Ready'}
                </Badge>
              </div>

              <div className="p-3.5 bg-teal-50/40 rounded-xl border border-teal-100/60 text-xs text-teal-950 space-y-1">
                {todayMeals.hasRecords ? (
                  <>
                    <p className="font-semibold">
                      ~{todayMeals.calories} kcal Recorded
                    </p>
                    <p className="text-teal-800 text-[11px] leading-relaxed">
                      {todayMeals.count} meal/snack entries logged for {todayFormatted}.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">No Meals Logged Today</p>
                    <p className="text-teal-800 text-[11px] leading-relaxed">
                      Track breakfast, lunch, dinner, or snacks to view approximate nutritional balance.
                    </p>
                  </>
                )}
              </div>

              <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
                <span>AI Food Scanner:</span>
                <Link
                  to="/employee/nutrition/food-scanner"
                  className="font-semibold text-teal-700 hover:underline flex items-center gap-1"
                >
                  <Camera className="w-3 h-3" />
                  <span>Scan Meal</span>
                </Link>
              </div>
            </div>

            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
              <Link
                to="/employee/nutrition/meal-planner"
                className="text-teal-700 hover:text-teal-900 transition-colors"
              >
                Meal Planner
              </Link>
              <Link
                to="/employee/nutrition"
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
              >
                <span>Nutrition Hub</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Card C: Fitness & Movement */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-indigo-200 transition-colors">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Fitness & Movement</h2>
                </div>
                <Badge variant="indigo" size="sm">
                  {fitnessSummary.totalOverall > 0
                    ? `${fitnessSummary.totalOverall} Sessions`
                    : 'Library Ready'}
                </Badge>
              </div>

              <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-100/60 text-xs text-indigo-950 space-y-1">
                {fitnessSummary.latest ? (
                  <>
                    <p className="font-semibold line-clamp-1">
                      Recent: {fitnessSummary.latest.title}
                    </p>
                    <p className="text-indigo-800 text-[11px] leading-relaxed">
                      {fitnessSummary.latest.durationMinutes}m duration • {fitnessSummary.latest.status === 'completed' ? 'Fully Completed' : 'Partially Completed'}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold">20+ Workplace Exercises</p>
                    <p className="text-indigo-800 text-[11px] leading-relaxed">
                      Stretching, chair squats, yoga flows, and guided desk micro-breaks ready to start.
                    </p>
                  </>
                )}
              </div>

              <div className="text-xs text-slate-500 flex items-center justify-between pt-1">
                <span>Progress Insights:</span>
                <Link
                  to="/employee/fitness/progress"
                  className="font-semibold text-indigo-700 hover:underline flex items-center gap-1"
                >
                  <TrendingUp className="w-3 h-3" />
                  <span>View Trends</span>
                </Link>
              </div>
            </div>

            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
              <Link
                to="/employee/fitness/workouts"
                className="text-indigo-700 hover:text-indigo-900 transition-colors"
              >
                Workout Library
              </Link>
              <Link
                to="/employee/fitness"
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
              >
                <span>Fitness Hub</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* 4. Bottom Row: Today's Action Checklist & Ergonomic Micro-Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Today's Daily Wellness Checklist */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Today's Wellness Checklist</h3>
                <p className="text-xs text-slate-500 mt-0.5">Quick daily actions for sustained workday vitality</p>
              </div>
              <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
                {checklist.filter((i) => i.done).length} / 3 Completed
              </span>
            </div>

            <div className="space-y-3">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50/70 transition-colors gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold truncate ${item.done ? 'text-slate-800' : 'text-slate-900'}`}>
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {item.onClick ? (
                    <button
                      onClick={item.onClick}
                      className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      {item.actionText}
                    </button>
                  ) : (
                    <Link
                      to={item.link}
                      className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors shrink-0"
                    >
                      {item.actionText}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Practical Workplace Ergonomics & Micro-Pacing Guide */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Workplace Micro-Habits</h3>
                <p className="text-xs text-slate-500 mt-0.5">Simple ergonomic resets to prevent workday fatigue</p>
              </div>
              <span className="p-1 rounded-lg text-slate-400">
                <Info className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>The 20-20-20 Eye Strain Reset</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Every 20 minutes of screen work, look at an object 20 feet away for at least 20 seconds to ease ciliary eye muscle tension.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Dumbbell className="w-3.5 h-3.5 text-teal-600" />
                  <span>Neutral Posture Check</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Keep both feet flat on the floor, shoulders relaxed away from ears, and forearms roughly parallel to your desk surface.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Sustained Hydration Rhythm</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Sip water consistently rather than consuming large amounts at once to promote sustained cognitive focus and alertness.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Privacy Reassurance Footnote */}
        <div className="bg-slate-50/80 border border-slate-200/60 rounded-xl p-3.5 text-xs text-slate-500 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              <strong>Zero Persistent Tracking:</strong> Your cycle dates, meals, and fitness logs exist solely in temporary browser memory. Your manager or employer cannot view your personal data.
            </span>
          </div>
          <Link
            to="/employee/cycle/settings"
            className="text-xs font-medium text-slate-600 hover:text-slate-900 shrink-0 hover:underline"
          >
            Privacy Settings
          </Link>
        </div>
      </div>
    </PageContainer>
  )
}
