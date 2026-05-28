/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Flame, Radio, AlertTriangle } from 'lucide-react';

interface Props {
  score: number;
}

export const RiskScoreGauge: React.FC<Props> = ({ score }) => {
  // Determine color and label configurations
  let strokeColor = '#22c55e'; // green-500
  let label = 'SECURE';
  let description = 'Standard verified activity';
  let Icon = ShieldCheck;

  if (score > 80) {
    strokeColor = '#ef4444'; // red-500
    label = 'CRITICAL THREAT';
    description = 'Flagged block-level vulnerability';
    Icon = Flame;
  } else if (score > 60) {
    strokeColor = '#f97316'; // orange-500
    label = 'HIGH SUSPICION';
    description = 'Anomalous network interactions';
    Icon = AlertTriangle;
  } else if (score > 30) {
    strokeColor = '#eab308'; // yellow-500
    label = 'MODERATE SUSPICION';
    description = 'Unverified wallet characteristics';
    Icon = Radio;
  }

  // Calculate arc parameters
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(score, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 text-center shadow-lg relative overflow-hidden group">
      {/* Decorative scanline background */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60 animate-pulse" />
      
      <span className="text-xs uppercase tracking-widest text-slate-400 mb-4 font-semibold flex items-center gap-1.5 font-mono">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping inline-block" />
        AI COMPOSITE RISK RATING
      </span>

      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Background track circle */}
        <svg className="w-full h-full rotate-[-90deg]">
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-[#1e2d4a]/50 fill-none"
            strokeWidth={strokeWidth}
          />
          {/* Real-time active progress sector */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="fill-none transition-all duration-1000 ease-out"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center label block */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold font-mono tracking-tighter" style={{ color: strokeColor }}>
            {score}%
          </span>
          <span className="text-[10px] text-slate-400 tracking-wider uppercase mt-0.5 font-semibold">Risk Index</span>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider mb-2"
          style={{ backgroundColor: `${strokeColor}1A`, color: strokeColor }}>
          <Icon className="w-4.5 h-4.5" />
          {label}
        </div>
        <p className="text-xs text-slate-400 font-medium px-4">{description}</p>
      </div>
    </div>
  );
};
