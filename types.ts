export interface Student {
  id: string;
  examCode: string;
  firstName: string;
  lastName: string;
  studentId: string; // Matricule
  group: string;
}

export interface GradedStudent extends Student {
  grade: number;
  timestamp: string;
  notes?: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  SCANNER = 'SCANNER',
  MANUAL_ENTRY = 'MANUAL_ENTRY',
  GENERATOR = 'GENERATOR'
}