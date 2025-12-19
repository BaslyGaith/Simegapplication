import { Component } from '@angular/core';
import { MatError, MatFormField, MatLabel } from "@angular/material/form-field";
import { MatInput } from "@angular/material/input";
import { MatIcon } from "@angular/material/icon";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { CommonModule, NgIf } from "@angular/common";
import { Utilisateur } from "../../../Models/utilisateur";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { TokenStorageService } from "../../../Services/token.service";
import { UserService } from "../../../Services/user.service";
const LogoImgPath =
  'https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-chat/ava3.webp';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ErrorsStateMatcher } from "../../../Models/ErrorStateMatcher";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { OrgChartService } from "../../../Services/orgchart.service";
import { NotificationService } from "../../../Services/notification.service";

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    FormsModule,
    ReactiveFormsModule,
    MatError,
    MatFormField,
    MatIcon,
    MatInput,
    MatLabel,
    RouterLink,
    MatSnackBarModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent {
  user: Utilisateur = {
    email: "", id: 0, idUtilisateur: 0, login: "", nom: "", password: "", prenom: "", status: false, type: "", poste: ""

  };


  isOwnProfile: boolean = false;
  orgData: any = null; // Store organization data (manager, subordinates)

  constructor(
    private _snackBar: MatSnackBar,
    private sanitizer: DomSanitizer,
    private tokenStorage: TokenStorageService,
    private userService: UserService,
    private route: ActivatedRoute, // Inject ActivatedRoute
    private orgChartService: OrgChartService, // Inject OrgChartService
    private notificationService: NotificationService
  ) {
  }

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id');
    const loggedInId = Number(this.tokenStorage.getUser());

    if (routeId) {
      this.user.id = Number(routeId);
      this.isOwnProfile = (this.user.id === loggedInId);
    } else {
      this.user.id = loggedInId;
      this.isOwnProfile = true;
    }

    this.refreshProfile();
  }
  refreshProfile() {
    if (this.user.id) {
      this.getImage(this.user.id);
    }

    // Fetch Basic User Data
    this.userService.get(this.user.id).subscribe(
      (res: Utilisateur) => {
        this.user = { ...this.user, ...res }; // Merge to keep ID

        // Initialize form controls
        this.form.patchValue({
          email: this.user.email,
          firstName: this.user.nom,
          lastName: this.user.prenom
        });
      },
      () => {
        this._snackBar.open('Error while loading user Infos', 'Close', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );

    // Fetch Organization Data (Manager, Dept, etc.)
    if (this.user.id) {
      this.orgChartService.getNode(this.user.id).subscribe({
        next: (node: any) => {
          this.orgData = node;
          // If department is missing in user, try to get from node
          if (!this.user.poste && node.poste) this.user.poste = node.poste;
          // Note: 'departement' might be on node, let's check model later. 
          // Assuming node has department if modified in dialog.
        },
        error: (err: any) => console.error("Failed to load org data", err)
      });
    }




  }

  // Form validators
  form: FormGroup = new FormGroup({
    email: new FormControl(this.user.email, [Validators.required, Validators.email]),
    lastName: new FormControl(this.user.prenom, [Validators.required]),
    firstName: new FormControl(this.user.nom, [Validators.required]),
  });
  matcher = new ErrorsStateMatcher();

  // Get all Form Fields
  get email() {
    return this.form.get('email');
  }
  get lastName() {
    return this.form.get('lastName');
  }
  get firstName() {
    return this.form.get('firstName');
  }

  // Method invoked on form submission
  onSubmit() {
    this.user.nom = this.firstName?.value;
    this.user.email = this.email?.value;
    this.user.prenom = this.lastName?.value;
    console.log(this.user);
    if (this.form.valid) {
      this.userService.Update(this.user.id, this.user).subscribe(
        (res: any) => {
          this._snackBar.open('Profile updated successfully', '✅', {
            duration: 3000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          console.log(res);
          this.notificationService.triggerRefresh(); // Refresh notifications

        },
        (error) => {
          console.log(error);
          this._snackBar.open('Server Error :' + (error.error?.message || error.message), '❌', {
            duration: 3000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['red-snackbar']
          });
        }
      );
    } else {
      this._snackBar.open('Enter valid information !!!', '❌', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top'
      });
    }
  }

  // Method to handle image upload
  imageProfile: SafeUrl | null = null;
  uploadedImage!: any;

  // Helper method to get initials
  getInitials(prenom: string | undefined, nom: string | undefined): string {
    const p = prenom ? prenom.charAt(0).toUpperCase() : '';
    const n = nom ? nom.charAt(0).toUpperCase() : '';
    return `${p}${n}`;
  }

  // Method to get profile picture
  getImage(userId: number) {
    // First, try to get the user data to check if profileImage is a URL
    this.userService.get(userId).subscribe({
      next: (userData) => {
        // If profileImage exists and is a URL, use it directly
        if (userData.profileImage && (userData.profileImage.startsWith('http://') || userData.profileImage.startsWith('https://'))) {
          this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(userData.profileImage);
        } else {
          // If no profile image URL is set from backend, do NOT force a download that will 404.
          this.imageProfile = null;
        }
      },
      error: () => {
        this.imageProfile = null;
      }
    });
  }

  // Helper method to download uploaded image file
  downloadImageFile(userId: number) {
    this.userService.getFile(userId).subscribe(
      (res: any) => {
        if (res && res.size > 0) {
          let objectURL = URL.createObjectURL(res);
          this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(objectURL);
        } else {
          this.imageProfile = null;
        }
      },
      () => {
        this.imageProfile = null;
      }
    );
  }
  onImageUpload(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this._snackBar.open('Please select an image file', 'Close', { duration: 3000 });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this._snackBar.open('File size must be less than 5MB', 'Close', { duration: 3000 });
        return;
      }

      this.uploadedImage = file;
      this.imageUploadAction();
    }
  }

  // Method to change profile picture
  imageUploadAction() {
    const imageFormData = new FormData();
    imageFormData.append('file', this.uploadedImage);
    this.userService.uploadImage(this.user.id as number, imageFormData).subscribe(
      (response: any) => {
        console.log(response.status);
        // Refresh image locally
        this.getImage(this.user.id as number);
        this.notificationService.triggerRefresh(); // Refresh notifications
        this._snackBar.open('Profile image uploaded successfully!', '✅', {
          duration: 3000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
      },
      (error) => {
        this._snackBar.open('Error while uploading your Image', 'Close', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );

  }

  // Smart Avatar Selection
  selectedAvatar: string | null = null;
  selectedFile: File | null = null;
  showAvatarSelector: boolean = false; // Manual modal control

  availableAvatars: string[] = [
    // Original Fun Style (Avataaars)
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Bandit',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Bubba',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Callie',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Buster',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Garfield',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Samantha',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=George',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Abby',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Coco',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
    // Professional Female Faces (Lorelei)
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Emily',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Sophia',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Isabella',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Charlotte',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Amelia',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Olivia',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Ava',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Mia',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Harper',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Evelyn',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Luna',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Ella',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Grace',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Chloe',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Lily',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Hannah',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Addison',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Eleanor',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Natalie',
    // Professional Male Faces (Adventurer)
    'https://api.dicebear.com/7.x/adventurer/svg?seed=James',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Robert',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Michael',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=William',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=David',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Richard',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Thomas',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Charles',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Daniel',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Matthew',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Anthony',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Mark',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Donald',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Steven',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Andrew',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Paul',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Joshua',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Kenneth',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Kevin',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Brian',
    // Mixed Styles for More Variety
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Scarlett',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=George',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Victoria',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Timothy',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Stella'
  ];

  openAvatarModal() {
    this.showAvatarSelector = true;
  }

  closeAvatarModal() {
    this.showAvatarSelector = false;
  }

  selectAvatar(url: string) {
    this.selectedAvatar = url;
  }

  applySelectedAvatar() {
    if (this.selectedFile) {
      // Upload custom image file
      const formData = new FormData();
      formData.append('file', this.selectedFile);

      console.log('=== UPLOADING CUSTOM IMAGE ===');
      console.log('File:', this.selectedFile.name);

      if (this.user.id) {
        this.userService.uploadImage(this.user.id, formData).subscribe({
          next: (res) => {
            console.log('✅ Image upload SUCCESS:', res);
            this._snackBar.open('Profile image updated successfully! ✨', 'Close', {
              duration: 3000,
              panelClass: ['success-snackbar'],
              horizontalPosition: 'right',
              verticalPosition: 'top'
            });

            this.closeAvatarModal();
            if (this.user.id) {
              this.getImage(this.user.id); // Refresh image locally
            }
          },
          error: (err) => {
            console.error('❌ IMAGE UPLOAD ERROR:', err);
            this._snackBar.open('Failed to upload image', 'Close', { duration: 5000 });
          }
        });
      } else {
        this._snackBar.open('User ID missing', 'Close', { duration: 3000 });
      }
    } else if (this.selectedAvatar) {
      // Use preset avatar URL
      this.user.profileImage = this.selectedAvatar;
      this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(this.selectedAvatar);

      console.log('=== AVATAR UPDATE DEBUG ===');
      console.log('User ID:', this.user.id);
      console.log('Selected Avatar URL:', this.selectedAvatar);
      console.log('User Object:', this.user);

      this.userService.Update(this.user.id, this.user).subscribe({
        next: (res) => {
          console.log('✅ Avatar update SUCCESS:', res);
          this._snackBar.open('Avatar updated successfully! ✨', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });

          // Trigger notification refresh
          this.notificationService.triggerRefresh();

          // Close modal first
          this.closeAvatarModal();
          // Update local state directly
          this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(this.selectedAvatar as string);
        },
        error: (err) => {
          console.error('❌ AVATAR UPDATE ERROR - Full Details:');
          console.error('Error Object:', err);
          console.error('Status Code:', err.status);
          console.error('Error Message:', err.message);
          console.error('Error Body:', err.error);

          let errorMsg = 'Failed to update avatar';
          if (err.status === 401 || err.status === 403) {
            errorMsg = 'Authentication error - please login again';
          } else if (err.status === 400) {
            errorMsg = 'Invalid avatar data';
          }

          this._snackBar.open(errorMsg, 'Close', { duration: 5000 });
        }
      });
    } else {
      this._snackBar.open('Please select an avatar or upload an image', 'Close', { duration: 3000 });
    }
  }

  // Handle file selection from device
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this._snackBar.open('Please select an image file', 'Close', { duration: 3000 });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this._snackBar.open('File size must be less than 5MB', 'Close', { duration: 3000 });
        return;
      }

      this.selectedFile = file;
      this.selectedAvatar = null; // Clear preset avatar selection
    }
  }
}
