import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
    BehaviorSubject,
    Observable,
    catchError,
    finalize,
    of,
    tap,
} from 'rxjs';
import { environment } from 'environments/environment';
import { Program, ProgramDetails, ProgramState } from './program-sme.types';
import {
    ApplicationPayload,
    ApplicationState,
    Candidature,
    CandidatureResponse,
} from '../program-application/program-application.types';

@Injectable({
    providedIn: 'root',
})
export class ProgramSmeService {
    private apiUrl = environment.api;

    // **************program state******************************
    // initial state
    private initialProgramState: ProgramState = {
        // Opened program list
        programs: [],
        listLoading: false,

        // opened program details
        programDetails: null,
        detailsLoading: false,

        error: null,

        // eligibility criteria list
        eligibilityCriteria: null,
        criteriaLoading: false,

        // application
        applicationSubmitting: false,
        applicationSuccess: false,
        applicationError: null,
        applicationResponse: null,
    };

    // BehaviorSubject to manage the state of program
    private programState = new BehaviorSubject<ProgramState>(
        this.initialProgramState
    );

    // public Observable for components
    public programState$ = this.programState.asObservable();

    // ***************** Application state **************************
    // State for application
    private initialCandidatureState: ApplicationState = {
        candidatures: [],
        loading: false,
        error: null,
    };

    // BehaviorSubject to manage the state of application
    private candidatureState = new BehaviorSubject<ApplicationState>(
        this.initialCandidatureState
    );

    // public Observable for components
    public candidatureState$ = this.candidatureState.asObservable();

    constructor(private http: HttpClient) {}

