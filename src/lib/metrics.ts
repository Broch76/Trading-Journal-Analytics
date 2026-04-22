import { Trade, ProcessedTrade, MetricSummary, TagPerformance, TimePerformance } from '../types';
import { differenceInMinutes, format } from 'date-fns';

export const INITIAL_ACCOUNT_BALANCE = 10000; // Simulated starting balance

export function processTrades(trades: Trade[]): ProcessedTrade[] {
  return trades.map(trade => {
    let pnl = 0;
    let pnlPercent = 0;
    let holdTimeMinutes = 0;
    let rMultiple = 0;

    if (trade.status === 'Closed' && trade.exitPrice !== undefined && trade.exitDate) {
      // Calculate PnL
      const priceDiff = trade.direction === 'Long' 
        ? trade.exitPrice - trade.entryPrice 
        : trade.entryPrice - trade.exitPrice;
      
      const grossPnl = priceDiff * trade.size;
      pnl = grossPnl - (trade.fees || 0);
      
      const investmentAmount = trade.entryPrice * trade.size;
      pnlPercent = investmentAmount > 0 ? (pnl / investmentAmount) * 100 : 0;

      holdTimeMinutes = differenceInMinutes(new Date(trade.exitDate), new Date(trade.entryDate));

      if (trade.initialRisk && trade.initialRisk > 0) {
        rMultiple = pnl / trade.initialRisk;
      }
    } else {
      holdTimeMinutes = differenceInMinutes(new Date(), new Date(trade.entryDate));
    }

    const isBreakeven = trade.status === 'Closed' && Math.abs(pnl) < 0.01;
    const isWinner = trade.status === 'Closed' && pnl > 0.01;
    const isLoser = trade.status === 'Closed' && pnl < -0.01;

    return {
      ...trade,
      pnl,
      pnlPercent,
      holdTimeMinutes,
      isWinner,
      isLoser,
      isBreakeven,
      rMultiple,
    };
  });
}

function calculateTagPerformance(trades: ProcessedTrade[], keyExtractor: (t: ProcessedTrade) => string | undefined): TagPerformance[] {
  const map = new Map<string, { count: number; pnl: number; wins: number }>();
  
  trades.forEach(t => {
    const val = keyExtractor(t);
    if (!val) return;
    const current = map.get(val) || { count: 0, pnl: 0, wins: 0 };
    current.count += 1;
    current.pnl += t.pnl;
    if (t.isWinner) current.wins += 1;
    map.set(val, current);
  });

  return Array.from(map.entries()).map(([tag, data]) => ({
    tag,
    count: data.count,
    pnl: data.pnl,
    winRate: data.count > 0 ? (data.wins / data.count) * 100 : 0
  })).sort((a, b) => b.pnl - a.pnl);
}

function calculateTimePerformance(trades: ProcessedTrade[], timeFormatter: (d: Date) => string): TimePerformance[] {
  const map = new Map<string, { count: number; pnl: number; wins: number }>();
  
  trades.forEach(t => {
    const d = new Date(t.entryDate);
    if (isNaN(d.getTime())) return;
    const val = timeFormatter(d);
    const current = map.get(val) || { count: 0, pnl: 0, wins: 0 };
    current.count += 1;
    current.pnl += t.pnl;
    if (t.isWinner) current.wins += 1;
    map.set(val, current);
  });

  return Array.from(map.entries()).map(([timeKey, data]) => ({
    timeKey,
    count: data.count,
    pnl: data.pnl,
    winRate: data.count > 0 ? (data.wins / data.count) * 100 : 0
  })).sort((a, b) => b.pnl - a.pnl);
}

