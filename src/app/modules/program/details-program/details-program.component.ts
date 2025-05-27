import { Component, OnInit } from '@angular/core';
import { CommonModule, formatDate } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
// service
import { ProgramService } from 'app/core/program/program.service';
import { ParticipantService } from 'app/core/participant/participant.service';
import { Participant, ParticipantStatus } from 'app/core/participant/participant.types';
import { Option } from 'app/core/option/option.types';
import { Phase } from 'app/core/phase/phase.types';
import { PhaseService } from 'app/core/phase/phase.service';

interface KeyInfo {
  openingDate: string;
  closingDate: string;
  totalAmount: string;
  participantsSought: number;
  programDuration: string;
}

interface ProgramManager {
  coordinator: string;
  projectManager: string;
}


interface StatisticsData {
  applicationsReceived: number;
  approvedApplications: number;
  genderDistribution: {
    men: number;
    women: number;
    youth: number;
  };
  sectorDistribution: {
    technology: number;
    agriculture: number;
    business: number;
    health: number;
  };
}

interface SDGData {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

interface ProgramPhase {
  id: number;
  title: string;
  totalCandidates: number;
  admitted: number;
  rejected: number;
  leaveNoOneBehind: number;
}

@Component({
  selector: 'app-details-program',
  standalone: true,
  imports: [
    CommonModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatTableModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatCheckboxModule,
    MatDividerModule,
    FormsModule
  ],
  templateUrl: './details-program.component.html',
  styleUrls: ['./details-program.component.scss']
})
export class DetailsProgramComponent implements OnInit {
  programId: any;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  programDetails: any;
  isLoading: boolean = false;
  phases: Phase[] = [];

  participants: any;
  filteredParticipants: Participant[] = [];
  totalParticipants: number = 0;
  searchTerm: string = '';
  statusFilter: string = '';
  allChecked: boolean = false;
  errorMessage: string = '';


  programName = 'PROGRAM OF FINANCING ACESS';
  ministry = 'Ministry Of Economy And Finance';
  applicationStatus = 'Application Under Study';
  currentPhase = 1;
  //phases = ['IDENTIFICATION OF BENEFICIARY', 'PREFINANCING', 'FINANCING', 'EQUIPMENT'];
  
  selectedTabIndex = 0;
  
  // Program description
  programDescription = 'The Innovation Support Initiative (ISI) is a program designed to provide financial and technical support to innovative startups and SMEs in their early stages of development. The program aims to stimulate the entrepreneurial ecosystem by providing essential resources to promising companies that have the potential to generate sustainable economic growth.';
  
  // General objective
  generalObjective = 'Supporting SMEs in their digital transition to improve their productivity, resilience and environmental impact.';
  
  // Specific objectives
  specificObjectives = [
    'Promote the adoption of digital tools adapted to the specific needs of SMEs',
    'Promote the adoption of digital tools adapted to the specific needs of SMEs',
    'Promote the adoption of digital tools adapted to the specific needs of SMEs',
    'Promote the adoption of digital tools adapted to the specific needs of SMEs',
    'Promote the adoption of digital tools adapted to the specific needs of SMEs'
  ];
  
  // Sectors of activity
  sectors = ['Technology', 'Agriculture', 'Business', 'Health'];
  
  // Program beneficiaries
  beneficiaries = ['Women', 'Youth'];
  
  // Application phases
  applicationPhases = [
    {
      step: 1,
      name: 'APPLICATION',
      status: 'No Start',
      description: 'For this sub-phase, you must complete a form to apply for the program. you will be approved for this step if you meet the program\'s criteria.'
    },
    {
      step: 2,
      name: 'PRESELECTION',
      status: 'Locked',
      description: 'For this sub-phase, you will need to complete an assessment to obtain your inclusive trust index or submit it if it already exists. you will have the option to renew it or submit it as is. you will validate this step based on the value of your index.'
    },
    {
      step: 3,
      name: 'SELECTION',
      status: 'Locked',
      description: 'For this sub-phase, you will need to enter your requirements into the application and appear before a physical panel. the panel will decide whether or not you pass this step and will provide the information in the application.'
    }
  ];
  
