export type AssetType = 'Stocks' | 'Options' | 'Forex' | 'Futures' | 'Crypto';
export type TradeDirection = 'Long' | 'Short';
export type TradeStatus = 'Open' | 'Closed';

export interface Trade {
  id: string;
  asset: string;
  assetType: AssetType;
  direction: TradeDirection;
  status: TradeStatus;
  entryDate: string; // ISO date string
  exitDate?: string; // ISO date string
  entryPrice: number;
  exitPrice?: number;
  size: number;
  fees: number;
  initialRisk?: number; // Risked amount ($) for R-multiple tracking
  setup?: string;
  emotion?: string;
  mfe?: number; // Max Favorable Excursion (price movement)
  mae?: number; // Max Adverse Excursion (price movement)
  notes?: string;
  screenshots?: string[]; 
}

export interface ProcessedTrade extends Trade {
  pnl: number;
  pnlPercent: number;
  holdTimeMinutes: number;
  isWinner: boolean;
  isLoser: boolean;
  isBreakeven: boolean;
  rMultiple: number; // calculated if initialRisk is present
}

export interface AppSettings {
  currency: string;
  exchangeRate: number; // relative to base (USD)
}

export interface TagPerformance {
  tag: string;
  count: number;
  pnl: number;
  winRate: number;
}

export interface TimePerformance {
  timeKey: string; // "Monday", "09:00", etc.
  count: number;
  pnl: number;
  winRate: number;
}

export interface MetricSummary {
  // Core Performance
  accountBalance: number;
  accumulatedReturnPercent: number;
  accumulatedReturnGross: number;
  accumulatedReturnNet: number; // Also acts as Total PnL
  
  // Trades Overview
  totalTrades: number;
  totalClosedTrades: number;
  totalOpenTrades: number;
  totalWinners: number;
  totalLosers: number;
  totalBreakeven: number;

  // Win / Loss Metrics
  winPercent: number;
  lossPercent: number;
  breakevenPercent: number;
  profitFactor: number;
  expectancy: number; 
  profitLossRatio: number; // Avg Win / Avg Loss
  rewardToRiskRatio: number; // Similar to profit/loss ratio, or average R

  // Averages
  avgReturnPercent: number;
  avgReturnPercentWinners: number;
  avgReturnPercentLosers: number;
  avgReturnNetWinners: number;
  avgReturnNetLosers: number;
  avgReturnPerUnit: number; // Return / Size

  // Long / Short Analysis
  avgReturnLongPercent: number;
  avgReturnShortPercent: number;
  returnNetLong: number;
  returnNetShort: number;

  // Trade Behavior
  avgHoldTimeWinnersMinutes: number;
  avgHoldTimeLosersMinutes: number;

  // Risk / Excursions
  avgMfe: number;
  avgMae: number;

  // Extremes
  biggestWinNet: number;
  biggestWinPercent: number;
  biggestLossNet: number;
  biggestLossPercent: number;

  // Consistency
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;

  // Returns Segmented
  returnOnWinnersTotal: number;
  returnOnLosersTotal: number;

  // Trade State
  openPercent: number;

  // NIVEL PRO (Advanced Analytics)
  rMultipleTotal: number;
  rMultipleAvg: number;

  performanceBySetup: TagPerformance[];
  performanceByEmotion: TagPerformance[];
  performanceByDayOfWeek: TimePerformance[];
  performanceByHourOfDay: TimePerformance[];
}
