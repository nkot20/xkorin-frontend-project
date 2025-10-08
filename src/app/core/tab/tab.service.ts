// tab.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class TabService {
    // Store the active tab
    private activeTabSubject = new BehaviorSubject<string>('open-programs');
    activeTab$ = this.activeTabSubject.asObservable();

    // Flag to indicate redirection
    private tabIndicatorSubject = new BehaviorSubject<boolean>(false);
    tabIndicator$ = this.tabIndicatorSubject.asObservable();

    constructor() {}

    // Set the active tab
    setActiveTab(tab: string): void {
        this.activeTabSubject.next(tab);
    }

    // Show tab indicator
    showTabIndicator(): void {
        this.tabIndicatorSubject.next(true);
    }

    // Hide tab indicator
    hideTabIndicator(): void {
        this.tabIndicatorSubject.next(false);
    }
}
