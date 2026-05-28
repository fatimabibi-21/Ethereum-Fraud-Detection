/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  valueEth: number;
  timestamp: string;
  blockNumber: number;
  riskScore: number;
  flags: string[];
  verdict: 'CLEAN' | 'SUSPICIOUS' | 'FRAUDULENT' | 'CRITICAL_THREAT';
  status: 'pending' | 'signed' | 'blocked' | 'monitored' | 'failed';
  gasUsed: number;
  gasPriceEth: number;
  contractAddress?: string;
  txType?: string;
}

export interface AegisFinding {
  triggered: boolean;
  signals: string[];
  score: number;
}

export interface WalletIntelligenceFinding {
  riskProfile: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  behavioralAnomalies: string[];
  fundTraceHops: Array<{ from: string; to: string; amountEth: number; hop: number }>;
  score: number;
}

export interface EvidenceStep {
  step: number;
  signal: string;
  source: string;
  weight: number;
}

export interface AegisReport {
  aegis_version: string;
  model_used: string;
  model_rationale: string;
  analysis_id: string;
  timestamp_utc: string;
  input: {
    type: 'wallet' | 'tx_hash' | 'contract' | 'block_range';
    value: string;
  };
  tool_calls: Array<{
    tool: string;
    parameters: Record<string, any>;
    result_summary: string;
  }>;
  modules_invoked: string[];
  findings: {
    phishing: AegisFinding;
    rugpull_honeypot: AegisFinding;
    flashloan: AegisFinding;
    wash_trade_aml: AegisFinding;
    wallet_intelligence: WalletIntelligenceFinding;
  };
  composite_risk_score: number;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  fraud_types_detected: string[];
  evidence_chain: EvidenceStep[];
  verdict: 'CLEAN' | 'SUSPICIOUS' | 'FRAUDULENT' | 'CRITICAL_THREAT';
  recommended_action: {
    primary: 'MONITOR' | 'INVESTIGATE' | 'SOFT_BLOCK' | 'HARD_BLOCK' | 'REPORT_OFAC' | 'TRACE_FUNDS' | 'ALERT_PROTOCOL';
    secondary: string[];
    rationale: string;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'IMMEDIATE';
  };
  watchlist_entry: {
    add_to_watchlist: boolean;
    tags: string[];
    expiry_days: number;
  };
  narrative_summary: string;
}

export interface WatchlistItem {
  address: string;
  label: string;
  riskScore: number;
  tags: string[];
  lastUpdated: string;
  status: 'MONITOR' | 'HARD_BLOCK' | 'SOFT_BLOCK' | 'INVESTIGATE';
  notes?: string;
  isCustom?: boolean;
}

export interface OperatorLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT' | 'CRITICAL';
  module: string;
  message: string;
}
