/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { OperatorLog } from '../types';
import { Terminal, Shield, Sparkles, Send } from 'lucide-react';

interface Props {
  logs: OperatorLog[];
  onTriggerSync: () => void;
  onClearLogs: () => void;
}

export const AegisTerminal: React.FC<Props> = ({ logs, onTriggerSync, onClearLogs }) => {
  return (
    <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-5 shadow-lg relative flex flex-col h-full min-h-[300px]">
      <div className="flex items-center justify-between pb-3 border-b border-[#1e2d4a]/40 mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-emerald-400 animate-pulse" />
          <h3 className="font-sans font-bold text-sm tracking-tight text-white uppercase flex items-center gap-1.5">
            AEGIS Terminal Operations
            <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded animate-pulse">
              ONLINE
            </span>
          </h3>
        </div>

        <button
          onClick={onClearLogs}
          className="text-[9px] font-mono font-bold text-slate-400 hover:text-white border border-[#1e2d4a]/80 px-2 py-1 rounded bg-[#0a0e1a]/80 transition-colors cursor-pointer"
        >
          CLEAR MEMORY
        </button>
      </div>

      {/* Scrolling Operator Logs Panel */}
      <div className="flex-grow overflow-y-auto max-h-[160px] bg-[#070b14] border border-[#1e2d4a]/30 p-3.5 rounded-lg space-y-2 font-mono text-[10.5px]">
        {logs.length === 0 ? (
          <div className="text-slate-500 text-center py-4">
            System memory is clean. Listening for automated ledger blocks...
          </div>
        ) : (
          logs.map((log) => {
            // Level colors
            let levelColor = 'text-blue-400';
            let prefix = 'INFO';
            
            if (log.level === 'CRITICAL') {
              levelColor = 'text-red-500 font-extrabold';
              prefix = '🔴 CRIT';
            } else if (log.level === 'ALERT') {
              levelColor = 'text-red-400 font-bold';
              prefix = '🚨 ALRT';
            } else if (log.level === 'WARNING') {
              levelColor = 'text-amber-500';
              prefix = '⚠️ WARN';
            } else if (log.level === 'SUCCESS') {
              levelColor = 'text-emerald-400';
              prefix = '🟢 PASS';
            }

            return (
              <div key={log.id} className="leading-5 hover:bg-slate-900/40 p-1 rounded transition-colors break-words">
                <span className="text-slate-500 pr-1.5">
                  [{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                </span>
                <span className={`pr-1.5 ${levelColor}`}>
                  {prefix}
                </span>
                <span className="text-slate-400 font-extrabold pr-1.5 select-all">
                  [{log.module}]
                </span>
                <span className="text-slate-300">
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Fast automated action triggers inside Terminal panel */}
      <div className="mt-3.5 bg-[#0a0e1a] border border-[#1e2d4a]/50 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <span className="text-[10px] font-bold text-slate-200 block">⚡ SYSTEM DEMO CONTROLS</span>
          <span className="text-[9px] text-slate-500">Fast-forward simulated on-chain blocks to instantly examine autonomous blocking.</span>
        </div>
        
        <button
          onClick={onTriggerSync}
          className="flex items-center gap-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white px-3 py-1.5 text-xs font-mono font-bold rounded shadow border border-emerald-500/20 cursor-pointer self-end transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          FORCE SYNC ALERT
        </button>
      </div>
    </div>
  );
};
