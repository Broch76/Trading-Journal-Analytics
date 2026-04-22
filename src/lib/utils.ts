import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AppSettings } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(val: number, settings: AppSettings) {
  const converted = val * settings.exchangeRate;
  return new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: settings.currency 
  }).format(converted);
}
