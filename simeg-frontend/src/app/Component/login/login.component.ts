import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { Router, RouterModule } from "@angular/router";
import { EntryService } from "../../Services/entry.service";
import { TokenStorageService } from "../../Services/token.service";
import { ErrorsStateMatcher } from "../../Models/ErrorStateMatcher";
import { CommonModule } from "@angular/common";
import { Subject, takeUntil } from "rxjs";
// import {FaceRecognitionComponent} from "../face-recognition/face-recognition.component";
import { MatDialog } from "@angular/material/dialog";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    RouterModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private destroy$: Subject<void> = new Subject<void>();

  constructor(
    private _snackBar: MatSnackBar,
    private router: Router,
    private entryService: EntryService,
    private tokenStorage: TokenStorageService,
    public dialog: MatDialog,
  ) {
  }

  // Error state matcher for form validation
  matcher = new ErrorsStateMatcher();

  // Variable for tracking active form and hide/show password
  active: string = '';
  hide: boolean = true;
  errorMessage: string = '';

  // Form group with email and password form controls
  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]),
  });

  // Getter methods for form controls
  get email() {
    return this.form.get('email');
  }

  get password() {
    return this.form.get('password');
  }

  // Function invoked on form submission
  onSubmit() {
    if (this.form.valid) {
      const LoginInfo = {
        email: this.email?.value,
        password: this.password?.value,
      };
      this.entryService.signIn(LoginInfo)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (data: any) => this.handleLoginSuccess(data),
          error: (err: any) => this.handleLoginError(err)
        });
    } else {
      this._snackBar.open('Please enter valid credentials', '❌', { duration: 3000 });
    }
  }

  // SSO login method (Google/Microsoft)
  onSSOLogin(provider: string) {
    this._snackBar.open(`Connecting to ${provider}...`, '⏳', { duration: 2000 });

    setTimeout(() => {
      this.simulateSSO(provider);
    }, 1500);
  }

  private simulateSSO(provider: string) {
    // 1. First check if email is provided in the form
    let ssoEmail = this.email?.value;

    // 2. If not, open our beautiful custom Mock SSO Selector
    if (!ssoEmail || ssoEmail.trim() === '') {
      import('./sso-selector-dialog/sso-selector-dialog.component')
        .then(({ SsoSelectorDialogComponent }) => {
          const dialogRef = this.dialog.open(SsoSelectorDialogComponent, {
            data: { provider: provider },
            width: '450px',
            panelClass: 'sso-dialog-panel' // For custom styling if needed
          });

          dialogRef.afterClosed().subscribe(selectedEmail => {
            if (selectedEmail) {
              this.executeSSOLogin(selectedEmail, provider);
            } else {
              this._snackBar.open('Authentification annulée', 'ℹ️', { duration: 2000 });
            }
          });
        });
    } else {
      this.executeSSOLogin(ssoEmail, provider);
    }
  }

  private executeSSOLogin(email: string, provider: string) {
    const mockSsoData = {
      email: email,
      provider: provider, // 'Google' or 'Azure AD'
      token: `${provider.toLowerCase().replace(' ', '-')}-mock-token-${Math.random().toString(36).substring(7)}`,
      pictureUrl: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=0D8ABC&color=fff`
    };

    // Show verify message
    this._snackBar.open(`Vérification de l'existence du compte (${email})...`, '🔍', { duration: 2000 });

    this.entryService.signInWithSSO(mockSsoData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          this._snackBar.open(`Accès autorisé ! Bienvenue sur SIMEG.`, '✅', { duration: 3000 });
          this.handleLoginSuccess(data);
        },
        error: (err: any) => {
          this.handleLoginError(err);
        }
      });
  }

  private handleLoginSuccess(data: any) {
    this.tokenStorage.saveToken(data.token);
    localStorage.setItem("user_id", this.tokenStorage.getId());
    const role = this.tokenStorage.getRole();
    console.log("Login Success. Role:", role);
    this.router.navigate(['/']);
  }

  private handleLoginError(err: any) {
    if (err.status === 403 || err.status === 401) {
      this.errorMessage = 'Authentication failed. Please check your credentials.';
    } else if (err.status === 0) {
      this.errorMessage = 'Cannot connect to Server. Please try again later.';
    } else {
      this.errorMessage = err.error?.message || 'An unexpected error occurred';
    }

    this._snackBar.open(this.errorMessage, '❌', {
      duration: 5000,
      verticalPosition: 'top',
      horizontalPosition: 'right',
      panelClass: ['red-snackbar']
    });
  }

  /*
  openDialog(): void {
    const dialogRef = this.dialog.open(FaceRecognitionComponent, {
      width: '300px',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      // Logic to handle the result from the dialog, e.g., refresh the table
      console.log('Dialog result:', result);
      if (result) {
        window.location.reload();
      }
    });
  }
  */
}
