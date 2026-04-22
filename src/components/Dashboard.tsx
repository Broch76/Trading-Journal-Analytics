import React from 'react';
import { Trade, AppSettings } from '../types';
import { processTrades, calculateMetrics } from '../lib/metrics';
import { 
  TrendingUp, TrendingDown, DollarSign, Activity, 
  Target, BarChart2, Clock, AlertTriangle 
} from 'lucide-react';
import { cn, formatMoney } from '../lib/utils';

export function Dashboard({ trades, settings }: { trades: Trade[], settings: AppSettings }) {
  const processed = processTrades(trades);
  const metrics = calculateMetrics(processed);

  const formatPercent = (val: number) => `${val.toFixed(2)}%`;
  const formatNumber = (val: number, decimals = 2) => val.toFixed(decimals);

  function MetricCard({ title, value, subtitle, icon: Icon, positive }: { title: string, value: string | number, subtitle?: string, icon?: any, positive?: boolean }) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-sm font-medium text-slate-500">{title}</h3>
          {Icon && <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><Icon className="w-4 h-4" /></div>}
        </div>
        <div className="mt-auto">
          <p className={cn(
            "text-2xl font-bold tracking-tight",
            positive === true ? "text-emerald-600" : positive === false ? "text-rose-600" : "text-slate-900"
          )}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
      </div>
    );
  }

  function SectionTitle({ children }: { children: React.ReactNode }) {
    return <h2 className="text-lg font-semibold tracking-tight text-slate-900 mt-8 mb-4 border-b border-slate-200 pb-2">{children}</h2>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Overview</h1>
        <p className="text-slate-500 mt-2">Core metrics displayed in {settings.currency}.</p>
      </header>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Account Balance" 
          value={formatMoney(metrics.accountBalance, settings)} 
          subtitle="Simulated base at $10,000 USD equivalent"
          icon={DollarSign}
        />
        <MetricCard 
          title="Net PnL" 
          value={formatMoney(metrics.accumulatedReturnNet, settings)} 
          positive={metrics.accumulatedReturnNet >= 0}
          icon={Activity}
          subtitle={`Gross: ${formatMoney(metrics.accumulatedReturnGross, settings)}`}
        />
        <MetricCard 
          title="Win Percentage" 
          value={formatPercent(metrics.winPercent)} 
          icon={Target}
          positive={metrics.winPercent > 50}
        />
        <MetricCard 
          title="Profit Factor" 
          value={metrics.profitFactor === Infinity ? 'â' : formatNumber(metrics.profitFactor)} 
          icon={TrendingUp}
          positive={metrics.profitFactor > 1}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <SectionTitle>Win / Loss & Averages</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
             <MetricCard title="Expectancy" value={formatMoney(metrics.expectancy, settings)} positive={metrics.expectancy > 0} />
             <MetricCard title="Reward/Risk Ratio" value={formatNumber(metrics.rewardToRiskRatio)} positive={metrics.rewardToRiskRatio > 1} />
             <MetricCard title="Loss Percentage" value={formatPercent(metrics.lossPercent)} />
             
             <MetricCard title="Avg Win" value={formatMoney(metrics.avgReturnNetWinners, settings)} positive={true} />
             <MetricCard title="Avg Loss" value={formatMoney(metrics.avgReturnNetLosers, settings)} positive={false} />
             <MetricCard title="Avg Return / Unit" value={formatMoney(metrics.avgReturnPerUnit, settings)} positive={metrics.avgReturnPerUnit >= 0} />
          </div>
        </div>

        <div>
          <SectionTitle>Status & Direction</SectionTitle>
          <div className="space-y-3 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <div className="flex justify-between items-center"><span className="text-slate-500">Total Trades</span><span className="font-semibold">{metrics.totalTrades}</span></div>
             <div className="flex justify-between items-center"><span className="text-slate-500">Closed / Open / BE</span><span className="font-semibold text-sm">{metrics.totalClosedTrades} / {metrics.totalOpenTrades} / {metrics.totalBreakeven}</span></div>
             <hr className="my-2" />
             <div className="flex justify-between items-center"><span className="text-slate-500">Long Net PnL</span><span className={metrics.returnNetLong >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>{formatMoney(metrics.returnNetLong, settings)}</span></div>
             <div className="flex justify-between items-center"><span className="text-slate-500">Short Net PnL</span><span className={metrics.returnNetShort >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>{formatMoney(metrics.returnNetShort, settings)}</span></div>
             <hr className="my-2" />
             <div className="flex justify-between items-center"><span className="text-slate-500 text-sm">Return on Winners</span><span className="text-emerald-600 font-semibold text-sm">{formatMoney(metrics.returnOnWinnersTotal, settings)}</span></div>
             <div className="flex justify-between items-center"><span className="text-slate-500 text-sm">Return on Losers</span><span className="text-rose-600 font-semibold text-sm">{formatMoney(metrics.returnOnLosersTotal, settings)}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div>
          <SectionTitle>Advanced Metrics (PRO)</SectionTitle>
          <div className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <div>
                <p className="text-sm text-slate-500">Total R-Multiple Calculation</p>
                <p className={cn("font-bold text-xl", metrics.rMultipleTotal > 0 ? "text-emerald-600" : "text-rose-600")}>{formatNumber(metrics.rMultipleTotal)} R</p>
             </div>
             <div>
                <p className="text-sm text-slate-500">Average R-Multiple</p>
                <p className="font-semibold">{formatNumber(metrics.rMultipleAvg)} R</p>
             </div>
             <hr className="my-2" />
             <div>
                <p className="text-sm text-slate-500 font-medium">Top Setups (By Win Rate)</p>
                {metrics.performanceBySetup.slice(0, 2).map((s, i) => (
                  <div key={i} className="flex justify-between text-sm mt-1">
                    <span>{s.tag} ({s.count})</span>
                    <span className="font-semibold">{formatPercent(s.winRate)}</span>
                  </div>
                ))}
                {metrics.performanceBySetup.length === 0 && <span className="text-xs text-slate-400">No tagged setups</span>}
             </div>
          </div>
        </div>

        <div>
          <SectionTitle>Behavior & Risk</SectionTitle>
          <div className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <div>
                <p className="text-sm text-slate-500">Avg Hold Time (Winners)</p>
                <p className="font-semibold">{formatNumber(metrics.avgHoldTimeWinnersMinutes / 60, 1)} hrs</p>
             </div>
             <div>
                <p className="text-sm text-slate-500">Avg Hold Time (Losers)</p>
                <p className="font-semibold">{formatNumber(metrics.avgHoldTimeLosersMinutes / 60, 1)} hrs</p>
             </div>
             <div className="grid grid-cols-2 gap-2 pb-1">
                <div>
                  <p className="text-xs text-slate-500">Avg MFE</p>
                  <p className="font-semibold">{formatMoney(metrics.avgMfe, settings)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Avg MAE</p>
                  <p className="font-semibold">{formatMoney(metrics.avgMae, settings)}</p>
                </div>
             </div>
          </div>
        </div>

        <div>
          <SectionTitle>Extremes & Consistency</SectionTitle>
          <div className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Biggest Win</p>
                  <p className="text-emerald-600 font-bold">{formatMoney(metrics.biggestWinNet, settings)}</p>
                  <p className="text-xs mt-1">{formatPercent(metrics.biggestWinPercent)} relative</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Biggest Loss</p>
                  <p className="text-rose-600 font-bold">{formatMoney(metrics.biggestLossNet, settings)}</p>
                  <p className="text-xs mt-1">{formatPercent(metrics.biggestLossPercent)} relative</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Max Consec Wins</p>
                  <p className="font-semibold">{metrics.maxConsecutiveWins}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Max Consec Losses</p>
                  <p className="font-semibold">{metrics.maxConsecutiveLosses}</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
