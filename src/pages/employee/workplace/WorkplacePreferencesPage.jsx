/**
 * SYNC FLOW – Employee Workplace Preferences Page (Step 9)
 * Route: /employee/settings
 *
 * Allows employees to voluntarily configure working hours, focus periods,
 * meeting availability, communication method, workload preferences, and explicit
 * Team Leader availability sharing consent.
 *
 * Strictly excludes cycle, symptom, nutrition, or fitness data.
 */

import { useState } from 'react'
import {
  Settings,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Save,
  Lock,
} from 'lucide-react'
import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import WorkplaceNavigation from '../../../components/workplace/WorkplaceNavigation'
import { useWorkplace } from '../../../context/useWorkplace'
import {
  FOCUS_PERIOD_OPTIONS,
  MEETING_AVAILABILITY_OPTIONS,
  COMMUNICATION_METHODS,
  WORKLOAD_PREFERENCES,
} from '../../../services/workplaceValidation'

export default function WorkplacePreferencesPage() {
  const {
    availabilityPreferences,
    saveAvailabilityPreferences,
    resetAvailabilityPreferences,
  } = useWorkplace()

  const [formState, setFormState] = useState(() => ({
    workingHoursStart: availabilityPreferences.workingHoursStart || '09:00',
    workingHoursEnd: availabilityPreferences.workingHoursEnd || '17:30',
    focusPeriods: availabilityPreferences.focusPeriods || [],
    meetingAvailability: availabilityPreferences.meetingAvailability || 'Open to meetings',
    communicationMethod: availabilityPreferences.communicationMethod || 'Async Chat',
    workloadPreference: availabilityPreferences.workloadPreference || 'Balanced steady pace',
    availabilityNotes: availabilityPreferences.availabilityNotes || '',
    shareWithLeader: Boolean(availabilityPreferences.shareWithLeader),
  }))

  const [errors, setErrors] = useState({})
  const [savedBanner, setSavedBanner] = useState(false)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  const handleToggleFocusPeriod = (period) => {
    setFormState((prev) => {
      const exists = prev.focusPeriods.includes(period)
      return {
        ...prev,
        focusPeriods: exists
          ? prev.focusPeriods.filter((p) => p !== period)
          : [...prev.focusPeriods, period],
      }
    })
    setSavedBanner(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSavedBanner(false)

    const res = saveAvailabilityPreferences(formState)
    if (!res.success) {
      setErrors(res.errors || {})
      return
    }

    setErrors({})
    setSavedBanner(true)
  }

  const handleConfirmReset = () => {
    resetAvailabilityPreferences()
    setFormState({
      workingHoursStart: '09:00',
      workingHoursEnd: '17:30',
      focusPeriods: [],
      meetingAvailability: 'Open to meetings',
      communicationMethod: 'Async Chat',
      workloadPreference: 'Balanced steady pace',
      availabilityNotes: '',
      shareWithLeader: false,
    })
    setErrors({})
    setSavedBanner(false)
    setConfirmResetOpen(false)
  }

  return (
    <PageContainer
      title="Workplace Availability & Preferences"
      subtitle="Manage your preferred working hours, deep focus blocks, and explicit availability sharing consent"
      badge={
        <Badge variant="purple" size="md">
          <Settings className="w-3.5 h-3.5" />
          <span>Employee-Controlled</span>
        </Badge>
      }
    >
      <WorkplaceNavigation />

      <div className="max-w-3xl space-y-6">
        {/* Privacy & Boundary Notice */}
        <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-purple-950">
          <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p>
              <strong>Explicit Consent &amp; Strict Separation:</strong> You control what workplace availability preferences you set here. Only preferences where you explicitly enable sharing may be surfaced to authorised Team Leaders in future workplace views.
            </p>
            <p className="text-purple-800">
              This page never collects cycle dates, symptoms, nutrition logs, or fitness data. All settings are session-only.
            </p>
          </div>
        </div>

        {savedBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-emerald-900 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Workplace availability preferences updated for this session.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-6">
          {/* Working Hours */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <span>Preferred Working Hours</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="work-start" className="block text-xs font-semibold text-slate-700 mb-1">
                  Start Time
                </label>
                <input
                  id="work-start"
                  type="time"
                  value={formState.workingHoursStart}
                  onChange={(e) => {
                    setFormState((p) => ({ ...p, workingHoursStart: e.target.value }))
                    setSavedBanner(false)
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.workingHoursStart && (
                  <p className="text-xs text-rose-600 mt-1">{errors.workingHoursStart}</p>
                )}
              </div>

              <div>
                <label htmlFor="work-end" className="block text-xs font-semibold text-slate-700 mb-1">
                  End Time
                </label>
                <input
                  id="work-end"
                  type="time"
                  value={formState.workingHoursEnd}
                  onChange={(e) => {
                    setFormState((p) => ({ ...p, workingHoursEnd: e.target.value }))
                    setSavedBanner(false)
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.workingHoursEnd && (
                  <p className="text-xs text-rose-600 mt-1">{errors.workingHoursEnd}</p>
                )}
              </div>
            </div>
          </div>

          {/* Focus Periods */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-slate-700">
              Preferred Deep Focus Periods (Optional)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FOCUS_PERIOD_OPTIONS.map((period) => {
                const selected = formState.focusPeriods.includes(period)
                return (
                  <button
                    key={period}
                    type="button"
                    onClick={() => handleToggleFocusPeriod(period)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-purple-50 border-purple-400 text-purple-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {selected ? '✓ ' : ''}{period}
                  </button>
                )
              })}
            </div>
            {errors.focusPeriods && (
              <p className="text-xs text-rose-600">{errors.focusPeriods}</p>
            )}
          </div>

          {/* Meeting, Communication, Workload */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="meeting-pref" className="block text-xs font-semibold text-slate-700 mb-1">
                Meeting Availability
              </label>
              <select
                id="meeting-pref"
                value={formState.meetingAvailability}
                onChange={(e) => {
                  setFormState((p) => ({ ...p, meetingAvailability: e.target.value }))
                  setSavedBanner(false)
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {MEETING_AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="comm-method" className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Communication
              </label>
              <select
                id="comm-method"
                value={formState.communicationMethod}
                onChange={(e) => {
                  setFormState((p) => ({ ...p, communicationMethod: e.target.value }))
                  setSavedBanner(false)
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {COMMUNICATION_METHODS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="workload-pref" className="block text-xs font-semibold text-slate-700 mb-1">
                Workload Preference (Optional)
              </label>
              <select
                id="workload-pref"
                value={formState.workloadPreference}
                onChange={(e) => {
                  setFormState((p) => ({ ...p, workloadPreference: e.target.value }))
                  setSavedBanner(false)
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {WORKLOAD_PREFERENCES.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Availability Notes */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="availability-notes" className="text-xs font-semibold text-slate-700">
                Optional Availability Notes
              </label>
              <span className="text-[11px] text-slate-400">
                {formState.availabilityNotes.length} / 500
              </span>
            </div>
            <textarea
              id="availability-notes"
              rows={2}
              maxLength={500}
              value={formState.availabilityNotes}
              onChange={(e) => {
                setFormState((p) => ({ ...p, availabilityNotes: e.target.value }))
                setSavedBanner(false)
              }}
              placeholder="E.g., Prefer asynchronous standups on Tuesdays or uninterrupted focus blocks before noon..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.availabilityNotes && (
              <p className="text-xs text-rose-600 mt-1">{errors.availabilityNotes}</p>
            )}
          </div>

          {/* Explicit Sharing Consent Section */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.shareWithLeader}
                onChange={(e) => {
                  setFormState((p) => ({ ...p, shareWithLeader: e.target.checked }))
                  setSavedBanner(false)
                }}
                className="mt-0.5 w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-slate-300"
              />
              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-purple-600" />
                  <span>Explicitly Share Workplace Availability with Team Leader</span>
                </span>
                <p className="text-slate-600 leading-relaxed">
                  When enabled, only your workplace working hours, focus periods, and meeting preferences may be visible to authorised Team Leaders. Personal wellness, cycle, nutrition, and fitness data are never shared.
                </p>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Preferences</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors shadow-2xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      </div>

      {/* Confirmation Dialog for Reset */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 text-amber-800">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Reset Workplace Preferences?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This will restore your working hours, focus periods, meeting availability, and sharing consent back to their default unconfigured state.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
