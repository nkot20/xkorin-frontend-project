export interface Activity {
    NAF: string;
    activity: string;
}

export interface ActivitySector {
    _id: string;
    Title: string;
    ACTIVITY: Activity[];
    createdAt?: string;
    updatedAt?: string;
    __v?: number;
}
