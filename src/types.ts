export interface Service {
  id: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  priceRangeEn: string;
  priceRangeHi: string;
  durationEn: string;
  durationHi: string;
}

export interface Booking {
  id?: string;
  customerName: string;
  phone: string;
  serviceType: string;
  applianceModel: string;
  issueDescription: string;
  preferredDate: string;
  preferredTime: string;
  address: string;
  status?: string; // "Pending" | "Assigned" | "Completed"
  createdAt?: string;
}

export interface Review {
  id?: string;
  name: string;
  location: string;
  rating: number;
  commentEn: string;
  commentHi: string;
  date?: string;
}

export type Language = "en" | "hi";

export interface DiagnosticResult {
  symptom: string;
  causes: string[];
  estimatedCost: string;
  remedy: string;
}
