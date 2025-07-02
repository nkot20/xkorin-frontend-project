import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ProjetsService } from 'app/core/projects/project.service';
import { ProgramProjectService } from 'app/core/program-project/program-project.service';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';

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
        private programSmeService: ProgramSmeService
    ) {}

    ngOnInit(): void {
        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                this.buildBreadcrumbs();
            });
    }

    private buildBreadcrumbs(): void {
        let breadcrumbs: Breadcrumb[] = [];
        let currentRoute = this.router.routerState.root;
        let url = '';
        let projectId: string | null = null;
        let programId: string | null = null;
        let dynamicProjectIndex: number | null = null;
        let dynamicSmeProgramIndex: number | null = null;

        // Traverse from the root to the leaf route, including all levels
        do {
            // Build the URL for the current route
            const routeURL = currentRoute.snapshot.url
                .map((segment) => segment.path)
                .join('/');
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
                        currentRoute.snapshot.params['id'] ||
                        currentRoute.firstChild?.snapshot.params['id'];
                    dynamicProjectIndex = breadcrumbs.length;
                    breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
                } else if (label === 'DYNAMIC_PROGRAM_NAME') {
                    // Look for program ID in current route or its children
                    programId =
                        currentRoute.snapshot.params['id'] ||
                        currentRoute.firstChild?.snapshot.params['id'];
                    dynamicSmeProgramIndex = breadcrumbs.length;
                    breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
                } else if (label === 'DYNAMIC_SME_PROGRAM_NAME') {
                    // Look for SME program ID in current route or its children
                    programId =
                        currentRoute.snapshot.params['id'] ||
                        currentRoute.firstChild?.snapshot.params['id'];
                    dynamicSmeProgramIndex = breadcrumbs.length;
                    breadcrumbs.push({ label: '', url }); // Placeholder for dynamic label
                } else {
                    breadcrumbs.push({ label, url });
                }
            }

            // Move to the next child route
            currentRoute = currentRoute.firstChild!;
        } while (currentRoute);

        // Always add Dashboard as the first breadcrumb
        breadcrumbs.unshift({ label: 'Dashboard', url: '/dashboard' });

        // If a dynamic project label is needed, fetch the project name from the service
        if (projectId && dynamicProjectIndex !== null) {
            this.projetsService
                .getProjectById(projectId)
                .subscribe((project: any) => {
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
        } else if (programId && dynamicSmeProgramIndex !== null) {
            // Use ProgramSmeService to fetch SME program details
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
        } else {
            this.breadcrumbs = breadcrumbs;
        }
    }
}
