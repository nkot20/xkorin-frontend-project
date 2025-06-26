import {
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component, inject,
    ViewChild,
    ViewEncapsulation
} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from "@angular/material/paginator";
import {MatSort, MatSortModule, Sort} from "@angular/material/sort";
import {map, merge, Observable, Subject, switchMap, takeUntil} from "rxjs";
import {Program} from "../../../../../core/program/program.types";
import {
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormControl,
    UntypedFormGroup,
    Validators
} from "@angular/forms";
import {Pagination} from "../../../../../core/pagination/Pagination";
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {ProgramService} from "../../../../../core/program/program.service";
import {LiveAnnouncer} from "@angular/cdk/a11y";
import {FuseConfirmationService} from "../../../../../../@fuse/services/confirmation";
import {CdkScrollable} from "@angular/cdk/scrolling";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatTableModule} from "@angular/material/table";
import {MatSelectModule} from "@angular/material/select";
import {MatOptionModule} from "@angular/material/core";
import {AsyncPipe, I18nPluralPipe, NgClass, NgFor, NgIf, NgTemplateOutlet, PercentPipe} from "@angular/common";
import {MatIconModule} from "@angular/material/icon";
import {MatInputModule} from "@angular/material/input";
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {MatTooltipModule} from "@angular/material/tooltip";
import {MatProgressBarModule} from "@angular/material/progress-bar";
import {MatButtonModule} from "@angular/material/button";
import {InstitutionService} from "../../../../../core/institution/institution.service";
import {Institution} from "../../../../../core/institution/institution.type";
import {MatDialog} from "@angular/material/dialog";
import {ModalCreateProgramComponent} from "../modal-create-program/modal-create-program.component";
import {MatMenuModule} from "@angular/material/menu";
import {TranslocoModule, TranslocoService} from "@ngneat/transloco";

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [ReactiveFormsModule, CdkScrollable, MatFormFieldModule, MatSortModule, MatTableModule, MatPaginatorModule, MatSelectModule, MatOptionModule, NgFor, MatIconModule, MatInputModule, MatSlideToggleModule, NgIf, NgClass, NgTemplateOutlet, MatTooltipModule, MatProgressBarModule, MatButtonModule, RouterLink, PercentPipe, I18nPluralPipe, AsyncPipe, MatSortModule, MatMenuModule, TranslocoModule],
})
export class ListComponent implements AfterViewInit {

    @ViewChild(MatPaginator) _paginator: MatPaginator;
    @ViewChild(MatSort) _sort: MatSort;
    readonly dialog = inject(MatDialog);

    institutionId: string;
    programs$: Observable<Program[]>;
    searchInputControl: UntypedFormControl = new UntypedFormControl();
    
    // Filter controls
    objectiveFilterControl: UntypedFormControl = new UntypedFormControl('all');
    statusFilterControl: UntypedFormControl = new UntypedFormControl('all');

    displayColumns: string[] = ['logo', 'acronym', 'objective', 'coordinator', 'participants', 'amount', 'status', 'action'];

    pagination: Pagination;
    flashMessage: 'success' | 'error' | null = null;
    isLoading: boolean = false;
    isInitialLoad: boolean = true;
    suggestionDetailsState: { [key: string]: boolean } = {};
    showDetails: boolean = false;

    selectedProgram: Program | null = null;
    selectedProgramForm: UntypedFormGroup;
    institutions: Institution[];

    // Filter options - will be translated dynamically
    objectiveOptions: { value: string, labelKey: string }[] = [
        { value: 'all', labelKey: 'ProgramList.all-objectives' },
        { value: 'financing', labelKey: 'ProgramList.financing' },
        { value: 'entrepreneurship', labelKey: 'ProgramList.entrepreneurship' },
        { value: 'innovation', labelKey: 'ProgramList.innovation' },
        { value: 'sustainability', labelKey: 'ProgramList.sustainability' }
    ];

