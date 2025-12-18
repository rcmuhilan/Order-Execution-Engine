import React, { useEffect, useState } from 'react';
import { mockBackend } from './services/mockBackend';
import { Order, OrderStats, LogEntry, OrderStatus } from './types';
import OrderForm from './components/OrderForm';
import OrderList from './components/OrderList';
import TerminalLog from './components/TerminalLog';
import StatsCard from './components/StatsCard';

const App: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    total: 0,
    pending: 0,
    processing: 0,
    confirmed: 0,
    failed: 0,
    avgExecutionTime: 0,
  });

  useEffect(() => {
    // Initial fetch
    updateState();

    // Subscribe to backend updates
    const unsubscribe = mockBackend.subscribe(() => {
      updateState();
    });

    return unsubscribe;
  }, []);

  const updateState = () => {
    const currentOrders = mockBackend.getOrders();
    setOrders(currentOrders);
    setLogs(mockBackend.getLogs());

    // Calculate stats
    const total = currentOrders.length;
    const pending = currentOrders.filter(o => o.status === OrderStatus.PENDING).length;
    const processing = currentOrders.filter(o => [OrderStatus.ROUTING, OrderStatus.BUILDING, OrderStatus.SUBMITTED].includes(o.status)).length;
    const confirmed = currentOrders.filter(o => o.status === OrderStatus.CONFIRMED).length;
    const failed = currentOrders.filter(o => o.status === OrderStatus.FAILED).length;
    
    const executedOrders = currentOrders.filter(o => o.executionTimeMs);
    const avgExec = executedOrders.length > 0 
        ? executedOrders.reduce((acc, o) => acc + (o.executionTimeMs || 0), 0) / executedOrders.length 
        : 0;

    setStats({
      total,
      pending,
      processing,
      confirmed,
      failed,
      avgExecutionTime: avgExec,
    });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-8 border-b border-gray-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Order Execution Engine</h1>
            <p className="text-gray-500 mt-1">Node.js + BullMQ + Redis + Fastify Simulation</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-gray-800 rounded-full text-xs font-mono text-gray-400 border border-gray-700">v1.0.0-mock</span>
          </div>
        </header>

        {/* Top Stats */}
        <StatsCard stats={stats} />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-280px)] min-h-[600px]">
          
          {/* Left Column: Form & Logs */}
          <div className="space-y-6 flex flex-col h-full">
            <OrderForm />
            <div className="flex-1 min-h-[300px]">
              <TerminalLog logs={logs} />
            </div>
          </div>

          {/* Right Column: Order List */}
          <div className="lg:col-span-2 h-full">
            <OrderList orders={orders} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;
