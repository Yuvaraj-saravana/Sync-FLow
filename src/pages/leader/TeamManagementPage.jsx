/**
 * SYNC FLOW – Team Management Page (Step 10)
 * Route: /leader/team
 *
 * Uses isolated development-only team dataset (`DEMO_TEAM_MEMBERS`) clearly labelled as demo data,
 * combined with real session task counts from WorkplaceContext.
 * Zero health, cycle, symptom, nutrition, or fitness data.
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Search,
  Info,
  PlusCircle,
  CheckSquare,
  ChevronRight,
  X,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'

export default function TeamManagementPage() {
  const { teamMembers, teamWorkload, teamTasks } = useWorkplace()

  const [searchQuery, setSearchQuery] = useState('')
  const [teamFilter, setTeamFilter] = useState('All')
  const [selectedMemberId, setSelectedMemberId] = useState(null)

  const uniqueTeams = useMemo(
    () => ['All', ...Array.from(new Set(teamMembers.map((m) => m.team)))],
    [teamMembers]
  )

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return teamWorkload.filter((member) => {
      if (teamFilter !== 'All' && member.team !== teamFilter) return false
      if (q) {
        const hay = `${member.name} ${member.roleTitle} ${member.team}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [teamWorkload, searchQuery, teamFilter])

  const selectedMember = useMemo(
    () => teamWorkload.find((m) => m.memberId === selectedMemberId) || null,
    [teamWorkload, selectedMemberId]
  )

  const selectedMemberTasks = useMemo(() => {
    if (!selectedMemberId) return []
    return teamTasks.filter((t) => t.assignedToId === selectedMemberId)
  }, [teamTasks, selectedMemberId])

  return (
    <PageContainer
      title="Team Members & Roster"
      subtitle="View team roles, active status, and real task counts without accessing private wellness data"
      badge={
        <Badge variant="teal" size="md">
          <Users className="w-3.5 h-3.5" />
          <span>Demo Team Roster</span>
        </Badge>
      }
      actions={
        <Link
          to="/leader/tasks/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Assign Task</span>
        </Link>
      }
    >
      <LeaderNavigation />

      {/* Explicit Demo Dataset Label */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Development-Only Team Dataset:</strong> This roster uses an isolated demo employee dataset for frontend task assignment testing until backend directory sync is connected. No personal health or wellness information is stored or visible.
        </p>
      </div>

      {/* Search & Team Filter */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by employee name, role, or team..."
            aria-label="Search team members"
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
          aria-label="Filter by team"
          className="px-3.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
        >
          {uniqueTeams.map((tm) => (
            <option key={tm} value={tm}>{tm === 'All' ? 'All Teams' : tm}</option>
          ))}
        </select>
      </div>

      {/* Member Cards */}
      {filteredRoster.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-sm text-slate-500">
          No team members match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRoster.map((member) => (
            <div
              key={member.memberId}
              onClick={() => setSelectedMemberId(member.memberId)}
              className="bg-white border border-slate-200/80 hover:border-purple-300 rounded-2xl p-5 shadow-2xs cursor-pointer transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
                    <Badge variant="amber" size="sm">Demo Data</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {member.roleTitle} • {member.team}
                  </p>
                </div>
                <Badge variant={member.status === 'Active' ? 'sage' : 'slate'} size="sm">
                  {member.status}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center text-xs">
                <div className="p-2 rounded-xl bg-slate-50">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Assigned</p>
                  <p className="text-sm font-extrabold text-slate-900">{member.totalTasks}</p>
                </div>
                <div className="p-2 rounded-xl bg-purple-50/50">
                  <p className="text-[10px] text-purple-600 uppercase font-semibold">Pending</p>
                  <p className="text-sm font-extrabold text-purple-800">{member.pendingTasks}</p>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50/50">
                  <p className="text-[10px] text-emerald-600 uppercase font-semibold">Completed</p>
                  <p className="text-sm font-extrabold text-emerald-800">{member.completedTasks}</p>
                </div>
              </div>

              <div className="flex items-center justify-end text-xs font-semibold text-purple-700">
                <span>View Member Tasks</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Employee Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{selectedMember.name}</h2>
                  <Badge variant="amber" size="sm">Demo Data</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {selectedMember.roleTitle} • {selectedMember.team} ({selectedMember.status})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Assigned Tasks ({selectedMemberTasks.length})
              </h3>
              {selectedMemberTasks.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-50 text-center space-y-2">
                  <CheckSquare className="w-5 h-5 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500">No tasks assigned to {selectedMember.name} in this session.</p>
                </div>
              ) : (
                selectedMemberTasks.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{t.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.priority} Priority • Due {t.dueDate}
                      </p>
                    </div>
                    <Badge variant={t.status === 'Completed' ? 'sage' : 'purple'} size="sm">
                      {t.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Link
                to="/leader/tasks/create"
                className="px-4 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl"
              >
                Assign New Task
              </Link>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
