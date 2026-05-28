/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Transaction } from '../types';
import { RefreshCw, Play, ShieldAlert, CheckCircle, Ban, ArrowUpRight } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  onSelectTransaction: (hashString: string) => void;
  onForceSync: () => void;
  automatedMitigationEnabled: boolean;
  onToggleMitigation: () => void;
}

export const LiveFeed: React.FC<Props> = ({
  transactions,
  onSelectTransaction,
  onForceSync,
  automatedMitigationEnabled,
  onToggleMitigation
}) => {
  return (
    <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg relative flex flex-col h-full min-h-[500px]">
      {/* Decorative header lights */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2d4a]/40 mb-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <h3 className="font-sans font-extrabold text-sm tracking-tight text-white uppercase">Real-Time Ledger Sweep Feed</h3>
        </div>

        {/* Sync trigger button & Mitigation toggle control */}
        <div className="flex gap-2 items-center">
          <button
            onClick={onToggleMitigation}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold rounded-md border transition-all duration-300 ${
              automatedMitigationEnabled
                ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Ban className="w-3.5 h-3.5" />
            {automatedMitigationEnabled ? 'AUTO-BLOCK ON' : 'MONITOR ONLY'}
          </button>

          <button
            onClick={onForceSync}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 text-[10px] font-mono font-bold rounded-md border border-blue-500/30 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
            TRIGGER SYNCS
          </button>
        </div>
      </div>

      {/* Embedded Summary Counters */}
      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2.5">
          <div className="text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-wider">Scanned Tx</div>
          <div className="text-xl font-extrabold font-mono text-blue-400 mt-0.5">{transactions.length}</div>
        </div>
        <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2.5">
          <div className="text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-wider">Mitigations</div>
          <div className="text-xl font-extrabold font-mono text-red-500 mt-0.5">
            {transactions.filter(t => t.status === 'blocked').length}
          </div>
        </div>
        <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2.5">
          <div className="text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-wider">Latest Block</div>
          <div className="text-xl font-extrabold font-mono text-emerald-400 mt-0.5">
            {transactions[0]?.blockNumber || 20123450}
          </div>
        </div>
      </div>

      {/* Main scrolling log panel */}
      <div className="flex-grow overflow-y-auto max-h-[380px] space-y-2 pr-1">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-slate-500 h-[100px] font-mono text-xs">
            <span>No synchronized ledger records found.</span>
          </div>
        ) : (
          transactions.map((tx) => {
            // Determine risk visual factors
            let bgClass = 'bg-[#0f172a]/60 border-slate-800/60 hover:border-slate-700/80';
            let StatusIcon = CheckCircle;
            let themeColor = 'text-green-400';

            if (tx.verdict === 'FRAUDULENT' || tx.verdict === 'CRITICAL_THREAT') {
              bgClass = 'bg-red-950/20 border-red-950/60 hover:border-red-500/40 hover:bg-red-950/30';
              StatusIcon = tx.status === 'blocked' ? Ban : ShieldAlert;
              themeColor = tx.status === 'blocked' ? 'text-red-500' : 'text-red-400';
            } else if (tx.verdict === 'SUSPICIOUS') {
              bgClass = 'bg-amber-950/10 border-amber-900/40 hover:border-amber-500/40 hover:bg-amber-950/20';
              StatusIcon = ShieldAlert;
              themeColor = 'text-amber-500';
            }

            return (
              <div
                key={tx.hash}
                onClick={() => onSelectTransaction(tx.from)}
                className={`border rounded-lg p-3 transition-all duration-300 cursor-pointer flex flex-col relative group ${bgClass}`}
              >
                {/* Visual side accent */}
                <span
                  className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l"
                  style={{
                    backgroundColor:
                      tx.riskScore > 80 ? '#ef4444' : tx.riskScore > 30 ? '#f59e0b' : '#10b981'
                  }}
                />

                {/* Top Section */}
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <StatusIcon className={`w-4 h-4 ${themeColor}`} />
                    <span className="text-[11px] font-mono font-bold text-slate-200">
                      Block #{tx.blockNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Sender & Receiver Address block */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mb-2 bg-[#0c111d]/80 px-2 py-1.5 rounded">
                  <div>
                    <span className="text-slate-500 block text-[8px] uppercase font-semibold">Origin Snd:</span>
                    <span className="text-slate-300 select-all">{tx.from.substring(0, 10)}...</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[8px] uppercase font-semibold">Target Dest:</span>
                    <span className="text-slate-300 select-all">{tx.to.substring(0, 10)}...</span>
                  </div>
                </div>

                {/* Values & Flag tag array */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] font-mono text-slate-200">
                    <span className="font-extrabold text-blue-400">{tx.valueEth.toFixed(4)}</span>
                    <span className="text-[8px] text-slate-400 font-bold uppercase">ETH</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Flags */}
                    {tx.flags.slice(0, 1).map((f) => (
                      <span
                        key={f}
                        className="text-[8px] uppercase px-1.5 py-0.5 rounded font-mono font-extrabold bg-[#1e2d4a] text-slate-300 border border-[#2a416a]"
                      >
                        {f.replace('_', ' ')}
                      </span>
                    ))}
                    {tx.flags.length > 1 && (
                      <span className="text-[8px] font-mono text-slate-400">+{tx.flags.length - 1}</span>
                    )}

                    {/* Threat evaluation mark */}
                    <span className={`text-[9px] font-mono font-extrabold uppercase px-2 rounded-full ${
                      tx.riskScore > 80 ? 'bg-red-500/15 text-red-400' : tx.riskScore > 30 ? 'bg-amber-500/15 text-amber-400' : 'bg-green-500/15 text-green-400'
                    }`}>
                      {tx.riskScore}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inline Help Note */}
      <div className="mt-3 bg-[#0a0e1a] border border-[#1e2d4a]/40 rounded-lg p-2.5 text-[10px] font-mono text-slate-400 flex items-center justify-between">
        <span>🤖 Click transaction block to auto-run AI Agent Deep Forensics.</span>
      </div>
    </div>
  );
};
