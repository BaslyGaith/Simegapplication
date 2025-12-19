import { Routes } from '@angular/router';
import { ProjetComponent } from "./Component/Projet/projet/projet.component";
import { LoginComponent } from "./Component/login/login.component";
import { DashboardComponent } from "./Component/dashboard/dashboard.component";
import { AuthGuard } from "./Guards/auth.guard";
import { SecureInnerPagesGuard } from "./Guards/secure-inner-pages.guard";
import { ProjectComponent } from "./Component/dashboard/project/project.component";
import { ReclamationComponent } from "./Component/dashboard/reclamation/reclamation.component";
import { CongeComponent } from './Component/Projet/conge/conge.component';
import { TasksComponent } from "./Component/dashboard/project/tasks/tasks.component";
import { DetailTaskComponent } from "./Component/dashboard/project/tasks/detail-task/detail-task.component";
import { ProjectDetailsComponent } from "./Component/dashboard/project/project-details/project-details.component";
import { EquipeComponent } from './Component/dashboard/equipe/equipe.component';
import { OrgChartComponent } from './Component/dashboard/equipe/org-chart/org-chart.component';
import { TeamDetailsComponent } from "./Component/dashboard/equipe/team-details/team-details.component";
import { ProfileComponent } from "./Component/dashboard/profile/profile.component";
import { FeedbackComponent } from "./Component/dashboard/feedback/feedback.component";
import { StatisticsComponent } from "./Component/dashboard/statistics/statistics.component";
import { UtilisateurComponent } from "./Component/dashboard/utilisateur/utilisateur.component";
import { ForgetPasswordComponent } from "./Component/login/forget-password/forget-password.component";
import { RequestComponent } from "./Component/Projet/request/request.component";
import { ChatComponent } from "./Component/chat/chat.component";
import { HomeComponent } from "./Component/dashboard/home/home.component";
import { AccessDeniedComponent } from './Component/access-denied/access-denied.component';
import { SignupComponent } from "./Component/signup/signup.component";

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [SecureInnerPagesGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [SecureInnerPagesGuard] },
  { path: 'forget-password', component: ForgetPasswordComponent, canActivate: [SecureInnerPagesGuard] },
  { path: 'access-denied', component: AccessDeniedComponent },
  { path: "message", component: ChatComponent },
  {
    path: 'Dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],// this is the component with the <router-outlet> in the template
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
      { path: 'Requests', component: RequestComponent },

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
        path: 'feedback360',
        loadComponent: () => import('./Component/dashboard/feedback360/feedback360.component').then(m => m.Feedback360Component),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'EMPLOYE']
        }
      },

      {
        path: 'groups',
        loadComponent: () => import('./Component/dashboard/groups/groups-list/groups-list.component').then(m => m.GroupsListComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'EMPLOYE']
        }
      },

      {
        path: 'groups/details/:id',
        loadComponent: () => import('./Component/dashboard/groups/group-details/group-details.component').then(m => m.GroupDetailsComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'EMPLOYE']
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
        path: 'Team/:id/Groups',
        loadComponent: () => import('./Component/dashboard/groups/groups-list/groups-list.component').then(m => m.GroupsListComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER']
        }
      },
      {
        path: 'Groups/:id',
        loadComponent: () => import('./Component/dashboard/groups/group-details/group-details.component').then(m => m.GroupDetailsComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER']
        }
      },
      // Historique route removed (no longer needed)
      {
        path: 'home',
        component: HomeComponent,
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Expenses',
        loadComponent: () => import('./Component/dashboard/depense/depense.component').then(m => m.DepenseComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['RH', 'DIRECTOR', 'MANAGER', 'ADMINISTRATEUR', 'EMPLOYE', 'FINANCIAL']
        }
      },
      {
        path: 'Progress',
        loadComponent: () => import('./Component/dashboard/project-progress/project-progress.component').then(m => m.ProjectProgressComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'DIRECTOR', 'MANAGER']
        }
      },
      {
        path: 'ManagerDashboard',
        loadComponent: () => import('./Component/dashboard/manager-dashboard/manager-dashboard.component').then(m => m.ManagerDashboardComponent),
        canActivate: [AuthGuard],
        data: {
          role: ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER']
        }
      },

      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'home', redirectTo: '/login' },
  { path: '**', component: LoginComponent }
];

