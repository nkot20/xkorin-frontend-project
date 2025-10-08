import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ProjetsService } from 'app/core/projects/project.service';
import { ProgramProjectService } from 'app/core/program-project/program-project.service';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { ProgramService } from 'app/core/program/program.service';
import { ExamService } from 'app/core/exam/exam.service';
import { TabService } from 'app/core/tab/tab.service';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent implements OnInit {
  breadcrumbs: Breadcrumb[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private projetsService: ProjetsService,
    private programProjectService: ProgramProjectService,
    private programSmeService: ProgramSmeService,
    private programService: ProgramService,
    private examService: ExamService,
    private tabService: TabService
  ) {}

  ngOnInit(): void {
    // Build breadcrumbs on initial load with a small delay to ensure data is loaded
    setTimeout(() => {
      this.buildBreadcrumbs();
    }, 100);

    // Build breadcrumbs on navigation events
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.buildBreadcrumbs();
    });

    // Listen to tab changes to update breadcrumbs accordingly
    this.tabService.activeTab$.subscribe(() => {
      if (this.router.url.includes('/program/list')) {
        setTimeout(() => this.buildBreadcrumbs(), 0);
      }
    });
  }

  private buildBreadcrumbs(): void {
    let breadcrumbs: Breadcrumb[] = [];
    let currentRoute = this.router.routerState.root;
    let url = '';
    let projectId: string | null = null;
    let programId: string | null = null;
    let applicationId: string | null = null;
    let dynamicProjectIndex: number | null = null;
    let dynamicSmeProgramIndex: number | null = null;
    let dynamicApplicationIndex: number | null = null;

    // Traverse from the root to the leaf route, including all levels
    do {
      // Build the URL for the current route
      const routeURL = currentRoute.snapshot.url.map((segment) => segment.path).join('/');
      if (routeURL) {
        url += `/${routeURL}`;
      }

      // Only add breadcrumb if it is not null or undefined
      if (
        currentRoute.snapshot.data &&
        currentRoute.snapshot.data['breadcrumb'] !== null &&
        currentRoute.snapshot.data['breadcrumb'] !== undefined
      ) {
        const label = currentRoute.snapshot.data['breadcrumb'];
        if (label === 'DYNAMIC_PROJECT_NAME') {
          // Look for ID in current route or its children
          projectId =
            currentRoute.snapshot.params['id'] || currentRoute.firstChild?.snapshot.params['id'];
          dynamicProjectIndex = breadcrumbs.length;
          breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
        } else if (label === 'DYNAMIC_PROGRAM_NAME') {
          // Look for program ID in current route or its children
          // Check for both 'id' and 'programId' parameters
          programId =
            currentRoute.snapshot.params['id'] ||
            currentRoute.snapshot.params['programId'] ||
            currentRoute.firstChild?.snapshot.params['id'] ||
            currentRoute.firstChild?.snapshot.params['programId'];
          dynamicSmeProgramIndex = breadcrumbs.length;
          breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
        } else if (label === 'DYNAMIC_SME_PROGRAM_NAME') {
          // Look for SME program ID in current route or its children
          programId =
            currentRoute.snapshot.params['id'] || currentRoute.firstChild?.snapshot.params['id'];
          dynamicSmeProgramIndex = breadcrumbs.length;
          breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
        } else if (label === 'DYNAMIC_APPLICATION_NAME') {
          // Look for application ID in current route or its children
          applicationId =
            currentRoute.snapshot.params['id'] || currentRoute.firstChild?.snapshot.params['id'];
          dynamicApplicationIndex = breadcrumbs.length;
          breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
        } else {
          breadcrumbs.push({ label, url });
        }
      }

      // Move to the next child route
      currentRoute = currentRoute.firstChild!;
    } while (currentRoute);

    // Always add Dashboard as the first breadcrumb with correct URL based on user role
    const dashboardUrl = this.getDashboardUrl();
    breadcrumbs.unshift({ label: 'Dashboard', url: dashboardUrl });

    // Handle breadcrumb modifications for application-related pages
    if (this.router.url.includes('/program/list')) {
      // On program/list page, change breadcrumb based on active tab
      this.tabService.activeTab$.pipe(take(1)).subscribe((activeTab) => {
        if (activeTab === 'my-candidatures') {
          // Find and replace 'Program List' with 'Applications'
          const programListIndex = breadcrumbs.findIndex((b) => b.label === 'Program List');
          if (programListIndex !== -1) {
            breadcrumbs[programListIndex] = {
              label: 'Applications',
              url: breadcrumbs[programListIndex].url,
            };
          }
        }

        this.handleDynamicLabels(
          breadcrumbs,
          projectId,
          programId,
          applicationId,
          dynamicProjectIndex,
          dynamicSmeProgramIndex,
          dynamicApplicationIndex
        );
      });
      return; // Exit early, dynamic labels will be processed in the callback
    } else if (this.router.url.includes('/application/detail/')) {
      // On application detail page, modify "Applications" breadcrumb to redirect to program/list with candidatures tab
      const applicationsIndex = breadcrumbs.findIndex((b) => b.label === 'Applications');
      if (applicationsIndex !== -1) {
        breadcrumbs[applicationsIndex] = {
          label: 'Applications',
          url: '/program/list', // Redirect to program list
        };
      }
    }

    // Process dynamic labels normally if not on program/list
    this.handleDynamicLabels(
      breadcrumbs,
      projectId,
      programId,
      applicationId,
      dynamicProjectIndex,
      dynamicSmeProgramIndex,
      dynamicApplicationIndex
    );
  }

  private handleDynamicLabels(
    breadcrumbs: Breadcrumb[],
    projectId: string | null,
    programId: string | null,
    applicationId: string | null,
    dynamicProjectIndex: number | null,
    dynamicSmeProgramIndex: number | null,
    dynamicApplicationIndex: number | null
  ): void {
    // If a dynamic project label is needed, fetch the project name from the service
    if (projectId && dynamicProjectIndex !== null) {
      // If the id is an exam id (quiz), fetch the exam first
      if (this.router.url.includes('/assessment/quiz/')) {
        this.examService
          .getExamById(projectId)
          .pipe(take(1))
          .subscribe((exam: any) => {
            const actualProjectId = exam?.projectId;
            if (actualProjectId) {
              this.projetsService
                .getProjectById(actualProjectId)
                .pipe(take(1))
                .subscribe((project: any) => {
                  const correctIndex = dynamicProjectIndex! + 1;
                  if (correctIndex < breadcrumbs.length) {
                    breadcrumbs[correctIndex] = {
                      label: project?.title || 'Project',
                      url: breadcrumbs[correctIndex].url,
                    };
                  }
                  this.breadcrumbs = breadcrumbs;
                });
            } else {
              const correctIndex = dynamicProjectIndex! + 1;
              if (correctIndex < breadcrumbs.length) {
                breadcrumbs[correctIndex] = {
                  label: 'Project', // Fallback if project ID not found
                  url: breadcrumbs[correctIndex].url,
                };
              }
              this.breadcrumbs = breadcrumbs;
            }
          });
      } else {
        this.projetsService.getProjectById(projectId).subscribe((project: any) => {
          // Find the correct index after unshift (dynamicProjectIndex + 1)
          const correctIndex = dynamicProjectIndex! + 1;
          if (correctIndex < breadcrumbs.length) {
            // Replace the placeholder with the real project name
            breadcrumbs[correctIndex] = {
              label: project?.title || 'Project',
              url: breadcrumbs[correctIndex].url,
            };
          }
          this.breadcrumbs = breadcrumbs;
        });
      }
    } else if (programId && dynamicSmeProgramIndex !== null) {
      // Check if we're on institution routes (/programs) or SME routes (/program)
      if (this.router.url.includes('/programs/')) {
        // Use ProgramService for institution programs
        this.programService
          .getProgramDetails(programId)
          .pipe(take(1))
          .subscribe({
            next: (response: any) => {
              const programName = response?.program?.name || 'Program';
              const correctIndex = dynamicSmeProgramIndex! + 1;
              if (correctIndex < breadcrumbs.length) {
                breadcrumbs[correctIndex] = {
                  label: programName,
                  url: breadcrumbs[correctIndex].url,
                };
              }
              this.breadcrumbs = breadcrumbs;
            },
            error: (error) => {
              const correctIndex = dynamicSmeProgramIndex! + 1;
              if (correctIndex < breadcrumbs.length) {
                breadcrumbs[correctIndex] = {
                  label: 'Program (Error)',
                  url: breadcrumbs[correctIndex].url,
                };
              }
              this.breadcrumbs = breadcrumbs;
            },
          });
      } else {
        // Use ProgramSmeService for SME programs
        this.programSmeService.getProgramDetails(programId);
        this.programSmeService.programState$
          .pipe(
            filter((state) => !!state.programDetails?.program?.name), // Wait until the name is available
            take(1) // Unsubscribe after the first valid value
          )
          .subscribe((state) => {
            const programName = state.programDetails.program.name;
            const correctIndex = dynamicSmeProgramIndex! + 1;
            if (correctIndex < breadcrumbs.length) {
              breadcrumbs[correctIndex] = {
                label: programName,
                url: breadcrumbs[correctIndex].url,
              };
            }
            this.breadcrumbs = breadcrumbs;
          });

        // Fallback: try to find program name from the programs list
        this.programSmeService.getOpenPrograms();
        this.programSmeService.programState$
          .pipe(
            filter((state) => state.programs && state.programs.length > 0),
            take(1)
          )
          .subscribe((state) => {
            const program = state.programs.find((p) => p.id === programId || p._id === programId);
            if (program) {
              const programName = program.name;
              const correctIndex = dynamicSmeProgramIndex! + 1;
              if (correctIndex < breadcrumbs.length) {
                breadcrumbs[correctIndex] = {
                  label: programName,
                  url: breadcrumbs[correctIndex].url,
                };
                this.breadcrumbs = breadcrumbs;
              }
            }
          });
      }
    } else if (applicationId && dynamicApplicationIndex !== null) {
      // Use ProgramSmeService to fetch application details
      this.programSmeService.getCandidatureDetails(applicationId);
      this.programSmeService.candidatureState$
        .pipe(
          filter((state) => !!state.candidatureDetail?.program?.name), // Wait until the program name is available
          take(1) // Unsubscribe after the first valid value
        )
        .subscribe((state) => {
          const applicationName = state.candidatureDetail.program.name;
          const correctIndex = dynamicApplicationIndex! + 1;
          if (correctIndex < breadcrumbs.length) {
            breadcrumbs[correctIndex] = {
              label: applicationName,
              url: breadcrumbs[correctIndex].url,
            };
          }
          this.breadcrumbs = breadcrumbs;
        });
    } else {
      this.breadcrumbs = breadcrumbs;
    }
  }

  /**
   * Get the correct dashboard URL based on user role
   */
  private getDashboardUrl(): string {
    // Get user role from localStorage
    const userRole = localStorage.getItem('userRole');

    // Check if we're on institution routes
    if (
      this.router.url.includes('/programs/') ||
      this.router.url.includes('/dashboards/institution')
    ) {
      return '/dashboards/institution';
    }

    // Check if we're on SME routes
    if (this.router.url.includes('/program/') || this.router.url.includes('/application/')) {
      return '/dashboard';
    }

    // Default based on user role
    if (userRole === '5') {
      // Institution role
      return '/dashboards/institution';
    }

    // Default for SME users
    return '/dashboard';
  }

  /**
   * Navigate to program list with candidatures tab active
   */
  navigateToApplications(): void {
    // Set the active tab to 'my-candidatures' before navigation
    this.tabService.setActiveTab('my-candidatures');

    // Navigate to program list
    this.router.navigate(['/program/list']).then(() => {
      // Small delay to ensure the tab is set correctly
      setTimeout(() => {
        this.tabService.setActiveTab('my-candidatures');
      }, 100);
    });
  }
}
