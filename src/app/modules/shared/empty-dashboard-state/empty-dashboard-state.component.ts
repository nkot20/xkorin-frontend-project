import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';

@Component({
  selector: 'app-empty-dashboard-state',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
      <!-- Welcome illustration -->
      <div class="w-64 h-64 mb-8 flex items-center justify-center">
        <svg viewBox="0 0 400 300" class="w-full h-full text-gray-300">
          <!-- Welcome illustration SVG -->
          <defs>
            <linearGradient id="welcomeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#3B82F6;stop-opacity:0.1" />
              <stop offset="100%" style="stop-color:#8B5CF6;stop-opacity:0.1" />
            </linearGradient>
          </defs>

          <!-- Background circle -->
          <circle
            cx="200"
            cy="150"
            r="120"
            fill="url(#welcomeGradient)"
            stroke="#E5E7EB"
            stroke-width="2"
          />

          <!-- Welcome icon -->
          <g transform="translate(160, 110)">
            <circle
              cx="40"
              cy="40"
              r="35"
              fill="#3B82F6"
              fill-opacity="0.1"
              stroke="#3B82F6"
              stroke-width="2"
            />
            <path
              d="M25 40 L35 50 L55 30"
              stroke="#3B82F6"
              stroke-width="3"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>

          <!-- Decorative elements -->
          <circle cx="120" cy="80" r="4" fill="#8B5CF6" fill-opacity="0.3" />
          <circle cx="280" cy="90" r="6" fill="#3B82F6" fill-opacity="0.3" />
          <circle cx="100" cy="220" r="3" fill="#10B981" fill-opacity="0.3" />
          <circle cx="300" cy="210" r="5" fill="#F59E0B" fill-opacity="0.3" />
        </svg>
      </div>

      <!-- Welcome content -->
      <div class="max-w-md space-y-4">
        <h2 class="text-2xl font-bold text-gray-900">
          {{ title || 'Welcome to Xkorin!' }}
        </h2>

        <p class="text-gray-600 leading-relaxed">
          {{
            description ||
              'Get started by completing your profile to unlock all features and discover opportunities that match your needs.'
          }}
        </p>

        <!-- Progress indicator -->
        <div *ngIf="showProgress" class="w-full bg-gray-200 rounded-full h-2 mt-6">
          <div
            class="bg-blue-600 h-2 rounded-full transition-all duration-300"
            [style.width.%]="progressPercentage"
          ></div>
        </div>

        <p *ngIf="showProgress" class="text-sm text-gray-500 mt-2">
          {{ progressPercentage }}% complete
        </p>

        <!-- Action buttons -->
        <div class="flex flex-col sm:flex-row gap-3 mt-8">
          <button
            (click)="onPrimaryAction()"
            class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {{ primaryButtonText || 'Complete Profile' }}
          </button>

          <button
            *ngIf="showSecondaryButton"
            (click)="onSecondaryAction()"
            class="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {{ secondaryButtonText || 'Explore First' }}
          </button>
        </div>

        <!-- Help text -->
        <p class="text-xs text-gray-400 mt-6">
          Need help? Check out our
          <a href="#" class="text-blue-600 hover:text-blue-700 underline">getting started guide</a>
        </p>
      </div>
    </div>
  `,
})
export class EmptyDashboardStateComponent {
  @Input() title?: string;
  @Input() description?: string;
  @Input() primaryButtonText?: string;
  @Input() secondaryButtonText?: string;
  @Input() showSecondaryButton = true;
  @Input() showProgress = false;
  @Input() progressPercentage = 0;

  @Output() primaryAction = new EventEmitter<void>();
  @Output() secondaryAction = new EventEmitter<void>();

  constructor(private _router: Router) {}

  onPrimaryAction(): void {
    this.primaryAction.emit();
  }

  onSecondaryAction(): void {
    this.secondaryAction.emit();
  }
}
