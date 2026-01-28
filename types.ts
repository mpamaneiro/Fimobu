export enum AccountType {
  ASSET = 'ASSET',         
  LIABILITY = 'LIABILITY', 
  INCOME = 'INCOME',       
  EXPENSE = 'EXPENSE',     
  EQUITY = 'EQUITY'        
}

export type CurrencyCode = 'USD' | 'CLP' | 'BRL' | 'MXN' | 'ARS' | 'EUR';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: CurrencyCode;
  icon?: string;
  subType?: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  fromAccountId: string; 
  toAccountId: string;   
  category?: string;
  tags?: string[];
  isRecurring?: boolean;
  status: 'pending' | 'posted'; // pending for imports needing validation
}

export interface InvestmentAsset {
  id: string;
  ticker: string;
  name: string;
  quantity: number;
  costBasis: number;
  currentPrice: number;
  currency: CurrencyCode;
  type: 'Stock' | 'Crypto' | 'ETF' | 'Index' | 'Real Estate';
  monthlyIncome?: number; // For rental properties
  startDate?: string;
  lastPurchaseDate?: string;
}

export interface FinancialAlert {
  id: string;
  type: 'price_above' | 'price_below' | 'budget_exceeded' | 'large_expense' | 'no_investment_monthly';
  targetId?: string; // Ticker or CategoryId
  threshold: number;
  frequency: 'realtime' | 'daily' | 'weekly';
  active: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  baseCurrency: CurrencyCode;
  isFamilyPlan: boolean;
  sharedWith: string[]; // User IDs
}