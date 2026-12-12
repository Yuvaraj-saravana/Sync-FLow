import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  PlusCircle,
  ClipboardList,
  CheckCircle2,
  Briefcase,
  BarChart3,
  MessageSquare,
  Settings,
} from 'lucide-react'

export default function LeaderNavigation() {
  const navTabs = [
    { name: 'Overview', path: '/leader/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Team Roster', path: '/leader/team', icon: Users },
    { name: 'All Tasks', path: '/leader/tasks', icon: CheckSquare, end: true },
    { name: 'Create Task', path: '/leader/tasks/create', icon: PlusCircle },
    { name: 'Assigned', path: '/leader/tasks/assigned', icon: ClipboardList },
    { name: 'Completed', path: '/leader/tasks/completed', icon: CheckCircle2 },
    { name: 'Workload', path: '/leader/workload', icon: Briefcase },
    { name: 'Shared Availability', path: '/leader/shared-insights', icon: BarChart3 },
    { name: 'Messages', path: '/leader/messages', icon: MessageSquare },
    { name: 'Settings', path: '/leader/settings', icon: Settings },
  ]

  return (
    <nav
      aria-label="Team Leader navigation"
      className="bg-white border border-slate-200/80 rounded-2xl p-1.5 shadow-2xs mb-6 overflow-x-auto scrollbar-none"
    >
      <div className="flex items-center gap-1 min-w-max">
        {navTabs.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.end}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-700 text-white shadow-xs shadow-purple-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.name}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
