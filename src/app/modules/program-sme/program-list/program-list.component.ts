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
    // default tab
    activeTab: string = 'open-programs';

    searchQuery: string = '';
    selectedSector: string = 'All Activity Sector';
    selectedObjective: string = 'All Objectives';

    programState$: Observable<ProgramState>;

    constructor(
        private programService: ProgramSmeService,
        private router: Router,

        public tabService: TabService
    ) {
        this.programState$ = this.programService.programState$;
    }

    ngOnInit(): void {
        //    Fetch opened program
        this.programService.getOpenPrograms();
        // Subscribe to tab changes
        this.tabService.activeTab$.subscribe((tab) => {
            this.activeTab = tab;
        });
    }
    // Navigate to detail page
    goToProgramDetail(programId: string): void {
        console.log('ID du programme:', programId);
        this.router.navigate(['program/detail', programId]);
    }

    // openCandidatureModal(program: Program): void {
    //     this.currentProgram = program;

    //     const dialogRef = this.dialog.open(CandidatureDialogComponent, {
    //       width: '800px',
    //       maxHeight: '90vh',
    //       data: {
    //         program: program,
    //         programDetails: this.programDetails
    //       }
    //     });

    //     dialogRef.afterClosed().subscribe(result => {
    //       if (result === 'success') {
    //         // Rafraîchir les données si nécessaire
    //         if (this.programDetails?.program.id) {
    //           this.programService.getProgramDetails(this.programDetails.program.id);
    //         } else {
    //           this.programService.getOpenPrograms();
    //         }
    //       }
    //     });
    //   }

    // Method to format the date
    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }
}
