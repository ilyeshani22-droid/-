
export interface Child {
  id: string;
  name: string;
  birthDate: string;
  birthPlace: string;
  gender: 'male' | 'female';
  healthRecordNumber?: string;
  state?: string;
  municipality?: string;
}

export interface GrowthRecord {
  date: string;
  ageInMonths: number;
  weight: number; // kg
  height: number; // cm
  headCircumference?: number; // cm
}

export interface Vaccination {
  id: string;
  name: string;
  targetAge: number; // in months
  status: 'pending' | 'completed' | 'overdue';
  dateAdministered?: string;
  description: string;
}

export interface SymptomLog {
  id: string;
  date: string;
  symptom: string;
  severity: 'low' | 'medium' | 'high';
  notes: string;
}

export interface Consultation {
  id: string;
  date: string;
  doctorName: string;
  specialty: string;
  reason: string;
  notes: string;
}
