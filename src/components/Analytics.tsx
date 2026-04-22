import React, { useMemo } from 'react';
import { Trade, AppSettings } from '../types';
import { processTrades, INITIAL_ACCOUNT_BALANCE } from '../lib/metrics';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { format } from 'date-fns';
import { formatMoney } from '../lib/utils';

export function Analytics({ trades, settings }: { trades: Trade[], settings: AppSettings }) {
  const processedTrades = useMemo(() => {
    return processTrades(trades)
      .filter(t => t.status === 'Closed')
      .sort((a, b) => new Date(a.exitDate!).getTime() - new Date(b.exitDate!).getTime());
  }, [trades]);

  const equityData = useMemo(() => {
    let balance = INITIAL_ACCOUNT_BALANCE;
    return processedTrades.map(trade => {
      balance += trade.pnl;
      return {
        date: format(new Date(trade.exitDate!), 'MMM dd'),
        fullDate: new Date(trade.exitDate!).toISOString(),
        balance: balance,
        pnl: trade.pnl
      };
    });
  }, [processedTrades]);

  if (processedTrades.length === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics</h1>
        </header>
        <div className="p-8 text-center text-slate-500 bg-white rounded-xl shadow-sm border border-slate-100">
          Close some trades to see analytics.
        </div>
      </div>
    );
  }

  const formatYAxis = (value: number) => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: settings.currency,
      maximumFractionDigits: 0
    }).format(value * settings.exchangeRate);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics</h1>
        <p className="text-slate-500 mt-2">Visual representation of your trading performance.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-6">Equity Curve</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={equityData} margin={{ top: 5, right: 20, bottom: 5, left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fill: '#64748b' }} tickLine={false} axisLine={false} />
                <YAxis 
                  domain={['auto', 'auto']} 
                  tickFormatter={formatYAxis} 
                  tick={{ fill: '#64748b' }} 
                  tickLine={false} 
                  axisLine={false} 
                  width={80}
                />
                <Tooltip 
                  formatter={(value: number) => [formatMoney(value, settings), 'Balance']}
                  labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={false}
                  activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-6">Trade PnL Distribution</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={equityData} margin={{ top: 5, right: 20, bottom: 5, left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fill: '#64748b' }} tickLine={false} axisLine={false} />
                <YAxis 
                  tickFormatter={formatYAxis} 
                  tick={{ fill: '#64748b' }} 
                  tickLine={false} 
                  axisLine={false} 
                  width={80}
                />
                <Tooltip 
                  formatter={(value: number) => [formatMoney(value, settings), 'PnL']}
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="pnl" radius={[4, 4, 4, 4]}>
                  {equityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.pnl > 0 ? '#10b981' : '#e11d48'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
