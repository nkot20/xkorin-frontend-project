import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Route, Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import {
    Program,
    ProgramSmeService,
} from 'app/core/program-sme/program-sme.service';
import { ProgramState } from 'app/core/program-sme/program-sme.types';
import { ApplicationListComponent } from '../application-list/application-list.component';
import { TabService } from 'app/core/tab/tab.service';

@Component({
    selector: 'app-program-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatSelectModule,
        RouterModule,
        ApplicationListComponent,
    ],
    templateUrl: './program-list.component.html',
    styles: [],
})
export class ProgramListComponent implements OnInit {
    // Existing properties
    activeTab: string = 'open-programs';
    searchQuery: string = '';
    selectedSector: string = 'All activity sector';
    selectedObjective: string = 'All objectives';
    programState$: Observable<ProgramState>;

    // New properties for filtering and pagination
    filteredPrograms: Program[] = [];
    paginatedPrograms: Program[] = [];
    allPrograms: Program[] = [];

    // Pagination properties
    currentPage: number = 1;
    itemsPerPage: number = 6;
    totalPages: number = 0;

    // Filter tracking
    applyFilter: boolean = false;

    constructor(
        private programService: ProgramSmeService,
        private router: Router,
        public tabService: TabService
    ) {
        this.programState$ = this.programService.programState$;
    }

    ngOnInit(): void {
        // Fetch opened programs
        this.programService.getOpenPrograms();

        // Subscribe to program state changes
        this.programState$.subscribe((state) => {
            if (state.programs) {
                this.allPrograms = [...state.programs];
                this.applyFilters();
            }
        });

        // Subscribe to tab changes
        this.tabService.activeTab$.subscribe((tab) => {
            this.activeTab = tab;
        });
    }

    // Search functionality
    onSearchChange(): void {
        this.currentPage = 1;
        this.applyFilters();
    }

    // Sector filter functionality
    onSectorFilterChange(): void {
        this.currentPage = 1;
        this.applyFilters();
    }

    // Objective filter functionality
    onObjectiveFilterChange(): void {
        this.currentPage = 1;
        this.applyFilters();
    }

    // Apply all filters
    applyFilters(): void {
        let filtered = [...this.allPrograms];

        // Check if any filter is active
        this.applyFilter =
            this.searchQuery.trim() !== '' ||
            this.selectedSector !== 'All activity sector' ||
            this.selectedObjective !== 'All objectives';

        // Apply search filter
        if (this.searchQuery.trim()) {
            const searchTerm = this.searchQuery.toLowerCase().trim();
            filtered = filtered.filter(
                (program) =>
                    program.name.toLowerCase().includes(searchTerm) ||
                    program.description.toLowerCase().includes(searchTerm) ||
                    program.acronym.toLowerCase().includes(searchTerm)
            );
        }

        // Apply sector filter
        if (this.selectedSector !== 'All Activity Sector') {
            filtered = filtered.filter(
                (program) => program.activitySector === this.selectedSector
            );
        }

        // Apply objective filter
        if (this.selectedObjective !== 'All Objectives') {
            filtered = filtered.filter(
                (program) => program.aim === this.selectedObjective
            );
        }

        this.filteredPrograms = filtered;
        this.updatePagination();
    }

    // Clear all filters
    clearFilters(): void {
        this.searchQuery = '';
        this.selectedSector = 'All activity sector';
        this.selectedObjective = 'All objectives';
        this.currentPage = 1;
        this.applyFilters();
    }

    // Get active filters count
    getActiveFiltersCount(): number {
        let count = 0;
        if (this.searchQuery.trim()) count++;
        if (this.selectedSector !== 'All Activity Sector') count++;
        if (this.selectedObjective !== 'All Objectives') count++;
        return count;
    }

    // Pagination methods
    updatePagination(): void {
        this.totalPages = Math.ceil(
            this.filteredPrograms.length / this.itemsPerPage
        );

        if (this.currentPage > this.totalPages && this.totalPages > 0) {
            this.currentPage = this.totalPages;
        }

        this.updatePaginatedPrograms();
    }

    updatePaginatedPrograms(): void {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        this.paginatedPrograms = this.filteredPrograms.slice(
            startIndex,
            endIndex
        );
    }

    // Pagination navigation
    previousPage(): void {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.updatePaginatedPrograms();
        }
    }

    nextPage(): void {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.updatePaginatedPrograms();
        }
    }

    goToPage(page: number): void {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.updatePaginatedPrograms();
        }
    }

    getPageNumbers(): number[] {
        const pages: number[] = [];
        const maxPagesToShow = 5;

        if (this.totalPages <= maxPagesToShow) {
            for (let i = 1; i <= this.totalPages; i++) {
                pages.push(i);
            }
        } else {
            const half = Math.floor(maxPagesToShow / 2);
            let start = Math.max(1, this.currentPage - half);
            let end = Math.min(this.totalPages, start + maxPagesToShow - 1);

            if (end - start < maxPagesToShow - 1) {
                start = Math.max(1, end - maxPagesToShow + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    }

    // Existing methods
    goToProgramDetail(programId: string): void {
        console.log('ID du programme:', programId);
        this.router.navigate(['program/detail', programId]);
    }

    openApplicationModal(program: Program): void {
        // Implementation for opening application modal
        console.log('Opening application modal for:', program.name);
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }
}
