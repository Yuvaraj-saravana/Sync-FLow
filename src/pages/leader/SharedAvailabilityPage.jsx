/**
 * SYNC FLOW – Employee-Approved Shared Availability Page (Step 10)
 * Route: /leader/shared-insights
 *
 * Displays ONLY workplace availability explicitly consented by employees
 * (`shareWithLeader === true`). Revoking consent immediately hides details.
 * Zero cycle, symptom, nutrition, fitness, or private health records.
 */

import {
  BarChart3,
  Lock,
  ShieldCheck,
  Clock,
  MessageSquare,
  Calendar,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'

export default function SharedAvailabilityPage() {
  const { sharedAvailabilityList } = useWorkplace()

  return (
    <PageContainer
      title="Shared Workplace Availability"
      subtitle="View employee-approved working hours and focus blocks; unshared preferences remain strictly hidden"
      badge={
        <Badge variant="teal" size="md">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Consent-Gated</span>
        </Badge>
      }
    >
      <LeaderNavigation />

      <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-purple-950">
        <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Strict Employee Consent Firewall:</strong> Availability sharing is disabled by default. Only employees who explicitly enable sharing in their Workplace Preferences appear below. Cycle, wellness, nutrition, and fitness data are never accessible to Team Leaders.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sharedAvailabilityList.map((entry) => (
          <div
            key={entry.memberId}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">{entry.name}</h2>
                  {entry.isDemo && <Badge variant="amber" size="sm">Demo Data</Badge>}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {entry.roleTitle} • {entry.team}
                </p>
              </div>
              <Badge variant={entry.isShared ? 'sage' : 'slate'} size="sm">
                {entry.isShared ? 'Consented' : 'Private'}
              </Badge>
            </div>

            {!entry.isShared || !entry.sharedData ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center gap-2.5 text-xs text-slate-500">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{entry.message}</span>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    <strong>Working Hours:</strong> {entry.sharedData.workingHoursStart} – {entry.sharedData.workingHoursEnd}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>
                    <strong>Meeting Preference:</strong> {entry.sharedData.meetingAvailability}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    <strong>Communication:</strong> {entry.sharedData.communicationMethod}
                  </span>
                </div>

                {entry.sharedData.focusPeriods?.length > 0 && (
                  <div className="pt-1">
                    <p className="font-semibold text-slate-600 mb-1.5">Preferred Focus Periods:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {entry.sharedData.focusPeriods.map((fp) => (
                        <Badge key={fp} variant="purple" size="sm">{fp}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {entry.sharedData.availabilityNotes && (
                  <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-100 text-teal-950">
                    <p className="font-semibold mb-0.5">Employee Availability Note:</p>
                    <p className="text-[11px] leading-relaxed">{entry.sharedData.availabilityNotes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </PageContainer>
  )
}
