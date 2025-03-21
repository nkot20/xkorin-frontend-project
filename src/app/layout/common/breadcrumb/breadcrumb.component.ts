import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RouterModule } from '@angular/router';

interface Breadcrumb {
    label: string;
    url: string;
}

@Component({
    selector: 'app-breadcrumb',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent implements OnInit {
    breadcrumbs: Breadcrumb[] = [];

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                console.log('RouterState.root:', this.router.routerState.root);
                this.breadcrumbs = this.buildBreadcrumbs();
                console.log('Breadcrumbs:', this.breadcrumbs);
            });
    }

    private buildBreadcrumbs(): Breadcrumb[] {
        let breadcrumbs: Breadcrumb[] = [];
        let currentRoute = this.router.routerState.root;
        let url = '';

        // Log initial pour voir le snapshot complet
        console.log('Snapshot initial:', currentRoute.snapshot);

        while (currentRoute.firstChild) {
            currentRoute = currentRoute.firstChild;
            const routeURL = currentRoute.snapshot.url
                .map((segment) => segment.path)
                .join('/');
            if (routeURL) {
                url += `/${routeURL}`;
            }
            if (
                currentRoute.snapshot.data &&
                currentRoute.snapshot.data['breadcrumb']
            ) {
                breadcrumbs.push({
                    label: currentRoute.snapshot.data['breadcrumb'],
                    url,
                });
            }
        }
        return breadcrumbs;
    }
}
