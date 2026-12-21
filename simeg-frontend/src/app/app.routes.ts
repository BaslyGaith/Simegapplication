import { Routes } from '@angular/router';
import { LoginComponent } from "./Component/login/login.component";
import { DashboardComponent } from "./Component/dashboard/dashboard.component";
import { AuthGuard } from "./Guards/auth.guard";
import { SecureInnerPagesGuard } from "./Guards/secure-inner-pages.guard";
import { ProjectComponent } from "./Component/dashboard/project/project.component";
import { ReclamationComponent } from "./Component/dashboard/reclamation/reclamation.component";
import { TasksComponent } from "./Component/dashboard/project/tasks/tasks.component";
import { DetailTaskComponent } from "./Component/dashboard/project/tasks/detail-task/detail-task.component";
import { ProjectDetailsComponent } from "./Component/dashboard/project/project-details/project-details.component";
import { EquipeComponent } from './Component/dashboard/equipe/equipe.component';
import { OrgChartComponent } from './Component/dashboard/equipe/org-chart/org-chart.component';
import { TeamDetailsComponent } from "./Component/dashboard/equipe/team-details/team-details.component";
import { ProfileComponent } from "./Component/dashboard/profile/profile.component";
import { StatisticsComponent } from "./Component/dashboard/statistics/statistics.component";
import { UtilisateurComponent } from "./Component/dashboard/utilisateur/utilisateur.component";
import { ForgetPasswordComponent } from "./Component/login/forget-password/forget-password.component";
import { ResetPasswordComponent } from "./Component/login/reset-password/reset-password.component";
import { HomeComponent } from "./Component/dashboard/home/home.component";
import { AccessDeniedComponent } from './Component/access-denied/access-denied.component';
import { GuideComponent } from './Component/dashboard/guide/guide.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [SecureInnerPagesGuard] },
  { path: 'forget-password', component: ForgetPasswordComponent, canActivate: [SecureInnerPagesGuard] },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'access-denied', component: AccessDeniedComponent },
  {
    path: '',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: "Tasks",
        component: TasksComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: "ParticipantTasks",
        loadComponent: () => import('./Component/dashboard/project/tasks/participant-tasks/participant-tasks.component').then(m => m.ParticipantTasksComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: "Tasks/:id",
        component: DetailTaskComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: "Profile",
        component: ProfileComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: "Profile/:id",
        component: ProfileComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: "Project",
        component: ProjectComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'FINANCIAL', 'EMPLOYE']
        }
      },
      {
        path: "Statistics",
        component: StatisticsComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'Performance',
        loadComponent: () => import('./Component/dashboard/performance/performance.component')
          .then(m => m.PerformanceComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Leave',
        loadComponent: () => import('./Component/dashboard/leave/leave.component')
          .then(m => m.LeaveComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Project/:id',
        component: ProjectDetailsComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'Reclamation',
        component: ReclamationComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'EMPLOYE', 'FINANCIAL', 'DIRECTOR', 'MANAGER']
        }
      },
      {
        path: 'Users',
        component: UtilisateurComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH']
        }
      },
      {
        path: 'equipe',
        component: EquipeComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'FINANCIAL', 'MANAGER', 'EMPLOYE']
        }
      },
      {
        path: 'OrgChart',
        component: OrgChartComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Settings',
        loadComponent: () => import('./Component/dashboard/settings/settings.component').then(m => m.SettingsComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },

      {
        path: 'equipe/Details/:id',
        component: TeamDetailsComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'FINANCIAL', 'MANAGER', 'EMPLOYE']
        }
      },
      {
        path: 'home',
        component: HomeComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Financials',
        loadComponent: () => import('./Component/dashboard/financials/financials.component').then(m => m.FinancialsComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'DIRECTOR', 'RH', 'FINANCIAL', 'MANAGER']
        }
      },
      {
        path: 'Calendar',
        loadComponent: () => import('./Component/dashboard/calendar/calendar.component').then(m => m.CalendarComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'HRManagement',
        loadComponent: () => import('./Component/dashboard/hr-management/hr-management.component').then(m => m.HrManagementComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'ADMINISTRATEUR']
        }
      },
      {
        path: 'Guide',
        component: GuideComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'AutoSOC',
        loadComponent: () => import('./Component/dashboard/autosoc/autosoc.component').then(m => m.AutosocComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'home', redirectTo: '/login' },
  { path: '**', component: LoginComponent }
];
