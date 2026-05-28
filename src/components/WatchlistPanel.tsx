/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WatchlistItem } from '../types';
import { Shield, ShieldAlert, Plus, Trash2, ShieldX, HelpCircle, Eye } from 'lucide-react';

interface Props {
  watchlist: WatchlistItem[];
  onAddWatchlist: (item: Partial<WatchlistItem>) => void;
  onRemoveWatchlist: (address: string) => void;
  onInspectAddress: (address: string) => void;
}

export const WatchlistPanel: React.FC<Props> = ({
  watchlist,
  onAddWatchlist,
  onRemoveWatchlist,
  onInspectAddress
}) => {
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const [risk, setRisk] = useState(50);
  const [notes, setNotes] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<WatchlistItem['status']>('INVESTIGATE');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !address.startsWith('0x')) {
      alert('Must provide a valid Ethereum Address starting with 0x');
      return;
    }

    onAddWatchlist({
      address: address.trim(),
      label: label.trim() || 'Custom Flagged Node',
      riskScore: risk,
      status: selectedStatus,
      notes: notes.trim() || 'User manually configured tracking variables.',
      tags: selectedStatus === 'HARD_BLOCK' ? ['phishing', 'blocked_user'] : ['custom_monitoring']
    });

    // Reset Form
    setAddress('');
    setLabel('');
    setRisk(50);
    setNotes('');
    setSelectedStatus('INVESTIGATE');
    setShowAddForm(false);
  };

  return (
    <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg relative flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between pb-3 border-b border-[#1e2d4a]/40 mb-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-400" />
          <h3 className="font-sans font-bold text-sm tracking-tight text-white uppercase">Guarded Threat Registry</h3>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-2 py-1 text-[10px] font-mono font-bold rounded border border-blue-500/20 shadow-lg cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          {showAddForm ? 'CANCEL' : 'FLAG NODE'}
        </button>
      </div>

      {/* Flag Node Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="mb-4 bg-[#0c111d] border border-blue-900/30 rounded-lg p-3.5 space-y-3.5">
          <div className="text-xs font-mono font-semibold text-blue-400 border-b border-[#1e2d4a]/20 pb-1">
            ⚠️ CONFIGURE MANUAL RADAR NODE
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-mono text-slate-400 block uppercase font-bold mb-1">Target Address</label>
              <input
                type="text"
                placeholder="0xabc...123"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="w-full bg-[#0a0e1a] border border-[#1e2d4a]/65 text-xs text-slate-200 p-2 rounded focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-400 block uppercase font-bold mb-1">Visual Label</label>
              <input
                type="text"
                placeholder="e.g. Tornado Transit Wallet"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-[#0a0e1a] border border-[#1e2d4a]/65 text-xs text-slate-200 p-2 rounded focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-mono text-slate-400 block uppercase font-bold mb-1">Risk Estimate index ({risk}%)</label>
              <input
                type="range"
                min="0"
                max="100"
                value={risk}
                onChange={(e) => setRisk(Number(e.target.value))}
                className="w-full accent-blue-500 h-1 bg-[#0a0e1a] rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[9px] font-mono text-slate-400 block uppercase font-bold mb-1">SOC Action Directives</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as WatchlistItem['status'])}
                className="w-full bg-[#0a0e1a] border border-[#1e2d4a]/65 text-xs text-slate-200 p-2 rounded focus:outline-none focus:border-blue-500 font-mono"
              >
                <option value="MONITOR">MONITOR (WATCHのみ)</option>
                <option value="INVESTIGATE">INVESTIGATE (HIGH PRIO)</option>
                <option value="SOFT_BLOCK">SOFT_BLOCK (WARNING)</option>
                <option value="HARD_BLOCK">HARD_BLOCK (BLOCK ALL)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[9px] font-mono text-slate-400 block uppercase font-bold mb-1">Forensic Notes</label>
            <textarea
              placeholder="Primary suspicion points..."
              value={notes}
              rows={2}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#0a0e1a] border border-[#1e2d4a]/65 text-xs text-slate-200 p-2 rounded focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-1.5 rounded text-xs font-mono font-bold tracking-wider cursor-pointer transition-colors"
          >
            DEPLOY AUTOMATION SAFE GUARD
          </button>
        </form>
      )}

      {/* Watchlist addresses list layout */}
      <div className="flex-grow overflow-y-auto max-h-[380px] space-y-2 pr-1">
        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-slate-500 h-[200px] font-mono text-xs">
            <span>No threat signatures watchlisted.</span>
          </div>
        ) : (
          watchlist.map((item) => {
            // Determine action color tags
            let statusBadge = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            let StatusIcon = Shield;

            if (item.status === 'HARD_BLOCK') {
              statusBadge = 'bg-red-500/10 text-red-400 border-red-500/20';
              StatusIcon = ShieldX;
            } else if (item.status === 'SOFT_BLOCK' || item.status === 'INVESTIGATE') {
              statusBadge = 'bg-orange-500/10 text-orange-400 border-orange-500/20';
              StatusIcon = ShieldAlert;
            }

            return (
              <div
                key={item.address}
                className="bg-[#0c111d]/90 border border-[#1e2d4a]/30 rounded-lg p-3 hover:border-blue-500/30 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusIcon className={`w-4 h-4 ${item.riskScore > 70 ? 'text-red-400' : 'text-blue-400'}`} />
                    <span className="text-xs font-sans font-bold text-white tracking-tight leading-none block truncate">
                      {item.label}
                    </span>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${statusBadge}`}>
                      {item.status}
                    </span>
                  </div>
                  
                  <p className="text-[10px] font-mono text-slate-400 select-all truncate">
                    {item.address}
                  </p>

                  <p className="text-[9px] font-sans text-slate-500 mt-1 line-clamp-1 italic">
                    {item.notes || 'Under automated surveillance scans.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center font-mono">
                  {/* Risk Tag */}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.riskScore > 80 ? 'bg-red-500/10 text-red-400' : item.riskScore > 30 ? 'bg-orange-500/10 text-orange-400' : 'bg-green-500/10 text-green-400'
                  }`}>
                    {item.riskScore}%
                  </span>

                  {/* Actions (Inspect, Delete) */}
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onInspectAddress(item.address)}
                      title="Inspect inside forensics view"
                      className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800/80 rounded cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {item.isCustom && (
                      <button
                        onClick={() => onRemoveWatchlist(item.address)}
                        title="Delete watchdog tracking"
                        className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-800/80 rounded cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Guard Footer Info */}
      <div className="mt-3 bg-[#0a0e1a] border border-[#1e2d4a]/40 rounded-lg p-2.5 text-[9px] text-slate-400 font-mono">
        Active radar list is monitored automatically by automated intercept scripts.
      </div>
    </div>
  );
};
