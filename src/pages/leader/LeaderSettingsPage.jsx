/**
 * SYNC FLOW – Leadership Hub Preferences (Step 10)
 * Route: /leader/settings
 */

import { useState } from 'react'
import { Settings, Save, RotateCcw, CheckCircle2 } from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'

export default function LeaderSettingsPage() {
  const { leaderSettings, saveLeaderSettings, resetLeaderSettings } = useWorkplace()

  const [formState, setFormState] = useState({
    defaultProjectName: leaderSettings.defaultProjectName || 'Core Platform',
    deadlineWarningDays: leaderSettings.deadlineWarningDays ?? 2,
    meetingCadenceNote: leaderSettings.meetingCadenceNote || '',
  })
  const [savedBanner, setSavedBanner] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    saveLeaderSettings({
      defaultProjectName: String(formState.defaultProjectName).trim() || 'Core Platform',
      deadlineWarningDays: Math.max(1, Math.min(14, Number(formState.deadlineWarningDays) || 2)),
      meetingCadenceNote: String(formState.meetingCadenceNote).trim(),
    })
    setSavedBanner(true)
  }

  const handleReset = () => {
    resetLeaderSettings()
    setFormState({
      defaultProjectName: 'Core Platform',
      deadlineWarningDays: 2,
      meetingCadenceNote: 'Async updates preferred before noon',
    })
    setSavedBanner(false)
  }

  return (
    <PageContainer
      title="Leadership Hub Preferences"
      subtitle="Configure default project labels and deadline reminder thresholds for your Team Leader session"
      badge={
        <Badge variant="teal" size="md">
          <Settings className="w-3.5 h-3.5" />
          <span>Leader Preferences</span>
        </Badge>
      }
    >
      <LeaderNavigation />

      <div className="max-w-2xl space-y-5">
        {savedBanner && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Leadership Hub preferences saved for this session.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4">
          <div>
            <label htmlFor="default-project" className="block text-xs font-semibold text-slate-700 mb-1">
              Default Project Name for New Tasks
            </label>
            <input
              id="default-project"
              type="text"
              value={formState.defaultProjectName}
              onChange={(e) => {
                setFormState((p) => ({ ...p, defaultProjectName: e.target.value }))
                setSavedBanner(false)
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="deadline-days" className="block text-xs font-semibold text-slate-700 mb-1">
              Upcoming Deadline Threshold (Days)
            </label>
            <input
              id="deadline-days"
              type="number"
              min={1}
              max={14}
              value={formState.deadlineWarningDays}
              onChange={(e) => {
                setFormState((p) => ({ ...p, deadlineWarningDays: e.target.value }))
                setSavedBanner(false)
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label htmlFor="cadence-note" className="block text-xs font-semibold text-slate-700 mb-1">
              Team Meeting Cadence Note
            </label>
            <textarea
              id="cadence-note"
              rows={2}
              value={formState.meetingCadenceNote}
              onChange={(e) => {
                setFormState((p) => ({ ...p, meetingCadenceNote: e.target.value }))
                setSavedBanner(false)
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      </div>
    </PageContainer>
  )
}
