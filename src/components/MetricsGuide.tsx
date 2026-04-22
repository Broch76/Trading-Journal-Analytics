import React from 'react';
import { BookOpen } from 'lucide-react';

const metricDefinitions = [
  { group: 'Core Performance', items: [
    { name: 'Account Balance', formula: 'Initial Balance + Net PnL', desc: 'Your theoretical current account equity.' },
    { name: 'Accumulated Return %', formula: '(Net PnL / Initial Balance) * 100', desc: 'The percentage growth of the entire account.' },
    { name: 'Accumulated Return Gross $', formula: 'Î£ (Gross Profit + Gross Loss)', desc: 'Total money made and lost before fees or commissions.' },
    { name: 'Accumulated Return Net $', formula: 'Gross $ - Î£ Fees', desc: 'Total net profit or loss (PnL) after fees.' }
  ]},
  { group: 'Trades Overview', items: [
    { name: 'Total Trades', formula: 'Count of all trades', desc: 'Total number of documented trades (open and closed).' },
    { name: 'Total Closed Trades', formula: 'Count where status = Closed', desc: 'Trades that have been fully executed and closed.' },
    { name: 'Total Open Trades', formula: 'Count where status = Open', desc: 'Active trades lacking an exit.' },
    { name: 'Total Winners', formula: 'Count where Net PnL > 0.01', desc: 'Trades resulting in positive net profit.' },
    { name: 'Total Losers', formula: 'Count where Net PnL < -0.01', desc: 'Trades resulting in negative net profit.' },
    { name: 'Total Breakeven', formula: 'Count where -0.01 <= Net PnL <= 0.01', desc: 'Trades scratched at entry cost or very close to it.' }
  ]},
  { group: 'Win / Loss Metrics', items: [
    { name: 'Win %', formula: '(Total Winners / Total Closed Trades) * 100', desc: 'Probability of a trade being a winner.' },
    { name: 'Loss %', formula: '(Total Losers / Total Closed Trades) * 100', desc: 'Probability of a trade being a loser.' },
    { name: 'Breakeven %', formula: '(Total Breakeven / Total Closed Trades) * 100', desc: 'Percentage of trades that scratched.' },
    { name: 'Profit Factor', formula: 'Gross Profit / Absolute(Gross Loss)', desc: 'Crucial metric: For every $1 lost, how many dollars are made. >1 is profitable.' },
    { name: 'Expectancy', formula: '(Win % * Avg Win $) - (Loss % * Absolute(Avg Loss $))', desc: 'The mathematical expected average net return on any given new trade.' },
    { name: 'Reward / Risk Ratio', formula: 'Avg Win $ / Absolute(Avg Loss $)', desc: 'Average sizing of your winners compared to your losers.' }
  ]},
  { group: 'Averages', items: [
    { name: 'Avg % Return', formula: 'Mean(PnL % per Trade)', desc: 'Average percentage return based on position size allocated.' },
    { name: 'Avg Win / Loss $', formula: 'Mean(Net Win/Loss per Trade)', desc: 'The average monetary gain for winners or loss for losers.' },
    { name: 'Return / Unit', formula: 'Mean(Net PnL / Position Size)', desc: 'How much money is made on average per single unit of an asset.' }
  ]},
  { group: 'Risk / Excursions', items: [
    { name: 'MFE (Max Favorable Excursion)', formula: 'Mean(Peak unrealized profit / unit)', desc: 'How far trades went in your favor before exit. Helpful to know if you are closing too early.' },
    { name: 'MAE (Max Adverse Excursion)', formula: 'Mean(Peak unrealized loss / unit)', desc: 'How far trades went against you before exit. Helpful for placing optimal stop losses.' }
  ]},
  { group: 'Consistency & Behavior', items: [
    { name: 'Max Consec Wins / Losses', formula: 'Longest streak of winners/losers', desc: 'Evaluates your behavioral streaks and psychological drawdowns.' },
    { name: 'Avg Hold Time', formula: 'Mean(Exit Date - Entry Date)', desc: 'Tracked separately for winners and losers to see if you cut winners early or hold losers too long.' }
  ]},
  { group: 'Nivel PRO (Advanced Analytics)', items: [
    { name: 'R-Multiple', formula: 'Net PnL / Initial Risk $', desc: 'Evaluates returns relative to the actual dollar amount risked. (e.g., risking $100 to make $300 is a 3R trade).' },
    { name: 'Tag / Emotion Performance', formula: 'Aggregate PnL and Win Rate by Tag', desc: 'Locates which setups or emotional states bring you the most profit.' },
    { name: 'Time-based Performance', formula: 'Aggregate PnL by Date/Time', desc: 'Identifies optimal days or hours (e.g., you might lose mostly on Monday mornings).' }
  ]}
];

export function MetricsGuide() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Metrics Guide</h1>
        <p className="text-slate-500 mt-2">Documentation on how the 44 core metrics are mathematically structured and interpreted.</p>
      </header>

      <div className="space-y-6">
        {metricDefinitions.map((group, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center">
               <BookOpen className="w-5 h-5 mr-3 text-slate-400" />
               <h2 className="text-lg font-semibold text-slate-900">{group.group}</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {group.items.map((item, i) => (
                <div key={i} className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-start hover:bg-slate-50/50 transition-colors">
                   <div className="md:col-span-1">
                     <h3 className="font-semibold text-slate-900">{item.name}</h3>
                   </div>
                   <div className="md:col-span-1">
                     <code className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded block w-fit">
                       {item.formula}
                     </code>
                   </div>
                   <div className="md:col-span-2 text-sm text-slate-600">
                     {item.desc}
                   </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
