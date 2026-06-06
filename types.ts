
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
  bmi?: number;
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

export interface PharmacyProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  category: string;
}

export interface PartnerDoctor {
  id: string;
  name: string;
  specialty: string;
  clinic: string;
  rating: number;
  image: string;
  location: string;
}

export interface MedicalFacility {
  id: string;
  name: string;
  type: 'hospital' | 'clinic';
  address: string;
  specialties: string[];
  image: string;
  phone: string;
  rating: number;
}

export interface AwarenessCampaign {
  id: string;
  title: string;
  content: string;
  image: string;
  date: string;
  type: 'vaccination' | 'nutrition' | 'safety';
}

export interface Appointment {
  id: string;
  doctorId: string;
  childId: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

export interface FileItem {
  id: string;
  name: string;
  storagePath: string;
  downloadURL: string;
  size: number;
  type: string;
  folderId?: string;
  createdAt: any;
}
