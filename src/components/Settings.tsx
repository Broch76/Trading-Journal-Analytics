import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { Save, RefreshCw } from 'lucide-react';

export function Settings({ settings, setSettings }: { settings: AppSettings, setSettings: React.Dispatch<React.SetStateAction<AppSettings>> }) {
  const [currency, setCurrency] = useState(settings.currency);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const currencies = ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'INR', 'CHF', 'CNY', 'NZD'];

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    try {
      let rate = 1;
      if (currency !== 'USD') {
        // Fetch from a free public API for exchange rates. 
        // Note: For a strictly XE.com integration, one would need a paid XE API key.
        // We use exchangerate-api as a robust free fallback for accurate live translation.
        const res = await fetch(`https://api.exchangerate-api.com/v4/latest/USD`);
        const data = await res.json();
        rate = data.rates[currency] || 1;
      }
      
      setSettings({ currency, exchangeRate: rate });
      setMessage(`Settings saved! Live exchange rate applied: 1 USD = ${rate} ${currency}`);
    } catch (err) {
      console.error(err);
      setMessage('Failed to fetch live exchange rate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-2">Configure application preferences and reporting currency.</p>
      </header>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4 border-b border-slate-100 pb-2">Reporting Currency</h2>
          <p className="text-sm text-slate-500 mb-4">
            Select the currency you wish to view your metrics in. We automatically translate values from your base currency (USD) using live exchange rates.
          </p>
          
          <div className="max-w-xs space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-4 py-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                {currencies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={handleSave}
              disabled={loading}
              className="flex items-center justify-center w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save & Update Rates
            </button>

            {message && (
              <p className={`text-sm ${message.includes('Failed') ? 'text-rose-600' : 'text-emerald-600'}`}>
                {message}
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100">
           <p className="text-xs text-slate-400">
             Note: System assumes default data entry in USD for calculation purposes. The exchange rate transforms the dashboard and journal reporting displays into your selected currency. Built to be extensible to XE.com Enterprise API.
           </p>
        </div>
      </div>
    </div>
  );
}
