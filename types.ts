export enum OrderStatus {
  PENDING = 'PENDING',
  ROUTING = 'ROUTING',
  BUILDING = 'BUILDING',
  SUBMITTED = 'SUBMITTED',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
}

export enum DexName {
  RAYDIUM = 'Raydium',
  METEORA = 'Meteora',
}

export interface Quote {
  dex: DexName;
  price: number;
  fee: number;
  estimatedOutput: number;
}

export interface Order {
  id: string;
  pair: string;
  amount: number;
  slippage: number;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  logs: string[];
  retryCount: number;
  selectedRoute?: Quote;
  allQuotes?: Quote[];
  executionTimeMs?: number;
}

export interface OrderStats {
  total: number;
  pending: number;
  processing: number;
  confirmed: number;
  failed: number;
  avgExecutionTime: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  context?: string;
}
