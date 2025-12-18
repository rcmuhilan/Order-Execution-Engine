import React from 'react';
import { Order, OrderStatus, DexName } from '../types';

interface OrderListProps {
  orders: Order[];
}

const OrderList: React.FC<OrderListProps> = ({ orders }) => {
  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-gray-600 text-gray-100';
      case OrderStatus.ROUTING: return 'bg-blue-600 text-blue-100 animate-pulse';
      case OrderStatus.BUILDING: return 'bg-purple-600 text-purple-100 animate-pulse';
      case OrderStatus.SUBMITTED: return 'bg-yellow-600 text-yellow-100';
      case OrderStatus.CONFIRMED: return 'bg-emerald-600 text-emerald-100';
      case OrderStatus.FAILED: return 'bg-red-600 text-red-100';
      default: return 'bg-gray-600';
    }
  };

  return (
    <div className="bg-gray-850 rounded-xl border border-gray-700 shadow-xl overflow-hidden flex flex-col h-full">
      <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
        <h2 className="text-lg font-bold text-white">Active Orders</h2>
        <span className="text-xs font-mono text-gray-400 bg-gray-800 px-2 py-1 rounded">
            Redis Queue Depth: {orders.filter(o => o.status === OrderStatus.PENDING).length}
        </span>
      </div>
      <div className="overflow-auto flex-1 p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-900 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Pair</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Route</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {orders.length === 0 && (
                <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No active orders</td>
                </tr>
            )}
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-300">
                  #{order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                  {order.amount} {order.pair}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                  {order.selectedRoute ? (
                    <span className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${order.selectedRoute.dex === DexName.RAYDIUM ? 'bg-blue-400' : 'bg-pink-400'}`}></span>
                      {order.selectedRoute.dex} 
                      <span className="text-xs text-gray-500 ml-1">(@{order.selectedRoute.price.toFixed(2)})</span>
                    </span>
                  ) : (
                    <span className="text-gray-600">-</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                    {order.retryCount > 0 && order.status !== OrderStatus.CONFIRMED && ` (x${order.retryCount})`}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 text-right font-mono">
                  {order.executionTimeMs ? `${(order.executionTimeMs / 1000).toFixed(2)}s` : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;
