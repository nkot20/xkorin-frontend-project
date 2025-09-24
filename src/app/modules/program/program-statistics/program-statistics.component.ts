import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ProgramStatisticsService, ProgramStatisticsState } from './program-statistics.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';

@Component({
  selector: 'app-program-statistics',
  standalone: true,
  imports: [CommonModule, PageErrorComponent, StatCardComponent],
  templateUrl: './program-statistics.component.html',
})
export class ProgramStatisticsComponent implements OnInit, OnDestroy {
  public state$: Observable<ProgramStatisticsState>;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private programId: string | null = null;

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
}
