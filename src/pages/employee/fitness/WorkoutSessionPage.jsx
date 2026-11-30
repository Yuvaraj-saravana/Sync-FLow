/**
 * SYNC FLOW – Interactive Workout Session Page
 * Step 7.3: Interactive Workout Sessions & Real-Time Tracking
 *
 * Full workout execution flow with drift-free timers, set/rep logging,
 * rest intervals, skip actions, exit safety confirmation, and post-session summary.
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  CheckCircle2,
  X,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Layers,
  HelpCircle,
  Plus,
  Minus,
  Monitor,
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import WorkoutSummaryCard from '../../../components/fitness/WorkoutSummaryCard'
import { useFitness } from '../../../context/useFitness'
import { useWorkoutTimer } from '../../../hooks/useWorkoutTimer'
import { formatTimeMMSS } from '../../../services/workoutSessionService'

/**
 * Isolated repetition tracker with clean self-contained state per set
 */
function RepetitionTrackerPanel({
  currentSet,
  currentMovement,
  currentSetIndex,
  onCompleteSet,
}) {
  const [recordedReps, setRecordedReps] = useState(
    () => currentSet?.completedReps ?? currentSet?.targetReps ?? 10
  )

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Reps Completed in This Set
        </span>

        <div className="flex items-center justify-center gap-4 pt-1">
          <button
            onClick={() => setRecordedReps((prev) => Math.max(1, prev - 1))}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 transition-colors shadow-2xs"
            aria-label="Decrease reps"
          >
            <Minus className="w-4 h-4" />
          </button>

          <input
            type="number"
            min="1"
            max="100"
            value={recordedReps}
            onChange={(e) => setRecordedReps(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-20 text-center font-extrabold text-2xl text-slate-900 bg-transparent border-b-2 border-purple-600 focus:outline-hidden"
          />

          <button
            onClick={() => setRecordedReps((prev) => prev + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 transition-colors shadow-2xs"
            aria-label="Increase reps"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Target recommendation: {currentMovement?.targetReps} reps
        </p>
      </div>

      <button
        onClick={() => onCompleteSet(recordedReps)}
        className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-2xs flex items-center justify-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>
          Complete Set {currentSetIndex + 1} of {currentMovement?.totalSets}
        </span>
      </button>
    </div>
  )
}

export default function WorkoutSessionPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()

  const {
    getSession,
    getSessionSummary,
    startSession,
    pauseSession,
    resumeSession,
    updateSessionState,
    completeSet,
    completeExercise,
    skipExercise,
    endWorkoutSession,
  } = useFitness()

  // In-memory session state
  const session = getSession(sessionId)
  const existingSummary = getSessionSummary(sessionId)

  // Local phase: 'exercise' | 'set_rest' | 'exercise_rest'
  const [sessionPhase, setSessionPhase] = useState('exercise')
  const [showExitModal, setShowExitModal] = useState(false)
  const [showSkipModal, setShowSkipModal] = useState(false)
  const [skipReason, setSkipReason] = useState('')

  // Session elapsed time tracking (drift-free)
  const [elapsedSeconds, setElapsedSeconds] = useState(session?.totalElapsedSeconds || 0)
  const lastElapsedTickRef = useRef(null)

  const isSessionActive = session?.status === 'active'
  const isSessionPaused = session?.status === 'paused'

  // Elapsed session timer
  useEffect(() => {
    if (!isSessionActive) {
      lastElapsedTickRef.current = null
      return
    }

    lastElapsedTickRef.current = Date.now()
    const interval = setInterval(() => {
      const now = Date.now()
      if (lastElapsedTickRef.current) {
        const deltaSecs = Math.max(0, Math.round((now - lastElapsedTickRef.current) / 1000))
        if (deltaSecs >= 1) {
          setElapsedSeconds((prev) => {
            const updated = prev + deltaSecs
            updateSessionState(sessionId, { totalElapsedSeconds: updated })
            return updated
          })
          lastElapsedTickRef.current = now
        }
      }
    }, 500)

    return () => {
      clearInterval(interval)
    }
  }, [isSessionActive, sessionId, updateSessionState])

  // Current movement and set pointers
  const currentMovement = useMemo(() => {
    if (!session || !Array.isArray(session.movements)) return null
    return session.movements[session.currentExerciseIndex] || null
  }, [session])

  const currentSet = useMemo(() => {
    if (!currentMovement || !Array.isArray(currentMovement.sets) || !session) return null
    return currentMovement.sets[session.currentSetIndex] || null
  }, [currentMovement, session])

  // Duration timer for timed exercises
  const exerciseDurationTimer = useWorkoutTimer({
    initialSeconds: currentMovement?.targetDurationSeconds || 30,
    isSessionPaused: isSessionPaused || !isSessionActive || sessionPhase !== 'exercise',
  })

  // Rest timer callback
  const handleRestFinished = useCallback(() => {
    if (!session || !currentMovement) return

    if (sessionPhase === 'set_rest') {
      const nextSetIndex = session.currentSetIndex + 1
      updateSessionState(sessionId, {
        currentSetIndex: nextSetIndex,
      })
      setSessionPhase('exercise')
      exerciseDurationTimer.resetTimer(currentMovement.targetDurationSeconds || 30)
    } else if (sessionPhase === 'exercise_rest') {
      const nextExIndex = session.currentExerciseIndex + 1
      if (nextExIndex < session.movements.length) {
        updateSessionState(sessionId, {
          currentExerciseIndex: nextExIndex,
          currentSetIndex: 0,
        })
        setSessionPhase('exercise')
        const nextMovement = session.movements[nextExIndex]
        exerciseDurationTimer.resetTimer(nextMovement?.targetDurationSeconds || 30)
      } else {
        endWorkoutSession(sessionId, { status: 'completed' })
      }
    }
  }, [session, currentMovement, sessionPhase, sessionId, updateSessionState, exerciseDurationTimer, endWorkoutSession])

  // Rest countdown timer for set and exercise transitions
  const restDuration = useMemo(() => {
    if (!currentMovement) return 30
    return Math.max(10, currentMovement.restSeconds || 30)
  }, [currentMovement])

  const restTimer = useWorkoutTimer({
    initialSeconds: restDuration,
    onComplete: handleRestFinished,
    isSessionPaused: isSessionPaused || !isSessionActive || (sessionPhase !== 'set_rest' && sessionPhase !== 'exercise_rest'),
  })

  // Handlers for session lifecycle
  const handleBeginWorkout = () => {
    startSession(sessionId)
    setSessionPhase('exercise')
  }

  const handlePauseResume = () => {
    if (isSessionActive) {
      pauseSession(sessionId)
    } else if (isSessionPaused) {
      resumeSession(sessionId)
    }
  }

  // Handler for completing a set
  const handleCompleteCurrentSet = (recordedReps) => {
    if (!session || !currentMovement) return

    completeSet(
      sessionId,
      session.currentExerciseIndex,
      session.currentSetIndex,
      Number(recordedReps) || currentMovement.targetReps || 10
    )

    const isLastSet = session.currentSetIndex + 1 >= currentMovement.totalSets
    const isLastExercise = session.currentExerciseIndex + 1 >= session.movements.length

    if (!isLastSet) {
      setSessionPhase('set_rest')
      restTimer.resetTimer(currentMovement.restSeconds || 30)
      restTimer.startTimer(currentMovement.restSeconds || 30)
    } else {
      completeExercise(sessionId, session.currentExerciseIndex, {
        durationSpentSeconds: currentMovement.targetDurationSeconds || 0,
      })

      if (!isLastExercise) {
        setSessionPhase('exercise_rest')
        restTimer.resetTimer(currentMovement.restSeconds || 30)
        restTimer.startTimer(currentMovement.restSeconds || 30)
      } else {
        endWorkoutSession(sessionId, { status: 'completed' })
      }
    }
  }

  // Skip rest immediately
  const handleSkipRest = () => {
    restTimer.resetTimer(0)
    handleRestFinished()
  }

  // Previous movement
  const handlePreviousMovement = () => {
    if (!session || session.currentExerciseIndex <= 0) return
    const prevIndex = session.currentExerciseIndex - 1
    updateSessionState(sessionId, {
      currentExerciseIndex: prevIndex,
      currentSetIndex: 0,
    })
    setSessionPhase('exercise')
    const prevMovement = session.movements[prevIndex]
    exerciseDurationTimer.resetTimer(prevMovement?.targetDurationSeconds || 30)
  }

  // Skip exercise
  const handleConfirmSkipExercise = () => {
    if (!session || !currentMovement) return
    skipExercise(sessionId, session.currentExerciseIndex, skipReason || 'Skipped by user')
    setShowSkipModal(false)
    setSkipReason('')

    const isLastExercise = session.currentExerciseIndex + 1 >= session.movements.length
    if (isLastExercise) {
      endWorkoutSession(sessionId, { status: 'partially_completed' })
    } else {
      const nextIndex = session.currentExerciseIndex + 1
      updateSessionState(sessionId, {
        currentExerciseIndex: nextIndex,
        currentSetIndex: 0,
      })
      setSessionPhase('exercise')
      const nextMovement = session.movements[nextIndex]
      exerciseDurationTimer.resetTimer(nextMovement?.targetDurationSeconds || 30)
    }
  }

  // Finish early or exit
  const handleFinishEarly = () => {
    endWorkoutSession(sessionId, { status: 'partially_completed' })
    setShowExitModal(false)
  }

  const handleDiscardAndExit = () => {
    setShowExitModal(false)
    navigate('/employee/fitness/workouts')
  }

  // --- RENDER 1: Session Summary View ---
  if (existingSummary || session?.status === 'completed' || session?.status === 'partially_completed') {
    const summaryData = existingSummary || getSessionSummary(sessionId)
    return (
      <PageContainer
        title="Workout Session Summary"
        subtitle="Review your verified movement performance and logged exercises"
        badge={
          <Badge variant="purple" size="md">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Session Report</span>
          </Badge>
        }
      >
        <FitnessNavigation />
        <WorkoutSummaryCard
          summary={summaryData}
          onRestart={() => {
            updateSessionState(sessionId, {
              currentExerciseIndex: 0,
              currentSetIndex: 0,
              status: 'not_started',
              totalElapsedSeconds: 0,
              endedAt: null,
            })
            setElapsedSeconds(0)
            setSessionPhase('exercise')
          }}
        />
      </PageContainer>
    )
  }

  // --- RENDER 2: Invalid / Unknown Session State ---
  if (!session) {
    return (
      <PageContainer
        title="Workout Session Not Found"
        subtitle="This active session does not exist in memory or has expired."
        badge={
          <Badge variant="neutral" size="md">
            <span>Unknown Session</span>
          </Badge>
        }
      >
        <FitnessNavigation />
        <div className="max-w-xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-4 shadow-xs mt-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            Session &quot;{sessionId}&quot; is Unavailable
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            In accordance with SYNC FLOW session-only privacy boundaries, workout sessions exist in browser memory during your active visit. Please select a routine or movement to start a fresh session.
          </p>
          <div className="pt-2">
            <Link
              to="/employee/fitness/workouts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Workout Library</span>
            </Link>
          </div>
        </div>
      </PageContainer>
    )
  }

  // --- RENDER 3: Pre-start Review State ---
  if (session.status === 'not_started') {
    return (
      <PageContainer
        title={session.title}
        subtitle="Review exercise sequence, equipment requirements, and movement guidance before starting"
        badge={
          <Badge variant="purple" size="md">
            <Play className="w-3.5 h-3.5" />
            <span>Ready to Begin</span>
          </Badge>
        }
      >
        <FitnessNavigation />

        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  {session.categories?.join(', ')}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                  {session.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                <span>{session.movements.length} Movements</span>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed">
                <span className="font-bold">Movement Safety Reminder: </span>
                Always move within your natural comfortable range. Stop immediately if you experience sharp pain, joint pinching, or dizziness. You can pause, skip, or end the session at any time.
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Exercise Sequence ({session.movements.length})
              </h4>
              <div className="space-y-3">
                {session.movements.map((m, idx) => (
                  <div
                    key={m.exerciseId + idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-slate-900">{m.name}</h5>
                        <p className="text-[11px] text-slate-500">
                          {m.totalSets} {m.totalSets === 1 ? 'set' : 'sets'} • {m.prescriptionType === 'reps' ? `${m.targetReps} reps` : `${m.targetDurationSeconds}s hold`} • Gear: {m.equipment}
                        </p>
                      </div>
                    </div>
                    {m.isDeskFriendly && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
                        Desk Friendly
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <Link
                to="/employee/fitness/workouts"
                className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900"
              >
                ← Back to Library
              </Link>

              <button
                onClick={handleBeginWorkout}
                className="px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-2 shadow-2xs"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Begin Workout Session</span>
              </button>
            </div>
          </div>
        </div>
      </PageContainer>
    )
  }

  // --- RENDER 4: Active Workout & Rest Screen ---
  const currentExNumber = session.currentExerciseIndex + 1
  const totalExCount = session.movements.length
  const progressPercent = Math.round((session.currentExerciseIndex / totalExCount) * 100)

  return (
    <PageContainer
      title={session.title}
      subtitle={`Exercise ${currentExNumber} of ${totalExCount} • ${currentMovement?.name}`}
      badge={
        <Badge variant={isSessionPaused ? 'amber' : 'green'} size="md">
          <span className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isSessionPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`} />
            <span>{isSessionPaused ? 'Session Paused' : 'Session Active'}</span>
          </span>
        </Badge>
      }
    >
      <FitnessNavigation />

      {/* Top Bar: Progress, Elapsed Time, Pause & End Session */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-4 sm:p-5 shadow-xs mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm shrink-0">
              {currentExNumber}/{totalExCount}
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Session Progress</div>
              <div className="text-sm font-bold text-slate-900">
                Exercise {currentExNumber} of {totalExCount} ({progressPercent}% Completed)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>Elapsed: {formatTimeMMSS(elapsedSeconds)}</span>
            </div>

            <button
              onClick={handlePauseResume}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                isSessionPaused
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-800'
              }`}
            >
              {isSessionPaused ? <Play className="w-3.5 h-3.5 fill-white" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isSessionPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              onClick={() => setShowExitModal(true)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors"
            >
              End Session
            </button>
          </div>
        </div>

        <div className="w-full h-1.5 bg-slate-100 rounded-full mt-4 overflow-hidden">
          <div
            className="h-full bg-purple-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Execution Arena */}
      {sessionPhase === 'set_rest' || sessionPhase === 'exercise_rest' ? (
        /* --- REST PHASE SCREEN --- */
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs uppercase tracking-wider font-bold text-indigo-300">
              {sessionPhase === 'set_rest' ? 'Set Rest Interval' : 'Transition to Next Movement'}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Catch Your Breath & Reset
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200/80 max-w-md mx-auto mt-1">
              Breathe slowly and loosen your shoulders. Next:{' '}
              <strong className="text-white">
                {sessionPhase === 'set_rest'
                  ? `Set ${session.currentSetIndex + 2} of ${currentMovement?.totalSets}`
                  : session.movements[session.currentExerciseIndex + 1]?.name || 'Finalizing Session'}
              </strong>
            </p>
          </div>

          <div className="py-2">
            <div className="text-5xl sm:text-6xl font-mono font-extrabold text-white tracking-wider">
              {formatTimeMMSS(restTimer.remainingSeconds)}
            </div>
            <div className="text-xs text-indigo-300/80 mt-1">Remaining rest interval</div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleSkipRest}
              className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors inline-flex items-center gap-2 shadow-2xs"
            >
              <span>Skip Rest & Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* --- ACTIVE EXERCISE SCREEN --- */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                      {currentMovement?.category}
                    </span>
                    {currentMovement?.isDeskFriendly && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                        <Monitor className="w-2.5 h-2.5" />
                        Desk Friendly
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {currentMovement?.name}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-purple-700 mt-1">
                    Movement Focus: {currentMovement?.movementFocus}
                  </p>
                </div>

                <div className="text-right text-xs text-slate-500">
                  <div>Gear: <strong className="text-slate-800">{currentMovement?.equipment}</strong></div>
                  <div>Prescription: <strong className="text-slate-800">{currentMovement?.totalSets} sets</strong></div>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">Form Guidance: </span>
                  {currentMovement?.safetyInstructions?.[0] ||
                    'Perform movement smoothly without jerking. Stop immediately if you feel pain or sharp discomfort.'}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Step-by-Step Instructions
                </h4>
                <div className="space-y-3">
                  {currentMovement?.instructions?.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-6 h-6 rounded-full bg-purple-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                        {idx + 1}
                      </span>
                      <div className="pt-0.5">{step}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Set & Rep Tracker Panel */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Set & Repetition Tracker
                </h3>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Set {session.currentSetIndex + 1} of {currentMovement?.totalSets}
                </span>
              </div>

              {currentMovement?.prescriptionType === 'duration' ? (
                <div className="text-center space-y-4 py-2">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
                    <Clock className="w-6 h-6" />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Hold Duration Timer
                    </span>
                    <div className="text-4xl font-mono font-extrabold text-slate-900 mt-1">
                      {formatTimeMMSS(exerciseDurationTimer.remainingSeconds)}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Target: {currentMovement?.targetDurationSeconds}s hold
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-1">
                    {!exerciseDurationTimer.isRunning ? (
                      <button
                        onClick={() => exerciseDurationTimer.startTimer()}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Start Timer</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => exerciseDurationTimer.pauseTimer()}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 transition-colors inline-flex items-center gap-1.5"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Timer</span>
                      </button>
                    )}

                    <button
                      onClick={() => exerciseDurationTimer.resetTimer(currentMovement?.targetDurationSeconds || 30)}
                      className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                      title="Reset Timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <button
                      onClick={() => handleCompleteCurrentSet(currentMovement?.targetReps)}
                      className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-2xs flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        Complete Set {session.currentSetIndex + 1}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <RepetitionTrackerPanel
                  key={`${currentMovement?.exerciseId}_${session.currentSetIndex}`}
                  currentSet={currentSet}
                  currentMovement={currentMovement}
                  currentSetIndex={session.currentSetIndex}
                  onCompleteSet={handleCompleteCurrentSet}
                />
              )}

              {/* Set Progress Pills */}
              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Set Breakdown
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentMovement?.sets?.map((set, sIdx) => {
                    const isDone = set.isCompleted
                    const isCurrent = sIdx === session.currentSetIndex
                    return (
                      <span
                        key={sIdx}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-xl border flex items-center gap-1 ${
                          isDone
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isCurrent
                            ? 'bg-purple-50 text-purple-700 border-purple-300 ring-2 ring-purple-400/20'
                            : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        <span>Set {sIdx + 1}</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Movement Control Actions (Previous, Skip) */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Movement Navigation
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePreviousMovement}
                  disabled={session.currentExerciseIndex <= 0}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center justify-center gap-1.5 border border-slate-200"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  onClick={() => setShowSkipModal(true)}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors inline-flex items-center justify-center gap-1.5 border border-amber-200"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Skip Exercise</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: Exit Confirmation Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <button
                onClick={() => setShowExitModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Exit Active Workout Session?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                You have completed {session.currentExerciseIndex} of {totalExCount} exercises. Choose whether to log your partial progress or discard this session.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleFinishEarly}
                className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors shadow-2xs"
              >
                Finish & Save Partial Progress
              </button>
              <button
                onClick={handleDiscardAndExit}
                className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors"
              >
                Discard & Return to Library
              </button>
              <button
                onClick={() => setShowExitModal(false)}
                className="w-full py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Continue Workout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Skip Exercise Modal */}
      {showSkipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <SkipForward className="w-5 h-5" />
              </div>
              <button
                onClick={() => setShowSkipModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Skip &quot;{currentMovement?.name}&quot;?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                Skipping this movement will move directly to the next exercise. You can optionally record a reason:
              </p>
            </div>

            <div className="space-y-2">
              <select
                value={skipReason}
                onChange={(e) => setSkipReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select reason (optional)...</option>
                <option value="Physical discomfort or stiffness">Physical discomfort or stiffness</option>
                <option value="Equipment / space unavailable">Equipment / space unavailable</option>
                <option value="Time constraint">Time constraint</option>
                <option value="Preferred alternative movement">Preferred alternative movement</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSkipModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSkipExercise}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-colors shadow-2xs"
              >
                Confirm Skip
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
