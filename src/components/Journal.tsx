import React, { useState } from 'react';
import { Trade } from '../types';
import { processTrades } from '../lib/metrics';
import { Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { NewTradeForm } from './NewTradeForm';

import React, { useState, useRef } from 'react';
import { Trade, AppSettings, AssetType, TradeDirection, TradeStatus } from '../types';
import { processTrades } from '../lib/metrics';
import { Plus, X, Upload, Info } from 'lucide-react';
import { format } from 'date-fns';
import { cn, formatMoney } from '../lib/utils';
import { NewTradeForm } from './NewTradeForm';
import Papa from 'papaparse';
import * as xlsx from 'xlsx';

export function Journal({ trades, setTrades, settings }: { trades: Trade[], setTrades: React.Dispatch<React.SetStateAction<Trade[]>>, settings: AppSettings }) {
  const [isAdding, setIsAdding] = useState(false);
  const [showImportGuide, setShowImportGuide] = useState(false);
  const [filterAssetType, setFilterAssetType] = useState<string>('All');
  const [filterDirection, setFilterDirection] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processedTrades = processTrades(trades)
    .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime())
    .filter(trade => {
      if (filterAssetType !== 'All' && trade.assetType !== filterAssetType) return false;
      if (filterDirection !== 'All' && trade.direction !== filterDirection) return false;
      if (filterStatus !== 'All' && trade.status !== filterStatus) return false;
      return true;
    });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        complete: (results) => processImportedData(results.data),
        skipEmptyLines: true
      });
    } else if (file.name.endsWith('.xlsx')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        const wb = xlsx.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = xlsx.utils.sheet_to_json(ws);
        processImportedData(data);
      };
      reader.readAsBinaryString(file);
    }
  };

  const processImportedData = (data: any[]) => {
    const newTrades: Trade[] = data.map((row: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      asset: (row.Asset || row.asset || 'UNKNOWN').toString().toUpperCase(),
      assetType: (row.AssetType || row.assetType || 'Stocks') as AssetType,
      direction: (row.Direction || row.direction || 'Long') as TradeDirection,
      status: (row.Status || row.status || 'Closed') as TradeStatus,
      entryDate: new Date(row.EntryDate || row.entryDate || Date.now()).toISOString(),
      exitDate: (row.ExitDate || row.exitDate) ? new Date(row.ExitDate || row.exitDate).toISOString() : undefined,
      entryPrice: parseFloat(row.EntryPrice || row.entryPrice || 0),
      exitPrice: (row.ExitPrice || row.exitPrice) ? parseFloat(row.ExitPrice || row.exitPrice) : undefined,
      size: parseFloat(row.Size || row.size || 0),
      fees: parseFloat(row.Fees || row.fees || 0),
      initialRisk: (row.InitialRisk || row.initialRisk) ? parseFloat(row.InitialRisk || row.initialRisk) : undefined,
      setup: row.Setup || row.setup || '',
      emotion: row.Emotion || row.emotion || '',
      notes: row.Notes || row.notes || ''
    }));

    setTrades(prev => [...prev, ...newTrades]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <header>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Trading Journal</h1>
          <p className="text-slate-500 mt-2">Log and analyze your individual trades.</p>
        </header>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowImportGuide(true)}
            className="flex items-center px-3 py-2 text-slate-500 hover:text-slate-700 transition"
            title="View Import Format Instructions"
          >
            <Info className="w-5 h-5 mr-2" />
            <span className="text-sm font-medium">Format</span>
          </button>
          <input 
            type="file" 
            accept=".csv, .xlsx" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition font-medium"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import (CSV/XLSX)
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Trade
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-4 flex-wrap">
        <select 
          value={filterAssetType} 
          onChange={(e) => setFilterAssetType(e.target.value)}
          className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="All">All Assets</option>
          <option value="Stocks">Stocks</option>
          <option value="Options">Options</option>
          <option value="Forex">Forex</option>
          <option value="Futures">Futures</option>
          <option value="Crypto">Crypto</option>
        </select>

        <select 
          value={filterDirection} 
          onChange={(e) => setFilterDirection(e.target.value)}
          className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="All">All Directions</option>
          <option value="Long">Long</option>
          <option value="Short">Short</option>
        </select>

        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-white border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="All">All Status</option>
          <option value="Closed">Closed</option>
          <option value="Open">Open</option>
        </select>
      </div>

      {showImportGuide && (
         <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full">
              <div className="flex justify-between items-center p-6 border-b border-slate-100">
                <h2 className="text-xl font-semibold">Import Format Guide</h2>
                <button onClick={() => setShowImportGuide(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-600">
                  To ensure your CSV or XLSX file is processed correctly, please ensure the top row of your spreadsheet utilizes the following header names (capitalization is ignored, spaces are <strong>not</strong> allowed).
                </p>
                <div className="bg-slate-50 p-4 rounded-lg font-mono text-sm text-emerald-700 break-words">
                  Asset, AssetType, Direction, Status, EntryDate, ExitDate, EntryPrice, ExitPrice, Size, Fees, InitialRisk, Setup, Emotion, Notes
                </div>
                <div className="text-sm text-slate-600 space-y-2 mt-4">
                  <p><strong>Required fields:</strong> Asset, EntryPrice, EntryDate, Size.</p>
                  <p><strong>Variables:</strong></p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><code className="text-xs bg-slate-100 px-1 rounded">AssetType</code> must be: Stocks, Options, Forex, Futures, Crypto.</li>
                    <li><code className="text-xs bg-slate-100 px-1 rounded">Direction</code> must be: Long or Short.</li>
                    <li><code className="text-xs bg-slate-100 px-1 rounded">Status</code> must be: Open or Closed.</li>
                    <li><code className="text-xs bg-slate-100 px-1 rounded">EntryDate/ExitDate</code> must be an ISO format string or compatible Date format (e.g., YYYY-MM-DD HH:MM).</li>
                  </ul>
                </div>
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-100 text-right rounded-b-xl">
                 <button onClick={() => setShowImportGuide(false)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">Got it</button>
              </div>
            </div>
         </div>
      )}

      {isAdding && (
         <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-slate-100">
                <h2 className="text-xl font-semibold">Log New Trade</h2>
                <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <NewTradeForm onClose={() => setIsAdding(false)} onAdd={(t) => setTrades(prev => [...prev, t])} />
              </div>
            </div>
         </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Asset</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Dir</th>
                <th className="px-6 py-4">Size</th>
                <th className="px-6 py-4">Entry</th>
                <th className="px-6 py-4">Exit</th>
                <th className="px-6 py-4">PnL</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedTrades.map(trade => (
                <tr key={trade.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{format(new Date(trade.entryDate), 'MMM d, yyyy HH:mm')}</td>
                  <td className="px-6 py-4 font-bold">{trade.asset}</td>
                  <td className="px-6 py-4 text-slate-500">{trade.assetType}</td>
                  <td className="px-6 py-4">
                    <span className={cn("px-2 py-1 rounded text-xs font-semibold", trade.direction === 'Long' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700')}>
                      {trade.direction}
                    </span>
                  </td>
                  <td className="px-6 py-4">{trade.size}</td>
                  <td className="px-6 py-4">{formatMoney(trade.entryPrice, settings)}</td>
                  <td className="px-6 py-4">{trade.exitPrice !== undefined ? formatMoney(trade.exitPrice, settings) : '-'}</td>
                  <td className={cn("px-6 py-4 font-bold", trade.pnl > 0 ? "text-emerald-600" : trade.pnl < 0 ? "text-rose-600" : "text-slate-500")}>
                    {trade.status === 'Closed' ? formatMoney(trade.pnl, settings) : '-'}
                  </td>
                  <td className="px-6 py-4">
                     <span className={cn("px-2 py-1 rounded text-xs font-semibold", trade.status === 'Open' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700')}>
                      {trade.status}
                    </span>
                  </td>
                </tr>
              ))}
              {processedTrades.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-6 py-8 text-center text-slate-500">No trades successfully documented yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
