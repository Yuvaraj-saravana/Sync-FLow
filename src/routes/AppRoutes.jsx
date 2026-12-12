import { Routes, Route, Navigate } from 'react-router-dom'
import {
  ShieldCheck,
  Users,
  Briefcase,
  BarChart3,
  UserCheck,
  ShieldAlert,
  Sliders,
  UserCog,
  LayoutDashboard
} from 'lucide-react'

import MainLayout from '../components/layout/MainLayout'
import PlaceholderPage from '../components/common/PlaceholderPage'

// Public Pages
import LandingPage from '../pages/public/LandingPage'
import LoginPage from '../pages/public/LoginPage'
import RegisterPage from '../pages/public/RegisterPage'

// Employee Pages
import EmployeeDashboard from '../pages/employee/EmployeeDashboard'

// Cycle & Wellness AI Module Pages
import { CycleProvider } from '../context/CycleContext'
import CycleOverview from '../pages/employee/cycle/CycleOverview'
import CycleAssistantPage from '../pages/employee/cycle/CycleAssistantPage'
import CycleCalendar from '../pages/employee/cycle/CycleCalendar'
import WellnessCheckIn from '../pages/employee/cycle/WellnessCheckIn'
import CycleHistory from '../pages/employee/cycle/CycleHistory'
import CycleInsights from '../pages/employee/cycle/CycleInsights'
import CycleSettings from '../pages/employee/cycle/CycleSettings'

// Nutrition AI Module Pages
import { NutritionProvider } from '../context/NutritionContext'
import NutritionOverview from '../pages/employee/nutrition/NutritionOverview'
import NutritionProfile from '../pages/employee/nutrition/NutritionProfile'
import MealPlannerPage from '../pages/employee/nutrition/MealPlannerPage'
import NutritionHistoryPage from '../pages/employee/nutrition/NutritionHistoryPage'
import FoodScannerPage from '../pages/employee/nutrition/FoodScannerPage'

// Fitness AI Module Pages
import { FitnessProvider } from '../context/FitnessContext'
import FitnessOverview from '../pages/employee/fitness/FitnessOverview'
import FitnessProfile from '../pages/employee/fitness/FitnessProfile'
import WorkoutLibraryPage from '../pages/employee/fitness/WorkoutLibraryPage'
import ExerciseDetailPage from '../pages/employee/fitness/ExerciseDetailPage'
import WorkoutSessionPage from '../pages/employee/fitness/WorkoutSessionPage'
import WorkoutHistoryPage from '../pages/employee/fitness/WorkoutHistoryPage'
import FitnessProgressPage from '../pages/employee/fitness/FitnessProgressPage'
import FitnessAssistantPage from '../pages/employee/fitness/FitnessAssistantPage'

// Mobility AI Module Pages
import MobilityAssistantPage from '../pages/employee/mobility/MobilityAssistantPage'

// Workplace AI Module Pages (Step 9)
import { WorkplaceProvider } from '../context/WorkplaceContext'
import MyTasksPage from '../pages/employee/workplace/MyTasksPage'
import WorkplaceCalendarPage from '../pages/employee/workplace/WorkplaceCalendarPage'
import WorkplaceInsightsPage from '../pages/employee/workplace/WorkplaceInsightsPage'
import WorkplacePreferencesPage from '../pages/employee/workplace/WorkplacePreferencesPage'

// Team Leader Hub Pages (Step 10)
import LeaderDashboardPage from '../pages/leader/LeaderDashboardPage'
import TeamManagementPage from '../pages/leader/TeamManagementPage'
import LeaderTasksListPage from '../pages/leader/LeaderTasksListPage'
import CreateTaskPage from '../pages/leader/CreateTaskPage'
import LeaderWorkloadPage from '../pages/leader/LeaderWorkloadPage'
import SharedAvailabilityPage from '../pages/leader/SharedAvailabilityPage'
import LeaderMessagesPage from '../pages/leader/LeaderMessagesPage'
import LeaderSettingsPage from '../pages/leader/LeaderSettingsPage'

