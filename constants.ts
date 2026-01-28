
// Fix: Remove non-existent Goal type import
import { Account, AccountType, Transaction, InvestmentAsset, CurrencyCode, FinancialAlert } from './types';

export const SUPPORTED_CURRENCIES: { code: CurrencyCode; symbol: string; name: string }[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'CLP', symbol: '$', name: 'Peso Chileno' },
  { code: 'BRL', symbol: 'R$', name: 'Real Brasileño' },
  { code: 'MXN', symbol: '$', name: 'Peso Mexicano' },
  { code: 'ARS', symbol: '$', name: 'Peso Argentino' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
];

export const INITIAL_ACCOUNTS: Account[] = [
  { id: 'acc-1', name: 'Chase Checking', type: AccountType.ASSET, balance: 2450.00, currency: 'USD', icon: '🏦' },
  { id: 'acc-2', name: 'Santander CLP', type: AccountType.ASSET, balance: 1500000, currency: 'CLP', icon: '🇨🇱' },
  { id: 'acc-3', name: 'Visa Sapphire', type: AccountType.LIABILITY, balance: 850.00, currency: 'USD', icon: '💳' },
  { id: 'acc-4', name: 'Income Source', type: AccountType.INCOME, balance: 0, currency: 'USD' },
  { id: 'acc-5', name: 'Food Expense', type: AccountType.EXPENSE, balance: 0, currency: 'USD' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't-1', date: '2023-11-20', description: 'Amazon.com', amount: 45.99, currency: 'USD', fromAccountId: 'acc-1', toAccountId: 'acc-5', category: 'Otros', status: 'posted' },
  { id: 't-2', date: '2023-11-21', description: 'Starbucks Coffee', amount: 5.50, currency: 'USD', fromAccountId: 'acc-3', toAccountId: 'acc-5', category: 'Alimentación', status: 'posted' },
];

export const MOCK_INVESTMENTS: InvestmentAsset[] = [
  { id: 'inv-1', ticker: 'AAPL', name: 'Apple Inc.', quantity: 10, costBasis: 150, currentPrice: 189, currency: 'USD', type: 'Stock' },
  { id: 'inv-2', ticker: 'ETH', name: 'Ethereum', quantity: 2.5, costBasis: 1800, currentPrice: 2450, currency: 'USD', type: 'Crypto' },
  { id: 'inv-3', ticker: 'DEPA-1', name: 'Depto Providencia', quantity: 1, costBasis: 120000, currentPrice: 150000, currency: 'USD', type: 'Real Estate', monthlyIncome: 650 },
];

export const MOCK_ALERTS: FinancialAlert[] = [
  { id: 'al-1', type: 'price_above', targetId: 'ETH', threshold: 3000, frequency: 'realtime', active: true },
  { id: 'al-2', type: 'budget_exceeded', targetId: 'Alimentación', threshold: 500, frequency: 'daily', active: true },
];

export const CATEGORIES = [
  'Vivienda', 'Alimentación', 'Transporte', 'Salud', 'Educación', 'Ocio', 'Suscripciones', 'Inversiones', 'Ingresos', 'Otros'
];
