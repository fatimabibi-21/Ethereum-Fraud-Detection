/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Transaction, AegisReport, WatchlistItem, OperatorLog } from './types';
import { RiskScoreGauge } from './components/RiskScoreGauge';
import { WalletGraph } from './components/WalletGraph';
import { LiveFeed } from './components/LiveFeed';
import { EvidenceChain } from './components/EvidenceChain';
import { WatchlistPanel } from './components/WatchlistPanel';
import { AegisTerminal } from './components/AegisTerminal';
import { Shield, Search, Power, Zap, RefreshCw, Cpu, Activity, Globe } from 'lucide-react';

export default function App() {
  const [currentBlock, setCurrentBlock] = useState<number>(20123450);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [logs, setLogs] = useState<OperatorLog[]>([]);
  const [automatedMitigationEnabled, setAutomatedMitigationEnabled] = useState<boolean>(true);
  const [apiMode, setApiMode] = useState<string>('LOCAL_SANDBOX');

  // Automated background AI agentic state
  const [lastAutomatedReport, setLastAutomatedReport] = useState<AegisReport | null>(null);
  const [automatedQueueStatus, setAutomatedQueueStatus] = useState<{
    activeTarget: string | null;
    status: 'IDLE' | 'AUDITING' | 'THREAT_BLOCKED' | 'NORMAL_MONITOR';
    auditedCount: number;
  }>({
    activeTarget: null,
    status: 'IDLE',
    auditedCount: 0
  });

  // Search/Inspection queries State
  const [targetAddress, setTargetAddress] = useState<string>('');
  const [activeReport, setActiveReport] = useState<AegisReport | null>(null);
  const [reportLoading, setReportLoading] = useState<boolean>(false);
  const [systemSyncing, setSystemSyncing] = useState<boolean>(false);

  // Fetch complete state from our full-stack server
  const fetchSystemState = async (silent = true) => {
    if (!silent) setSystemSyncing(true);
    try {
      const resp = await fetch('/api/state');
      const data = await resp.json();
      if (data.success) {
        setCurrentBlock(data.currentBlock);
        setTransactions(data.transactionHistory);
        setWatchlist(data.watchlist);
        setLogs(data.logs);
        setAutomatedMitigationEnabled(data.automatedMitigationEnabled);
        if (data.apiMode) {
          setApiMode(data.apiMode);
        }
        if (data.lastAutomatedReport) {
          setLastAutomatedReport(data.lastAutomatedReport);
          setActiveReport(prev => {
            if (!prev) {
              setTargetAddress(data.lastAutomatedReport.input.value);
              return data.lastAutomatedReport;
            }
            return prev;
          });
        }
        if (data.automatedQueueStatus) {
          setAutomatedQueueStatus(data.automatedQueueStatus);
        }
      }
    } catch (e) {
      console.error('Failed to parse automated SOC states', e);
    } finally {
      if (!silent) setSystemSyncing(false);
    }
  };

  // Automated background sync interval to mirror on-chain miners
  useEffect(() => {
    fetchSystemState(false);
    
    // Continuously synchronise state in background every 4.5 seconds
    const interval = setInterval(() => {
      fetchSystemState(true);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Post search analyze to Gemini backend
  const handleRunForensicAudit = async (targetToQuery: string) => {
    if (!targetToQuery) return;
    setReportLoading(true);
    try {
      // Smoothly update state search bar for UX
      setTargetAddress(targetToQuery);

      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ target: targetToQuery })
      });
      const data = await resp.json();
      if (data.success && data.report) {
        setActiveReport(data.report);
        // Refresh watchlist & logs on successfully identified threat
        fetchSystemState(true);
      }
    } catch (e) {
      console.error('Core forensics engine trigger bounds failure', e);
    } finally {
      setReportLoading(false);
    }
  };

  // Trigger manual sync or stress testing mock event
  const handleTriggerSync = async () => {
    try {
      const resp = await fetch('/api/action/force-sync', { method: 'POST' });
      const data = await resp.json();
      if (data.success) {
        fetchSystemState(true);
      }
    } catch (e) {
      console.error('Forced sync transaction action failed', e);
    }
  };

  // Toggle automated mitigation
  const handleToggleMitigation = async () => {
    try {
      const resp = await fetch('/api/action/toggle-mitigation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !automatedMitigationEnabled })
      });
      const data = await resp.json();
      if (data.success) {
        setAutomatedMitigationEnabled(data.automatedMitigationEnabled);
        fetchSystemState(true);
      }
    } catch (e) {
      console.error('Mitigation toggle syncing failed', e);
    }
  };

  // Add Item to Watchlist manually
  const handleAddWatchlist = async (item: Partial<WatchlistItem>) => {
    try {
      const resp = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      const data = await resp.json();
      if (data.success) {
        fetchSystemState(true);
      }
    } catch (e) {
      console.error('Watchlist addition syncing failed', e);
    }
  };

  // Remove Item from Watchlist
  const handleRemoveWatchlist = async (address: string) => {
    try {
      const resp = await fetch('/api/watchlist/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address })
      });
      const data = await resp.json();
      if (data.success) {
        fetchSystemState(true);
      }
    } catch (e) {
      console.error('Watchlist deletion syncing failed', e);
    }
  };

  // Clean Log Memory on terminal
  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-blue-500/35">
      
      {/* High precision aesthetic cyber header bar */}
      <header className="bg-[#0f172a] border-b border-[#1e2d4a]/85 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-40 shadow-xl backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-lg border border-blue-400/20 shadow-lg shadow-blue-500/10">
            <Shield className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-extrabold text-base tracking-tight text-white uppercase sm:text-lg">
                AEGIS Guard operations Center
              </h1>
              <span className="text-[10px] font-mono font-extrabold bg-blue-500/15 text-blue-400 px-2 py-0.5 rounded border border-blue-500/25">
                AGENT v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">
              Automated Ethereum Security Analytics & On-Chain AI Forensics
            </p>
          </div>
        </div>

        {/* Global systems telemetry stats indicator */}
        <div className="flex items-center gap-4 flex-wrap text-xs font-mono bg-[#0c111d] border border-[#1e2d4a]/60 px-4 py-2 rounded-lg">
          <div className="flex items-center gap-1.5 border-r border-[#1e2d4a]/55 pr-4">
            <Globe className="w-4 h-4 text-slate-500" />
            <span className="text-slate-400">API SOURCE:</span>
            {apiMode === 'LIVE_ETHERSCAN_API' ? (
              <span className="text-emerald-400 font-mono font-bold flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                LIVE (ETHERSCAN)
              </span>
            ) : (
              <span className="text-amber-500 font-mono font-bold">
                SANDBOX (SIMULATED)
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 border-r border-[#1e2d4a]/55 pr-4">
            <Cpu className="w-4 h-4 text-slate-500" />
            <span className="text-slate-400">AI CORES:</span>
            <span className="text-emerald-400 font-bold">ACTIVE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-slate-400">SYNC:</span>
            <span className="text-slate-300 font-bold">BLOCK #{currentBlock}</span>
          </div>
        </div>
      </header>

      {/* Autonomous Sec-Ops AI Agent watchdog banner */}
      <section id="autonomous-watchdog-banner" className="mx-6 mt-6 p-4 rounded-xl bg-[#080e18] border border-[#1e2d4a]/85 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-4.5">
          <div className="relative flex items-center justify-center">
            {/* Pulsing indicator rings */}
            <span className="absolute inline-flex h-11 w-11 rounded-full bg-blue-500/10 animate-ping"></span>
            <div className="p-3 bg-[#0d1627] text-blue-400 rounded-lg border border-blue-500/35 relative">
              <Cpu className={`w-5.5 h-5.5 ${automatedQueueStatus.status === 'AUDITING' ? 'animate-spin' : ''}`} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-extrabold tracking-wide uppercase text-blue-400 text-sm flex items-center gap-1.5 select-none text-[13px]">
                🤖 autonomous security officer
              </span>
              <span id="watchdog-pulse-indicator" className={`px-2 py-0.5 rounded text-[10px] font-bold border select-none ${
                automatedQueueStatus.status === 'AUDITING' 
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' 
                  : automatedQueueStatus.status === 'THREAT_BLOCKED'
                  ? 'bg-red-500/10 text-red-400 border-red-500/25'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
              }`}>
                STATUS: {automatedQueueStatus.status}
              </span>
            </div>
            
            <p className="text-[11.5px] text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {automatedQueueStatus.status === 'AUDITING' ? (
                <span>
                  Running continuous deep forensic sweep on memory pools. Actively auditing: <strong className="text-amber-400 font-bold font-mono text-[11px] select-all bg-amber-500/10 px-1.5 py-0.5 rounded">{automatedQueueStatus.activeTarget}</strong>
                </span>
              ) : automatedQueueStatus.status === 'THREAT_BLOCKED' ? (
                <span>
                  Background watchdog threat detected! Critical risk verified on node <strong className="text-red-400 font-bold font-mono text-[11px] select-all bg-red-500/10 px-1.5 py-0.5 rounded">{automatedQueueStatus.activeTarget?.substring(0, 16)}...</strong>. Auto-blocking defensive rules applied on network.
                </span>
              ) : (
                <span>
                  Continuous smart contract honeypot, wash trade circular, and AML rules scanner are operating. Node indexing pool is synchronous.
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 flex-wrap w-full md:w-auto justify-end">
          <div className="text-right border-l border-[#1e2d4a]/60 pl-4 py-1 pr-1">
            <div className="text-[10px] text-slate-500 font-bold select-none">INDEXED NODES</div>
            <div className="text-lg font-extrabold text-[#38bdf8]">{automatedQueueStatus.auditedCount ?? 0} NODES</div>
          </div>

          {lastAutomatedReport && (
            <button
              id="btn-load-latest-agent-report"
              onClick={() => {
                setActiveReport(lastAutomatedReport);
                setTargetAddress(lastAutomatedReport.input.value);
              }}
              className="bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white font-mono font-medium text-[11px] px-4 py-2.5 rounded-lg border border-blue-400/20 hover:border-blue-400/40 shadow-md shadow-blue-500/5 transition-all select-none cursor-pointer flex items-center gap-2 pr-4"
            >
              <Activity className="w-4 h-4 text-sky-300 animate-pulse" />
              <span>LOAD LATEST AI REPORT</span>
            </button>
          )}
        </div>
      </section>

      {/* Primary search & query interaction line */}
      <section className="bg-gradient-to-r from-[#0c111d] to-[#0f172a] border-b border-[#1e2d4a]/60 px-6 py-5 flex flex-col md:flex-row items-center gap-4 justify-between shadow-inner">
        <div className="w-full md:max-w-2xl">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search / Audit target Ethereum Wallet or Transaction to span Forensics (e.g. 0x192837bc...)"
              value={targetAddress}
              onChange={(e) => setTargetAddress(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunForensicAudit(targetAddress)}
              className="w-full bg-[#070b14] border border-[#1e2d4a]/75 text-xs text-slate-100 pl-10 pr-24 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono shadow-inner tracking-wide"
            />
            
            <button
              onClick={() => handleRunForensicAudit(targetAddress)}
              disabled={reportLoading}
              className="absolute right-1.5 bg-blue-600 hover:bg-blue-500 text-white font-mono font-medium text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-md border border-blue-500/25 transition-all select-none cursor-pointer disabled:opacity-50"
            >
              {reportLoading ? (
                <span className="flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  AUDITING
                </span>
              ) : (
                'RUN AUDIT'
              )}
            </button>
          </div>
        </div>

        {/* System parameters feedback */}
        <div className="flex gap-2 w-full md:w-auto font-mono text-[10.5px]">
          <div className="flex items-center gap-2 bg-[#0c111d] border border-slate-800 px-3.5 py-2.5 rounded-lg flex-grow sm:flex-grow-0 justify-center">
            <Power className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-bold">SYNC INTERVAL: 4.5S [AUTO]</span>
          </div>

          <div className="flex items-center gap-2 bg-[#0c111d] border border-slate-800 px-3.5 py-2.5 rounded-lg flex-grow sm:flex-grow-0 justify-center">
            <Zap className="w-4 h-4 text-blue-400 animate-pulse" />
            <span className="text-slate-300 font-bold">DATABASE CACHE: ONLINE</span>
          </div>
        </div>
      </section>

      {/* Main Grid SOC dashboard architecture */}
      <main className="flex-grow p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1600px] w-full mx-auto">
        
        {/* Left Column: Real-Time Sweep Feed (lg:span-4) */}
        <div className="lg:col-span-4 h-full">
          <LiveFeed
            transactions={transactions}
            onSelectTransaction={handleRunForensicAudit}
            onForceSync={handleTriggerSync}
            automatedMitigationEnabled={automatedMitigationEnabled}
            onToggleMitigation={handleToggleMitigation}
          />
        </div>

        {/* Center / Right Section: Main security analysis visualization & Threat response matrix */}
        <div className="lg:col-span-8 flex flex-col gap-6 h-full">
          
          {/* Top row: Interactive Gauge & multi-hop flow graph */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-4">
              <RiskScoreGauge score={activeReport ? activeReport.composite_risk_score : 0} />
            </div>

            <div className="md:col-span-8">
              <WalletGraph
                targetAddress={targetAddress}
                riskScore={activeReport ? activeReport.composite_risk_score : 0}
              />
            </div>
          </div>

          {/* Bottom Row: Detailed Forensic Report / Evidence Chain (md:col-span-7) vs Active Watchdog radar lists (md:col-span-5) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-grow">
            <div className="md:col-span-7">
              <EvidenceChain report={activeReport} loading={reportLoading} />
            </div>

            <div className="md:col-span-5 flex flex-col gap-6">
              <WatchlistPanel
                watchlist={watchlist}
                onAddWatchlist={handleAddWatchlist}
                onRemoveWatchlist={handleRemoveWatchlist}
                onInspectAddress={handleRunForensicAudit}
              />
            </div>
          </div>

          {/* Terminal control logger console */}
          <div className="w-full">
            <AegisTerminal
              logs={logs}
              onTriggerSync={handleTriggerSync}
              onClearLogs={handleClearLogs}
            />
          </div>

        </div>

      </main>

      {/* Foot banner */}
      <footer className="bg-[#0c111d] border-t border-[#1e2d4a]/70 px-6 py-4.5 text-center text-xs font-mono text-slate-500">
        <p>© 2026 AEGIS Guard Operations (SOC). Autonomous Blockchain Defensive Intelligence Assembly.</p>
      </footer>

    </div>
  );
}
