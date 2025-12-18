import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalLogProps {
  logs: LogEntry[];
}

const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden flex flex-col h-full shadow-lg font-mono text-sm">
      <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex items-center justify-between">
        <span className="text-gray-400 font-semibold">Server Logs (BullMQ + Fastify Stream)</span>
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
        </div>
      </div>
      <div className="p-4 overflow-y-auto h-64 md:h-full space-y-1">
        {logs.length === 0 && (
          <div className="text-gray-600 italic">Waiting for system activity...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3">
            <span className="text-gray-500 min-w-[80px]">
              {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
            </span>
            <span className={`font-bold min-w-[70px] ${
              log.level === 'info' ? 'text-blue-400' :
              log.level === 'warn' ? 'text-yellow-400' :
              log.level === 'error' ? 'text-red-400' : 'text-green-400'
            }`}>
              [{log.context.toUpperCase()}]
            </span>
            <span className="text-gray-300 break-all">{log.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default TerminalLog;
