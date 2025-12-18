import React from 'react';
import { OrderStats } from '../types';

interface StatsCardProps {
  stats: OrderStats;
}

const StatsCard: React.FC<StatsCardProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-gray-850 p-4 rounded-xl border border-gray-700 shadow-sm">
        <p className="text-xs font-medium text-gray-400 uppercase">Processed</p>
        <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
      </div>
      <div className="bg-gray-850 p-4 rounded-xl border border-gray-700 shadow-sm">
        <p className="text-xs font-medium text-gray-400 uppercase">Success Rate</p>
        <p className="text-2xl font-bold text-emerald-400 mt-1">
          {stats.total > 0 ? ((stats.confirmed / stats.total) * 100).toFixed(1) : 0}%
        </p>
      </div>
      <div className="bg-gray-850 p-4 rounded-xl border border-gray-700 shadow-sm">
        <p className="text-xs font-medium text-gray-400 uppercase">Avg Execution</p>
        <p className="text-2xl font-bold text-indigo-400 mt-1">
          {stats.avgExecutionTime > 0 ? (stats.avgExecutionTime / 1000).toFixed(2) : 0}s
        </p>
      </div>
      <div className="bg-gray-850 p-4 rounded-xl border border-gray-700 shadow-sm">
        <p className="text-xs font-medium text-gray-400 uppercase">Queue Load</p>
        <p className="text-2xl font-bold text-yellow-400 mt-1">
          {stats.pending + stats.processing}
        </p>
      </div>
    </div>
  );
};

export default StatsCard;
