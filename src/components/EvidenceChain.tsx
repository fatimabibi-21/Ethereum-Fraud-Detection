/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AegisReport } from '../types';
import { AlertCircle, FileText, Check, ShieldCheck, CornerDownRight, Landmark } from 'lucide-react';

interface Props {
  report: AegisReport | null;
  loading: boolean;
}

export const EvidenceChain: React.FC<Props> = ({ report, loading }) => {
  if (loading) {
    return (
      <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg min-h-[460px] flex flex-col items-center justify-center text-center">
        <div className="relative w-16 h-16 mb-4">
          <span className="absolute inset-0 rounded-full border-4 border-t-blue-500 border-r-transparent border-slate-700 animate-spin" />
          <Landmark className="absolute inset-4 text-blue-400 w-8 h-8 animate-pulse" />
        </div>
        <span className="text-xs font-semibold text-slate-300 tracking-wider font-mono">
          RUNNING UNIFIED AEGIS FORENSICS...
        </span>
        <p className="text-[10px] text-slate-400 font-mono mt-1 pr-6 pl-6">
          Querying ledger telemetry states, tracing provenance hops & generating automated report chains.
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg min-h-[460px] flex flex-col items-center justify-center text-center text-slate-400">
        <FileText className="w-12 h-12 text-slate-600 mb-3" />
        <span className="text-xs font-semibold uppercase tracking-wider font-mono">No Active Forensic Query</span>
        <p className="text-[10px] text-slate-500 font-mono max-w-sm mt-1">
          Perform a manual wallet search above or select any synced block-transaction inside the live sweep feed to run complete AI Agent reports.
        </p>
      </div>
    );
  }

  // Determine styles for recommended action cards
  let urgencyColor = 'bg-green-500/10 text-green-400 border-green-500/30';
  if (report.recommended_action.urgency === 'IMMEDIATE') {
    urgencyColor = 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse';
  } else if (report.recommended_action.urgency === 'HIGH') {
    urgencyColor = 'bg-orange-500/10 text-orange-400 border-orange-500/30';
  }

  return (
    <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg relative flex flex-col h-full min-h-[460px]">
      <div className="flex items-center justify-between pb-3 border-b border-[#1e2d4a]/40 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" />
          <h3 className="font-sans font-bold text-sm tracking-tight text-white uppercase flex items-center gap-1.5">
            AEGIS Report <span className="font-mono text-xs text-blue-300">#{report.analysis_id.substring(report.analysis_id.length - 6)}</span>
          </h3>
        </div>
        <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          Model: {report.model_used}
        </div>
      </div>

      <div className="space-y-4 flex-grow overflow-y-auto max-h-[400px] pr-1">
        
        {/* Module breakdown row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">Phishing</span>
            <span className={`text-xs font-bold font-mono mt-1 ${report.findings?.phishing?.triggered ? 'text-red-400' : 'text-green-400'}`}>
              {((report.findings?.phishing?.score ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">Rug / Honey</span>
            <span className={`text-xs font-bold font-mono mt-1 ${report.findings?.rugpull_honeypot?.triggered ? 'text-red-400' : 'text-green-400'}`}>
              {((report.findings?.rugpull_honeypot?.score ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">Flash Loan</span>
            <span className={`text-xs font-bold font-mono mt-1 ${report.findings?.flashloan?.triggered ? 'text-red-400' : 'text-green-400'}`}>
              {((report.findings?.flashloan?.score ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="bg-[#0c111d] border border-[#1e2d4a]/30 rounded-lg p-2 flex flex-col justify-between">
            <span className="text-[8px] font-mono font-bold text-slate-400 block uppercase">Wash Trd</span>
            <span className={`text-xs font-bold font-mono mt-1 ${report.findings?.wash_trade_aml?.triggered ? 'text-red-400' : 'text-green-400'}`}>
              {((report.findings?.wash_trade_aml?.score ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Narrative Box */}
        <div className="bg-gradient-to-br from-[#0a0e1a] to-[#121929] border border-blue-900/40 rounded-lg p-3.5 shadow-inner">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 font-sans mb-1.5">
            <AlertCircle className="w-4 h-4 text-blue-400" />
            AGENT FORENSIC SUMMARY
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">{report.narrative_summary}</p>
        </div>

        {/* Evidence Chain Timeline */}
        {report.evidence_chain.length > 0 && (
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-2 font-mono">
              ⛓️ Decoded Evidence Chain Inputs
            </span>
            <div className="space-y-2 relative pl-4 border-l border-[#1e2d4a]">
              {report.evidence_chain.map((step) => (
                <div key={step.step} className="relative">
                  {/* Timeline dot */}
                  <span className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 border border-[#0f172a]" />
                  <div className="bg-[#0c111d]/90 border border-[#1e2d4a]/40 p-2.5 rounded text-xs">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[9px] font-mono text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <CornerDownRight className="w-3 h-3" />
                         {step.source}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500">Weight: {(step.weight * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-slate-300 font-mono text-[10.5px]">{step.signal}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Action Card */}
        <div className={`border rounded-lg p-4 flex flex-col gap-2 ${urgencyColor}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider font-mono">
              <ShieldCheck className="w-4.5 h-4.5" />
              Primary: {report.recommended_action.primary}
            </div>
            <span className="text-[9px] font-mono font-bold uppercase tracking-widest border px-2 py-0.5 rounded-full" style={{ borderColor: 'currentColor' }}>
              URGENCY: {report.recommended_action.urgency}
            </span>
          </div>
          
          <p className="text-[11px] leading-relaxed opacity-90 font-medium">
            <strong className="block mb-0.5">Defensive Plan Rationale:</strong>
            {report.recommended_action.rationale}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-1 border-t border-slate-700/30 pt-2">
            <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-slate-400 mr-2 self-center">Secondary:</span>
            {report.recommended_action.secondary.map((action) => (
              <span key={action} className="text-[8px] font-mono bg-[#0c111d]/40 border border-slate-700/30 px-2 py-0.5 rounded uppercase font-bold tracking-wide">
                {action.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
