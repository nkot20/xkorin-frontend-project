export interface ActivitySectorTitle {
    fr: string;
    en: string;
}

export interface ActivitySectorData {
    Title: ActivitySectorTitle;
}

export interface ActivitySector {
    _id: string;
    ACTIVITY_SECTOR: ActivitySectorData;
    number: number;
}

export interface ActivitySectorResponse {
    success: boolean;
    message: string;
    data: ActivitySector[];
} 