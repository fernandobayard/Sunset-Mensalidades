import { PlanType } from './types';

export const PLAN_PRICES: Record<PlanType, number> = {
  [PlanType.BASIC]: 89.90,
  [PlanType.STANDARD]: 129.90,
  [PlanType.PREMIUM]: 199.90,
  [PlanType.FAMILY]: 299.90,
};

export const STORAGE_KEYS = {
  STUDENTS: 'gms_students',
  TRANSACTIONS: 'gms_transactions',
};