export type PaymentStatus = 'paid' | 'unpaid';

export type VehicleType = 'LPT' | 'Pickup' | 'Trailer' | 'Container' | 'Other';

export interface TransportEntry {
  id: string;
  date: string;
  lrNo: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  fromPlace: string;
  toPlace: string;
  invoiceNumber: string;
  goodsWeight: number;
  rent: number;
  holting: number;
  collectionPoint: string;
  collectionPointAmount: number;
  totalRent: number;
  paymentStatus: PaymentStatus;
  paymentDate?: string;
  createdAt: string;
}

export interface ManualInvoice {
  id: string;
  name: string;
  uploadDate: string;
  fileUri: string;
}

export interface DashboardStats {
  totalEntries: number;
  totalRevenue: number;
  pendingPayments: number;
  paymentRate: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
}
