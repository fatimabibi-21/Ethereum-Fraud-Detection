/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Network, ArrowRight, Shield, AlertTriangle, HelpCircle } from 'lucide-react';

interface Props {
  targetAddress: string;
  riskScore: number;
}

export const WalletGraph: React.FC<Props> = ({ targetAddress, riskScore }) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Default addresses based on input or falls back to typical trace
  const displayTarget = targetAddress || '0x4812a02b66236b284890d234a71bcde39c12a4ee';
  
  // High fidelity flow data
  const nodes = [
    {
      id: 'target',
      label: 'Main Query Node',
      address: displayTarget,
      risk: riskScore,
      type: riskScore > 75 ? 'malicious' : riskScore > 30 ? 'suspicious' : 'clean',
      x: 100,
      y: 120,
      notes: 'This address initiated the transactions audited by the threat modules.'
    },
    {
      id: 'hop1',
      label: 'Hop 1: Intermediary Splitter',
      address: '0x10a283ca88d3fe01bdf2ef108cbaa71dcdc10123',
      risk: 84,
      type: 'suspicious',
      x: 300,
      y: 70,
      notes: 'Receives regular high-value inputs and channels them into fractional transfer nodes.'
    },
    {
      id: 'hop2',
      label: 'Hop 2: High Speed Layering',
      address: '0x39a0cba4890d34fa2bc7ba3974d9c87d4fae9812',
      risk: 42,
      type: 'unknown',
      x: 300,
      y: 170,
      notes: 'Micro-gas transfers observed. Corresponds with high speed automated bridging scripts.'
    },
    {
      id: 'destination',
      label: 'Hop 3: OFAC Action Mixer Node',
      address: '0x4812a02b66236b284890d234a71bcde39c12a4ee',
      risk: 98,
      type: 'malicious',
      x: 520,
      y: 120,
      notes: 'Known mixer depository contract (Tornado Cash pool node) flagged inside database AML registers.'
    }
  ];

  const connections = [
    { from: 'target', to: 'hop1', amount: '8.45 ETH', speed: '2s' },
    { from: 'target', to: 'hop2', amount: '1.20 ETH', speed: '4s' },
    { from: 'hop1', to: 'destination', amount: '8.44 ETH', speed: '12s' },
    { from: 'hop2', to: 'destination', amount: '1.19 ETH', speed: '15s' }
  ];

  return (
    <div className="bg-[#0f172a] border border-[#1e2d4a]/60 rounded-xl p-6 shadow-lg relative overflow-hidden flex flex-col h-full min-h-[420px]">
      <div className="flex items-center justify-between mb-4 border-b border-[#1e2d4a]/40 pb-3">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-400" />
          <h3 className="font-sans font-bold text-sm tracking-tight text-white uppercase">Provonence Fund-Flow Tracing</h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400 border border-[#1e2d4a]/80 px-2 py-0.5 roundedbg-[#0a0e1a]">
          3-HOP DEPTH TRACE ACTIVE
        </span>
      </div>

      {/* SVG Canvas representing nodes and edges */}
      <div className="relative flex-grow min-h-[220px] bg-[#070b14] border border-[#1e2d4a]/30 rounded-lg p-2 overflow-hidden">
        <svg className="w-full h-full min-h-[200px]" viewBox="0 0 620 240" preserveAspectRatio="xMidYMid meet">
          
          {/* Gradients and markers for arrows */}
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e3a8a" />
            </marker>
            <marker id="arrow-danger" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
          </defs>

          {/* Render connections */}
          {connections.map((conn, idx) => {
            const fromNode = nodes.find(n => n.id === conn.from)!;
            const toNode = nodes.find(n => n.id === conn.to)!;
            const isCritical = fromNode.risk > 70 || toNode.risk > 70;
            return (
              <g key={idx}>
                {/* Connecting lines */}
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isCritical ? '#ef4444' : '#22385b'}
                  strokeWidth="2"
                  markerEnd={`url(#${isCritical ? 'arrow-danger' : 'arrow'})`}
                  className={isCritical ? 'stroke-red-500/80' : 'stroke-blue-800/60'}
                />
                
                {/* Flowing dashes on critical path */}
                {isCritical && (
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeDasharray="4, 12"
                    className="animate-[dash_10s_linear_infinite]"
                    style={{ animationDuration: conn.speed }}
                  />
                )}

                {/* Amount tags */}
                <rect
                  x={(fromNode.x + toNode.x) / 2 - 32}
                  y={(fromNode.y + toNode.y) / 2 - 10}
                  width="64"
                  height="16"
                  rx="4"
                  fill="#0c111d"
                  stroke="#1e2d4a"
                  strokeWidth="1"
                />
                <text
                  x={(fromNode.x + toNode.x) / 2}
                  y={(fromNode.y + toNode.y) / 2 + 2}
                  fill="#94a3b8"
                  fontSize="8"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {conn.amount}
                </text>
              </g>
            );
          })}

          {/* Render nodes */}
          {nodes.map(node => {
            const isSelected = selectedNode === node.id;
            let nodeColor = '#3b82f6'; // blue
            let GlowIcon = HelpCircle;

            if (node.type === 'malicious') {
              nodeColor = '#ef4444';
              GlowIcon = AlertTriangle;
            } else if (node.type === 'suspicious') {
              nodeColor = '#f97316';
              GlowIcon = AlertTriangle;
            } else if (node.type === 'clean') {
              nodeColor = '#22c55e';
              GlowIcon = Shield;
            }

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer group"
                onClick={() => setSelectedNode(isSelected ? null : node.id)}
              >
                {/* Glow Ring */}
                <circle
                  r={isSelected ? '24' : '18'}
                  fill="transparent"
                  stroke={nodeColor}
                  strokeWidth="2"
                  strokeOpacity="0.3"
                  className={isSelected ? 'animate-ping' : 'group-hover:stroke-opacity-65 transition-all'}
                />

                {/* Colored Core Node */}
                <circle
                  r={isSelected ? '16' : '13'}
                  fill="#0c111d"
                  stroke={nodeColor}
                  strokeWidth="3"
                />

                {/* Inner Icon */}
                <g transform="translate(-6, -6)">
                  <GlowIcon className="w-3 h-3 text-slate-300" style={{ color: nodeColor }} />
                </g>

                {/* Label text */}
                <text
                  y="30"
                  fill="#f1f5f9"
                  fontSize="9"
                  textAnchor="middle"
                  fontWeight="600"
                  className="font-sans"
                >
                  {node.label}
                </text>

                {/* Address Subtext */}
                <text
                  y="42"
                  fill="#94a3b8"
                  fontSize="7"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {node.address.substring(0, 6)}...{node.address.substring(node.address.length - 4)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend Overlay info */}
        <div className="absolute bottom-2 left-2 flex gap-3 text-[9px] bg-slate-950/80 px-2 py-1 rounded border border-[#1e2d4a]/40 font-mono">
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Malicious</div>
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400" /> Suspicious</div>
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Core Safe</div>
        </div>
      </div>

      {/* Interactive Detail Box */}
      <div className="mt-4 bg-[#0a0e1a] border border-[#1e2d4a]/40 rounded-lg p-3 text-xs">
        {selectedNode ? (() => {
          const node = nodes.find(n => n.id === selectedNode)!;
          return (
            <div>
              <div className="flex items-center justify-between font-mono font-semibold text-white mb-1 border-b border-[#1e2d4a]/20 pb-1">
                <span className="text-blue-400">{node.label}</span>
                <span style={{ color: node.risk > 75 ? '#ef4444' : node.risk > 30 ? '#f97316' : '#22c55e' }}>
                  Risk Index: {node.risk}%
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed select-all font-mono mb-1 bg-[#101726] p-1.5 rounded text-[10px]">
                ADDR: {node.address}
              </p>
              <p className="text-slate-400 text-[11px]">{node.notes}</p>
            </div>
          );
        })() : (
          <div className="flex items-center justify-between text-slate-400 py-1 font-mono">
            <span>💡 Select any graph node to inspect tracking parameters.</span>
            <span className="text-slate-500 animate-[bounce_2s_infinite]">🖱️ click node</span>
          </div>
        )}
      </div>
    </div>
  );
};
