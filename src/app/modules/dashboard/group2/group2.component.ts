import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatProgressBarModule,
        MatChipsModule,
    ],
    template: `
        <div class="p-6 bg-gray-50 min-h-screen">
            <!-- Header Section -->
            <div class="mb-8">
                <h1 class="text-3xl font-bold text-gray-900 mb-2">
                    Hello Nguessong Donfack !
                </h1>
                <p class="text-gray-600">
                    Xlorin helps you to structure your project, strengthen your
                    credibility, and access the funding, support, or
                    opportunities that match your needs more easily.
                </p>
            </div>

            <!-- Profile Completeness -->
            <div class="bg-white rounded-lg shadow-sm border p-4 mb-6">
                <div class="flex justify-between items-center mb-3">
                    <div class="flex items-center">
                        <div
                            class="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mr-2"
                        >
                            <svg
                                class="w-4 h-4 text-red-500"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                            >
                                <path
                                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                                />
                            </svg>
                        </div>
                        <span class="font-medium text-gray-900"
                            >Profile Completeness</span
                        >
                        <span class="ml-4 text-orange-500 font-bold">35 %</span>
                    </div>
                    <button
                        class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                    >
                        Complete
                    </button>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div
                        class="bg-red-500 h-2 rounded-full"
                        style="width: 35%"
                    ></div>
                </div>
            </div>

            <!-- Stats Cards Grid -->
            <div
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            >
                <!-- My projects -->
                <div class="bg-white rounded-lg shadow-sm border p-4">
                    <div class="flex items-start mb-4">
                        <div
                            class="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mr-3"
                        >
                            <svg
                                class="w-6 h-6 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
                                ></path>
                            </svg>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-semibold text-gray-900 text-sm">
                                My projects
                            </h3>
                            <p class="text-xs text-gray-500">My Own Project</p>
                        </div>
                    </div>
                    <div class="text-3xl font-bold text-gray-900 mb-1">16</div>
                    <p class="text-sm text-gray-600">
                        08 projects evaluated out of 12
                    </p>
                </div>

                <!-- My applications -->
                <div class="bg-white rounded-lg shadow-sm border p-4">
                    <div class="flex items-start mb-4">
                        <div
                            class="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center mr-3"
                        >
                            <svg
                                class="w-6 h-6 text-purple-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                ></path>
                            </svg>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-semibold text-gray-900 text-sm">
                                My applications
                            </h3>
                            <p class="text-xs text-gray-500">My Own Status</p>
                        </div>
                    </div>
                    <div class="text-3xl font-bold text-gray-900 mb-1">08</div>
                    <div class="text-sm">
                        <div class="text-green-600">01 accepted programs</div>
                        <div class="text-red-600">04 rejected applications</div>
                    </div>
                </div>

                <!-- Open programs -->
                <div class="bg-white rounded-lg shadow-sm border p-4">
                    <div class="flex items-start mb-4">
                        <div
                            class="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mr-3"
                        >
                            <svg
                                class="w-6 h-6 text-green-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                                ></path>
                            </svg>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-semibold text-gray-900 text-sm">
                                Open programs
                            </h3>
                            <p class="text-xs text-gray-500">
                                New opened programs
                            </p>
                        </div>
                    </div>
                    <div class="text-3xl font-bold text-gray-900 mb-2">07</div>
                    <div class="text-sm text-gray-600 mb-2">
                        Activity - Sector : Technology, Agriculture, Health &
                        Artificial Intelligence and more
                    </div>
                    <button
                        class="text-blue-600 text-sm font-medium hover:underline"
                    >
                        See all
                    </button>
                </div>

                <!-- Matching -->
                <div class="bg-white rounded-lg shadow-sm border p-4">
                    <div class="flex items-start mb-4">
                        <div
                            class="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mr-3"
                        >
                            <svg
                                class="w-6 h-6 text-red-600"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                                />
                            </svg>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-semibold text-gray-900 text-sm">
                                Matching
                            </h3>
                            <p class="text-xs text-gray-500">New matching</p>
                        </div>
                    </div>
                    <div class="text-3xl font-bold text-gray-900 mb-1">03</div>
                    <p class="text-sm text-gray-600">
                        You have programs for which you are eligible
                    </p>
                </div>
            </div>

            <!-- Main Content Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Left Column -->
                <div class="lg:col-span-2 space-y-6">
                    <!-- Row with Confidence Index and Next Actions -->
                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 ">
                        <!-- Confidence Index Card -->
                        <div
                            class="lg:col-span-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg text-white p-6"
                        >
                            <div class="text-center">
                                <div
                                    class="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4"
                                >
                                    <svg
                                        class="w-8 h-8"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            d="M16,11.78L20.24,4.45L21.97,5.45L16.74,14.5L10.23,10.75L5.46,19H22V21H2V3H4V17.54L9.5,8L16,11.78Z"
                                        />
                                    </svg>
                                </div>
                                <div class="text-4xl font-bold mb-2">
                                    4788 / 6080
                                </div>
                                <div class="text-lg font-semibold mb-4">
                                    Last INCLUSIVE CONFIDENCE INDEX
                                </div>
                                <div class="text-sm opacity-90 mb-1">
                                    Project : Agri Tech Innovation
                                </div>
                                <div class="text-sm opacity-90 mb-4">
                                    Programme : Diaspora Kitchen accelerator
                                </div>
                                <div class="text-xs opacity-80">
                                    +4.5% vs the average resource lenders on
                                    Xlorin
                                </div>
                            </div>
                        </div>

                        <!-- Next Actions -->
                        <div class="bg-white rounded-lg shadow-sm border p-4">
                            <h3 class="font-semibold text-gray-900 mb-4">
                                My next actions
                            </h3>
                            <div class="space-y-4">
                                <div
                                    class="border border-red-200 rounded-lg p-3 relative"
                                >
                                    <div
                                        class="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full"
                                    ></div>
                                    <div class="pr-4">
                                        <div class="font-medium text-sm mb-1">
                                            Prepare Jury presentation
                                            "Leadership Training"
                                        </div>
                                        <div class="text-xs text-gray-600 mb-3">
                                            Phase I Selection • Jury on August
                                            15
                                        </div>
                                        <button
                                            class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-medium w-full"
                                        >
                                            See more
                                        </button>
                                    </div>
                                </div>

                                <div
                                    class="border border-gray-200 rounded-lg p-3"
                                >
                                    <div class="font-medium text-sm mb-1">
                                        Complete your profile
                                    </div>
                                    <div class="text-xs text-gray-600 mb-3">
                                        You need to complete your profile to
                                        apply on a program
                                    </div>
                                    <button
                                        class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-medium w-full"
                                    >
                                        Complete
                                    </button>
                                </div>

                                <div
                                    class="border border-gray-200 rounded-lg p-3"
                                >
                                    <div class="font-medium text-sm mb-1">
                                        Apply for the "AgriTech 2024 Program"
                                    </div>
                                    <div class="text-xs text-gray-600 mb-3">
                                        New program open • You are eligible
                                    </div>
                                    <button
                                        class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-medium w-full"
                                    >
                                        Apply
                                    </button>
                                </div>

                                <button
                                    class="text-blue-600 text-sm font-medium hover:underline w-full text-center"
                                >
                                    See All
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Active Programs and Chart Row -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- Active Programs -->
                        <div class="bg-white rounded-lg shadow-sm border">
                            <div class="p-4 border-b">
                                <div class="flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-900">
                                        My active program(s)
                                    </h3>
                                    <span class="text-sm text-gray-500"
                                        >All Status</span
                                    >
                                </div>
                            </div>
                            <div class="p-4">
                                <div class="mb-4">
                                    <span class="font-semibold text-gray-900"
                                        >Total : 07</span
                                    >
                                </div>

                                <div class="space-y-3">
                                    <div
                                        class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                    >
                                        <div class="flex items-center">
                                            <div
                                                class="w-10 h-10 bg-gray-300 rounded-full mr-3 flex-shrink-0"
                                            ></div>
                                            <div class="min-w-0">
                                                <div
                                                    class="font-medium text-sm text-gray-900"
                                                >
                                                    Programs of Diaspora Kitchen
                                                    (PDK)
                                                </div>
                                                <div
                                                    class="text-xs text-gray-500"
                                                >
                                                    Phase 1 • Identification of
                                                    beneficiary
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            class="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-medium"
                                            >Pending</span
                                        >
                                    </div>

                                    <div
                                        class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                    >
                                        <div class="flex items-center">
                                            <div
                                                class="w-10 h-10 bg-gray-300 rounded-full mr-3 flex-shrink-0"
                                            ></div>
                                            <div class="min-w-0">
                                                <div
                                                    class="font-medium text-sm text-gray-900"
                                                >
                                                    Programs of Diaspora Kitchen
                                                    (PDK)
                                                </div>
                                                <div
                                                    class="text-xs text-gray-500"
                                                >
                                                    Phase 1 • Identification of
                                                    beneficiary
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            class="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium"
                                            >Rejected</span
                                        >
                                    </div>

                                    <div
                                        class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                    >
                                        <div class="flex items-center">
                                            <div
                                                class="w-10 h-10 bg-gray-300 rounded-full mr-3 flex-shrink-0"
                                            ></div>
                                            <div class="min-w-0">
                                                <div
                                                    class="font-medium text-sm text-gray-900"
                                                >
                                                    Programs of Diaspora Kitchen
                                                    (PDK)
                                                </div>
                                                <div
                                                    class="text-xs text-gray-500"
                                                >
                                                    Phase 2 • Preselection
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            class="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium"
                                            >Eligible</span
                                        >
                                    </div>
                                </div>

                                <button
                                    class="text-blue-600 text-sm font-medium hover:underline w-full text-center mt-4"
                                >
                                    See All
                                </button>
                            </div>
                        </div>

                        <!-- Projects Chart -->
                        <div class="bg-white rounded-lg shadow-sm border">
                            <div class="p-4 border-b">
                                <div class="flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-900">
                                        Projects per Phase (All Programs)
                                    </h3>
                                    <span class="text-sm text-gray-500"
                                        >All programs</span
                                    >
                                </div>
                            </div>
                            <div class="p-4">
                                <!-- Chart representation -->
                                <div
                                    class="relative h-48 flex items-end justify-center space-x-4"
                                >
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-gray-600 rounded-t"
                                            style="width: 40px; height: 120px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            16
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 1
                                        </div>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-blue-500 rounded-t"
                                            style="width: 40px; height: 80px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            08
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 2
                                        </div>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-blue-400 rounded-t"
                                            style="width: 40px; height: 60px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            04
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 3
                                        </div>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-gray-400 rounded-t"
                                            style="width: 40px; height: 40px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            02
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 4
                                        </div>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-gray-300 rounded-t"
                                            style="width: 40px; height: 20px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            02
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 5
                                        </div>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div
                                            class="bg-gray-200 rounded-t"
                                            style="width: 40px; height: 10px;"
                                        ></div>
                                        <div class="text-xs text-gray-600 mt-2">
                                            0
                                        </div>
                                        <div class="text-xs text-gray-500">
                                            PHASE 6
                                        </div>
                                    </div>
                                </div>

                                <div
                                    class="mt-4 flex items-center justify-center space-x-4 text-xs"
                                >
                                    <div class="flex items-center">
                                        <div
                                            class="w-3 h-3 bg-blue-500 rounded mr-1"
                                        ></div>
                                        <span class="text-gray-600">Avg</span>
                                    </div>
                                    <div class="flex items-center">
                                        <div
                                            class="w-3 h-3 bg-gray-400 rounded mr-1"
                                        ></div>
                                        <span class="text-gray-600"
                                            >Average resources of lenders</span
                                        >
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Financial and Material Needs Row -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- Financial Needs -->
                        <div class="bg-white rounded-lg shadow-sm border">
                            <div class="p-4 border-b">
                                <div class="flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-900">
                                        My financial needs
                                    </h3>
                                    <span class="text-sm text-gray-500"
                                        >All programs</span
                                    >
                                </div>
                                <div class="text-sm text-gray-500">
                                    Request submitted
                                </div>
                            </div>
                            <div class="p-4 space-y-4">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-700">Requests</span>
                                    <div class="text-right">
                                        <div
                                            class="text-2xl font-bold text-blue-600"
                                        >
                                            100 $
                                        </div>
                                        <div class="text-sm text-green-600">
                                            +12 % vs average
                                        </div>
                                    </div>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-700">Certified</span>
                                    <div class="text-right">
                                        <div
                                            class="text-2xl font-bold text-blue-600"
                                        >
                                            76 $
                                        </div>
                                        <div class="text-sm text-red-600">
                                            -17 % vs average
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Material Needs -->
                        <div class="bg-white rounded-lg shadow-sm border">
                            <div class="p-4 border-b">
                                <div class="flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-900">
                                        My material needs
                                    </h3>
                                    <span class="text-sm text-gray-500"
                                        >Agri-Tech</span
                                    >
                                </div>
                                <div class="text-sm text-gray-500">
                                    Request submitted
                                </div>
                            </div>
                            <div class="p-4 space-y-4">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-700">Requests</span>
                                    <div class="text-right">
                                        <div
                                            class="text-2xl font-bold text-blue-600"
                                        >
                                            39 equipments
                                        </div>
                                        <div class="text-sm text-green-600">
                                            +12 % vs average
                                        </div>
                                    </div>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-700">Certified</span>
                                    <div class="text-right">
                                        <div
                                            class="text-2xl font-bold text-blue-600"
                                        >
                                            26 equipments
                                        </div>
                                        <div class="text-sm text-green-600">
                                            +12 % vs average
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ESG Section -->
            <div class="bg-white rounded-lg shadow-sm border mt-8">
                <div class="p-6 border-b">
                    <div class="flex justify-between items-start">
                        <h3 class="font-semibold text-gray-900">
                            Alignment with ESG (Environmental, social and
                            Governance)
                        </h3>
                        <span class="text-sm text-gray-500">All programs</span>
                    </div>
                </div>
                <div class="p-6">
                    <p class="text-gray-600 mb-6">
                        The Sustainable Development Goals (SDGs) are 17
                        objectives defined by the UN to improve the world. Here
                        are the ones your company helps achieve through ESG:
                    </p>

                    <div class="flex justify-between items-center mb-6">
                        <div>
                            <span class="text-2xl font-bold text-green-600"
                                >4 goals achieved</span
                            >
                            <span class="text-gray-500 ml-2"
                                >out of 17 global goals</span
                            >
                        </div>
                        <div class="text-right">
                            <div class="text-sm text-gray-500">
                                Performance vs. Average
                            </div>
                            <div class="text-xl font-bold text-green-600">
                                +15% better
                            </div>
                        </div>
                    </div>

                    <!-- SDG Goals Grid -->
                    <div class="grid grid-cols-6 gap-3">
                        <!-- Row 1 -->
                        <div
                            class="bg-green-600 text-white p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">1</div>
                            <div class="text-xs">NO POVERTY</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">2</div>
                            <div class="text-xs">ZERO HUNGER</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">3</div>
                            <div class="text-xs">
                                GOOD HEALTH AND WELL-BEING
                            </div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">4</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">5</div>
                            <div class="text-xs">GENDER EQUALITY</div>
                        </div>
                        <div
                            class="bg-green-600 text-white p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">6</div>
                            <div class="text-xs">
                                CLEAN WATER AND SANITATION
                            </div>
                        </div>

                        <!-- Row 2 -->
                        <div
                            class="bg-green-600 text-white p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">7</div>
                            <div class="text-xs">
                                AFFORDABLE AND CLEAN ENERGY
                            </div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">8</div>
                            <div class="text-xs">
                                DECENT WORK AND ECONOMIC GROWTH
                            </div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">9</div>
                            <div class="text-xs">Quality education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">10</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">11</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">12</div>
                            <div class="text-xs">Quality Education</div>
                        </div>

                        <!-- Row 3 -->
                        <div
                            class="bg-green-600 text-white p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">13</div>
                            <div class="text-xs">CLIMATE ACTION</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">14</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">15</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">16</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                        <div
                            class="bg-gray-100 text-gray-600 p-3 rounded-lg text-center"
                        >
                            <div class="font-bold text-lg">17</div>
                            <div class="text-xs">Quality Education</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export class GROUP2Component {}
