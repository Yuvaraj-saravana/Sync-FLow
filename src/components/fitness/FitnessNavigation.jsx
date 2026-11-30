import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  Dumbbell,
  TrendingUp,
  History,
  Sparkles
} from 'lucide-react'

export default function FitnessNavigation() {
  const navTabs = [
    {
      name: 'Overview',
      path: '/employee/fitness',
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: 'Fitness Profile',
      path: '/employee/fitness/profile',
      icon: User,
    },
    {
      name: 'Workout Library',
      path: '/employee/fitness/workouts',
      icon: Dumbbell,
    },
    {
      name: 'Progress & Trends',
      path: '/employee/fitness/progress',
      icon: TrendingUp,
    },
    {
      name: 'Workout History',
      path: '/employee/fitness/history',
      icon: History,
    },
    {
      name: 'Fitness Assistant',
      path: '/employee/fitness/assistant',
      icon: Sparkles,
    },
  ]

  return (
    <nav
      aria-label="Fitness navigation"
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
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-700 text-white shadow-xs shadow-purple-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.name}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
