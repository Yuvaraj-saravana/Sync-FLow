/**
 * SYNC FLOW – Workout History Page
 * Step 7.4: Fitness History & Insights
 *
 * Displays actual verified workout session records from FitnessContext.
 * Features search, completion status filtering, date range presets, sorting,
 * expandable exercise-by-exercise detail modal, and verified empty states.
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  History,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Layers,
  Dumbbell,
  Repeat,
  ArrowUpDown,
  RotateCcw,
  X,
  ChevronRight,
  ShieldCheck,
  Play,
  SkipForward,
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import FitnessNavigation from '../../../components/fitness/FitnessNavigation'
import { useFitness } from '../../../context/useFitness'
import {
  searchRecords,
  filterRecordsByStatus,
  filterRecordsByDate,
  sortRecords,
  calculateActivityTotals,
  formatMinutesFriendly,
} from '../../../services/fitnessAnalytics'
import { formatTimeMMSS } from '../../../services/workoutSessionService'

export default function WorkoutHistoryPage() {
  const { workoutRecords } = useFitness()

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'completed' | 'partially_completed'
  const [datePreset, setDatePreset] = useState('all') // 'all' | 'last_7_days' | 'last_30_days' | 'last_90_days'
  const [sortDirection, setSortDirection] = useState('desc') // 'desc' | 'asc'
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState(null)

  // Overall raw totals
  const overallTotals = useMemo(() => {
    return calculateActivityTotals(workoutRecords)
  }, [workoutRecords])

  // Filtered and sorted record list
  const filteredRecords = useMemo(() => {
    let list = workoutRecords || []
    if (searchQuery.trim()) {
      list = searchRecords(list, searchQuery)
    }
    if (statusFilter !== 'all') {
      list = filterRecordsByStatus(list, statusFilter)
    }
    if (datePreset !== 'all') {
      list = filterRecordsByDate(list, { preset: datePreset })
    }
    return sortRecords(list, sortDirection)
  }, [workoutRecords, searchQuery, statusFilter, datePreset, sortDirection])

  const isFilterActive =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    datePreset !== 'all' ||
    sortDirection !== 'desc'

  const handleResetFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setDatePreset('all')
    setSortDirection('desc')
  }

  return (
    <PageContainer
      title="Workout History"
      subtitle="Comprehensive chronological audit of verified movement sessions and exercise records"
      badge={
        <Badge variant="purple" size="md">
          <History className="w-3.5 h-3.5" />
          <span>Session Log</span>
        </Badge>
      }
    >
      <FitnessNavigation />

      {/* Session Memory Notice */}
      <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 sm:p-5 mb-8 flex items-start gap-3.5 shadow-2xs">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-purple-900 leading-relaxed">
          <span className="font-bold">Session-Only Storage: </span>
          In accordance with SYNC FLOW privacy conventions, workout session logs are held in temporary application memory only.
          No workout telemetry or personal fitness records are stored in browser local storage or persistent cloud databases.
        </div>
      </div>

      {/* Overall Top Stats Banner (Only when actual records exist) */}
      {overallTotals.hasData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Layers className="w-3.5 h-3.5 text-purple-600" />
              <span>Total Sessions</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {overallTotals.totalSessions}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {overallTotals.completedSessions} completed • {overallTotals.partiallyCompletedSessions} partial
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Recorded Duration</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {overallTotals.formattedDuration}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {overallTotals.totalDurationMinutes} minutes total
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Exercises Done</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {overallTotals.totalExercisesCompleted}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {overallTotals.totalExercisesSkipped > 0 ? `${overallTotals.totalExercisesSkipped} skipped` : 'Zero skipped'}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <Dumbbell className="w-3.5 h-3.5 text-amber-600" />
              <span>Sets Completed</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {overallTotals.totalSetsCompleted}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {overallTotals.totalRepsCompleted > 0 ? `${overallTotals.totalRepsCompleted} reps recorded` : 'Duration sets'}
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by session name, category, or movement..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Direction Toggle */}
          <button
            onClick={() => setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors inline-flex items-center justify-center gap-2 shrink-0"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-purple-600" />
            <span>{sortDirection === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </button>

          {isFilterActive && (
            <button
              onClick={handleResetFilters}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Filter Pills: Status & Date Preset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Status:
            </span>
            {[
              { label: 'All Statuses', val: 'all' },
              { label: 'Completed', val: 'completed' },
              { label: 'Partially Completed', val: 'partially_completed' },
            ].map((st) => (
              <button
                key={st.val}
                onClick={() => setStatusFilter(st.val)}
                className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
                  statusFilter === st.val
                    ? 'bg-purple-700 text-white font-bold shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Timeframe:
            </span>
            {[
              { label: 'All Time', val: 'all' },
              { label: 'Last 7 Days', val: 'last_7_days' },
              { label: 'Last 30 Days', val: 'last_30_days' },
              { label: 'Last 90 Days', val: 'last_90_days' },
            ].map((dp) => (
              <button
                key={dp.val}
                onClick={() => setDatePreset(dp.val)}
                className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
                  datePreset === dp.val
                    ? 'bg-slate-900 text-white font-bold'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                }`}
              >
                {dp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
          <span>
            Showing <strong className="text-slate-900">{filteredRecords.length}</strong> of{' '}
            <strong className="text-slate-900">{workoutRecords.length}</strong> recorded sessions
          </span>
          {isFilterActive && (
            <span className="text-purple-600 font-semibold">Active filter applied</span>
          )}
        </div>

        {/* Empty State: No sessions recorded at all */}
        {workoutRecords.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 sm:p-14 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-700 border border-purple-100 flex items-center justify-center mx-auto shadow-2xs">
              <History className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">
                No Workout Sessions Recorded Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
                Your workout history will automatically record sessions as you complete or partially complete guided routines and desk mobility movements.
              </p>
            </div>

            <div className="pt-3">
              <Link
                to="/employee/fitness/workouts"
                className="px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-700 hover:bg-purple-800 transition-colors inline-flex items-center gap-2 shadow-2xs"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Browse Workout Library to Begin</span>
              </Link>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          /* Empty State: No search/filter match */
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">
              No Matching Workout Records Found
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No session logs match your active search and filter criteria. Try clearing or expanding your timeframe.
            </p>
            <div className="pt-2">
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          /* Actual Records List */
          <div className="space-y-3.5">
            {filteredRecords.map((record) => {
              const isCompleted = record.status === 'completed'
              const formattedDuration = record.totalElapsedSeconds
                ? formatTimeMMSS(record.totalElapsedSeconds)
                : formatMinutesFriendly(record.durationMinutes)

              return (
                <div
                  key={record.id}
                  className="bg-white border border-slate-200/80 hover:border-purple-300 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 shadow-2xs ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {isCompleted ? 'Completed' : 'Partially Completed'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          {record.category || 'Movement'}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                        {record.title}
                      </h4>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formattedDuration}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-medium">
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          {record.exercisesCompleted || 0} / {record.totalExercises || 1} exercises
                        </span>
                        {record.setsCompleted > 0 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-medium">
                              <Dumbbell className="w-3.5 h-3.5 text-slate-400" />
                              {record.setsCompleted} sets
                            </span>
                          </>
                        )}
                        {record.totalRepsCompleted > 0 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-medium">
                              <Repeat className="w-3.5 h-3.5 text-slate-400" />
                              {record.totalRepsCompleted} reps
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Date & Detailed Session Inspector Action */}
                  <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <div className="text-left md:text-right">
                      <div className="text-xs font-bold text-slate-800">
                        {new Date(record.completedAt || record.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(record.completedAt || record.date).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedRecordForDetail(record)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Detailed Session Inspector Modal */}
      {selectedRecordForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      selectedRecordForDetail.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {selectedRecordForDetail.status === 'completed' ? 'Completed Session' : 'Partially Completed'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(selectedRecordForDetail.completedAt || selectedRecordForDetail.date).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedRecordForDetail.title}
                </h3>
                <p className="text-xs text-purple-700 font-medium">
                  Category: {selectedRecordForDetail.category || 'General'}
                </p>
              </div>

              <button
                onClick={() => setSelectedRecordForDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics Quick Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Duration</span>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedRecordForDetail.totalElapsedSeconds
                    ? formatTimeMMSS(selectedRecordForDetail.totalElapsedSeconds)
                    : formatMinutesFriendly(selectedRecordForDetail.durationMinutes)}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Exercises</span>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedRecordForDetail.exercisesCompleted || 0} / {selectedRecordForDetail.totalExercises || 1}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Sets Done</span>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedRecordForDetail.setsCompleted || 0}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Reps Logged</span>
                <div className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedRecordForDetail.totalRepsCompleted > 0 ? selectedRecordForDetail.totalRepsCompleted : 'N/A'}
                </div>
              </div>
            </div>

            {/* Exercise-by-Exercise Breakdown */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Exercise-by-Exercise Breakdown
              </h4>

              {Array.isArray(selectedRecordForDetail.movements) && selectedRecordForDetail.movements.length > 0 ? (
                <div className="space-y-3">
                  {selectedRecordForDetail.movements.map((movement, idx) => {
                    const isDone = movement.isCompleted
                    const isSkipped = movement.isSkipped
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition-colors ${
                          isDone
                            ? 'bg-emerald-50/40 border-emerald-100'
                            : isSkipped
                            ? 'bg-amber-50/40 border-amber-100'
                            : 'bg-slate-50 border-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                isDone
                                  ? 'bg-emerald-600 text-white'
                                  : isSkipped
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <div>
                              <div className="text-xs sm:text-sm font-bold text-slate-900">
                                {movement.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Category: {movement.category} • {movement.totalSets} {movement.totalSets === 1 ? 'set' : 'sets'}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            {isDone && (
                              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Completed
                              </span>
                            )}
                            {isSkipped && (
                              <span className="text-[11px] font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                                <SkipForward className="w-3 h-3" />
                                Skipped
                              </span>
                            )}
                          </div>
                        </div>

                        {isSkipped && movement.skipReason && (
                          <div className="text-[11px] text-amber-800 mt-2 pl-8">
                            Reason: <em>{movement.skipReason}</em>
                          </div>
                        )}

                        {/* Sets breakdown */}
                        {Array.isArray(movement.sets) && movement.sets.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 pl-8 flex flex-wrap gap-2 text-[11px] text-slate-600">
                            {movement.sets.map((set, sIdx) => (
                              <span
                                key={sIdx}
                                className={`px-2 py-0.5 rounded-md border ${
                                  set.isCompleted
                                    ? 'bg-white text-emerald-800 border-emerald-200'
                                    : 'bg-slate-100 text-slate-400 border-slate-200'
                                }`}
                              >
                                Set {set.setNumber}:{' '}
                                {set.completedReps !== null
                                  ? `${set.completedReps} reps`
                                  : set.isCompleted
                                  ? 'Done'
                                  : 'Incomplete'}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 text-center">
                  Detailed movement breakdown not recorded for this session.
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedRecordForDetail(null)}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