  // Eligibility criteria
  eligibilityCriteria = [
    'Location: The business must be based and operating in Cameroon.',
    'Business Age: The SME must have been in existence for at least 5 years.',
    'Number of Employees: The company must have between 5 and 7 employees at the time of application.',
    'Annual Revenue: The company\'s annual turnover must not exceed 150 million FCFA or must be between 5 and 7 M FCFA.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.',
    'Commitment: The SME agrees to comply with the program\'s conditions, including reporting and follow-up obligations.'
  ];
  
  // Evaluation criteria
  evaluationCriteria = [
    'Quality of the Business Plan',
    'Innovation Capability',
    'Economic Viability of the Project',
    'Skills and Experience of the Team',
    'Target Market and Demand Analysis',
    'Economic and Social Impact',
    'Production and Implementation Capacity',
    'Marketing and Distribution Strategy',
    'Sustainability and Environmental Impact',
    'Risk Management'
  ];
  
  // Participants data
  displayedColumns: string[] = ['select', 'name', 'email', 'code', 'company', 'sector', 'status', 'action'];
  
  // Statistics data
  statisticsData: StatisticsData = {
    applicationsReceived: 200,
    approvedApplications: 43,
    genderDistribution: {
      men: 10,
      women: 50,
      youth: 40
    },
    sectorDistribution: {
      technology: 40,
      agriculture: 40,
      business: 40,
      health: 40
    }
  };
  
  // Key information
  keyInfo: KeyInfo = {
    openingDate: 'March 12, 2025',
    closingDate: 'April 30, 2025',
    totalAmount: '3 000 000 000 CFA',
    participantsSought: 200,
    programDuration: '11 Months'
  };
  
  // Program managers
  programManagers: ProgramManager = {
    coordinator: 'M. MBIMO André',
    projectManager: 'Ing NGUESSONG'
  };
  
  // Key indicators
  keyIndicators = {
    applications: 0,
    remainingDays: '112/112',
    budgetUsed: '0 %'
  };
  
  totalProjects = 200;
  
  sdgData: SDGData[] = [
    {
      label: 'SDG 1: No Poverty',
      value: 32,
      percentage: 16,
      color: '#F59E0B'
    },
    {
      label: 'SDG 3: Good Health and Well Being',
      value: 14,
      percentage: 7,
      color: '#10B981'
    },
    {
      label: 'SDG 8: Decent Work and Economic Growth',
      value: 72,
      percentage: 36,
      color: '#DC2626'
    },
    {
      label: 'SDG 12: No Poverty',
      value: 72,
      percentage: 36,
      color: '#D97706'
    },
    {
      label: 'Other SDG',
      value: 10,
      percentage: 5,
      color: '#D1D5DB'
    }
  ];

  programPhases: ProgramPhase[] = [
    {
      id: 1,
      title: 'Identification Of Beneficiaries',
      totalCandidates: 1243,
      admitted: 200,
      rejected: 100,
      leaveNoOneBehind: 800
    },
    {
      id: 2,
      title: 'Prefinancing',
      totalCandidates: 200,
      admitted: 150,
      rejected: 10,
      leaveNoOneBehind: 40
    }
  ];

  constructor(
      private _participantService: ParticipantService,
      private _programService: ProgramService,
      private _phaseService: PhaseService,
      private _route: ActivatedRoute) {}
  
  ngOnInit(): void {
      // Get ID on the URL
      this.programId = this._route.snapshot.paramMap.get('_id');
  
      this._route.params.pipe(
        takeUntil(this._unsubscribeAll)
      ).subscribe(params => {
        if (params['programId']) {
          this.programId = params['programId'];
        }
        this.loadParticipants();
        this.loadProgramDetails();
        this.getPhases();
      });
  }
  
