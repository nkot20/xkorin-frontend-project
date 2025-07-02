import { Route } from '@angular/router';
import { initialDataResolver } from 'app/app.resolvers';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { NoAuthGuard } from 'app/core/auth/guards/noAuth.guard';
import { LayoutComponent } from 'app/layout/layout.component';
import { UserRoles } from './core/role/role.types';
import { FeatureFlagGuard } from './core/feature-flags/feature-flags.guard';

export const appRoutes: Route[] = [
    // Redirect empty path to '/home'
    { path: '', pathMatch: 'full', redirectTo: 'home' },

    // Redirect signed-in user to the '/dashboards/project'
    //
    // After the user signs in, the sign-in page will redirect the user to the 'signed-in-redirect'
    // path. Below is another redirection for that path to redirect the user to the desired
    // location. This is a small convenience to keep all main routes together here on this file.
    {
        path: 'signed-in-redirect',
        pathMatch: 'full',
        redirectTo: 'dashboards/project',
    },

    // Auth routes

    {
        path: '',
        canActivate: [NoAuthGuard],
        canActivateChild: [NoAuthGuard],
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'confirmation-required',
                loadChildren: () =>
                    import(
                        'app/modules/auth/confirmation-required/confirmation-required.routes'
                    ),
            },
            {
                path: 'forgot-password',
                loadChildren: () =>
                    import(
                        'app/modules/auth/forgot-password/forgot-password.routes'
                    ),
            },
            {
                path: 'reset-password',
                loadChildren: () =>
                    import(
                        'app/modules/auth/reset-password/reset-password.routes'
                    ),
            },
            {
                path: 'change-temporary-password',
                loadChildren: () =>
                    import(
                        'app/modules/auth/change-temporary-password/change-temporary-password.routes'
                    ),
            },
            {
                path: 'sign-in',
                loadChildren: () =>
                    import('app/modules/auth/sign-in/sign-in.routes'),
            },
            {
                path: 'sign-up',
                loadChildren: () =>
                    import('app/modules/auth/sign-up/sign-up.routes'),
            },
            {
                path: 'profile-choice',
                loadChildren: () =>
                    import(
                        'app/modules/auth/profile-choice/profile-choice.routes'
                    ),
            },
            {
                path: 'confirm-email/:token',
                loadChildren: () =>
                    import(
                        'app/modules/auth/confirm-email/confirm-email.routes'
                    ),
            },
        ],
    },

    // Landing routes
    {
        path: '',
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'home',
                loadChildren: () =>
                    import('app/modules/landing/home/home.routes'),
            },

            {
                path: 'more-infos',
                loadChildren: () =>
                    import('app/modules/landing/more-infos/more-infos.routes'),
            },
        ],
    },

    // invitation route
    {
        path: '',
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'jury/invitation',
                loadChildren: () =>
                    import('app/modules/JURY/invitation/invitation.routes'),
            },
        ],
    },

    // Auth routes for authenticated users
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'sign-out',
                loadChildren: () =>
                    import('app/modules/auth/sign-out/sign-out.routes'),
            },
            {
                path: 'unlock-session',
                loadChildren: () =>
                    import(
                        'app/modules/auth/unlock-session/unlock-session.routes'
                    ),
            },
            // Profile
            {
                path: 'profile',
                loadChildren: () =>
                    import('app/modules/admin/pages/profile/profile.routes'),
            },
            // Settings
            {
                path: 'settings',
                loadChildren: () =>
                    import('app/modules/admin/pages/settings/settings.routes'),
            },
        ],
    },

    // App routes for user SME
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        data: {
            roles: [UserRoles.COMPANY_EMPLOYEE, UserRoles.COMPANY_ADMIN],
        },
        resolve: {
            initialData: initialDataResolver,
        },
        children: [
            // Dashboard
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full',
            },
            {
                path: 'dashboard',
                loadChildren: () =>
                    import(
                        'app/modules/admin/dashboards/project/project.routes'
                    ),
            },

            // Assessment
            {
                path: 'assessment/initiate',
                data: { breadcrumb: 'Initiate Assessment' },
                loadChildren: () =>
                    import(
                        'app/modules/assessment/initiate-assessment/initiate-assessment.routes'
                    ),
            },
            {
                path: 'assessment/empty',
                data: { breadcrumb: 'Empty Assessment' },
                loadChildren: () =>
                    import(
                        'app/modules/assessment/empty-assessment/empty-assessment.routes'
                    ),
            },
            {
                path: 'assessment/list',
                data: { breadcrumb: 'Assessment List' },
                loadChildren: () =>
                    import(
                        'app/modules/assessment/assessment-list/assessment-list.routes'
                    ),
            },

            // Project
            {
                path: 'project',
                data: { breadcrumb: 'Project List' },
                canActivate: [FeatureFlagGuard],
                children: [
                    {
                        path: 'list',
                        data: { breadcrumb: null },
                        loadChildren: () =>
                            import(
                                'app/modules/project/project-list/project-list.routes'
                            ),
                    },
                    {
                        path: 'details',
                        data: { breadcrumb: null },
                        children: [
                            {
                                path: '',
                                data: { breadcrumb: null },
                                loadChildren: () =>
                                    import(
                                        'app/modules/project/project-details/project-details.routes'
                                    ),
                            },
                            {
                                path: 'assessment/quiz',
                                data: { breadcrumb: 'Assessment Quiz' },
                                children: [
                                    {
                                        path: '',
                                        data: { breadcrumb: null },
                                        loadChildren: () =>
                                            import(
                                                'app/modules/assessment/assessment-quiz/assessment-quiz.routes'
                                            ),
                                    },
                                ],
                            },
                        ],
                    },
                    // {
                    //     path: 'assessment/quiz',
                    //     data: { breadcrumb: 'Assessment Quiz' },
                    //     children: [
                    //         {
                    //             path: '',
                    //             data: { breadcrumb: null },
                    //             loadChildren: () =>
                    //                 import(
                    //                     'app/modules/assessment/assessment-quiz/assessment-quiz.routes'
                    //                 ),
                    //         },
                    //     ],
                    // },
                ],
            },

            // Program routes configuration - Main routing file
            {
                path: 'program',
                data: { breadcrumb: 'Program List' },
                children: [
                    {
                        path: '',
                        redirectTo: 'list',
                        pathMatch: 'full',
                    },
                    {
                        path: 'list',
                        data: { breadcrumb: null }, // Inherit parent breadcrumb
                        loadChildren: () =>
                            import(
                                'app/modules/program-sme/program-list/program-list.routes'
                            ),
                    },
                    {
                        path: 'detail',
                        data: { breadcrumb: null }, // No breadcrumb for intermediate route
                        loadChildren: () =>
                            import(
                                'app/modules/program-sme/program-detail/program-detail.routes'
                            ),
                    },
                    {
                        path: 'needs',
                        data: { breadcrumb: null }, // No breadcrumb for intermediate route
                        loadChildren: () =>
                            import(
                                'app/modules/candidate-needs/candidate-needs-selection/candidate-needs-selection.routes'
                            ),
                    },
                ],
            },

            // Application routes (separate from program hierarchy)
            {
                path: 'application',
                data: { breadcrumb: 'Applications' },
                children: [
                    {
                        path: 'detail',
                        data: { breadcrumb: null },
                        children: [
                            {
                                path: ':id',
                                data: {
                                    breadcrumb: 'DYNAMIC_APPLICATION_NAME',
                                }, // If you need dynamic name
                                loadChildren: () =>
                                    import(
                                        'app/modules/program-sme/application-details/application-details.routes'
                                    ),
                            },
                        ],
                    },
                ],
            },

            // Program
            // {
            //     path: 'program/list',
            //     data: { breadcrumb: 'Program List' },
            //     loadChildren: () =>
            //         import(
            //             'app/modules/program-sme/program-list/program-list.routes'
            //         ),
            // },
            // {
            //     path: 'program/detail',
            //     data: { breadcrumb: 'Program Details' },
            //     loadChildren: () =>
            //         import(
            //             'app/modules/program-sme/program-detail/program-detail.routes'
            //         ),
            // },
            // {
            //     path: 'program/needs',
            //     data: { breadcrumb: 'Candidate Needs' },
            //     loadChildren: () =>
            //         import(
            //             'app/modules/candidate-needs/candidate-needs-selection/candidate-needs-selection.routes'
            //         ),
            // },

            // // Application
            // {
            //     path: 'application/detail',
            //     data: { breadcrumb: 'Application Details' },
            //     loadChildren: () =>
            //         import(
            //             'app/modules/program-sme/application-details/application-details.routes'
            //         ),
            // },
        ],
    },
    // App routes for user Institution
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        // institution role
        data: {
            roles: [UserRoles.INSTITUTION_ADMIN],
        },
        resolve: {
            initialData: initialDataResolver,
        },
        children: [
            // Dashboards
            {
                path: 'dashboards',
                children: [
                    {
                        path: 'institution',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/dashboards/analytics/analytics.routes'
                            ),
                    },
                ],
            },

            //Institutions Programs Routes
            {
                path: 'programs',
                canActivate: [AuthGuard],
                canActivateChild: [AuthGuard],
                children: [
                    {
                        path: '',
                        redirectTo: 'list',
                        pathMatch: 'full',
                    },
                    {
                        path: 'list',
                        loadChildren: () =>
                            import(
                                'app/modules/program/list-program/list-program.routes'
                            ).then((m) => m.default),
                    },
                    {
                        path: 'no-programs',
                        loadChildren: () =>
                            import(
                                'app/modules/program/empty-program/empty-program.routes'
                            ).then((m) => m.default),
                    },
                    {
                        path: 'create-programs',
                        loadChildren: () =>
                            import(
                                'app/modules/program/create-program/create-program.routes'
                            ).then((m) => m.CreateProgramRoutes),
                    },
                    {
                        path: 'list-participants/:programId',
                        loadChildren: () =>
                            import(
                                'app/modules/program/list-participants/list-participants.routes'
                            ).then((m) => m.ListParticipantsRoutes),
                    },
                    {
                        path: 'add-participant',
                        loadChildren: () =>
                            import(
                                'app/modules/program/add-participant-modal/add-participant-modal.routes'
                            ).then((m) => m.AddParticipantModalRoutes),
                    },
                    {
                        path: 'upload-list-participants/:programId',
                        loadChildren: () =>
                            import(
                                'app/modules/program/upload-participants-list-modal/upload-participants-list-modal.routes'
                            ).then((m) => m.UploadParticipantsModalRoutes),
                    },
                    {
                        path: 'confirm-distribution/:programId',
                        loadChildren: () =>
                            import(
                                'app/modules/program/modal-confirm-distribution/modal-confirm-distribution.routes'
                            ).then((m) => m.ModalConfirmDistributionRoutes),
                    },
                    {
                        path: 'details/:programId',
                        loadChildren: () =>
                            import(
                                'app/modules/program/details-program/details-program.routes'
                            ).then((m) => m.DetailsProgramRoutes),
                    },
                ],
            },
        ],
    },

    // App routes for user Jury
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        // institution role
        data: {
            roles: [UserRoles.JURY],
        },
        resolve: {
            initialData: initialDataResolver,
        },
        children: [
            // Home
            {
                path: 'jury',
                children: [
                    {
                        path: 'home',
                        loadChildren: () =>
                            import(
                                'app/modules/JURY/jury-home/jury-home.routes'
                            ),
                    },
                    {
                        path: 'criteria',
                        loadChildren: () =>
                            import(
                                'app/modules/JURY/evaluation-critera/evaluation-criteria.routes'
                            ),
                    },
                ],
            },
        ],
    },

    //App Routes for all user
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        resolve: {
            initialData: initialDataResolver,
        },
        children: [
            // Dashboards
            {
                path: 'dashboards',
                children: [
                    {
                        path: 'finance',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/dashboards/finance/finance.routes'
                            ),
                    },
                    {
                        path: 'crypto',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/dashboards/crypto/crypto.routes'
                            ),
                    },
                ],
            },

            // Apps
            {
                path: 'apps',

                children: [
                    {
                        path: 'assessments',

                        loadChildren: () =>
                            import('app/modules/admin/pages/exam/exam.routes'),
                    },
                    {
                        path: 'companies',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/pages/companies/companies.routes'
                            ),
                    },
                    {
                        path: 'programs',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/pages/programs/programs.routes'
                            ),
                    },
                    {
                        path: 'probes',
                        loadChildren: () =>
                            import(
                                'app/modules/admin/pages/probes/probes.routes'
                            ),
                    },
                    {
                        path: 'tasks',
                        loadChildren: () =>
                            import('app/modules/admin/apps/tasks/tasks.routes'),
                    },
                ],
            },

            // 404 & Catch all
            {
                path: '404-not-found',
                pathMatch: 'full',
                loadChildren: () =>
                    import(
                        'app/modules/admin/pages/error/error-404/error-404.routes'
                    ),
            },
            { path: '**', redirectTo: '404-not-found' },
        ],
    },
];
