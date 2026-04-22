import React, { useState } from 'react';
import { Trade, AssetType, TradeDirection, TradeStatus } from '../types';

export function NewTradeForm({ onClose, onAdd }: { onClose: () => void, onAdd: (trade: Trade) => void }) {
  const [formData, setFormData] = useState<Partial<Trade>>({
    assetType: 'Stocks',
    direction: 'Long',
    status: 'Closed',
    fees: 0,
    entryDate: new Date().toISOString().slice(0, 16)
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTrade: Trade = {
      id: Math.random().toString(36).substr(2, 9),
      asset: formData.asset!.toUpperCase(),
      assetType: formData.assetType as AssetType,
      direction: formData.direction as TradeDirection,
      status: formData.status as TradeStatus,
      entryDate: new Date(formData.entryDate!).toISOString(),
      exitDate: formData.status === 'Closed' && formData.exitDate ? new Date(formData.exitDate).toISOString() : undefined,
      entryPrice: Number(formData.entryPrice),
      exitPrice: formData.status === 'Closed' && formData.exitPrice ? Number(formData.exitPrice) : undefined,
      size: Number(formData.size),
      fees: Number(formData.fees) || 0,
      initialRisk: formData.initialRisk ? Number(formData.initialRisk) : undefined,
      setup: formData.setup,
      emotion: formData.emotion,
      mfe: formData.mfe ? Number(formData.mfe) : undefined,
      mae: formData.mae ? Number(formData.mae) : undefined,
      notes: formData.notes
    };
    onAdd(newTrade);
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Asset Symbol</label>
          <input required name="asset" value={formData.asset || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500" placeholder="e.g. AAPL, BTC/USD" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Asset Type</label>
           <select name="assetType" value={formData.assetType} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
             <option>Stocks</option>
             <option>Options</option>
             <option>Forex</option>
             <option>Futures</option>
             <option>Crypto</option>
           </select>
        </div>
        
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Direction</label>
           <select name="direction" value={formData.direction} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
             <option>Long</option>
             <option>Short</option>
           </select>
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
           <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg">
             <option>Closed</option>
             <option>Open</option>
           </select>
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Position Size</label>
           <input required type="number" step="any" name="size" value={formData.size || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Initial Risk ($)</label>
           <input type="number" step="any" name="initialRisk" value={formData.initialRisk || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="For R-Multiple" />
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Entry Date</label>
           <input required type="datetime-local" name="entryDate" value={formData.entryDate || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Entry Price</label>
           <input required type="number" step="any" name="entryPrice" value={formData.entryPrice || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>

        {formData.status === 'Closed' && (
          <>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Exit Date</label>
               <input required type="datetime-local" name="exitDate" value={formData.exitDate || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Exit Price</label>
               <input required type="number" step="any" name="exitPrice" value={formData.exitPrice || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
            </div>
          </>
        )}
        
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Commissions / Fees ($)</label>
           <input type="number" step="any" name="fees" value={formData.fees || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div></div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">MFE (Price move)</label>
           <input type="number" step="any" name="mfe" value={formData.mfe || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">MAE (Price move)</label>
           <input type="number" step="any" name="mae" value={formData.mae || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Setup / Strategy</label>
           <input name="setup" value={formData.setup || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="e.g. Breakout" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Emotion / Mindset</label>
           <input name="emotion" value={formData.emotion || ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg" placeholder="e.g. Anxious, Confident" />
        </div>
        <div className="col-span-2">
           <label className="block text-sm font-medium text-slate-700 mb-1">Notes / Lessons learned</label>
           <textarea name="notes" value={formData.notes || ''} onChange={handleInputChange} rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-6 border-t border-slate-100">
        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition text-sm font-medium">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition text-sm font-medium">Save Trade</button>
      </div>
    </form>
  )
}

