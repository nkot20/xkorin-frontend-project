import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';

import { MatIconModule } from '@angular/material/icon';
import { Observable, Subject, takeUntil } from 'rxjs';
import {
  ProgramStatisticsService,
  ProgramStatisticsState,
  GenderDistributionItem,
  ActivitySectorItem,
} from './program-statistics.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';

@Component({
  selector: 'app-program-statistics',
  standalone: true,
  imports: [CommonModule, MatTooltipModule, MatIconModule, PageErrorComponent, StatCardComponent],
  templateUrl: './program-statistics.component.html',
})
export class ProgramStatisticsComponent implements OnInit, OnDestroy {
  public state$: Observable<ProgramStatisticsState>;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private programId: string | null = null;
  private currentState: ProgramStatisticsState | null = null;

  constructor(
    private _programStatisticsService: ProgramStatisticsService,
    private _route: ActivatedRoute
  ) {
    this.state$ = this._programStatisticsService.state$;
  }

  ngOnInit(): void {
    // Get ID from route parameters
    this.programId = this._route.snapshot.paramMap.get('_id');

    this._route.params.pipe(takeUntil(this._unsubscribeAll)).subscribe((params) => {
      if (params['programId']) {
        this.programId = params['programId'];
      }

      if (this.programId) {
        this._programStatisticsService.loadProgramStatistics(this.programId);
      }
    });

    // Subscribe to state changes to keep currentState updated
    this.state$.pipe(takeUntil(this._unsubscribeAll)).subscribe((state) => {
      this.currentState = state;
    });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  // Method for the retry button in the error component
  retryLoad(): void {
    if (this.programId) {
      this._programStatisticsService.retryLoad(this.programId);
    }
  }

  // Helper methods for gender distribution chart
  hasGenderData(genderDistribution: any): boolean {
    if (!genderDistribution || !genderDistribution.distribution) return false;
    return genderDistribution.distribution.some((item: GenderDistributionItem) => item.count > 0);
  }

  getGenderChartSegments(distribution: GenderDistributionItem[]): any[] {
    let currentAngle = 0;
    return distribution.map((item) => {
      const startAngle = currentAngle;
      const endAngle = currentAngle + (item.percentage / 100) * 360;
      currentAngle = endAngle;

      return {
        ...item,
        startAngle,
        endAngle,
      };
    });
  }

  createArcPath(
    cx: number,
    cy: number,
    r: number,
    innerR: number,
    startAngle: number,
    endAngle: number
  ): string {
    // Handle full circle case (100%)
    if (endAngle - startAngle >= 360) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r} Z M ${cx} ${
        cy - innerR
      } A ${innerR} ${innerR} 0 1 0 ${cx + 0.1} ${cy - innerR} Z`;
    }

    const start = this.polarToCartesian(cx, cy, r, endAngle);
    const end = this.polarToCartesian(cx, cy, r, startAngle);
    const innerStart = this.polarToCartesian(cx, cy, innerR, endAngle);
    const innerEnd = this.polarToCartesian(cx, cy, innerR, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M',
      start.x,
      start.y,
      'A',
      r,
      r,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
      'L',
      innerEnd.x,
      innerEnd.y,
      'A',
      innerR,
      innerR,
      0,
      largeArcFlag,
      1,
      innerStart.x,
      innerStart.y,
      'Z',
    ].join(' ');
  }

  private polarToCartesian(
    centerX: number,
    centerY: number,
    radius: number,
    angleInDegrees: number
  ): { x: number; y: number } {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }

  // Helper methods for activity sector distribution
  hasActivitySectorData(activitySectorDistribution: any): boolean {
    if (!activitySectorDistribution || !activitySectorDistribution.distribution) return false;
    return activitySectorDistribution.distribution.some(
      (item: ActivitySectorItem) => item.percentage > 0
    );
  }

  // Helper method for budget usage percentage
  getBudgetUsagePercentage(): number {
    if (!this.currentState?.resourcesAndFunding?.budgetaryConsumption) {
      return 0;
    }

    const budgetAllocated =
      this.currentState.resourcesAndFunding.budgetaryConsumption.budgetAllocated;
    const budgetUsed = this.currentState.resourcesAndFunding.budgetaryConsumption.budgetUsed;

    if (budgetAllocated > 0) {
      return (budgetUsed / budgetAllocated) * 100;
    }

    return 0;
  }

  // Helper method for budget usage percentage with decimal precision
  getBudgetUsagePercentageFormatted(): string {
    const percentage = this.getBudgetUsagePercentage();
    return percentage.toFixed(1);
  }

  // Helper methods for chart bar heights
  getBarHeight(value: number): number {
    if (value <= 0) return 0;
    return value < 2 ? 2 : value;
  }

  // TrackBy function for chart categories
  trackByCategory(index: number, item: any): string {
    return item.category;
  }

  // Get maximum value from chart data for dynamic scaling
  getMaxValue(): number {
    // For now, return 100 as max since we have values up to 100%
    return 100;
  }

  // Get Y-axis ticks based on max value
  getYAxisTicks(): number[] {
    return [100, 80, 60, 40, 20, 0];
  }
}
