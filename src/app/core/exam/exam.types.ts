import { Institution } from '../institution/institution.type';

export interface Exam {
    _id: string;
    projectId: string;
    usagerId: string;
    createdAt?: Date;
    audited: boolean;
    status: string;
    progress?: number;
}
