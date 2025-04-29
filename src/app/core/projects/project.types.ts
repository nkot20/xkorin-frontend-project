import { Index } from '../index/index.types';

// projecct
export interface Project {
    _id: string;
    title: string;
    financingNeeds: number;
    createdAt: string;
}

// program project
export interface ProgramProject {
    _id: string;
    initialIndex?: Index;
    auditedIndex?: Index;
    lastIndex?: Index;
}
