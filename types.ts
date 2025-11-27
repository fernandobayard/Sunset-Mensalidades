export enum PlanType {
  BASIC = 'Básico',
  STANDARD = 'Padrão',
  PREMIUM = 'Premium',
  FAMILY = 'Família'
}

export enum PaymentMethod {
  CREDIT_CARD = 'Cartão de Crédito',
  DEBIT_CARD = 'Cartão de Débito',
  PIX = 'PIX',
  CASH = 'Dinheiro'
}

export interface Transaction {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  date: string; // ISO String
  method: PaymentMethod;
}

export interface Student {
  id: string;
  name: string;
  plan: PlanType;
  renewalDay: number; // Day of the month (1-31)
  amount: number;
  active: boolean;
  lastPaymentDate: string | null; // ISO String
}

export interface DashboardStats {
  totalRevenue: number;
  pendingCount: number;
  activeStudents: number;
}