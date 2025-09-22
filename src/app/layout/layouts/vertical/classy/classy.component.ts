import { NgIf } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
  ChangeDetectorRef,
  AfterViewChecked,
  NgZone,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { FuseFullscreenComponent } from '@fuse/components/fullscreen';
import { FuseLoadingBarComponent } from '@fuse/components/loading-bar';
import {
  FuseNavigationService,
  FuseVerticalNavigationComponent,
} from '@fuse/components/navigation';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
import { NavigationService } from 'app/core/navigation/navigation.service';
import { Navigation } from 'app/core/navigation/navigation.types';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { LanguagesComponent } from 'app/layout/common/languages/languages.component';
import { MessagesComponent } from 'app/layout/common/messages/messages.component';
import { NotificationsComponent } from 'app/layout/common/notifications/notifications.component';
import { QuickChatComponent } from 'app/layout/common/quick-chat/quick-chat.component';
import { SearchComponent } from 'app/layout/common/search/search.component';
import { ShortcutsComponent } from 'app/layout/common/shortcuts/shortcuts.component';
import { UserComponent } from 'app/layout/common/user/user.component';
import { Subject, takeUntil, filter } from 'rxjs';
import { LayoutUpdateService } from 'app/core/layout/layout-update.service';

import { BreadcrumbComponent } from '../../../common/breadcrumb/breadcrumb.component';
import { UserRoleNames } from 'app/core/role/role.types';

@Component({
  selector: 'classy-layout',
  templateUrl: './classy.component.html',
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [
    FuseLoadingBarComponent,
    FuseVerticalNavigationComponent,
    NotificationsComponent,
    UserComponent,
    NgIf,
    MatIconModule,
    MatButtonModule,
    LanguagesComponent,
    FuseFullscreenComponent,
    SearchComponent,
    ShortcutsComponent,
    MessagesComponent,
    RouterOutlet,
    QuickChatComponent,
    BreadcrumbComponent,
  ],
})
export class ClassyLayoutComponent implements OnInit, OnDestroy, AfterViewChecked {
  isScreenSmall: boolean;
  navigation: Navigation;
  user: User;
  userRoleName: string;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  /**
   * Constructor
   */
  constructor(
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _navigationService: NavigationService,
    private _userService: UserService,
    private _fuseMediaWatcherService: FuseMediaWatcherService,
    private _fuseNavigationService: FuseNavigationService,
    private _cdr: ChangeDetectorRef,
    private _layoutUpdateService: LayoutUpdateService,
    private _ngZone: NgZone
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Accessors
  // -----------------------------------------------------------------------------------------------------

  /**
   * Getter for current year
   */
  get currentYear(): number {
    return new Date().getFullYear();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    // Subscribe to navigation data
    this._navigationService.navigation$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe((navigation: Navigation) => {
        this.navigation = navigation;
      });

    // Subscribe to the user service
    this._userService.user$.pipe(takeUntil(this._unsubscribeAll)).subscribe((user: User) => {
      console.log('ClassyComponent: User received:', user);
      console.log('ClassyComponent: Current this.user before update:', this.user);

      if (user) {
        this.user = user;
        this.setUserRoleName(user.role);
        console.log('ClassyComponent: User set to:', this.user);
        console.log('ClassyComponent: userRoleName set to:', this.userRoleName);
      } else {
        // User is null (logout), reset all user data
        this.user = null;
        this.userRoleName = null;
        console.log('ClassyComponent: User reset to null');
      }

      // Force change detection
      this._cdr.markForCheck();
      this._cdr.detectChanges();
      console.log('ClassyComponent: markForCheck and detectChanges called');

      // Force another detection after a short delay using NgZone
      this._ngZone.run(() => {
        setTimeout(() => {
          this._cdr.markForCheck();
          this._cdr.detectChanges();
          console.log('ClassyComponent: delayed markForCheck and detectChanges called');
        }, 0);
      });
    });

    // Subscribe to media changes
    this._fuseMediaWatcherService.onMediaChange$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(({ matchingAliases }) => {
        // Check if the screen is small
        this.isScreenSmall = !matchingAliases.includes('md');
      });

    // Listen to route changes to trigger sidebar update
    this._router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this._unsubscribeAll)
      )
      .subscribe(() => {
        setTimeout(() => {
          this.updateSidebarLayout();
        }, 300);
      });

    // Listen to layout update service
    this._layoutUpdateService.update$.pipe(takeUntil(this._unsubscribeAll)).subscribe(() => {
      this.updateSidebarLayout();
    });
  }

  ngAfterViewChecked(): void {
    // Throttle the layout updates to avoid performance issues
    if (!this.layoutUpdatePending) {
      this.layoutUpdatePending = true;
      setTimeout(() => {
        this.updateSidebarLayout();
        this.layoutUpdatePending = false;
      }, 100);
    }
  }

  private layoutUpdatePending = false;

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Toggle navigation
   *
   * @param name
   */
  toggleNavigation(name: string): void {
    // Get the navigation
    const navigation =
      this._fuseNavigationService.getComponent<FuseVerticalNavigationComponent>(name);

    if (navigation) {
      // Toggle the opened status
      navigation.toggle();
    }
  }
  /**
   * Update sidebar layout to match content height
   */
  private updateSidebarLayout(): void {
    setTimeout(() => {
      // Get the navigation component from the service
      const navigation = this._fuseNavigationService.getComponent('mainNavigation');

      if (navigation) {
        // Try to get the DOM element via ViewChild or ElementRef
        const sidebarElement = (navigation as any).elementRef?.nativeElement;

        if (sidebarElement) {
          const content = document.querySelector('router-outlet')?.parentElement;

          if (content) {
            const contentHeight = content.scrollHeight;
            const viewportHeight = window.innerHeight;
            const finalHeight = Math.max(contentHeight, viewportHeight);

            sidebarElement.style.minHeight = `${finalHeight}px`;
            sidebarElement.style.height = `${finalHeight}px`;
          }

          // Trigger layout recalculation (optional)
          window.dispatchEvent(new Event('resize'));

          // Detect changes
          this._cdr.detectChanges();
        }
      }
    }, 50);
  }

  /**
   * Determines the role name from the user's role array.
   * @param roles - The array of numbers
   */

  private setUserRoleName(roles: number[]): void {
    if (roles && roles.length > 0) {
      const userRole = roles[0];
      this.userRoleName = UserRoleNames[userRole];
    } else {
      this.userRoleName = null;
    }
  }
}
