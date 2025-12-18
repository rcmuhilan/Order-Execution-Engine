import React, { useState } from 'react';
import { mockBackend } from '../services/mockBackend';

const PAIRS = ['SOL-USDC', 'BTC-USDC', 'ETH-USDC', 'BONK-SOL'];

const OrderForm: React.FC = () => {
  const [pair, setPair] = useState(PAIRS[0]);
  const [amount, setAmount] = useState('1.0');
  const [slippage, setSlippage] = useState('0.5');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount))) return;
    mockBackend.submitOrder(pair, parseFloat(amount), parseFloat(slippage));
  };

  const handleSimulateTraffic = () => {
    // Blast 15 orders to test queue
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const randomPair = PAIRS[Math.floor(Math.random() * PAIRS.length)];
            const randomAmt = (Math.random() * 10).toFixed(2);
            mockBackend.submitOrder(randomPair, parseFloat(randomAmt), 1.0);
        }, i * 200);
    }
  };

  return (
    <div className="bg-gray-850 p-6 rounded-xl border border-gray-700 shadow-xl">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        Execute Market Order
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1">Trading Pair</label>
          <select 
            value={pair} 
            onChange={(e) => setPair(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Amount</label>
            <input 
              type="number" 
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Slippage (%)</label>
            <input 
              type="number" 
              step="0.1"
              value={slippage}
              onChange={(e) => setSlippage(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2 flex gap-3">
          <button 
            type="submit"
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-4 rounded transition-colors duration-200"
          >
            Submit Order
          </button>
          <button 
            type="button"
            onClick={handleSimulateTraffic}
            className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
            title="Simulate High Traffic"
          >
            ⚡ Traffic
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
