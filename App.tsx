import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { StudentManager } from './components/StudentManager';
import { Reports } from './components/Reports';
import { Student, Transaction, PaymentMethod } from './types';
import { getStoredData, saveStudents, saveTransactions } from './services/storageService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'students' | 'reports'>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Initial Load
  useEffect(() => {
    const data = getStoredData();
    setStudents(data.students);
    setTransactions(data.transactions);
  }, []);

  // Persist on change
  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const handleAddStudent = (newStudentData: Omit<Student, 'id' | 'lastPaymentDate'>) => {
    const newStudent: Student = {
      ...newStudentData,
      id: crypto.randomUUID(),
      lastPaymentDate: null,
    };
    setStudents(prev => [...prev, newStudent]);
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm('Tem certeza que deseja remover este aluno?')) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleRecordPayment = (studentId: string, method: PaymentMethod) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // 1. Create Transaction
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      studentId: student.id,
      studentName: student.name,
      amount: student.amount,
      date: new Date().toISOString(),
      method: method
    };

    setTransactions(prev => [...prev, newTransaction]);

    // 2. Update Student Last Payment Date
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return { ...s, lastPaymentDate: new Date().toISOString() };
      }
      return s;
    }));
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'students' ? (
        <StudentManager 
          students={students}
          onAddStudent={handleAddStudent}
          onDeleteStudent={handleDeleteStudent}
          onRecordPayment={handleRecordPayment}
        />
      ) : (
        <Reports 
          transactions={transactions} 
          students={students} 
        />
      )}
    </Layout>
  );
};

export default App;