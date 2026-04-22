/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Journal } from './components/Journal';
import { Analytics } from './components/Analytics';
import { MetricsGuide } from './components/MetricsGuide';
import { Settings } from './components/Settings';
import { mockTrades } from './data/mockData';
import { Trade, AppSettings } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [trades, setTrades] = useState<Trade[]>(mockTrades);
  const [settings, setSettings] = useState<AppSettings>({
    currency: 'USD',
    exchangeRate: 1
  });

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <main className="flex-1 overflow-auto p-8">
        {currentTab === 'dashboard' && <Dashboard trades={trades} settings={settings} />}
        {currentTab === 'journal' && <Journal trades={trades} setTrades={setTrades} settings={settings} />}
        {currentTab === 'analytics' && <Analytics trades={trades} settings={settings} />}
        {currentTab === 'guide' && <MetricsGuide />}
        {currentTab === 'settings' && <Settings settings={settings} setSettings={setSettings} />}
      </main>
    </div>
  );
}
