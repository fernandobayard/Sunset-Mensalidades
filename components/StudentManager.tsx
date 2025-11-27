import React, { useState } from 'react';
import { Student, PlanType, PaymentMethod } from '../types';
import { PLAN_PRICES as PRICES } from '../constants';
import { Plus, CheckCircle, Clock, Trash2 } from 'lucide-react';

interface StudentManagerProps {
  students: Student[];
  onAddStudent: (student: Omit<Student, 'id' | 'lastPaymentDate'>) => void;
  onDeleteStudent: (id: string) => void;
  onRecordPayment: (studentId: string, method: PaymentMethod) => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({ 
  students, 
  onAddStudent, 
  onDeleteStudent,
  onRecordPayment 
}) => {
  // Form State
  const [name, setName] = useState('');
  const [plan, setPlan] = useState<PlanType>(PlanType.BASIC);
  const [renewalDay, setRenewalDay] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(PaymentMethod.PIX);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStudent({
      name,
      plan,
      renewalDay,
      amount: PRICES[plan],
      active: true,
    });
    // Reset and close
    setName('');
    setPlan(PlanType.BASIC);
    setRenewalDay(1);
    setIsFormOpen(false);
  };

  const handlePaymentSubmit = (studentId: string) => {
    onRecordPayment(studentId, selectedMethod);
    setPaymentModalOpen(null);
  };

  const isPaidThisMonth = (lastDate: string | null) => {
    if (!lastDate) return false;
    const d = new Date(lastDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  return (
    <div className="space-y-8">
      
      {/* Action Bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Gerenciar Alunos</h2>
          <p className="text-sm text-slate-500">{students.length} alunos cadastrados</p>
        </div>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm font-medium"
        >
          <Plus size={18} />
          Adicionar Cliente
        </button>
      </div>

      {/* Add Form */}
      {isFormOpen && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="font-semibold text-slate-800 mb-4">Novo Cadastro</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: João da Silva"
                className="w-full rounded-lg border-slate-300 border p-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Plano</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as PlanType)}
                className="w-full rounded-lg border-slate-300 border p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {Object.values(PlanType).map((p) => (
                  <option key={p} value={p}>{p} (R$ {PRICES[p].toFixed(2)})</option>
                ))}
              </select>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 mb-1">Dia Vencimento</label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={renewalDay}
                onChange={(e) => setRenewalDay(Number(e.target.value))}
                className="w-full rounded-lg border-slate-300 border p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 mt-2">
              <button 
                type="button" 
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg text-sm font-medium"
              >
                Salvar Cadastro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {students.map((student) => {
          const paid = isPaidThisMonth(student.lastPaymentDate);
          
          return (
            <div key={student.id} className={`bg-white rounded-xl p-5 shadow-sm border transition-all ${paid ? 'border-green-200 bg-green-50/30' : 'border-slate-200 hover:border-indigo-200'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className={`font-semibold text-lg ${paid ? 'text-slate-500 line-through decoration-slate-400' : 'text-slate-800'}`}>
                    {student.name}
                  </h3>
                  <p className="text-sm text-slate-500">{student.plan}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold ${paid ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {paid ? 'PAGO' : 'PENDENTE'}
                </div>
              </div>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Valor:</span>
                  <span className="font-medium text-slate-700">R$ {student.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Vencimento:</span>
                  <span className="font-medium text-slate-700">Dia {student.renewalDay}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-auto">
                {paid ? (
                  <button disabled className="flex-1 bg-slate-100 text-slate-400 py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-2 cursor-not-allowed">
                    <CheckCircle size={16} />
                    Quitado
                  </button>
                ) : (
                  <button 
                    onClick={() => setPaymentModalOpen(student.id)}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium flex justify-center items-center gap-2 transition-colors shadow-sm hover:shadow"
                  >
                    <Clock size={16} />
                    Receber
                  </button>
                )}
                
                <button 
                  onClick={() => onDeleteStudent(student.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remover aluno"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Payment Modal (Inline for simplicity of logic, could be separate) */}
              {paymentModalOpen === student.id && (
                <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 rounded-xl" style={{position: 'fixed'}}>
                  <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-sm m-4 animate-in zoom-in-95 duration-200">
                    <h4 className="font-bold text-lg mb-4 text-slate-800">Confirmar Pagamento</h4>
                    <p className="text-sm text-slate-600 mb-4">
                      Receber <strong>R$ {student.amount.toFixed(2)}</strong> de {student.name}?
                    </p>
                    
                    <div className="mb-6">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Forma de Pagamento</label>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.values(PaymentMethod).map(m => (
                          <button
                            key={m}
                            onClick={() => setSelectedMethod(m)}
                            className={`text-xs p-2 rounded border ${selectedMethod === m ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button 
                        onClick={() => setPaymentModalOpen(null)}
                        className="flex-1 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => handlePaymentSubmit(student.id)}
                        className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 shadow-sm"
                      >
                        Confirmar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {students.length === 0 && (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-400">Nenhum aluno cadastrado. Adicione o primeiro acima.</p>
        </div>
      )}
    </div>
  );
};