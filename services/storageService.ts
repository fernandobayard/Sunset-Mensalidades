import { Student, Transaction, PlanType, PaymentMethod } from '../types';
import { STORAGE_KEYS, PLAN_PRICES } from '../constants';

// Seed data if empty
const seedData = () => {
  const students: Student[] = [
    { id: '1', name: 'Ana Silva', plan: PlanType.STANDARD, renewalDay: 5, amount: PLAN_PRICES[PlanType.STANDARD], active: true, lastPaymentDate: new Date().toISOString() },
    { id: '2', name: 'Carlos Oliveira', plan: PlanType.BASIC, renewalDay: 10, amount: PLAN_PRICES[PlanType.BASIC], active: true, lastPaymentDate: null },
    { id: '3', name: 'Beatriz Souza', plan: PlanType.PREMIUM, renewalDay: 15, amount: PLAN_PRICES[PlanType.PREMIUM], active: true, lastPaymentDate: '2023-10-15T10:00:00.000Z' },
  ];

  const transactions: Transaction[] = [
    { 
      id: 't1', 
      studentId: '1', 
      studentName: 'Ana Silva', 
      amount: PLAN_PRICES[PlanType.STANDARD], 
      date: new Date().toISOString(), 
      method: PaymentMethod.PIX 
    }
  ];

  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  
  return { students, transactions };
};

export const getStoredData = (): { students: Student[], transactions: Transaction[] } => {
  const storedStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  const storedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);

  if (!storedStudents || !storedTransactions) {
    return seedData();
  }

  try {
    return {
      students: JSON.parse(storedStudents),
      transactions: JSON.parse(storedTransactions)
    };
  } catch (e) {
    return seedData();
  }
};

export const saveStudents = (students: Student[]) => {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
};

export const saveTransactions = (transactions: Transaction[]) => {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};