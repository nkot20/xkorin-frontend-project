import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { finalize, takeUntil } from 'rxjs/operators';
import { ParticipantService } from 'app/core/participant/participant.service';
import * as XLSX from 'xlsx';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';

interface UploadResponse {
  success: boolean;
  message: string;
  data?: {
    totalProcessed: number;
    errors?: Array<{
      row: number;
      message: string;
    }>;
  };
}


@Component({
  selector: 'app-upload-participants-list',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './upload-participants-list.component.html',
  styleUrls: ['./upload-participants-list.component.scss']
})
export class UploadParticipantsListComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() uploadSuccess = new EventEmitter<UploadResponse>();
  @Input() programId: string;

  file: File | null = null;
  isUploading = false;
  parsedData: any[] = [];
  uploadProgress = 0;
  dragActive = false;
  

  constructor(
    private http: HttpClient,
    private _participantService: ParticipantService,
        private _route: ActivatedRoute,
  ) {}

  onClose(): void {
    this.close.emit();
    this.resetState();
  }

  resetState(): void {
    this.file = null;
    this.parsedData = [];
    this.isUploading = false;
    this.uploadProgress = 0;
    this.dragActive = false;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragActive = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragActive = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragActive = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFileSelect(files[0]);
    }
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFileSelect(input.files[0]);
    }
  }

  private handleFileSelect(file: File): void {
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!validTypes.includes(file.type)) {
      alert('Veuillez sélectionner un fichier CSV ou Excel valide.');
      return;
    }

    this.file = file;
    this.parseFile(file);
  }
  private parseFile(file: File): void {
    const reader = new FileReader();
  
    reader.onload = () => {
      try {
        let parsedData: any[] = [];
  
        if (file.type === 'text/csv') {
          // Traitement CSV
          const text = (reader.result as string).split('\n');
          text.shift(); // Retirer la ligne de signature si nécessaire
          
          const headers = text.shift()!.split(',')
            .map(h => this.normalizeHeader(h.trim()));
  
          parsedData = text
            .filter(line => line.trim().length > 0)
            .map(line => {
              const values = line.split(',');
              return this.mapToApiFormat(headers, values);
            });
  
        } else {
          // Traitement Excel
          const data = new Uint8Array(reader.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
          const [first, ...rest] = jsonData;
          const headers = (first as string[]).map(h => this.normalizeHeader(h));
          const dataRows = rest as any[][];
  
          parsedData = dataRows.map(row => 
            this.mapToApiFormat(headers, row)
          );
        }
  
        // Validation finale
        this.parsedData = parsedData.filter(item => 
          item && this.isValidEmail(item.email)
        );
  
      } catch (error) {
        console.error('Erreur de parsing:', error);
        this.parsedData = [];
        throw new Error('Format de fichier invalide');
      }
    };
  
    if (file.type === 'text/csv') {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  }
  
  // Normalisation des en-têtes
  private normalizeHeader(header: string): string {
    const headerMap: Record<string, string> = {
      'email': 'email',
      'e-mail': 'email',
      'mail': 'email',
      'phone': 'tel',
      'téléphone': 'tel',
      'phone number': 'tel',
      'phonenumber': 'tel',
      'company': 'companyName',
      'entreprise': 'companyName',
      'promoter': 'promoterName',
      'promoteur': 'promoterName'
    };
  
    return headerMap[header.toLowerCase()] || header;
  }
  
  // Mapping vers le format API
  private mapToApiFormat(headers: string[], values: any[]): any {
    const result: any = {};
    
    headers.forEach((header, index) => {
      if (header && values[index] !== undefined && values[index] !== null) {
        const value = values[index]?.toString().trim();
        
        switch(header) {
          case 'email':
            result.email = value.toLowerCase();
            break;
          case 'tel':
            // Nettoyage du numéro de téléphone
            result.tel = this.cleanPhoneNumber(value);
            break;
          case 'companyName':
            result.companyName = value;
            break;
          case 'promoterName':
            result.promoterName = value;
            break;
        }
      }
    });
  
    return result;
  }
  
  // Nettoyage des numéros de téléphone
  private cleanPhoneNumber(phone: string): string {
    // Supprime tout sauf chiffres et +
    return phone.replace(/[^\d+]/g, '');
  }
  
  // Validation email
  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  uploadFile(): void {
  if (!this.file || !this.parsedData.length || !this.programId) return;

  this.isUploading = true;

  const dataToSend = this.parsedData.map(participant => ({
    ...participant,
    programId: this.programId
  }));

  this._participantService.uploadListParticipantsOnProgram(dataToSend)
    .pipe(finalize(() => this.isUploading = false))
    .subscribe({
      next: (response) => {
        // Gestion de la réponse réussie mais avec des échecs partiels
        if (response.success) {
          const successCount = response.counts?.success || 0;
          const errorCount = response.counts?.error || 0;
          
          

          // Afficher les erreurs détaillées dans la console
          if (response.data) {
            const errors = response.data.filter(item => item.status === 'error');
            console.log('Détails des erreurs :', errors);
            
            // Optionnel : Afficher les erreurs à l'utilisateur
            errors.forEach(error => {
              
            });
          }
        }
      },
      error: (err) => {
        // Gestion des erreurs HTTP/network
        console.error('Erreur de requête :', err);
        
      }
    });
}
  

  async downloadTemplate() {
    // 1. Préparer les données
    const columns = ['email', 'tel', 'companyName', 'promoterName'];
    const worksheetData = [
      columns,
      ['email', 'tel', 'companyName', 'promoterName'],
      //['email', 'Phone number', 'Entreprise Name', 'Promotor Name'],
      ['exemplenrj12@mail.com', '+331234557289', 'Ma Société nrj', 'Jean Dupont2 nrj']
    ];
  
    // 2. Créer un classeur Excel
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  
    // 3. Styliser les colonnes (optionnel)
    worksheet['!cols'] = [
      { width: 25 },
      { width: 20 },
      { width: 30 },
      { width: 25 }
    ];
  
    // 4. Ajouter la feuille au classeur
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');
  
    // 5. Générer le fichier et le télécharger
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_participants.xlsx';
    a.click();
    window.URL.revokeObjectURL(url);
  }
  
}
