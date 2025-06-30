import { Injectable } from '@angular/core';
import { Subject, debounceTime } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LayoutUpdateService {
  private updateSubject = new Subject<void>();
  
  public update$ = this.updateSubject.pipe(
    debounceTime(100) // Debounce to avoid too frequent updates
  );

  constructor() { }

  triggerUpdate(): void {
    this.updateSubject.next();
  }

  forceLayoutRecalculation(): void {
    // Dispatch resize event to trigger layout recalculation
    window.dispatchEvent(new Event('resize'));
    
    // Trigger custom update
    this.triggerUpdate();
  }
} 