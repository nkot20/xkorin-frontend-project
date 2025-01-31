export interface Program {
    //_id: string;
    //institutionId?: string;
    //name?: string;
    //targetInstitutionId?: string;
    //targetName?: string;
    //archived?: boolean;
    //code?: string;
    //targetInstitution?: targetInstitution;
    //numberOfParticipants?: number;
    //amount?: number;
    //Added
    logo: string;
    code:string;
    acronym: string;
    objective: string,
    coordinator: string,
    participants: number,
    status: string
}

export interface  targetInstitution {
    _id?: string;
    name?: string;
}
