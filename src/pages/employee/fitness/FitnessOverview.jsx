import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ShieldCheck,
  User,
  Sparkles,
  ArrowRight,
  Dumbbell,
  Clock,
  TrendingUp,
  History,
  Info,
  CheckCircle2,
  Play
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import { getRoutineById, getExerciseById } from '../../../services/exerciseService'

export default function FitnessOverview() {
  const navigate = useNavigate()
  const { profile, activitySummary, createWorkoutSession, workoutRecords } = useFitness()
  const latestWorkout = workoutRecords?.[0] || null

  const handleStartQuickDeskReset = () => {
    const routine = getRoutineById('rt_desk_reset')
    if (!routine) return
    const movementsWithRef = (routine.movements || []).map((m) => ({
      ...m,
      exerciseRef: getExerciseById(m.exerciseId),
    }))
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

  // Movement categories preview cards
  const workoutCategories = [
    {
      title: 'Desk & Posture Resets',
      category: 'Stretching',
      duration: '10–15 min',
      level: 'All Levels',
      description: 'Quick micro-movements targeting cervical spine, shoulders, and hips to counter sedentary desk fatigue.',
      icon: Clock,
    },
    {
      title: 'Mindful Yoga & Flow',
      category: 'Yoga',
      duration: '15–30 min',
      level: 'Beginner to Intermediate',
      description: 'Breath-synchronized flows designed to calm the nervous system and enhance joint mobility.',
      icon: Sparkles,
    },
    {
      title: 'Cardiovascular Vitality',
      category: 'Cardio',
      duration: '20–30 min',
      level: 'All Levels',
      description: 'Low-impact rhythmic movement to boost circulation, heart health, and afternoon mental alertness.',
      icon: Activity,
    },
    {
      title: 'Functional Strength & Core',
      category: 'Strength',
      duration: '20–45 min',
      level: 'Intermediate to Advanced',
      description: 'Bodyweight or light-resistance strength building to support lumbar stability and posture resilience.',
      icon: Dumbbell,
    },
  ]

  return (
    <PageContainer
      title="Fitness & Movement Hub"
      subtitle="Sustainable workplace ergonomics, restorative mobility routines, and self-paced strength conditioning"
      badge={
        <Badge variant="purple" size="md">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
          <span>Private to Employee</span>
        </Badge>
      }
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleStartQuickDeskReset}
            className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-3.5 py-1.5 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Play className="w-3.5 h-3.5 fill-purple-700" />
            <span>5-Min Desk Reset</span>
          </button>
          <Link
            to="/employee/fitness/profile"
            className="text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 px-3.5 py-1.5 rounded-xl shadow-xs transition-colors inline-flex items-center gap-1.5"
          >
            <User className="w-3.5 h-3.5" />
            <span>{profile.isConfigured ? 'Edit Fitness Profile' : 'Configure Profile'}</span>
          </Link>
        </div>
      }
    >
      <FitnessNavigation />

      <div className="space-y-6">
        {/* Row 1: Profile Status Banner */}
        {!profile.isConfigured ? (
          <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200/80 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Fitness Profile Pending Configuration</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-white px-2 py-0.5 rounded-full border border-purple-200">
                    Setup Recommended
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 max-w-xl leading-relaxed">
                  Tailor workout session durations, environment preferences, and movement categories to your personal schedule and physical comfort.
                </p>
              </div>
            </div>

            <Link
              to="/employee/fitness/profile"
              className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 shadow-xs"
            >
              <span>Set Up Preferences</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">Fitness Profile Active</span>
                  <Badge variant="sage" size="sm">
                    {profile.completionPercentage}% Configured
                  </Badge>
                </div>
                <p className="text-slate-500 mt-0.5">
                  Goal: <strong className="text-slate-700">{profile.primaryGoal || 'General Fitness'}</strong> · Level: <strong className="text-slate-700">{profile.experienceLevel || 'Self-paced'}</strong> · Target: <strong className="text-slate-700">{profile.preferredDurationMinutes ? `${profile.preferredDurationMinutes} min` : 'Flexible'}</strong>
                </p>
              </div>
            </div>

            <Link
              to="/employee/fitness/profile"
              className="text-xs font-semibold text-purple-700 hover:text-purple-800 hover:underline shrink-0"
            >
              Update Preferences →
            </Link>
          </div>
        )}

        {/* Row 2: Activity Summary & Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Completed Workouts (Real Session Log) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-100">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Weekly Movement</h3>
                    <p className="text-[11px] text-slate-400">Actual Session Records</p>
                  </div>
                </div>
                <Badge variant={activitySummary.hasRecords ? 'purple' : 'slate'} size="sm">
                  {activitySummary.hasRecords ? `${activitySummary.totalWorkouts} Done` : 'No Records'}
                </Badge>
              </div>

              {latestWorkout ? (
                <div className="py-4 space-y-3">
                  <div className="text-center">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {workoutRecords.length}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">sessions logged</span>
                    <p className="text-xs text-slate-400">
                      Total: {activitySummary.totalMinutes} active minutes
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 text-left">
                    <div className="flex items-center justify-between text-[10px] font-bold text-purple-700 uppercase">
                      <span>Latest Workout</span>
                      <span>{new Date(latestWorkout.completedAt || latestWorkout.date).toLocaleDateString()}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                      {latestWorkout.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {latestWorkout.durationMinutes}m • {latestWorkout.status === 'completed' ? 'Completed' : 'Partially Completed'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-700">No Sessions Recorded</h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Start a 5-minute desk reset or browse routines to record your first movement session.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <Link to="/employee/fitness/history" className="font-bold text-purple-700 hover:text-purple-900">
                View History →
              </Link>
              <Link to="/employee/fitness/progress" className="font-semibold text-slate-500 hover:text-slate-800">
                View Insights →
              </Link>
            </div>
          </div>

          {/* Card 2: Preferred Routine Targets */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Routine Targets</h3>
                    <p className="text-[11px] text-slate-400">Duration & Days</p>
                  </div>
                </div>
                <Badge variant={profile.isConfigured ? 'teal' : 'slate'} size="sm">
                  {profile.isConfigured ? 'Personalized' : 'Default'}
                </Badge>
              </div>

              <div className="py-5 space-y-3 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Session Length:</span>
                  <strong className="text-slate-800">
                    {profile.preferredDurationMinutes ? `${profile.preferredDurationMinutes} minutes` : 'Flexible (15–30 min)'}
                  </strong>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Environment:</span>
                  <strong className="text-slate-800">
                    {profile.preferredEnvironment || 'Any Environment'}
                  </strong>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500">Equipment:</span>
                  <strong className="text-slate-800">
                    {profile.equipmentAvailability || 'No Equipment Needed'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Pacing & Ergonomics</span>
              <span>Self-Reported</span>
            </div>
          </div>

          {/* Card 3: Vitality & Ergonomics Guidance */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-100">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Workplace Vitality</h3>
                    <p className="text-[11px] text-slate-400">Sustainable Habit Loop</p>
                  </div>
                </div>
                <Badge variant="amber" size="sm">
                  Wellness Cue
                </Badge>
              </div>

              <div className="py-5 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  "Gentle, consistent movement throughout the workday protects joint health and sharpens cognitive focus far better than sporadic high-intensity strain."
                </p>
                <p className="text-[11px] text-slate-400">
                  Aim for a 10-minute posture reset between intensive focus blocks.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Non-Diagnostic</span>
              <span>Wellness Practice</span>
            </div>
          </div>
        </div>

        {/* Row 3: Movement Categories Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Workplace Movement Categories</h3>
              <p className="text-xs text-slate-500 mt-0.5">Explore curated routines designed for desk workers</p>
            </div>
            <Link
              to="/employee/fitness/workouts"
              className="text-xs font-semibold text-purple-700 hover:text-purple-800 hover:underline inline-flex items-center gap-1"
            >
              <span>Explore Library</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workoutCategories.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-purple-300 transition-all text-left"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {item.duration}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.category}</span>
                    <span>{item.level}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Row 4: Navigation Entry Points to Workouts, Progress, History & Assistant */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/employee/fitness/workouts"
            className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-purple-300 hover:shadow-xs transition-all flex flex-col justify-between group text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-purple-50 text-purple-700 group-hover:scale-105 transition-transform">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                  Library
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                Workout Library & Routines
              </h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Browse guided ergonomic desk resets, yoga flows, and strength conditioning tailored to your preferences.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-700">
              <span>View Library</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/employee/fitness/progress"
            className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-300 hover:shadow-xs transition-all flex flex-col justify-between group text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-teal-50 text-teal-700 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Insights
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                Fitness Progress & Consistency
              </h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Track personal movement frequency, active minutes, and milestone reflections over time.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-700">
              <span>View Progress</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/employee/fitness/history"
            className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-300 hover:shadow-xs transition-all flex flex-col justify-between group text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 group-hover:scale-105 transition-transform">
                  <History className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  Logs
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                Workout History & Logs
              </h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Chronological log of completed sessions, exercises performed, sets, and verified repetitions.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-800">
              <span>Open History</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/employee/fitness/assistant"
            className="p-6 rounded-2xl bg-gradient-to-br from-purple-900 to-indigo-900 text-white hover:shadow-md transition-all flex flex-col justify-between group text-left relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-white/10 text-white group-hover:scale-105 transition-transform border border-white/10">
                  <Sparkles className="w-6 h-6 text-purple-300" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-200 bg-white/10 px-2 py-0.5 rounded-full border border-white/20">
                  Step 7.5
                </span>
              </div>
              <h4 className="text-base font-bold text-white group-hover:text-purple-200 transition-colors">
                Fitness AI Assistant
              </h4>
              <p className="text-xs text-purple-200/80 mt-1.5 leading-relaxed">
                Ask questions, discover desk-friendly routines, and receive personalized movement recommendations.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-purple-200 group-hover:text-white">
              <span>Chat with Assistant</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Row 5: Safety Policy & Data Boundaries */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-3">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Movement Safety Notice & Confidentiality Policy:
            </p>
            <p className="leading-relaxed text-slate-500">
              All fitness preferences, movement logs, and exercise selections remain completely private to your employee account. Team Leaders and Administrators have zero visibility into your workout habits or physical attributes. Fitness suggestions are intended for general wellbeing and desk ergonomics; they do not constitute medical rehabilitation or clinical physical therapy. Stop exercising immediately if you experience pain, dizziness, or chest discomfort.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
