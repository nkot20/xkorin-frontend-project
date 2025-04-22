import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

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

const TEMPLATE_SIGNATURE = '#TEMPLATE_SIGNATURE:PARTICIPANT_UPLOAD_V1';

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

  file: File | null = null;
  isUploading = false;
  uploadProgress = 0;
  dragActive = false;

  constructor(private http: HttpClient) {}

  onClose(): void {
    this.close.emit();
    this.resetState();
  }

  resetState(): void {
    this.file = null;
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

  handleFileSelect(file: File): void {
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!validTypes.includes(file.type)) {
      alert('Veuillez sélectionner un fichier CSV ou Excel valide.');
      return;
    }

    if (file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;

        if (!this.validateSignature(text)) {
          alert('Le fichier ne correspond pas au modèle requis.');
          return;
        }

        this.file = file;
      };
      reader.readAsText(file);
    } else {
      // Pour Excel, on ne peut pas lire directement la signature ici
      // Il faudra la vérifier côté backend
      this.file = file;
    }
  }

  validateSignature(fileContent: string): boolean {
    const firstLine = fileContent.split('\n')[0].trim();
    return firstLine === TEMPLATE_SIGNATURE;
  }

  uploadFile(): void {
    if (!this.file) {
      return;
    }

    this.isUploading = true;
    this.uploadProgress = 0;

    const formData = new FormData();
    formData.append('file', this.file);

    const uploadUrl = '/api/participants/upload';

    this.http.post<UploadResponse>(uploadUrl, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      finalize(() => {
        this.isUploading = false;
      })
    ).subscribe({
      next: (event: any) => {
        if (event.type === 1) {
          this.uploadProgress = Math.round(100 * event.loaded / event.total);
        } else if (event.type === 4) {
          this.uploadSuccess.emit(event.body);
          setTimeout(() => this.onClose(), 1000);
        }
      },
      error: (error) => {
        console.error('Upload failed', error);
        alert('Upload failed: ' + (error.message || 'Unknown error'));
      }
    });
  }

    
  downloadTemplate(): void {
    // Génération dynamique du template avec signature
    const templateData = {
      signature: TEMPLATE_SIGNATURE,
      columns: [
        'Nom', 'Email', 'Téléphone', 'Entreprise', 'Promoteur'
      ],
      instructions: 'Ne pas modifier la première ligne (signature système)'
    };

    // Pour CSV
    const csvContent = [
      TEMPLATE_SIGNATURE,
      templateData.columns.join(','),
      templateData.instructions
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_participants.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
