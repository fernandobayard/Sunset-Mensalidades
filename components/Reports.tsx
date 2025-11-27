import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps } from 'recharts';
import { Transaction, Student } from '../types';
import { TrendingUp, Users, AlertCircle, History } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  students: Student[];
}

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-slate-100 shadow-lg rounded-lg">
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <p className="text-indigo-600 font-bold">
          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(payload[0].value as number)}
        </p>
      </div>
    );
  }
  return null;
};

export const Reports: React.FC<ReportsProps> = ({ transactions, students }) => {
  
  const stats = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyRevenue = transactions
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((acc, curr) => acc + curr.amount, 0);

    const activeStudents = students.filter(s => s.active).length;
    
    // Calculate pending
    // Logic: Active students who haven't paid this month
    const pendingCount = students.filter(s => {
      if (!s.active) return false;
      if (!s.lastPaymentDate) return true;
      const lastPay = new Date(s.lastPaymentDate);
      return lastPay.getMonth() !== currentMonth || lastPay.getFullYear() !== currentYear;
    }).length;

    return { monthlyRevenue, activeStudents, pendingCount };
  }, [transactions, students]);

  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString('pt-BR', { month: 'short', year: '2-digit' });
      data[key] = 0;
    }

    transactions.forEach(t => {
      const d = new Date(t.date);
      // Only consider if within range roughly (simple logic for display)
      const key = d.toLocaleString('pt-BR', { month: 'short', year: '2-digit' });
      if (data[key] !== undefined) {
        data[key] += t.amount;
      }
    });

    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Receita (Mês Atual)</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.monthlyRevenue)}
              </h3>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Pendentes</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.pendingCount}</h3>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <AlertCircle className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Alunos Ativos</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stats.activeStudents}</h3>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Evolução da Receita</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <YAxis 
                  tick={{fontSize: 12, fill: '#64748b'}} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(value) => `R$${value}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col h-96 lg:h-auto">
          <div className="flex items-center gap-2 mb-4">
            <History className="h-5 w-5 text-slate-500" />
            <h3 className="text-lg font-semibold text-slate-800">Histórico Recente</h3>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {transactions.slice().reverse().map(t => (
              <div key={t.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-800">{t.studentName}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(t.date).toLocaleDateString('pt-BR')} via {t.method}
                  </p>
                </div>
                <span className="text-sm font-bold text-green-600">
                  +{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
                </span>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-center text-slate-400 text-sm py-8">Nenhuma transação registrada.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};