    /**
     * Fetch opened programs
     */
    getOpenPrograms(): void {
        // update loading state
        this.updateState({ listLoading: true });

        this.http
            .get<Program[]>(`${this.apiUrl}program/open-programs`)
            .pipe(
                tap((programs) => {
                    this.updateState({
                        programs,
                        listLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load programs',
                        listLoading: false,
                    });
                    return of([]);
                }),
                finalize(() => {
                    // Ensure that loading is complete even in case of error
                    this.updateState({ listLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Fetch details of a specific program
     */
    getProgramDetails(programId: string): void {
        // initialize state
        this.updateState({ programDetails: null, detailsLoading: true });

        this.http
            .get<ProgramDetails>(`${this.apiUrl}program/details/${programId}`)
            .pipe(
                tap((programDetails) => {
                    this.updateState({
                        programDetails,
                        detailsLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load program details',
                        detailsLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateState({ detailsLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Fetch the eligibility criteria of a program for a user
     */
    getEligibilityCriteria(programId: string, userId: string): void {
        this.updateState({ eligibilityCriteria: null, criteriaLoading: true });

        this.http
            .get<any>(
                `${this.apiUrl}program/${programId}/eligibility-criteria?userId=${userId}`
            )
            .pipe(
                tap((response) => {
                    this.updateState({
                        eligibilityCriteria: response.criteria,
                        criteriaLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load criteria',
                        criteriaLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateState({ criteriaLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Submit program application
     */
    submitApplication(
        programId: string,
        userId: string,
        payload: ApplicationPayload
    ): Observable<any> {
        // Update the status to indicate that the submission is in progress
        this.updateState({
            applicationSubmitting: true,
            applicationSuccess: false,
            applicationError: null,
            applicationResponse: null,
        });

        return this.http
            .post<any>(
                `${this.apiUrl}program/${programId}/candidater/${userId}`,
                payload
            )
            .pipe(
                tap((response) => {
                    // Update status on success
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: true,
                        applicationResponse: response,
                        applicationError: null,
                    });
                }),
                catchError((error) => {
                    // Update status on error
                    const errorMessage =
                        error?.error?.message ||
                        error?.message ||
                        'Failed to submit application';
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: false,
                        applicationError: errorMessage,
                        applicationResponse: null,
                    });
                    return of({
                        success: false,
                        error: errorMessage,
                    });
                }),
                finalize(() => {
                    // Ensure that the loading state is reset even on error
                    this.updateState({ applicationSubmitting: false });
                })
            );
    }

    /**
     * Fetch application
     */
    getUserCandidatures(userId: string): void {
        // update state to show loading
        this.updateCandidatureState({
            loading: true,
            candidatures: [],
            error: null,
        });

        this.http
            .get<CandidatureResponse>(
                `${this.apiUrl}program/application/${userId}`
            )
            .pipe(
                tap((response) => {
                    this.updateCandidatureState({
                        candidatures: response.candidatures,
                        loading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateCandidatureState({
                        error: error?.message || 'Failed to load candidatures',
                        loading: false,
                        candidatures: [],
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateCandidatureState({ loading: false });
                })
            )
            .subscribe();
    }

    /**
     * update application state
     */
    private updateCandidatureState(newState: Partial<ApplicationState>): void {
        this.candidatureState.next({
            ...this.candidatureState.value,
            ...newState,
        });
    }

    /**
     * Get application details
     */
    getApplicationDetails(applicationId: string): void {
        // Update loading state
        this.updateState({
            applicationSubmitting: false,
            applicationSuccess: false,
            applicationError: null,
            applicationResponse: null,
            detailsLoading: true,
        });

        // When backend is ready, use this:
        // this.http.get<ApplicationDetails>(`${this.apiUrl}applications/${applicationId}`)
        //   .pipe(
        //     tap((response) => {
        //       this.updateState({
        //         applicationResponse: response,
        //         detailsLoading: false,
        //         error: null,
        //       });
        //     }),
        //     catchError((error) => {
        //       this.updateState({
        //         applicationError: error?.message || 'Failed to load application details',
        //         detailsLoading: false,
        //       });
        //       return of(null);
        //     }),
        //     finalize(() => {
        //       this.updateState({ detailsLoading: false });
        //     })
        //   )
        //   .subscribe();

        // For development, use mock data
        setTimeout(() => {
            const mockApplicationDetails =
                this.getMockApplicationDetails(applicationId);
            this.updateState({
                applicationResponse: mockApplicationDetails,
                detailsLoading: false,
                error: null,
            });
        }, 800); // Simulate network delay
    }

    /**
     * Mock application details data
     */
    private getMockApplicationDetails(applicationId: string): any {
        return {
            id: applicationId,
            logo: 'assets/images/unep-logo.png',
            programName: 'PROGRAM OF FINANCING ACESS',
            programType: 'PFA',
            ministry: 'Ministry Of Economy And Finance',
            progression: 2,
            currentPhase: 'IDENTIFICATION OF BENEFICIARY',
            project: 'AGRICO',
            submittedDate: 'March 12, 2025',
            supportAmount: '3 000 000 000 CFA',
            status: 'Application Under Study',

            // Phase details
            phases: [
                {
                    id: 1,
                    name: 'IDENTIFICATION OF BENEFICIARY',
                    status: 'in-progress',
                    steps: [
                        {
                            id: 1,
                            name: 'APPLICATION',
                            description:
                                'your application has been successfully submitted. you will receive a response within a few days.',
                            status: 'completed',
                        },
                        {
                            id: 2,
                            name: 'PRESELECTION',
                            description:
                                'for this sub-phase, you will need to complete an assessment to obtain your inclusive trust index or submit it if it already exists. you will have the option to renew it or submit it as is. you will validate this step based on the value of your index.',
                            status: 'in-progress',
                        },
                        {
                            id: 3,
                            name: 'SELECTION',
                            description:
                                'for this sub-phase, you will need to enter your requirements into the application and appear before a physical panel. the panel will decide whether or not you pass this step and will provide the information in the application.',
                            status: 'pending',
                        },
                    ],
                },
                {
                    id: 2,
                    name: 'PREFINANCING',
                    status: 'pending',
                    steps: [],
                },
                {
                    id: 3,
                    name: 'FINANCING',
                    status: 'pending',
                    steps: [],
                },
                {
                    id: 4,
                    name: 'EQUIPEMENT',
                    status: 'pending',
                    steps: [],
                },
            ],

            // Documents
            documents: [
                {
                    id: '1',
                    name: 'Business Plan',
                    date: '22 April, 2025',
                    type: 'pdf',
                },
                {
                    id: '2',
                    name: 'Application Summary',
                    date: '22 April, 2025',
                    type: 'pdf',
                },
                {
                    id: '3',
                    name: 'Project Summary',
                    date: '22 April, 2025',
                    type: 'pdf',
                },
            ],

            // Key information
            keyInformation: {
                submissionDate: 'March 12, 2025',
                closingDate: 'April 30, 2025',
                supportRequested: '3 000 000 000 CFA',
                participantsSought: 200,
                programDuration: '11 Months',
            },

            // Program details
            programDescription:
                'The Innovation Support Initiative (ISI) is a program designed to provide financial and technical support to innovative startups and SMEs in their early stages of development. The program aims to stimulate the entrepreneurial ecosystem by providing essential resources to promising companies that have the potential to generate sustainable economic growth.',
            generalObjective:
                'Supporting SMEs in their digital transition to improve their productivity, resilience and environmental impact.',
            specificObjectives: [
                'Promote the adoption of digital tools adapted to the specific needs of SMEs',
                'Promote the adoption of digital tools adapted to the specific needs of SMEs',
                'Promote the adoption of digital tools adapted to the specific needs of SMEs',
                'Promote the adoption of digital tools adapted to the specific needs of SMEs',
                'Promote the adoption of digital tools adapted to the specific needs of SMEs',
            ],

            // Criteria
            eligibilityCriteria: [
                {
                    id: 1,
                    description:
                        'Location: The business must be based and operating in Cameroon.',
                    checked: true,
                },
                {
                    id: 2,
                    description:
                        'Business Age: The SME must have been in existence for at least 3 years.',
                    checked: true,
                },
                {
                    id: 3,
                    description:
                        'Number of Employees: The company must have between 5 and 1 employees at the time of application.',
                    checked: true,
                },
                {
                    id: 4,
                    description:
                        "Annual Revenue: The company's annual turnover must not exceed 5 CFA or must be between 3 and 1 CFA.",
                    checked: true,
                },
                {
                    id: 5,
                    description:
                        "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
                    checked: true,
                },
                {
                    id: 6,
                    description:
                        "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
                    checked: true,
                },
                {
                    id: 7,
                    description:
                        "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
                    checked: true,
                },
            ],
            evaluationCriteria: [
                { id: 1, description: 'Quality of the Business Plan' },
                { id: 2, description: 'Innovation Capability' },
                { id: 3, description: 'Economic Viability of the Project' },
                { id: 4, description: 'Skills and Experience of the Team' },
                { id: 5, description: 'Target Market and Demand Analysis' },
                { id: 6, description: 'Economic and Social Impact' },
                {
                    id: 7,
                    description: 'Production and Implementation Capacity',
                },
                { id: 8, description: 'Marketing and Distribution Strategy' },
                {
                    id: 9,
                    description: 'Sustainability and Environmental Impact',
                },
                { id: 10, description: 'Risk Management' },
            ],

            // Managers
            programManagers: [
                { role: 'Coordinator', name: 'M. MBIMO André' },
                { role: 'Project Manager', name: 'Ing NGUESSONG' },
            ],

            // Sectors
            sectors: ['Technology', 'Agriculture', 'Business', 'Health'],
        };
    }

    // Update state
    private updateState(newState: Partial<ProgramState>): void {
        this.programState.next({
            ...this.programState.value,
            ...newState,
        });
    }
}

export { Program };