    statusOptions: { value: string, labelKey: string }[] = [
        { value: 'all', labelKey: 'ProgramList.all-status' },
        { value: 'active', labelKey: 'ProgramList.active' },
        { value: 'not_started', labelKey: 'ProgramList.not-started' },
        { value: 'completed', labelKey: 'ProgramList.completed' },
        { value: 'archived', labelKey: 'ProgramList.archived' }
    ];

    // Skeleton array for loading state
    skeletonArray = Array(10).fill(0);

    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        private _router: Router,
        private _programsService: ProgramService,
        private _liveAnnouncer: LiveAnnouncer,
        private _formBuilder: UntypedFormBuilder,
        private _fuseConfirmationService: FuseConfirmationService,
        private _institutionService: InstitutionService,
        private _translocoService: TranslocoService
    ) {}

    ngOnInit(): void {
        this.initializeData();
        this.setupForm();
        this.setupFilterSubscriptions();
    }

    initializeData(): void {
        this.institutionId = localStorage.getItem('%institution%');
        
        // Load institutions
        this._institutionService.institutions$.subscribe(value => {
            this.institutions = value.filter(item => item._id !== this.institutionId);
        });

        // Get the pagination
        this._programsService.pagination$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((pagination: any) => {
                this.pagination = pagination;
                this._changeDetectorRef.markForCheck();
            });

        // Initial load with proper pagination (10 per page)
        this.loadPrograms();
    }

    setupForm(): void {
        this.selectedProgramForm = this._formBuilder.group({
            _id: [''],
            name: [''],
            targetInstitutionId: [''],
        });
    }

    setupFilterSubscriptions(): void {
        // Subscribe to search input field value changes
        this.searchInputControl.valueChanges
            .pipe(
                takeUntil(this._unsubscribeAll),
                switchMap(query => this.performSearch(query))
            )
            .subscribe();

        // Subscribe to filter changes
        merge(
            this.objectiveFilterControl.valueChanges,
            this.statusFilterControl.valueChanges
        ).pipe(
            takeUntil(this._unsubscribeAll)
        ).subscribe(() => {
            this.loadPrograms();
        });
    }

    loadPrograms(): void {
        this.isLoading = true;
        const searchQuery = this.searchInputControl.value || '';
        const objectiveFilter = this.objectiveFilterControl.value;
        const statusFilter = this.statusFilterControl.value;
        
        this._programsService.getProgramsByInstitutionId(
            0, 
            10, 
            'creation_date', 
            'asc', 
            searchQuery, 
            this.institutionId
        ).subscribe({
            next: (response) => {
                this.programs$ = this._programsService.programs$;
                this.isLoading = false;
                this.isInitialLoad = false;
                this._changeDetectorRef.markForCheck();
            },
            error: (error) => {
                this.isLoading = false;
                this.isInitialLoad = false;
                this._changeDetectorRef.markForCheck();
            }
        });
    }

    performSearch(query: string): Observable<any> {
        this.isLoading = true;
        const objectiveFilter = this.objectiveFilterControl.value;
        const statusFilter = this.statusFilterControl.value;
        
        return this._programsService.getProgramsByInstitutionId(
            0, 
            10, 
            'creation_date', 
            'asc', 
            query, 
            this.institutionId
        );
    }

    ngAfterViewInit(): void {
        if (this._sort && this._paginator) {
            // Set the initial sort
            this._sort.sort({
                id: 'creation_date',
                start: 'asc',
                disableClear: true
            });

            // Set pagination to 10 items per page
            this._paginator.pageSize = 10;
            this._paginator.pageSizeOptions = [10, 25, 50, 100];

            this._changeDetectorRef.markForCheck();

            this._sort.sortChange
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe(() => {
                    // Reset back to the first page
                    this._paginator.pageIndex = 0;
                });

            merge(this._sort.sortChange, this._paginator.page).pipe(
                switchMap(() => {
                    this.isLoading = true;
                    const searchQuery = this.searchInputControl.value || '';
                    const objectiveFilter = this.objectiveFilterControl.value;
                    const statusFilter = this.statusFilterControl.value;

                                         return this._programsService.getProgramsByInstitutionId(
                         this._paginator.pageIndex, 
                         this._paginator.pageSize, 
                         this._sort.active, 
                         this._sort.direction, 
                         searchQuery, 
                         this.institutionId
                     );
                }),
                map(() => {
                    this.isLoading = false;
                    this._changeDetectorRef.markForCheck();
                })
            ).subscribe();
        }
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    // Filter methods
    onObjectiveFilterChange(value: string): void {
        this.objectiveFilterControl.setValue(value);
    }

    onStatusFilterChange(value: string): void {
        this.statusFilterControl.setValue(value);
    }

    getSelectedObjectiveLabel(): string {
        const selected = this.objectiveOptions.find(opt => opt.value === this.objectiveFilterControl.value);
        return selected ? this._translocoService.translate(selected.labelKey) : this._translocoService.translate('ProgramList.all-objectives');
    }

    getSelectedStatusLabel(): string {
        const selected = this.statusOptions.find(opt => opt.value === this.statusFilterControl.value);
        return selected ? this._translocoService.translate(selected.labelKey) : this._translocoService.translate('ProgramList.all-status');
    }

    // Program methods
    updateSelectedProgram(): void {
        const program = this.selectedProgramForm.getRawValue();

        this._programsService.updateProgram(program._id, program).subscribe(() => {
            this.loadPrograms();
            this.showFlashMessage('success');
        });
    }

    archivedSelectedProgram(): void {
        const confirmation = this._fuseConfirmationService.open({
            title: this._translocoService.translate('ProgramList.archive-program'),
            message: this._translocoService.translate('ProgramList.archive-confirmation'),
            actions: {
                confirm: {
                    label: this._translocoService.translate('ProgramList.archive'),
                },
            },
        });

        confirmation.afterClosed().subscribe((result) => {
            if (result === 'confirmed') {
                const program = this.selectedProgramForm.getRawValue();
                this._programsService.archivedProgram(program._id).subscribe(() => {
                    this.closeDetails();
                    this.loadPrograms();
                });
            }
        });
    }

    openDialog(): void {
        const dialogRef = this.dialog.open(ModalCreateProgramComponent, {
            width: '600px',
            disableClose: true
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadPrograms();
            }
        });
    }

    showFlashMessage(type: 'success' | 'error'): void {
        this.flashMessage = type;
        this._changeDetectorRef.markForCheck();

        setTimeout(() => {
            this.flashMessage = null;
            this._changeDetectorRef.markForCheck();
        }, 3000);
    }

    toggleDetails(programId: string): void {
        if (this.selectedProgram && this.selectedProgram._id === programId) {
            this.closeDetails();
            return;
        }
        
        this._programsService.getProgramDetails(programId)
            .subscribe((program) => {
                this.selectedProgram = program;
                this.selectedProgramForm.patchValue(program);
                this._changeDetectorRef.markForCheck();
            });
    }

    closeDetails(): void {
        this.selectedProgram = null;
    }

    trackByFn(index: number, item: any): any {
        return item._id || index;
    }

    // Status display methods
    getStatusDisplay(program: Program): string {
        if (program.archived) {
            return this._translocoService.translate('ProgramList.archived');
        }
        // Add logic based on program status
        return this._translocoService.translate('ProgramList.not-started');
    }

    getStatusClass(program: Program): string {
        if (program.archived) {
            return 'bg-red-100 text-red-800';
        }
        return 'bg-yellow-100 text-yellow-800';
    }

    // Translation helper methods
    getTranslation(key: string): string {
        return this._translocoService.translate(key);
    }

    // Amount formatting
    formatAmount(amount: number): string {
        if (!amount) return '0';
        return new Intl.NumberFormat('fr-FR').format(amount);
    }
}