export default function AppRoutes() {
  return (
    <CycleProvider>
      <NutritionProvider>
        <FitnessProvider>
          <WorkplaceProvider>
            <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Internal Protected Shell Routes */}
            <Route element={<MainLayout />}>
              {/* Employee Portal Routes */}
              <Route path="/employee">
                <Route index element={<Navigate to="/employee/dashboard" replace />} />
                <Route path="dashboard" element={<EmployeeDashboard />} />
                
                {/* Cycle & Wellness Routes */}
                <Route path="cycle" element={<CycleOverview />} />
                <Route path="cycle/assistant" element={<CycleAssistantPage />} />
                <Route path="cycle/calendar" element={<CycleCalendar />} />
                <Route path="cycle/check-in" element={<WellnessCheckIn />} />
                <Route path="cycle/history" element={<CycleHistory />} />
                <Route path="cycle/insights" element={<CycleInsights />} />
                <Route path="cycle/settings" element={<CycleSettings />} />
                
                {/* Nutrition AI Routes */}
                <Route path="nutrition" element={<NutritionOverview />} />
                <Route path="nutrition/profile" element={<NutritionProfile />} />
                <Route path="nutrition/meal-planner" element={<MealPlannerPage />} />
                <Route path="nutrition/food-scanner" element={<FoodScannerPage />} />
                <Route path="nutrition/history" element={<NutritionHistoryPage />} />

                {/* Fitness AI Routes */}
                <Route path="fitness" element={<FitnessOverview />} />
                <Route path="fitness/profile" element={<FitnessProfile />} />
                <Route path="fitness/workouts" element={<WorkoutLibraryPage />} />
                <Route path="fitness/exercise/:exerciseId" element={<ExerciseDetailPage />} />
                <Route path="fitness/session/:sessionId" element={<WorkoutSessionPage />} />
                <Route path="fitness/progress" element={<FitnessProgressPage />} />
                <Route path="fitness/history" element={<WorkoutHistoryPage />} />
                <Route path="fitness/assistant" element={<FitnessAssistantPage />} />

                {/* Mobility AI Central Assistant Route */}
                <Route path="mobility/assistant" element={<MobilityAssistantPage />} />

                {/* Employee Workplace & Task Management Routes (Step 9) */}
                <Route path="tasks" element={<MyTasksPage />} />
                <Route path="calendar" element={<WorkplaceCalendarPage />} />
                <Route path="insights" element={<WorkplaceInsightsPage />} />
                <Route
                  path="privacy"
                  element={
                    <PlaceholderPage
                      title="Privacy & Consent Centre"
                      description="Employee-controlled privacy settings and explicit consent management. Cycle and personal health data remain strictly private to the employee."
                      role="Employee"
                      icon={ShieldCheck}
                      tags={['Employee Consent Controls', 'Data Boundary Firewall', 'Explicit Sharing Toggles', 'Audit Log']}
                    />
                  }
                />
                <Route path="settings" element={<WorkplacePreferencesPage />} />
              </Route>

              {/* Team Leader Hub Routes (Step 10) */}
              <Route path="/leader">
                <Route index element={<Navigate to="/leader/dashboard" replace />} />
                <Route path="dashboard" element={<LeaderDashboardPage />} />
                <Route path="team" element={<TeamManagementPage />} />
                <Route path="tasks" element={<LeaderTasksListPage mode="all" />} />
                <Route path="tasks/create" element={<CreateTaskPage />} />
                <Route path="tasks/assigned" element={<LeaderTasksListPage mode="assigned" />} />
                <Route path="tasks/completed" element={<LeaderTasksListPage mode="completed" />} />
                <Route path="workload" element={<LeaderWorkloadPage />} />
                <Route path="shared-insights" element={<SharedAvailabilityPage />} />
                <Route path="messages" element={<LeaderMessagesPage />} />
                <Route path="settings" element={<LeaderSettingsPage />} />
              </Route>

              {/* Enterprise Admin Console Routes */}
              <Route path="/admin">
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route
                  path="dashboard"
                  element={
                    <PlaceholderPage
                      title="Enterprise Administration Console"
                      description="Organization-wide seat utilization, department structures, governance policies, and platform controls."
                      role="Admin"
                      icon={LayoutDashboard}
                      tags={['Enterprise Pulse', 'Seat Utilization', 'Policy Status', 'Department Overview']}
                    />
                  }
                />
                <Route
                  path="employees"
                  element={
                    <PlaceholderPage
                      title="Employee & Identity Directory"
                      description="Directory management with SCIM provisioning, SSO status, and department affiliations."
                      role="Admin"
                      icon={Users}
                      tags={['SCIM / Okta Sync', 'User Roster', 'De-provisioning', 'License Allocation']}
                    />
                  }
                />
                <Route
                  path="teams"
                  element={
                    <PlaceholderPage
                      title="Departments & Teams Structure"
                      description="Hierarchy configuration across engineering, design, marketing, operations, and leadership."
                      role="Admin"
                      icon={Briefcase}
                      tags={['Org Hierarchy', 'Cross-Functional Units', 'Department Leads', 'Location Clusters']}
                    />
                  }
                />
                <Route
                  path="roles"
                  element={
                    <PlaceholderPage
                      title="Role-Based Access Management"
                      description="Define operational roles with strict scope limits and role separation principles."
                      role="Admin"
                      icon={UserCog}
                      tags={['Role Definitions', 'Role Boundaries', 'Scope Configuration', 'Role Assignments']}
                    />
                  }
                />
                <Route
                  path="permissions"
                  element={
                    <PlaceholderPage
                      title="Data Boundaries & Privacy Permissions"
                      description="Strict firewall enforcing that managers cannot view individual health or cycle details under any circumstances."
                      role="Admin"
                      icon={UserCheck}
                      tags={['Boundary Policies', 'Employee Privacy Firewall', 'Consent Verification', 'Access Matrix']}
                    />
                  }
                />
                <Route
                  path="analytics"
                  element={
                    <PlaceholderPage
                      title="Enterprise Workforce Analytics"
                      description="Aggregated organizational workload trends, engagement indices, and retention indicators."
                      role="Admin"
                      icon={BarChart3}
                      tags={['Workload Trends', 'Productivity Metrics', 'Retention Indicators', 'Engagement Index']}
                    />
                  }
                />
                <Route
                  path="security"
                  element={
                    <PlaceholderPage
                      title="Security & Governance Architecture"
                      description="Target enterprise security standards, data segregation policies, and immutable system audit logging."
                      role="Admin"
                      icon={ShieldAlert}
                      tags={['Data Segregation', 'Audit Logging', 'Target Governance', 'Policy Controls']}
                    />
                  }
                />
                <Route
                  path="settings"
                  element={
                    <PlaceholderPage
                      title="Enterprise System Configuration"
                      description="Tenant configurations, SSO SAML 2.0 settings, and global policy defaults."
                      role="Admin"
                      icon={Sliders}
                      tags={['SAML 2.0 SSO', 'Domain Verification', 'Custom Branding', 'API Gateway']}
                    />
                  }
                />
              </Route>
            </Route>

            {/* Fallback to Landing Page */}
            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </WorkplaceProvider>
        </FitnessProvider>
      </NutritionProvider>
    </CycleProvider>
  )
}