export function calculateMetrics(processedTrades: ProcessedTrade[]): MetricSummary {
  const closedTrades = processedTrades.filter(t => t.status === 'Closed');
  const openTrades = processedTrades.filter(t => t.status === 'Open');

  const winners = closedTrades.filter(t => t.isWinner);
  const losers = closedTrades.filter(t => t.isLoser);
  const breakevens = closedTrades.filter(t => t.isBreakeven);

  const totalClosed = closedTrades.length;
  const totalTrades = processedTrades.length;

  const accumulatedGross = closedTrades.reduce((acc, t) => acc + (t.pnl + t.fees), 0);
  const accumulatedNet = closedTrades.reduce((acc, t) => acc + t.pnl, 0);

  const winPercent = totalClosed > 0 ? (winners.length / totalClosed) * 100 : 0;
  const lossPercent = totalClosed > 0 ? (losers.length / totalClosed) * 100 : 0;
  const breakevenPercent = totalClosed > 0 ? (breakevens.length / totalClosed) * 100 : 0;
  const openPercent = totalTrades > 0 ? (openTrades.length / totalTrades) * 100 : 0;

  const grossProfit = winners.reduce((acc, t) => acc + t.pnl, 0);
  const grossLoss = Math.abs(losers.reduce((acc, t) => acc + t.pnl, 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

  const returnOnWinnersTotal = grossProfit;
  const returnOnLosersTotal = grossLoss * -1;

  const avgReturnNetWinners = winners.length > 0 ? grossProfit / winners.length : 0;
  const avgReturnNetLosers = losers.length > 0 ? (grossLoss * -1) / losers.length : 0;
  
  const expectancy = (winPercent / 100) * avgReturnNetWinners + (lossPercent / 100) * avgReturnNetLosers;
  const profitLossRatio = avgReturnNetLosers !== 0 ? Math.abs(avgReturnNetWinners / avgReturnNetLosers) : 0;

  const returnPerUnitTrades = closedTrades.filter(t => t.size > 0);
  const avgReturnPerUnit = returnPerUnitTrades.length > 0
    ? returnPerUnitTrades.reduce((acc, t) => acc + (t.pnl / t.size), 0) / returnPerUnitTrades.length
    : 0;

  let maxConsecutiveWins = 0;
  let maxConsecutiveLosses = 0;
  let currConsecutiveWins = 0;
  let currConsecutiveLosses = 0;

  const sortedClosed = [...closedTrades].sort((a, b) => new Date(a.exitDate!).getTime() - new Date(b.exitDate!).getTime());
  
  sortedClosed.forEach(t => {
    if (t.isWinner) {
      currConsecutiveWins++;
      currConsecutiveLosses = 0;
      if (currConsecutiveWins > maxConsecutiveWins) maxConsecutiveWins = currConsecutiveWins;
    } else if (t.isLoser) {
      currConsecutiveLosses++;
      currConsecutiveWins = 0;
      if (currConsecutiveLosses > maxConsecutiveLosses) maxConsecutiveLosses = currConsecutiveLosses;
    } else {
      currConsecutiveWins = 0;
      currConsecutiveLosses = 0;
    }
  });

  const longTrades = closedTrades.filter(t => t.direction === 'Long');
  const shortTrades = closedTrades.filter(t => t.direction === 'Short');

  const rMultipleTrades = closedTrades.filter(t => t.rMultiple !== 0);
  const rMultipleTotal = rMultipleTrades.reduce((acc, t) => acc + t.rMultiple, 0);
  const rMultipleAvg = rMultipleTrades.length > 0 ? rMultipleTotal / rMultipleTrades.length : 0;

  return {
    accountBalance: INITIAL_ACCOUNT_BALANCE + accumulatedNet,
    accumulatedReturnPercent: ((INITIAL_ACCOUNT_BALANCE + accumulatedNet - INITIAL_ACCOUNT_BALANCE) / INITIAL_ACCOUNT_BALANCE) * 100,
    accumulatedReturnGross: accumulatedGross,
    accumulatedReturnNet: accumulatedNet,
    
    totalTrades: totalTrades,
    totalClosedTrades: totalClosed,
    totalOpenTrades: openTrades.length,
    totalWinners: winners.length,
    totalLosers: losers.length,
    totalBreakeven: breakevens.length,

    winPercent,
    lossPercent,
    breakevenPercent,
    profitFactor,
    expectancy,
    profitLossRatio,
    rewardToRiskRatio: profitLossRatio, // typically synonymous in basic analysis, unless averaged across R

    avgReturnPercent: totalClosed > 0 ? closedTrades.reduce((acc, t) => acc + t.pnlPercent, 0) / totalClosed : 0,
    avgReturnPercentWinners: winners.length > 0 ? winners.reduce((acc, t) => acc + t.pnlPercent, 0) / winners.length : 0,
    avgReturnPercentLosers: losers.length > 0 ? losers.reduce((acc, t) => acc + t.pnlPercent, 0) / losers.length : 0,
    avgReturnNetWinners,
    avgReturnNetLosers,
    avgReturnPerUnit,

    avgReturnLongPercent: longTrades.length > 0 ? longTrades.reduce((acc, t) => acc + t.pnlPercent, 0) / longTrades.length : 0,
    avgReturnShortPercent: shortTrades.length > 0 ? shortTrades.reduce((acc, t) => acc + t.pnlPercent, 0) / shortTrades.length : 0,
    returnNetLong: longTrades.reduce((acc, t) => acc + t.pnl, 0),
    returnNetShort: shortTrades.reduce((acc, t) => acc + t.pnl, 0),

    avgHoldTimeWinnersMinutes: winners.length > 0 ? winners.reduce((acc, t) => acc + t.holdTimeMinutes, 0) / winners.length : 0,
    avgHoldTimeLosersMinutes: losers.length > 0 ? losers.reduce((acc, t) => acc + t.holdTimeMinutes, 0) / losers.length : 0,

    avgMfe: totalClosed > 0 ? closedTrades.reduce((acc, t) => acc + (t.mfe || 0), 0) / totalClosed : 0,
    avgMae: totalClosed > 0 ? closedTrades.reduce((acc, t) => acc + (t.mae || 0), 0) / totalClosed : 0,

    biggestWinNet: winners.length > 0 ? Math.max(...winners.map(t => t.pnl)) : 0,
    biggestWinPercent: winners.length > 0 ? Math.max(...winners.map(t => t.pnlPercent)) : 0,
    biggestLossNet: losers.length > 0 ? Math.min(...losers.map(t => t.pnl)) : 0,
    biggestLossPercent: losers.length > 0 ? Math.min(...losers.map(t => t.pnlPercent)) : 0,

    maxConsecutiveWins,
    maxConsecutiveLosses,

    returnOnWinnersTotal,
    returnOnLosersTotal,
    openPercent,

    rMultipleTotal,
    rMultipleAvg,

    performanceBySetup: calculateTagPerformance(closedTrades, t => t.setup),
    performanceByEmotion: calculateTagPerformance(closedTrades, t => t.emotion),
    performanceByDayOfWeek: calculateTimePerformance(closedTrades, d => format(d, 'EEEE')),
    performanceByHourOfDay: calculateTimePerformance(closedTrades, d => format(d, 'HH:00'))
  };
}
