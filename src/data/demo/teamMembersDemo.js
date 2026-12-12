/**
 * SYNC FLOW – Development-Only Team Member Dataset (Step 10)
 *
 * Clearly isolated demo dataset used solely for frontend Team Leader
 * roster views and task assignment until backend directory integration is built.
 *
 * STRICT PRIVACY BOUNDARY:
 * - Contains workplace role/team metadata only.
 * - Zero personal health, cycle, symptom, nutrition, or fitness data.
 */

export const IS_DEMO_TEAM_DATASET = true

export const CURRENT_DEMO_LEADER = {
  id: 'leader_sarah',
  name: 'Dr. Sarah Jenkins',
  roleTitle: 'VP of Product Engineering',
  team: 'Core Platform',
}

export const CURRENT_DEMO_EMPLOYEE_ID = 'emp_elena'

export const DEMO_TEAM_MEMBERS = [
  {
    id: 'emp_elena',
    name: 'Elena Rostova',
    roleTitle: 'Senior Product Designer',
    team: 'UX Innovation',
    status: 'Active',
    isCurrentEmployeePortalUser: true,
    isDemo: true,
  },
  {
    id: 'emp_marcus',
    name: 'Marcus Chen',
    roleTitle: 'Senior Frontend Engineer',
    team: 'Core Platform',
    status: 'Active',
    isCurrentEmployeePortalUser: false,
    isDemo: true,
  },
  {
    id: 'emp_priya',
    name: 'Priya Nair',
    roleTitle: 'QA & Accessibility Lead',
    team: 'Core Platform',
    status: 'Active',
    isCurrentEmployeePortalUser: false,
    isDemo: true,
  },
  {
    id: 'emp_david',
    name: 'David Kim',
    roleTitle: 'Product Operations Specialist',
    team: 'UX Innovation',
    status: 'Inactive',
    isCurrentEmployeePortalUser: false,
    isDemo: true,
  },
]
