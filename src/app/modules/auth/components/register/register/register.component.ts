import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { PASSWORD_POLICY } from 'src/app/core/utils/constants';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  showPassword = false;
  showConfirmPassword = false;
  token = '';
  tokenValid = false;
  tokenChecked = false;

  passwordStrength = {
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.registerForm = this.fb.group({
      username: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
        Validators.pattern('^[a-zA-Z0-9._-]+$')
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(PASSWORD_POLICY.MIN_LENGTH),
        this.passwordValidator.bind(this)
      ]],
      confirmPassword: ['', [Validators.required]],
      firstName: [''],
      lastName: ['']
    }, { validators: this.passwordMatchValidator });

    // Subscribe to password changes to update strength meter
    this.registerForm.get('password')?.valueChanges.subscribe(value => {
      this.checkPasswordStrength(value);
    });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.validateToken();
  }

  validateToken(): void {
    if (!this.token) {
      this.tokenValid = false;
      this.tokenChecked = true;
      this.errorMessage = 'Registration token is required';
      return;
    }

    // Call API to validate token
    this.authService.register(this.token, this.registerForm.value).subscribe({
      next: () => {
        this.tokenValid = true;
        this.tokenChecked = true;
      },
      error: () => {
        this.tokenValid = false;
        this.tokenChecked = true;
        this.errorMessage = 'Invalid or expired registration token';
      }
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched(this.registerForm);
      return;
    }

    if (!this.tokenValid) {
      this.errorMessage = 'Invalid registration token';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.register(this.token, this.registerForm.value).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = 'Registration successful! You can now login with your credentials.';
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/auth/login'], {
            queryParams: { registered: true }
          });
        }, 3000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }

  private passwordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const errors: ValidationErrors = {};

    if (value.length < PASSWORD_POLICY.MIN_LENGTH) {
      errors['minlength'] = true;
    }

    if (PASSWORD_POLICY.REQUIRE_UPPERCASE && !/[A-Z]/.test(value)) {
      errors['uppercase'] = true;
    }

    if (PASSWORD_POLICY.REQUIRE_LOWERCASE && !/[a-z]/.test(value)) {
      errors['lowercase'] = true;
    }

    if (PASSWORD_POLICY.REQUIRE_NUMBER && !/\d/.test(value)) {
      errors['number'] = true;
    }

    if (PASSWORD_POLICY.REQUIRE_SPECIAL && !new RegExp(`[${PASSWORD_POLICY.SPECIAL_CHARS}]`).test(value)) {
      errors['special'] = true;
    }

    return Object.keys(errors).length ? errors : null;
  }

  private passwordMatchValidator(group: FormGroup): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  private checkPasswordStrength(password: string): void {
    this.passwordStrength = {
      length: password.length >= PASSWORD_POLICY.MIN_LENGTH,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: new RegExp(`[${PASSWORD_POLICY.SPECIAL_CHARS}]`).test(password)
    };
  }

  getPasswordStrengthScore(): number {
    const checks = Object.values(this.passwordStrength);
    return checks.filter(check => check).length;
  }

  getPasswordStrengthText(): string {
    const score = this.getPasswordStrengthScore();
    if (score === 0) return 'Very Weak';
    if (score === 1) return 'Weak';
    if (score === 2) return 'Fair';
    if (score === 3) return 'Good';
    if (score === 4) return 'Strong';
    return 'Very Strong';
  }

  getPasswordStrengthColor(): string {
    const score = this.getPasswordStrengthScore();
    if (score <= 1) return 'bg-danger-500';
    if (score <= 2) return 'bg-warning-500';
    if (score <= 3) return 'bg-info-500';
    if (score <= 4) return 'bg-success-500';
    return 'bg-success-600';
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Getters for form controls
  get username() { return this.registerForm.get('username'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }
  get firstName() { return this.registerForm.get('firstName'); }
  get lastName() { return this.registerForm.get('lastName'); }
}