  //Statistics data
  getProgressWidth(value: number, total: number): number {
    return (value / total) * 100;
  }

  getCircleStrokeDasharray(percentage: number): string {
    const circumference = 2 * Math.PI * 90;
    const strokeDasharray = (percentage / 100) * circumference;
    return `${strokeDasharray} ${circumference}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return formatDate(date, 'mediumDate', 'en-US');
    // Format alternatif si vous préférez : 'dd/MM/yyyy'
  }

  calculateDuration(startDateStr: string, endDateStr: string): string {
    if (!startDateStr || !endDateStr) return 'N/A';

    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    
    // Calculation of the difference in months
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12;
    const monthDiff = months + (endDate.getMonth() - startDate.getMonth());
    
    // Calculation of the difference in days for durations < 1 month
    const dayDiff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (monthDiff === 0) {
      return `${dayDiff} day${dayDiff !== 1 ? 's' : ''}`;
    } else if (monthDiff < 12) {
      return `${monthDiff} month${monthDiff !== 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(monthDiff / 12);
      const remainingMonths = monthDiff % 12;
      return `${years} year${years !== 1 ? 's' : ''}${remainingMonths > 0 ? 
        ` ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}` : ''}`;
    }
  }
  loadProgramDetails(): void {
      this._programService.getProgramDetails(this.programId).subscribe({
        next: (response) => {
          this.programDetails = response;
          this.isLoading = false;
        },
        error: (err) => {
          this.isLoading = false;
        }
      });
  }
  loadParticipants(): void {
    this._participantService.getParticipantsByProgram(this.programId).subscribe({
      next: (response) => {
        this.participants = response;
        this.filteredParticipants = [...this.participants];
        this.totalParticipants = this.participants.length;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
      }
    });
  }
  getPhases(): void {
    this._phaseService.getPhaseWithStep().subscribe({
      next: (response: any) => {
        // Add startDate and endDate properties to facilitate form binding
        this.phases = response.map(phase => ({
          ...phase,
          startDate: phase.startDate || null,
          endDate: phase.endDate || null,
          steps: phase.steps.map(step => ({
            ...step,
            startDate: step.startDate || null,
            endDate: step.endDate || null
          }))
        }));
      },
      error: (error) => {
      }
    });
  }

  
  mapParticipantsData(responseData: any[]): Participant[] {
    return responseData.map(item => ({
      _id: item._id,
      email: item.email,
      tel: item.phoneNumber || 'N/A',
      code: item.code,
      programId: this.programId,
      promoterName: item.promoterName || 'N/A',
      companyName: item.companyName || 'N/A',
      status: this.mapStatus(item.status),
      checked: false
    })) as Participant[];
  }

  mapStatus(apiStatus: string): ParticipantStatus {
    switch (apiStatus) {
      case 'invited': return 'INVITED';
      case 'pending': return 'PENDING';
      case 'registered': return 'REGISTERED';
      case 'completed': return 'COMPLETED';
      default: return 'PENDING';
    }
  }

  changeTab(index: number): void {
    this.selectedTabIndex = index;
  }
  
  applyNow(): void {
    
  }

  getFormattedStatus(status: string): string {
    switch(status) {
      case 'invited':
        return 'Invited';
      case 'pending':
        return 'Pending';
      case 'registered':
        return 'Registered';
      case 'completed':
        return 'Completed';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  }

  filterParticipants(): void {
    if (!this.participants) {
      return;
    }
    
    this.filteredParticipants = this.participants.filter((participant: any) => {
      // Filter by search term
      const searchMatch = !this.searchTerm || 
        participant.promoterName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.companyName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.code?.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Filter by statut
      const statusMatch = !this.statusFilter || participant.status === this.statusFilter;
      
      return searchMatch && statusMatch;
    });
    
    this.totalParticipants = this.filteredParticipants.length;
  }
}