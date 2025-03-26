import { Institution } from '../institution/institution.type';

export interface Program {
    _id: string;
    institutionId?: Institution;
    name: string;
    archived: boolean;
    amount: number;
    numberOfParticipants?: number;
    status: string;
    aim: string;
    code: string;
    acronym: string;
    startDate: Date;
    endDate: Date;
    logoProgram: string;
    coordinatorName: string;
    description: string;
    //objective: string,
}

export interface  targetInstitution {
    _id?: string;
    name?: string;
}
