import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
      <h2 class="text-2xl font-bold mb-6 text-gray-800">Edit Profile</h2>

      <div *ngIf="successMessage" class="mb-4 p-4 text-green-700 bg-green-100 rounded-md">
        {{ successMessage }}
      </div>
      <div *ngIf="errorMessage" class="mb-4 p-4 text-red-700 bg-red-100 rounded-md">
        {{ errorMessage }}
      </div>

      <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-4">
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">First Name</label>
            <input type="text" formControlName="firstName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Last Name</label>
            <input type="text" formControlName="lastName" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Sex / Gender</label>
          <select formControlName="sex" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
            <option [ngValue]="null">Select Sex</option>
            <option [ngValue]="0">Male</option>
            <option [ngValue]="1">Female</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Address</label>
          <input type="text" formControlName="address" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Postal Code</label>
            <input type="text" formControlName="postalCode" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">City</label>
            <input type="text" formControlName="city" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Country</label>
            <input type="text" formControlName="country" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
          </div>
        </div>

        <div class="pt-4 flex items-center justify-between">
            <button type="button" (click)="goBack()" class="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none">
              Back to Tracker
            </button>
            <button type="submit" [disabled]="profileForm.invalid || isSaving" class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:bg-gray-400">
              {{ isSaving ? 'Saving...' : 'Save Profile' }}
            </button>
        </div>
      </form>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  isSaving = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.profileForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      sex: [null],
      address: [''],
      postalCode: [''],
      city: [''],
      country: ['']
    });
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      // Backend returns fields, populate the form
      // Note: we inject backend ID to payload dynamically, no need in form.
      this.profileForm.patchValue({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        sex: user.sex !== undefined ? Number(user.sex) : null,
        address: user.address || '',
        postalCode: user.postalCode || '',
        city: user.city || '',
        country: user.country || ''
      });
    }
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.isSaving = true;
      this.successMessage = '';
      this.errorMessage = '';

      const user = this.authService.getCurrentUser();
      if (!user) return;

      const payload = {
        id: user.id, // required by backend update route
        ...this.profileForm.value
      };

      this.authService.updateProfile(payload).subscribe({
        next: () => {
          this.successMessage = 'Profile updated successfully!';
          this.isSaving = false;
        },
        error: (err) => {
          this.errorMessage = 'Failed to update profile...';
          this.isSaving = false;
          console.error(err);
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/tracker']);
  }
}
