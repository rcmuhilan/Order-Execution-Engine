import { Order, OrderStatus, DexName, Quote, LogEntry } from '../types';

// Constants to simulate backend constraints
const MAX_CONCURRENCY = 10;
const MAX_RETRIES = 3;
const DEX_DELAY_MIN = 200;
const DEX_DELAY_MAX = 800;
const EXECUTION_DELAY_MIN = 1500;
const EXECUTION_DELAY_MAX = 3000;

class MockBackendService {
  private orders: Order[] = [];
  private logs: LogEntry[] = [];
  private listeners: (() => void)[] = [];
  private activeWorkers = 0;
  private queueInterval: any;

  constructor() {
    // Start the "Worker" loop
    this.queueInterval = setInterval(() => this.processQueue(), 500);
  }

  // --- Public API (Simulating HTTP Endpoints) ---

  public submitOrder(pair: string, amount: number, slippage: number): Order {
    const newOrder: Order = {
      id: Math.random().toString(36).substring(7),
      pair,
      amount,
      slippage,
      status: OrderStatus.PENDING,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      logs: ['Order received via API'],
      retryCount: 0,
    };
    this.orders.unshift(newOrder);
    this.addLog('info', `Order ${newOrder.id} submitted`, 'API');
    this.notify();
    return newOrder;
  }

  public getOrders(): Order[] {
    return [...this.orders];
  }

  public getLogs(): LogEntry[] {
    return [...this.logs];
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  // --- Internal Logic (Simulating BullMQ Worker & Services) ---

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  private addLog(level: LogEntry['level'], message: string, context: string) {
    this.logs.unshift({
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      level,
      message,
      context,
    });
    // Keep logs manageable
    if (this.logs.length > 200) this.logs.pop();
    this.notify();
  }

  private async processQueue() {
    if (this.activeWorkers >= MAX_CONCURRENCY) return;

    // Find next pending job
    const job = this.orders.find((o) => o.status === OrderStatus.PENDING);
    if (!job) return;

    this.activeWorkers++;
    this.updateOrderStatus(job.id, OrderStatus.ROUTING, 'Picked up by worker');
    
    // Simulate async worker processing without blocking the main thread
    this.executeJob(job).finally(() => {
      this.activeWorkers--;
    });
  }

  private async executeJob(order: Order) {
    try {
      // 1. ROUTING PHASE
      this.addLog('info', `Routing order ${order.id} for ${order.amount} ${order.pair}`, 'Worker');
      const quotes = await this.mockDexRouting(order.pair, order.amount);
      
      // Select best quote
      const bestQuote = quotes.reduce((prev, curr) => 
        (curr.estimatedOutput > prev.estimatedOutput ? curr : prev)
      );
      
      this.orders = this.orders.map(o => {
        if (o.id === order.id) {
          return { ...o, allQuotes: quotes, selectedRoute: bestQuote };
        }
        return o;
      });
      this.updateOrderStatus(order.id, OrderStatus.BUILDING, `Selected ${bestQuote.dex} @ ${bestQuote.price.toFixed(4)}`);

      // 2. BUILDING & SUBMISSION PHASE
      await this.delay(500); // Transaction building
      this.updateOrderStatus(order.id, OrderStatus.SUBMITTED, 'Transaction signed and submitted');

      // 3. CONFIRMATION PHASE
      await this.mockBlockchainConfirmation();

      // Simulate random failure for demo purposes (10% chance)
      if (Math.random() < 0.1) {
        throw new Error("Slippage tolerance exceeded");
      }

      const executionTime = Date.now() - order.createdAt;
      this.orders = this.orders.map(o => 
        o.id === order.id ? { ...o, executionTimeMs: executionTime } : o
      );
      this.updateOrderStatus(order.id, OrderStatus.CONFIRMED, `Confirmed on-chain in ${executionTime}ms`);
      this.addLog('success', `Order ${order.id} executed successfully`, 'Worker');

    } catch (error: any) {
      this.handleJobFailure(order, error.message);
    }
  }

  private async handleJobFailure(order: Order, reason: string) {
    if (order.retryCount < MAX_RETRIES) {
      const nextRetry = order.retryCount + 1;
      // Exponential backoff simulation
      const backoffMs = Math.pow(2, nextRetry) * 1000;
      
      this.addLog('warn', `Order ${order.id} failed: ${reason}. Retrying (${nextRetry}/${MAX_RETRIES}) in ${backoffMs}ms`, 'Worker');
      
      this.orders = this.orders.map(o => 
        o.id === order.id ? { 
          ...o, 
          status: OrderStatus.PENDING, // Put back in queue
          retryCount: nextRetry,
          logs: [...o.logs, `Failed: ${reason}. Retrying...`]
        } : o
      );
      this.notify();
    } else {
      this.updateOrderStatus(order.id, OrderStatus.FAILED, `Max retries reached. Reason: ${reason}`);
      this.addLog('error', `Order ${order.id} permanently failed`, 'Worker');
    }
  }

  private updateOrderStatus(id: string, status: OrderStatus, logMessage: string) {
    this.orders = this.orders.map((o) => {
      if (o.id === id) {
        return {
          ...o,
          status,
          updatedAt: Date.now(),
          logs: [...o.logs, `[${new Date().toLocaleTimeString()}] ${status}: ${logMessage}`],
        };
      }
      return o;
    });
    this.notify();
  }

  // --- Mock Helpers ---

  private async mockDexRouting(pair: string, amount: number): Promise<Quote[]> {
    await this.delay(this.randomInt(DEX_DELAY_MIN, DEX_DELAY_MAX));
    
    // Base price simulation
    const basePrice = pair === 'SOL-USDC' ? 145 + (Math.random() * 2) : 
                      pair === 'BTC-USDC' ? 64000 + (Math.random() * 100) : 
                      1.0;

    // Simulate price variance between DEXes (2-5% diff as requested)
    const raydiumPrice = basePrice;
    const meteoraPrice = basePrice * (1 + (Math.random() * 0.05 - 0.025));

    return [
      {
        dex: DexName.RAYDIUM,
        price: raydiumPrice,
        fee: 0.003,
        estimatedOutput: amount * raydiumPrice * (1 - 0.003),
      },
      {
        dex: DexName.METEORA,
        price: meteoraPrice,
        fee: 0.001, // Meteora dynamic fees often lower
        estimatedOutput: amount * meteoraPrice * (1 - 0.001),
      }
    ];
  }

  private async mockBlockchainConfirmation() {
    await this.delay(this.randomInt(EXECUTION_DELAY_MIN, EXECUTION_DELAY_MAX));
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private randomInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }
}

export const mockBackend = new MockBackendService();
