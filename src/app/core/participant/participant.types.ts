export type ParticipantStatus = 'PENDING' | 'INVITED' | 'REGISTERED' | 'COMPLETED';

export interface Participant {
  _id?: string;
  email: string;
  tel?: string;
  code?: string;
  programId: string;
  promoterName?: string;
  companyName?: string;
  status?: ParticipantStatus;
  invitationSentAt?: Date | null;
  registeredAt?: Date | null;
  completedAt?: Date | null;
  formData?: any;
  createdAt?: Date;
  updatedAt?: Date;
}
