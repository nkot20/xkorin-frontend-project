export interface Participant {
    name: string;
    email: string;
    tel: string;
    code: string;
    programId?: string;
    promoterName: string;
    companyName?: string;
    status: string;
    invitationSentAt: Date;
    registeredAt: Date;
    completedAt: Date;
}