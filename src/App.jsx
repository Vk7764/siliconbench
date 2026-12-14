import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Cpu,
  Zap,
  Play,
  Pause,
  StepForward,
  Plus,
  Trash2,
  RotateCcw,
  Volume2,
  VolumeX,
  Code2,
  Copy,
  Check,
  Sliders,
  Activity,
  CircleDot,
  Power
} from 'lucide-react';

/**
 * ============================================================================
 * SILICONBENCH — DIGITAL ELECTRONICS & 8-BIT LOGIC BREADBOARD SIMULATOR
 * Decoupled 60FPS High-DPI PCB Canvas + Digital Logic Solver + Logic Analyzer
 * ============================================================================
 */

const HARDWARE_THEMES = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Solder Mask',
    isLight: false,
    pcbBg: '#070B09',
    panelBg: '#0B120F',
    panelAlt: '#101B16',
    border: '#1C3027',
    viaDot: 'rgba(16, 185, 129, 0.14)',
    viaRing: 'rgba(217, 179, 108, 0.22)',
    silkscreen: 'rgba(218, 242, 230, 0.72)',
    chipBody: '#111815',
    chipBorder: '#2C4A3D',
    traceLow: '#1E2D26',
    traceHigh: '#10B981',
    traceGlow: 'rgba(16, 185, 129, 0.55)',
    pulseDot: '#A7F3D0',
    accent: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.16)',
    text: '#E6F5EE',
    muted: '#6E9483'
  },
  fr4: {
    id: 'fr4',
    name: 'Classic FR4 Blue & Gold',
    isLight: false,
    pcbBg: '#060D1A',
    panelBg: '#0A1529',
    panelAlt: '#10203D',
    border: '#1D3663',
    viaDot: 'rgba(245, 158, 11, 0.14)',
    viaRing: 'rgba(245, 158, 11, 0.28)',
    silkscreen: 'rgba(226, 238, 255, 0.75)',
    chipBody: '#0D1930',
    chipBorder: '#2A4B85',
    traceLow: '#1A2D4F',
    traceHigh: '#F59E0B',
    traceGlow: 'rgba(245, 158, 11, 0.55)',
    pulseDot: '#FDE68A',
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.16)',
    text: '#EBF2FF',
    muted: '#738FBF'
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Lab & Crimson',
    isLight: false,
    pcbBg: '#08080A',
    panelBg: '#101014',
    panelAlt: '#18181F',
    border: '#2A2A36',
    viaDot: 'rgba(239, 68, 68, 0.14)',
    viaRing: 'rgba(228, 228, 231, 0.18)',
    silkscreen: 'rgba(244, 244, 246, 0.72)',
    chipBody: '#131318',
    chipBorder: '#383847',
    traceLow: '#25252E',
    traceHigh: '#EF4444',
    traceGlow: 'rgba(239, 68, 68, 0.55)',
    pulseDot: '#FECACA',
    accent: '#EF4444',
    accentSoft: 'rgba(239, 68, 68, 0.16)',
    text: '#F4F4F6',
    muted: '#88889C'
  },
  blueprint: {
    id: 'blueprint',
    name: 'Blueprint Schematic Light',
    isLight: true,
    pcbBg: '#F4F6F8',
    panelBg: '#FFFFFF',
    panelAlt: '#EBF0F5',
    border: '#CBD5E1',
    viaDot: 'rgba(2, 132, 199, 0.16)',
    viaRing: 'rgba(2, 132, 199, 0.22)',
    silkscreen: '#1E293B',
    chipBody: '#FFFFFF',
    chipBorder: '#64748B',
    traceLow: '#CBD5E1',
    traceHigh: '#0284C7',
    traceGlow: 'rgba(2, 132, 199, 0.35)',
    pulseDot: '#38BDF8',
    accent: '#0284C7',
    accentSoft: 'rgba(2, 132, 199, 0.12)',
    text: '#0F172A',
    muted: '#475569'
  }
};

/**
 * Component Specifications (Dimensions, Pin Definitions, and Truth Tables)
 */
const COMPONENT_SPECS = {
  SWITCH: {
    type: 'SWITCH',
    label: 'Toggle Switch',
    width: 74,
    height: 46,
    inputs: [],
    outputs: ['OUT'],
    description: 'Manual SPDT logic input toggle (0V LOW / +5V HIGH). Click to flip state.',
    truthTable: [
      { in: ['OFF'], out: ['0'] },
      { in: ['ON'], out: ['1'] }
    ],
    truthHeaders: ['STATE', 'OUT']
  },
  CLOCK: {
    type: 'CLOCK',
    label: 'Clock Pulse',
    width: 82,
    height: 46,
    inputs: [],
    outputs: ['CLK'],
    description: 'Precision square-wave oscillator generating periodic +5V clock edges.',
    truthTable: [
      { in: ['T_LOW'], out: ['0'] },
      { in: ['T_HIGH'], out: ['1'] }
    ],
    truthHeaders: ['PHASE', 'CLK']
  },
  AND: {
    type: 'AND',
    label: 'AND Gate',
    width: 86,
    height: 54,
    inputs: ['A', 'B'],
    outputs: ['Y'],
    description: 'Outputs HIGH (1) only when both inputs A and B are HIGH.',
    truthHeaders: ['A', 'B', 'Y'],
    truthTable: [
      { in: ['0', '0'], out: ['0'] },
      { in: ['0', '1'], out: ['0'] },
      { in: ['1', '0'], out: ['0'] },
      { in: ['1', '1'], out: ['1'] }
    ]
  },
  OR: {
    type: 'OR',
    label: 'OR Gate',
    width: 86,
    height: 54,
    inputs: ['A', 'B'],
    outputs: ['Y'],
    description: 'Outputs HIGH (1) when at least one input (A or B) is HIGH.',
    truthHeaders: ['A', 'B', 'Y'],
    truthTable: [
      { in: ['0', '0'], out: ['0'] },
      { in: ['0', '1'], out: ['1'] },
      { in: ['1', '0'], out: ['1'] },
      { in: ['1', '1'], out: ['1'] }
    ]
  },
  NOT: {
    type: 'NOT',
    label: 'NOT Inverter',
    width: 78,
    height: 46,
    inputs: ['A'],
    outputs: ['Y'],
    description: 'Inverts the input logic level (0 -> 1, 1 -> 0).',
    truthHeaders: ['A', 'Y'],
    truthTable: [
      { in: ['0'], out: ['1'] },
      { in: ['1'], out: ['0'] }
    ]
  },
  NAND: {
    type: 'NAND',
    label: 'NAND Gate',
    width: 90,
    height: 54,
    inputs: ['A', 'B'],
    outputs: ['Y'],
    description: 'Universal inverted-AND gate. Outputs LOW (0) only when both A and B are HIGH.',
    truthHeaders: ['A', 'B', 'Y'],
    truthTable: [
      { in: ['0', '0'], out: ['1'] },
      { in: ['0', '1'], out: ['1'] },
      { in: ['1', '0'], out: ['1'] },
      { in: ['1', '1'], out: ['0'] }
    ]
  },
  NOR: {
    type: 'NOR',
    label: 'NOR Gate',
    width: 90,
    height: 54,
    inputs: ['A', 'B'],
    outputs: ['Y'],
    description: 'Universal inverted-OR gate. Outputs HIGH (1) only when both inputs are LOW.',
    truthHeaders: ['A', 'B', 'Y'],
    truthTable: [
      { in: ['0', '0'], out: ['1'] },
      { in: ['0', '1'], out: ['0'] },
      { in: ['1', '0'], out: ['0'] },
      { in: ['1', '1'], out: ['0'] }
    ]
  },
  XOR: {
    type: 'XOR',
    label: 'XOR Gate',
    width: 90,
    height: 54,
    inputs: ['A', 'B'],
    outputs: ['Y'],
    description: 'Exclusive-OR gate. Outputs HIGH (1) when inputs A and B differ.',
    truthHeaders: ['A', 'B', 'Y'],
    truthTable: [
      { in: ['0', '0'], out: ['0'] },
      { in: ['0', '1'], out: ['1'] },
      { in: ['1', '0'], out: ['1'] },
      { in: ['1', '1'], out: ['0'] }
    ]
  },
  DFF: {
    type: 'DFF',
    label: 'D Flip-Flop',
    width: 92,
    height: 68,
    inputs: ['D', 'CLK'],
    outputs: ['Q', 'Q̄'],
    description: 'Positive-edge-triggered 1-bit memory register. Captures D on rising CLK edge.',
    truthHeaders: ['CLK', 'D', 'Q', 'Q̄'],
    truthTable: [
      { in: ['↑', '0'], out: ['0', '1'] },
      { in: ['↑', '1'], out: ['1', '0'] },
      { in: ['0/1', 'X'], out: ['Q', 'Q̄'] }
    ]
  },
  LED: {
    type: 'LED',
    label: 'Status LED',
    width: 62,
    height: 46,
    inputs: ['IN'],
    outputs: [],
    description: 'Digital indicator diode. Illuminates when driven by +5V HIGH signal.',
    truthHeaders: ['IN', 'DIODE'],
    truthTable: [
      { in: ['0'], out: ['DARK'] },
      { in: ['1'], out: ['LIT'] }
    ]
  },
  SEVENSEG: {
    type: 'SEVENSEG',
    label: '7-Segment Display',
    width: 92,
    height: 118,
    inputs: ['D0', 'D1', 'D2', 'D3'],
    outputs: [],
    description: '4-bit hexadecimal decoder & 7-segment LED display (0–F). D0 is LSB (1), D3 is MSB (8).',
    truthHeaders: ['D3..D0', 'HEX'],
    truthTable: [
      { in: ['0000'], out: ['0'] },
      { in: ['0101'], out: ['5'] },
      { in: ['1010'], out: ['A'] },
      { in: ['1111'], out: ['F'] }
    ]
  }
};

// Hexadecimal 7-segment bitmasks [a, b, c, d, e, f, g]
const SEVEN_SEG_MAP = [
  [1, 1, 1, 1, 1, 1, 0], // 0
  [0, 1, 1, 0, 0, 0, 0], // 1
  [1, 1, 0, 1, 1, 0, 1], // 2
  [1, 1, 1, 1, 0, 0, 1], // 3
  [0, 1, 1, 0, 0, 1, 1], // 4
  [1, 0, 1, 1, 0, 1, 1], // 5
  [1, 0, 1, 1, 1, 1, 1], // 6
  [1, 1, 1, 0, 0, 0, 0], // 7
  [1, 1, 1, 1, 1, 1, 1], // 8
  [1, 1, 1, 1, 0, 1, 1], // 9
  [1, 1, 1, 0, 1, 1, 1], // A
  [0, 0, 1, 1, 1, 1, 1], // b
  [1, 0, 0, 1, 1, 1, 0], // C
  [0, 1, 1, 1, 1, 0, 1], // d
  [1, 0, 0, 1, 1, 1, 1], // E
  [1, 0, 0, 0, 1, 1, 1]  // F
];

/**
 * ============================================================================
 * FOUR CLASSIC READY-TO-RUN DIGITAL ELECTRONICS PRESET CIRCUITS
 * ============================================================================
 */
const PRESET_CIRCUITS = [
  {
    id: 'counter',
    label: '4-Bit Binary Counter & 7-Segment Decoder',
    shortLabel: '4-Bit Counter + 7-Seg',
    analyzerChannels: [
      { label: 'CLK', nodeId: 'CLK1', pinType: 'out', pinIndex: 0 },
      { label: 'BIT0', nodeId: 'FF0', pinType: 'out', pinIndex: 0 },
      { label: 'BIT1', nodeId: 'FF1', pinType: 'out', pinIndex: 0 },
      { label: 'BIT2', nodeId: 'FF2', pinType: 'out', pinIndex: 0 },
      { label: 'BIT3', nodeId: 'FF3', pinType: 'out', pinIndex: 0 }
    ],
    build: () => ({
      nodes: [
        { id: 'CLK1', type: 'CLOCK', name: 'SYS_CLK', x: 95, y: 185, state: 0 },
        { id: 'FF0', type: 'DFF', name: 'FF0 (LSB)', x: 245, y: 145, q: 0, prevClk: 0 },
        { id: 'FF1', type: 'DFF', name: 'FF1', x: 395, y: 175, q: 0, prevClk: 0 },
        { id: 'FF2', type: 'DFF', name: 'FF2', x: 545, y: 205, q: 0, prevClk: 0 },
        { id: 'FF3', type: 'DFF', name: 'FF3 (MSB)', x: 695, y: 235, q: 0, prevClk: 0 },
        { id: 'LED0', type: 'LED', name: 'B0 (1)', x: 395, y: 65, ledColor: 'emerald' },
        { id: 'LED1', type: 'LED', name: 'B1 (2)', x: 545, y: 65, ledColor: 'emerald' },
        { id: 'LED2', type: 'LED', name: 'B2 (4)', x: 695, y: 65, ledColor: 'emerald' },
        { id: 'LED3', type: 'LED', name: 'B3 (8)', x: 845, y: 65, ledColor: 'amber' },
        { id: 'HEX1', type: 'SEVENSEG', name: 'HEX_OUT', x: 865, y: 215 }
      ],
      wires: [
        // Clock drives FF0
        { id: 'w1', fromNodeId: 'CLK1', fromPin: 0, toNodeId: 'FF0', toPin: 1 },
        // Toggle feedback Q_bar -> D on all 4 flip-flops
        { id: 'w2', fromNodeId: 'FF0', fromPin: 1, toNodeId: 'FF0', toPin: 0 },
        { id: 'w3', fromNodeId: 'FF1', fromPin: 1, toNodeId: 'FF1', toPin: 0 },
        { id: 'w4', fromNodeId: 'FF2', fromPin: 1, toNodeId: 'FF2', toPin: 0 },
        { id: 'w5', fromNodeId: 'FF3', fromPin: 1, toNodeId: 'FF3', toPin: 0 },
        // Ripple carry Q_bar -> next CLK for up-counting 0 -> F
        { id: 'w6', fromNodeId: 'FF0', fromPin: 1, toNodeId: 'FF1', toPin: 1 },
        { id: 'w7', fromNodeId: 'FF1', fromPin: 1, toNodeId: 'FF2', toPin: 1 },
        { id: 'w8', fromNodeId: 'FF2', fromPin: 1, toNodeId: 'FF3', toPin: 1 },
        // Binary status LEDs
        { id: 'w9', fromNodeId: 'FF0', fromPin: 0, toNodeId: 'LED0', toPin: 0 },
        { id: 'w10', fromNodeId: 'FF1', fromPin: 0, toNodeId: 'LED1', toPin: 0 },
        { id: 'w11', fromNodeId: 'FF2', fromPin: 0, toNodeId: 'LED2', toPin: 0 },
        { id: 'w12', fromNodeId: 'FF3', fromPin: 0, toNodeId: 'LED3', toPin: 0 },
        // 7-Segment Hex Decoder Inputs D0..D3
        { id: 'w13', fromNodeId: 'FF0', fromPin: 0, toNodeId: 'HEX1', toPin: 0 },
        { id: 'w14', fromNodeId: 'FF1', fromPin: 0, toNodeId: 'HEX1', toPin: 1 },
        { id: 'w15', fromNodeId: 'FF2', fromPin: 0, toNodeId: 'HEX1', toPin: 2 },
        { id: 'w16', fromNodeId: 'FF3', fromPin: 0, toNodeId: 'HEX1', toPin: 3 }
      ]
    })
  },
  {
    id: 'adder',
    label: 'Full Adder & Ripple Carry ALU',
    shortLabel: 'Full Adder ALU',
    analyzerChannels: [
      { label: 'IN_A', nodeId: 'SWA', pinType: 'out', pinIndex: 0 },
      { label: 'IN_B', nodeId: 'SWB', pinType: 'out', pinIndex: 0 },
      { label: 'C_IN', nodeId: 'SWC', pinType: 'out', pinIndex: 0 },
      { label: 'SUM', nodeId: 'XOR2', pinType: 'out', pinIndex: 0 },
      { label: 'C_OUT', nodeId: 'OR1', pinType: 'out', pinIndex: 0 }
    ],
    build: () => ({
      nodes: [
        { id: 'SWA', type: 'SWITCH', name: 'IN_A', x: 95, y: 85, state: 1 },
        { id: 'SWB', type: 'SWITCH', name: 'IN_B', x: 95, y: 185, state: 1 },
        { id: 'SWC', type: 'SWITCH', name: 'C_IN', x: 95, y: 285, state: 0 },
        { id: 'XOR1', type: 'XOR', name: 'XOR1', x: 275, y: 115 },
        { id: 'AND1', type: 'AND', name: 'AND1', x: 275, y: 245 },
        { id: 'XOR2', type: 'XOR', name: 'XOR2', x: 475, y: 115 },
        { id: 'AND2', type: 'AND', name: 'AND2', x: 475, y: 215 },
        { id: 'OR1', type: 'OR', name: 'OR1', x: 650, y: 245 },
        { id: 'LEDSUM', type: 'LED', name: 'SUM', x: 660, y: 105, ledColor: 'emerald' },
        { id: 'LEDCARRY', type: 'LED', name: 'CARRY', x: 805, y: 245, ledColor: 'amber' },
        { id: 'HEXALU', type: 'SEVENSEG', name: 'DEC_VAL', x: 830, y: 115 }
      ],
      wires: [
        // A and B into XOR1 and AND1
        { id: 'a1', fromNodeId: 'SWA', fromPin: 0, toNodeId: 'XOR1', toPin: 0 },
        { id: 'a2', fromNodeId: 'SWB', fromPin: 0, toNodeId: 'XOR1', toPin: 1 },
        { id: 'a3', fromNodeId: 'SWA', fromPin: 0, toNodeId: 'AND1', toPin: 0 },
        { id: 'a4', fromNodeId: 'SWB', fromPin: 0, toNodeId: 'AND1', toPin: 1 },
        // Partial sum XOR1 and C_IN into XOR2 and AND2
        { id: 'a5', fromNodeId: 'XOR1', fromPin: 0, toNodeId: 'XOR2', toPin: 0 },
        { id: 'a6', fromNodeId: 'SWC', fromPin: 0, toNodeId: 'XOR2', toPin: 1 },
        { id: 'a7', fromNodeId: 'XOR1', fromPin: 0, toNodeId: 'AND2', toPin: 0 },
        { id: 'a8', fromNodeId: 'SWC', fromPin: 0, toNodeId: 'AND2', toPin: 1 },
        // Carry generation OR1(AND1, AND2)
        { id: 'a9', fromNodeId: 'AND2', fromPin: 0, toNodeId: 'OR1', toPin: 0 },
        { id: 'a10', fromNodeId: 'AND1', fromPin: 0, toNodeId: 'OR1', toPin: 1 },
        // Status LEDs & 7-Segment numeric readout (SUM=bit0, CARRY=bit1)
        { id: 'a11', fromNodeId: 'XOR2', fromPin: 0, toNodeId: 'LEDSUM', toPin: 0 },
        { id: 'a12', fromNodeId: 'OR1', fromPin: 0, toNodeId: 'LEDCARRY', toPin: 0 },
        { id: 'a13', fromNodeId: 'XOR2', fromPin: 0, toNodeId: 'HEXALU', toPin: 0 },
        { id: 'a14', fromNodeId: 'OR1', fromPin: 0, toNodeId: 'HEXALU', toPin: 1 }
      ]
    })
  },
  {
    id: 'memory',
    label: 'SR / D-Latch Memory Cell',
    shortLabel: 'SR / D-Latch RAM',
    analyzerChannels: [
      { label: 'CLK', nodeId: 'CLK_RAM', pinType: 'out', pinIndex: 0 },
      { label: 'DATA', nodeId: 'SW_DATA', pinType: 'out', pinIndex: 0 },
      { label: 'DFF_Q', nodeId: 'DFF_CELL', pinType: 'out', pinIndex: 0 },
      { label: 'SR_Q', nodeId: 'NAND_TOP', pinType: 'out', pinIndex: 0 },
      { label: 'SR_Q̄', nodeId: 'NAND_BOT', pinType: 'out', pinIndex: 0 }
    ],
    build: () => ({
      nodes: [
        // Top half: Edge-triggered D Flip-Flop 1-bit Register
        { id: 'SW_DATA', type: 'SWITCH', name: 'DATA_IN', x: 105, y: 80, state: 1 },
        { id: 'CLK_RAM', type: 'CLOCK', name: 'WRITE_CLK', x: 105, y: 155, state: 0 },
        { id: 'DFF_CELL', type: 'DFF', name: '1BIT_RAM', x: 345, y: 110, q: 1, prevClk: 0 },
        { id: 'LED_DQ', type: 'LED', name: 'MEM_Q', x: 585, y: 85, ledColor: 'emerald' },
        { id: 'LED_DQN', type: 'LED', name: 'MEM_Q̄', x: 585, y: 145, ledColor: 'red' },
        // Bottom half: Cross-Coupled NAND Active-Low SR Latch
        { id: 'SW_SET', type: 'SWITCH', name: 'SET_N', x: 105, y: 245, state: 1 },
        { id: 'SW_RST', type: 'SWITCH', name: 'RESET_N', x: 105, y: 325, state: 1 },
        { id: 'NAND_TOP', type: 'NAND', name: 'NAND_1', x: 345, y: 245 },
        { id: 'NAND_BOT', type: 'NAND', name: 'NAND_2', x: 345, y: 325 },
        { id: 'LED_SRQ', type: 'LED', name: 'LATCH_Q', x: 585, y: 245, ledColor: 'amber' },
        { id: 'LED_SRQN', type: 'LED', name: 'LATCH_Q̄', x: 585, y: 325, ledColor: 'red' }
      ],
      wires: [
        { id: 'm1', fromNodeId: 'SW_DATA', fromPin: 0, toNodeId: 'DFF_CELL', toPin: 0 },
        { id: 'm2', fromNodeId: 'CLK_RAM', fromPin: 0, toNodeId: 'DFF_CELL', toPin: 1 },
        { id: 'm3', fromNodeId: 'DFF_CELL', fromPin: 0, toNodeId: 'LED_DQ', toPin: 0 },
        { id: 'm4', fromNodeId: 'DFF_CELL', fromPin: 1, toNodeId: 'LED_DQN', toPin: 0 },
        // Cross-coupled NAND SR Latch
        { id: 'm5', fromNodeId: 'SW_SET', fromPin: 0, toNodeId: 'NAND_TOP', toPin: 0 },
        { id: 'm6', fromNodeId: 'SW_RST', fromPin: 0, toNodeId: 'NAND_BOT', toPin: 1 },
        { id: 'm7', fromNodeId: 'NAND_BOT', fromPin: 0, toNodeId: 'NAND_TOP', toPin: 1 },
        { id: 'm8', fromNodeId: 'NAND_TOP', fromPin: 0, toNodeId: 'NAND_BOT', toPin: 0 },
        { id: 'm9', fromNodeId: 'NAND_TOP', fromPin: 0, toNodeId: 'LED_SRQ', toPin: 0 },
        { id: 'm10', fromNodeId: 'NAND_BOT', fromPin: 0, toNodeId: 'LED_SRQN', toPin: 0 }
      ]
    })
  },
  {
    id: 'traffic',
    label: 'Smart 3-Way Traffic Signal Controller',
    shortLabel: 'Traffic Controller',
    analyzerChannels: [
      { label: 'CLK', nodeId: 'T_CLK', pinType: 'out', pinIndex: 0 },
      { label: 'S0', nodeId: 'T_FF0', pinType: 'out', pinIndex: 0 },
      { label: 'S1', nodeId: 'T_FF1', pinType: 'out', pinIndex: 0 },
      { label: 'GREEN', nodeId: 'LED_GRN', pinType: 'in', pinIndex: 0 },
      { label: 'RED', nodeId: 'LED_RED', pinType: 'in', pinIndex: 0 }
    ],
    build: () => ({
      nodes: [
        { id: 'T_CLK', type: 'CLOCK', name: 'TIMER_CLK', x: 85, y: 185, state: 0 },
        { id: 'T_FF0', type: 'DFF', name: 'STATE_0', x: 240, y: 135, q: 0, prevClk: 0 },
        { id: 'T_FF1', type: 'DFF', name: 'STATE_1', x: 390, y: 225, q: 0, prevClk: 0 },
        { id: 'NOT_S0', type: 'NOT', name: 'INV_S0', x: 540, y: 155 },
        { id: 'AND_YEL', type: 'AND', name: 'YEL_DEC', x: 675, y: 185 },
        { id: 'AND_RED', type: 'AND', name: 'RED_DEC', x: 675, y: 285 },
        { id: 'LED_GRN', type: 'LED', name: 'GREEN_GO', x: 835, y: 85, ledColor: 'emerald' },
        { id: 'LED_YEL', type: 'LED', name: 'YELLOW_WARN', x: 835, y: 185, ledColor: 'amber' },
        { id: 'LED_RED', type: 'LED', name: 'RED_STOP', x: 835, y: 285, ledColor: 'red' }
      ],
      wires: [
        // 2-Bit state counter (00 -> 01 -> 10 -> 11)
        { id: 't1', fromNodeId: 'T_CLK', fromPin: 0, toNodeId: 'T_FF0', toPin: 1 },
        { id: 't2', fromNodeId: 'T_FF0', fromPin: 1, toNodeId: 'T_FF0', toPin: 0 },
        { id: 't3', fromNodeId: 'T_FF0', fromPin: 1, toNodeId: 'T_FF1', toPin: 1 },
        { id: 't4', fromNodeId: 'T_FF1', fromPin: 1, toNodeId: 'T_FF1', toPin: 0 },
        // GREEN is ON whenever S1_bar is HIGH (States 00 & 01)
        { id: 't5', fromNodeId: 'T_FF1', fromPin: 1, toNodeId: 'LED_GRN', toPin: 0 },
        // YELLOW is ON when S1=1 and S0=0 (State 10)
        { id: 't6', fromNodeId: 'T_FF0', fromPin: 0, toNodeId: 'NOT_S0', toPin: 0 },
        { id: 't7', fromNodeId: 'NOT_S0', fromPin: 0, toNodeId: 'AND_YEL', toPin: 0 },
        { id: 't8', fromNodeId: 'T_FF1', fromPin: 0, toNodeId: 'AND_YEL', toPin: 1 },
        { id: 't9', fromNodeId: 'AND_YEL', fromPin: 0, toNodeId: 'LED_YEL', toPin: 0 },
        // RED is ON when S1=1 and S0=1 (State 11)
        { id: 't10', fromNodeId: 'T_FF0', fromPin: 0, toNodeId: 'AND_RED', toPin: 0 },
        { id: 't11', fromNodeId: 'T_FF1', fromPin: 0, toNodeId: 'AND_RED', toPin: 1 },
        { id: 't12', fromNodeId: 'AND_RED', fromPin: 0, toNodeId: 'LED_RED', toPin: 0 }
      ]
    })
  }
];

/**
 * ============================================================================
 * TACTILE WEB AUDIO HARDWARE SYNTHESIZER (RELAY CLICKS & QUARTZ TICKS)
 * ============================================================================
 */
class HardwareAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val) {
    this.enabled = val;
    if (val) {
      this.ensureContext();
      this.playRelayClick(true);
    }
  }

  playRelayClick(isOn = true) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isOn ? 920 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(isOn ? 1420 : 340, now + 0.035);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playClockTick() {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1750, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  playSolderBeep() {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }
}

/**
 * ============================================================================
 * PIN GEOMETRY HELPERS (EXACT PCB SOLDER PAD COORDINATES)
 * ============================================================================
 */
function getPinPosition(node, pinType, pinIndex) {
  const spec = COMPONENT_SPECS[node.type];
  if (!spec) return { x: node.x, y: node.y, label: '' };

  const halfW = spec.width / 2;
  const halfH = spec.height / 2;

  if (pinType === 'in') {
    const count = spec.inputs.length;
    const spacing = spec.height / (count + 1);
    return {
      x: node.x - halfW - 8,
      y: node.y - halfH + spacing * (pinIndex + 1),
      label: spec.inputs[pinIndex] || `IN${pinIndex}`
    };
  } else {
    const count = spec.outputs.length;
    const spacing = spec.height / (count + 1);
    return {
      x: node.x + halfW + 8,
      y: node.y - halfH + spacing * (pinIndex + 1),
      label: spec.outputs[pinIndex] || `OUT${pinIndex}`
    };
  }
}

/**
 * Compute orthogonal Manhattan PCB trace waypoints with clean routing
 */
function computeTraceWaypoints(p1, p2, wireIndex = 0) {
  const offsetLane = ((wireIndex % 5) - 2) * 8;
  // Feedback loop (target pin is to the left of source pin)
  if (p2.x <= p1.x + 18) {
    const loopDrop = p1.y > p2.y ? 36 + (wireIndex % 3) * 10 : -36 - (wireIndex % 3) * 10;
    const midY = (p1.y + p2.y) / 2 + loopDrop;
    return [
      { x: p1.x, y: p1.y },
      { x: p1.x + 16, y: p1.y },
      { x: p1.x + 16, y: midY },
      { x: p2.x - 16, y: midY },
      { x: p2.x - 16, y: p2.y },
      { x: p2.x, y: p2.y }
    ];
  }

  const midX = (p1.x + p2.x) / 2 + offsetLane;
  return [
    { x: p1.x, y: p1.y },
    { x: midX, y: p1.y },
    { x: midX, y: p2.y },
    { x: p2.x, y: p2.y }
  ];
}

/**
 * ============================================================================
 * DIGITAL LOGIC CIRCUIT EVALUATOR (COMBINATIONAL + SEQUENTIAL EDGE-TRIGGERED)
 * ============================================================================
 */
function evaluateDigitalCircuit(sim) {
  const nodeMap = new Map();
  sim.nodes.forEach((n) => {
    if (!n.inValues) n.inValues = [];
    if (!n.outValues) n.outValues = [];
    nodeMap.set(n.id, n);
  });

  // Helper to read input pins of a node from current output pin states
  const refreshInputs = () => {
    sim.nodes.forEach((n) => {
      const spec = COMPONENT_SPECS[n.type];
      n.inValues = new Array(spec ? spec.inputs.length : 0).fill(0);
    });

    sim.wires.forEach((w) => {
      const src = nodeMap.get(w.fromNodeId);
      const dst = nodeMap.get(w.toNodeId);
      if (!src || !dst) return;
      const val = src.outValues[w.fromPin] ? 1 : 0;
      if (w.toPin < dst.inValues.length) {
        // Wired-OR if multiple drivers touch one input pin
        dst.inValues[w.toPin] = dst.inValues[w.toPin] | val;
      }
    });
  };

  // Step 1: Set primary source outputs (SWITCH & CLOCK)
  sim.nodes.forEach((n) => {
    if (n.type === 'SWITCH' || n.type === 'CLOCK') {
      n.outValues = [n.state ? 1 : 0];
    } else if (n.type === 'DFF') {
      n.outValues = [n.q ? 1 : 0, n.q ? 0 : 1];
    }
  });

  // Step 2: Refresh inputs and check positive clock edges for D Flip-Flops
  refreshInputs();
  let anyDffTriggered = false;
  sim.nodes.forEach((n) => {
    if (n.type === 'DFF') {
      const dIn = n.inValues[0] ? 1 : 0;
      const clkIn = n.inValues[1] ? 1 : 0;
      const prevClk = n.prevClk ? 1 : 0;
      if (prevClk === 0 && clkIn === 1) {
        n.q = dIn;
        anyDffTriggered = true;
      }
      n.prevClk = clkIn;
      n.outValues = [n.q ? 1 : 0, n.q ? 0 : 1];
    }
  });

  // If a ripple counter flip-flop toggled Q_bar, propagate ripple edges across chained FFs
  if (anyDffTriggered) {
    for (let ripplePass = 0; ripplePass < 4; ripplePass++) {
      refreshInputs();
      sim.nodes.forEach((n) => {
        if (n.type === 'DFF') {
          const dIn = n.inValues[0] ? 1 : 0;
          const clkIn = n.inValues[1] ? 1 : 0;
          const prevClk = n.prevClk ? 1 : 0;
          if (prevClk === 0 && clkIn === 1) {
            n.q = dIn;
          }
          n.prevClk = clkIn;
          n.outValues = [n.q ? 1 : 0, n.q ? 0 : 1];
        }
      });
    }
  }

  // Step 3: Iterative combinational relaxation (6 passes handles deep ALU & cross-coupled NAND latches)
  for (let pass = 0; pass < 6; pass++) {
    refreshInputs();
    sim.nodes.forEach((n) => {
      const a = n.inValues[0] ? 1 : 0;
      const b = n.inValues[1] ? 1 : 0;

      switch (n.type) {
        case 'SWITCH':
        case 'CLOCK':
          n.outValues = [n.state ? 1 : 0];
          break;
        case 'AND':
          n.outValues = [a & b];
          break;
        case 'OR':
          n.outValues = [a | b];
          break;
        case 'NOT':
          n.outValues = [a ? 0 : 1];
          break;
        case 'NAND':
          n.outValues = [a & b ? 0 : 1];
          break;
        case 'NOR':
          n.outValues = [a | b ? 0 : 1];
          break;
        case 'XOR':
          n.outValues = [a ^ b];
          break;
        case 'DFF':
          n.outValues = [n.q ? 1 : 0, n.q ? 0 : 1];
          break;
        case 'LED':
          n.lit = a === 1;
          break;
        case 'SEVENSEG': {
          const d0 = n.inValues[0] ? 1 : 0;
          const d1 = n.inValues[1] ? 1 : 0;
          const d2 = n.inValues[2] ? 1 : 0;
          const d3 = n.inValues[3] ? 1 : 0;
          n.hexValue = d0 + d1 * 2 + d2 * 4 + d3 * 8;
          break;
        }
        default:
          break;
      }
    });
  }
  refreshInputs();
}

/**
 * ============================================================================
 * MAIN APPLICATION COMPONENT: SILICONBENCH
 * ============================================================================
 */
export default function App() {
  // Persistent Hardware Theme & Sound Preference
  const [themeKey, setThemeKey] = useState(() => {
    try {
      const saved = localStorage.getItem('siliconbench_theme');
      return saved && HARDWARE_THEMES[saved] ? saved : 'emerald';
    } catch {
      return 'emerald';
    }
  });

  const [soundOn, setSoundOn] = useState(() => {
    try {
      return localStorage.getItem('siliconbench_sound') === 'true';
    } catch {
      return false;
    }
  });

  const [activePresetId, setActivePresetId] = useState('counter');
  const [clockRunning, setClockRunning] = useState(true);
  const [clockFreq, setClockFreq] = useState(1.6);
  const [selectedNodeId, setSelectedNodeId] = useState('FF0');
  const [selectedWireId, setSelectedWireId] = useState(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [copiedNetlist, setCopiedNetlist] = useState(false);
  const [statusBanner, setStatusBanner] = useState(
    'Click any Toggle Switch to flip 0/1, drag ICs to reroute traces, or click Output • -> Input • to wire.'
  );

  // Throttled Inspector Snapshot
  const [inspectorData, setInspectorData] = useState({
    node: null,
    wireCount: 16,
    nodeCount: 10,
    highTraces: 0
  });

  // Decoupled 60FPS Simulation Ref
  const pcbCanvasRef = useRef(null);
  const pcbContainerRef = useRef(null);
  const analyzerCanvasRef = useRef(null);
  const analyzerContainerRef = useRef(null);
  const audioRef = useRef(null);
  const themeRef = useRef(HARDWARE_THEMES[themeKey]);

  if (!audioRef.current) {
    audioRef.current = new HardwareAudioEngine();
  }

  // Initialize simulation ref with default circuit
  const simRef = useRef(null);
  if (!simRef.current) {
    const initialPreset = PRESET_CIRCUITS[0];
    const built = initialPreset.build();
    simRef.current = {
      presetId: initialPreset.id,
      nodes: built.nodes,
      wires: built.wires,
      analyzerChannels: initialPreset.analyzerChannels,
      analyzerHistory: [],
      sampleAccumulator: 0,
      clockAccumulator: 0,
      pulsePhase: 0,
      mouseX: 0,
      mouseY: 0,
      hoveredPin: null,
      wiringFrom: null,
      draggingNode: null,
      selectedNodeId: 'FF0',
      selectedWireId: null
    };
    evaluateDigitalCircuit(simRef.current);
  }

  useEffect(() => {
    themeRef.current = HARDWARE_THEMES[themeKey] || HARDWARE_THEMES.emerald;
    try {
      localStorage.setItem('siliconbench_theme', themeKey);
    } catch {
      // Ignore storage errors
    }
  }, [themeKey]);

  useEffect(() => {
    audioRef.current?.setEnabled(soundOn);
    try {
      localStorage.setItem('siliconbench_sound', String(soundOn));
    } catch {
      // Ignore storage errors
    }
  }, [soundOn]);

  const theme = HARDWARE_THEMES[themeKey] || HARDWARE_THEMES.emerald;

  // Sync selected node & board telemetry to React HUD
  const syncInspector = useCallback(() => {
    const sim = simRef.current;
    const foundNode = sim.nodes.find((n) => n.id === sim.selectedNodeId) || null;
    let highCount = 0;
    sim.wires.forEach((w) => {
      const src = sim.nodes.find((n) => n.id === w.fromNodeId);
      if (src && src.outValues?.[w.fromPin]) highCount += 1;
    });

    setInspectorData({
      node: foundNode
        ? {
            ...foundNode,
            inValues: [...(foundNode.inValues || [])],
            outValues: [...(foundNode.outValues || [])]
          }
        : null,
      wireCount: sim.wires.length,
      nodeCount: sim.nodes.length,
      highTraces: highCount
    });
  }, []);

  // Load any of the 4 preset circuits cleanly
  const loadPresetCircuit = useCallback(
    (presetId) => {
      const preset = PRESET_CIRCUITS.find((p) => p.id === presetId) || PRESET_CIRCUITS[0];
      const built = preset.build();
      const sim = simRef.current;
      sim.presetId = preset.id;
      sim.nodes = built.nodes;
      sim.wires = built.wires;
      sim.analyzerChannels = preset.analyzerChannels;
      sim.analyzerHistory = [];
      sim.wiringFrom = null;
      sim.draggingNode = null;
      sim.selectedWireId = null;
      sim.selectedNodeId = built.nodes[1]?.id || built.nodes[0]?.id || null;

      evaluateDigitalCircuit(sim);
      setActivePresetId(preset.id);
      setSelectedNodeId(sim.selectedNodeId);
      setSelectedWireId(null);
      setStatusBanner(`Loaded "${preset.label}" — live logic simulation active.`);
      syncInspector();
    },
    [syncInspector]
  );

  // Manual Single-Step Clock Pulse
  const handleSingleStepClock = useCallback(() => {
    const sim = simRef.current;
    const clocks = sim.nodes.filter((n) => n.type === 'CLOCK');
    if (clocks.length === 0) {
      setStatusBanner('No Clock Pulse generator on board. Add a Clock Pulse from the left dock.');
      return;
    }
    // Pulse clock HIGH -> evaluate rising edge -> pulse LOW
    clocks.forEach((c) => {
      c.state = 1;
    });
    evaluateDigitalCircuit(sim);
    audioRef.current?.playClockTick();

    // Push rising-edge sample into logic analyzer
    pushAnalyzerSample(sim);

    setTimeout(() => {
      clocks.forEach((c) => {
        c.state = 0;
      });
      evaluateDigitalCircuit(sim);
      pushAnalyzerSample(sim);
      syncInspector();
    }, 110);

    syncInspector();
  }, [syncInspector]);

  // Spawn a new logic gate or I/O component onto the PCB board
  const handleSpawnComponent = (compType) => {
    const sim = simRef.current;
    const countOfType = sim.nodes.filter((n) => n.type === compType).length + 1;
    const id = `${compType}_${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const offset = (sim.nodes.length % 6) * 24;

    const newNode = {
      id,
      type: compType,
      name: `${compType}${countOfType}`,
      x: 220 + offset,
      y: 160 + offset,
      state: 0,
      q: 0,
      prevClk: 0,
      ledColor: compType === 'LED' ? 'emerald' : undefined,
      hexValue: 0
    };

    sim.nodes.push(newNode);
    sim.selectedNodeId = id;
    sim.selectedWireId = null;
    evaluateDigitalCircuit(sim);
    audioRef.current?.playSolderBeep();
    setSelectedNodeId(id);
    setSelectedWireId(null);
    setStatusBanner(`Placed ${COMPONENT_SPECS[compType].label} (${newNode.name}) on PCB.`);
    syncInspector();
  };

  // Delete currently selected wire or component
  const handleDeleteSelected = useCallback(() => {
    const sim = simRef.current;
    if (sim.selectedWireId) {
      sim.wires = sim.wires.filter((w) => w.id !== sim.selectedWireId);
      sim.selectedWireId = null;
      setSelectedWireId(null);
      evaluateDigitalCircuit(sim);
      setStatusBanner('Removed copper trace.');
      syncInspector();
      return;
    }

    if (sim.selectedNodeId) {
      const targetId = sim.selectedNodeId;
      sim.nodes = sim.nodes.filter((n) => n.id !== targetId);
      sim.wires = sim.wires.filter(
        (w) => w.fromNodeId !== targetId && w.toNodeId !== targetId
      );
      sim.selectedNodeId = sim.nodes[0]?.id || null;
      setSelectedNodeId(sim.selectedNodeId);
      evaluateDigitalCircuit(sim);
      setStatusBanner(`Removed component ${targetId} and attached traces.`);
      syncInspector();
    }
  }, [syncInspector]);

  // Clear entire PCB board for custom sandbox design
  const handleClearBoard = () => {
    const sim = simRef.current;
    sim.nodes = [];
    sim.wires = [];
    sim.analyzerHistory = [];
    sim.wiringFrom = null;
    sim.draggingNode = null;
    sim.selectedNodeId = null;
    sim.selectedWireId = null;
    setSelectedNodeId(null);
    setSelectedWireId(null);
    setStatusBanner('PCB breadboard cleared. Add components from the left palette to build.');
    syncInspector();
  };

  // Keyboard shortcuts: Delete/Backspace to remove selected trace/IC, Escape to cancel wiring
  useEffect(() => {
    const onKeyDown = (e) => {
      if (exportModalOpen) return;
      if (e.key === 'Escape') {
        if (simRef.current.wiringFrom) {
          simRef.current.wiringFrom = null;
          setStatusBanner('Trace routing cancelled.');
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA'
        ) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportModalOpen, handleDeleteSelected]);

  /**
   * Capture a sample snapshot for the 5-channel Digital Logic Analyzer
   */
  function pushAnalyzerSample(sim) {
    const channels = sim.analyzerChannels || [];
    const values = channels.map((ch) => {
      const node = sim.nodes.find((n) => n.id === ch.nodeId);
      if (!node) return 0;
      if (ch.pinType === 'out') {
        return node.outValues?.[ch.pinIndex] ? 1 : 0;
      }
      return node.inValues?.[ch.pinIndex] ? 1 : 0;
    });

    // If user cleared board or added custom parts without preset channels, fallback to first 5 outputs
    if (values.every((v) => v === 0) && sim.nodes.length > 0) {
      const dynamicNodes = sim.nodes.filter(
        (n) => n.outValues && n.outValues.length > 0
      );
      for (let i = 0; i < Math.min(5, dynamicNodes.length); i++) {
        values[i] = dynamicNodes[i].outValues[0] ? 1 : 0;
      }
    }

    sim.analyzerHistory.push(values);
    if (sim.analyzerHistory.length > 220) {
      sim.analyzerHistory.shift();
    }
  }

  /**
   * ==========================================================================
   * DECOUPLED 60FPS PCB BREADBOARD & LOGIC ANALYZER RENDER ENGINE
   * ==========================================================================
   */
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let inspectorSyncTimer = 0;

    const renderLoop = (now) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const sim = simRef.current;
      const activeTheme = themeRef.current;

      // 1. Advance animated current pulse phase along HIGH copper traces
      sim.pulsePhase = (sim.pulsePhase + dt * 1.4) % 1;

      // 2. Advance System Clock when running
      if (clockRunning) {
        const halfPeriod = 0.5 / Math.max(0.25, clockFreq);
        sim.clockAccumulator += dt;
        if (sim.clockAccumulator >= halfPeriod) {
          sim.clockAccumulator %= halfPeriod;
          const clocks = sim.nodes.filter((n) => n.type === 'CLOCK');
          if (clocks.length > 0) {
            const nextState = clocks[0].state ? 0 : 1;
            clocks.forEach((c) => {
              c.state = nextState;
            });
            evaluateDigitalCircuit(sim);
            if (nextState === 1) {
              audioRef.current?.playClockTick();
            }
          }
        }
      }

      // 3. Sample Logic Analyzer waveform at steady 32 Hz rate
      sim.sampleAccumulator += dt;
      if (sim.sampleAccumulator >= 1 / 32) {
        sim.sampleAccumulator = 0;
        pushAnalyzerSample(sim);
      }

      // ----------------------------------------------------------------------
      // 4. RENDER HIGH-DPI PCB BREADBOARD CANVAS
      // ----------------------------------------------------------------------
      const canvas = pcbCanvasRef.current;
      const container = pcbContainerRef.current;
      if (canvas && container) {
        const rect = container.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width));
        const height = Math.max(240, Math.floor(rect.height));
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
          canvas.width = width * dpr;
          canvas.height = height * dpr;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          // Matte PCB Solder Mask Surface
          ctx.fillStyle = activeTheme.pcbBg;
          ctx.fillRect(0, 0, width, height);

          // Breadboard Tie-Point Grid & Plated Copper Vias
          const pitch = 24;
          for (let gx = pitch; gx < width; gx += pitch) {
            for (let gy = pitch; gy < height; gy += pitch) {
              const isMajorVia = gx % (pitch * 4) === 0 && gy % (pitch * 4) === 0;
              if (isMajorVia) {
                ctx.strokeStyle = activeTheme.viaRing;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
                ctx.stroke();
              } else {
                ctx.fillStyle = activeTheme.viaDot;
                ctx.fillRect(gx - 1, gy - 1, 2, 2);
              }
            }
          }

          // Silkscreen Board Border & Revision Stamp
          ctx.strokeStyle = activeTheme.border;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(10, 10, width - 20, height - 20);

          ctx.fillStyle = activeTheme.muted;
          ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText('SILICONBENCH REV 4.0 // +5.0V TTL LOGIC SUBSTRATE', 20, 24);
          ctx.textAlign = 'right';
          ctx.fillText('GND 0.0V REF', width - 20, 24);
          ctx.textAlign = 'left';

          // Build node lookup map
          const nodeMap = new Map();
          sim.nodes.forEach((n) => nodeMap.set(n.id, n));

          // ------------------------------------------------------------------
          // RENDER COPPER PCB TRACES (LOW vs GLOWING HIGH + CURRENT PULSES)
          // ------------------------------------------------------------------
          sim.wires.forEach((wire, wIdx) => {
            const srcNode = nodeMap.get(wire.fromNodeId);
            const dstNode = nodeMap.get(wire.toNodeId);
            if (!srcNode || !dstNode) return;

            const p1 = getPinPosition(srcNode, 'out', wire.fromPin);
            const p2 = getPinPosition(dstNode, 'in', wire.toPin);
            const isHigh = Boolean(srcNode.outValues?.[wire.fromPin]);
            const isSelected = sim.selectedWireId === wire.id;
            const waypoints = computeTraceWaypoints(p1, p2, wIdx);

            ctx.save();
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            // Trace path helper
            const tracePath = () => {
              ctx.beginPath();
              ctx.moveTo(waypoints[0].x, waypoints[0].y);
              for (let i = 1; i < waypoints.length; i++) {
                ctx.lineTo(waypoints[i].x, waypoints[i].y);
              }
            };

            // Selection Halo
            if (isSelected) {
              tracePath();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 7;
              ctx.globalAlpha = 0.35;
              ctx.stroke();
              ctx.globalAlpha = 1;
            }

            // Base Copper Trace
            tracePath();
            ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.traceLow;
            ctx.lineWidth = isHigh ? 3.2 : 2.5;
            if (isHigh) {
              ctx.shadowColor = activeTheme.traceGlow;
              ctx.shadowBlur = 10;
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Animated Voltage Current Packets flowing along HIGH traces
            if (isHigh) {
              // Compute total polyline length
              let totalLen = 0;
              const segLens = [];
              for (let i = 0; i < waypoints.length - 1; i++) {
                const len = Math.hypot(
                  waypoints[i + 1].x - waypoints[i].x,
                  waypoints[i + 1].y - waypoints[i].y
                );
                segLens.push(len);
                totalLen += len;
              }

              if (totalLen > 12) {
                const packetSpacing = 44;
                const numPackets = Math.max(1, Math.floor(totalLen / packetSpacing));
                ctx.fillStyle = activeTheme.pulseDot;

                for (let k = 0; k < numPackets; k++) {
                  const targetDist =
                    ((k + sim.pulsePhase) / numPackets) * totalLen;
                  let accum = 0;
                  for (let s = 0; s < segLens.length; s++) {
                    if (accum + segLens[s] >= targetDist) {
                      const t =
                        segLens[s] > 0 ? (targetDist - accum) / segLens[s] : 0;
                      const px =
                        waypoints[s].x +
                        (waypoints[s + 1].x - waypoints[s].x) * t;
                      const py =
                        waypoints[s].y +
                        (waypoints[s + 1].y - waypoints[s].y) * t;
                      ctx.beginPath();
                      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
                      ctx.fill();
                      break;
                    }
                    accum += segLens[s];
                  }
                }
              }
            }

            ctx.restore();
          });

          // Live Interactive Wire-in-Progress Preview
          if (sim.wiringFrom) {
            const srcNode = nodeMap.get(sim.wiringFrom.nodeId);
            if (srcNode) {
              const startPin = getPinPosition(srcNode, 'out', sim.wiringFrom.pinIndex);
              const endPt = sim.hoveredPin
                ? { x: sim.hoveredPin.x, y: sim.hoveredPin.y }
                : { x: sim.mouseX, y: sim.mouseY };
              const previewPts = computeTraceWaypoints(startPin, endPt, 0);

              ctx.save();
              ctx.beginPath();
              ctx.moveTo(previewPts[0].x, previewPts[0].y);
              for (let i = 1; i < previewPts.length; i++) {
                ctx.lineTo(previewPts[i].x, previewPts[i].y);
              }
              ctx.strokeStyle = activeTheme.accent;
              ctx.lineWidth = 2.8;
              ctx.setLineDash([6, 4]);
              ctx.stroke();
              ctx.restore();
            }
          }

          // ------------------------------------------------------------------
          // RENDER ELECTRONIC COMPONENTS, ANSI/IEEE GATES, LEDS & 7-SEGMENT
          // ------------------------------------------------------------------
          sim.nodes.forEach((node) => {
            const spec = COMPONENT_SPECS[node.type];
            if (!spec) return;

            const isSelected = sim.selectedNodeId === node.id;
            const halfW = spec.width / 2;
            const halfH = spec.height / 2;

            ctx.save();

            // Draw Pin Leads & Solder Pads first
            spec.inputs.forEach((pinLabel, idx) => {
              const p = getPinPosition(node, 'in', idx);
              const isHigh = Boolean(node.inValues?.[idx]);
              const isHov =
                sim.hoveredPin &&
                sim.hoveredPin.nodeId === node.id &&
                sim.hoveredPin.pinType === 'in' &&
                sim.hoveredPin.pinIndex === idx;

              // Lead leg
              ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(node.x - halfW, p.y);
              ctx.stroke();

              // Solder Pad Circle
              ctx.fillStyle = isHigh ? activeTheme.traceHigh : activeTheme.panelAlt;
              ctx.strokeStyle = isHov ? '#FFFFFF' : activeTheme.chipBorder;
              ctx.lineWidth = isHov ? 2.2 : 1.5;
              ctx.beginPath();
              ctx.arc(p.x, p.y, isHov ? 5.5 : 4.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            });

            spec.outputs.forEach((pinLabel, idx) => {
              const p = getPinPosition(node, 'out', idx);
              const isHigh = Boolean(node.outValues?.[idx]);
              const isHov =
                sim.hoveredPin &&
                sim.hoveredPin.nodeId === node.id &&
                sim.hoveredPin.pinType === 'out' &&
                sim.hoveredPin.pinIndex === idx;

              // Lead leg
              ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(node.x + halfW, p.y);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();

              // Solder Pad Circle
              ctx.fillStyle = isHigh ? activeTheme.traceHigh : activeTheme.panelAlt;
              ctx.strokeStyle = isHov ? '#FFFFFF' : activeTheme.accent;
              ctx.lineWidth = isHov ? 2.2 : 1.5;
              ctx.beginPath();
              ctx.arc(p.x, p.y, isHov ? 5.5 : 4.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            });

            // Selection Bounding Bracket
            if (isSelected) {
              ctx.strokeStyle = activeTheme.accent;
              ctx.lineWidth = 1.4;
              ctx.setLineDash([4, 3]);
              ctx.strokeRect(
                node.x - halfW - 5,
                node.y - halfH - 5,
                spec.width + 10,
                spec.height + 10
              );
              ctx.setLineDash([]);
            }

            // Component Silkscreen Designator Label above component
            ctx.fillStyle = isSelected ? activeTheme.accent : activeTheme.silkscreen;
            ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(node.name, node.x, node.y - halfH - 7);

            // Render Specific Component Package
            if (node.type === 'SWITCH') {
              const isOn = Boolean(node.state);
              ctx.fillStyle = activeTheme.chipBody;
              ctx.strokeStyle = isOn ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(node.x - halfW, node.y - halfH, spec.width, spec.height, 7);
              ctx.fill();
              ctx.stroke();

              // Slide Track
              ctx.fillStyle = isOn ? activeTheme.accentSoft : activeTheme.panelAlt;
              ctx.beginPath();
              ctx.roundRect(node.x - 24, node.y - 10, 48, 20, 10);
              ctx.fill();

              // Tactile Rocker Knob
              ctx.fillStyle = isOn ? activeTheme.traceHigh : activeTheme.muted;
              ctx.beginPath();
              ctx.arc(isOn ? node.x + 12 : node.x - 12, node.y, 7.5, 0, Math.PI * 2);
              ctx.fill();

              // Binary Digit Readout
              ctx.fillStyle = isOn ? activeTheme.traceHigh : activeTheme.muted;
              ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
              ctx.fillText(isOn ? '1' : '0', isOn ? node.x - 13 : node.x + 13, node.y + 3.5);
            } else if (node.type === 'CLOCK') {
              const isHigh = Boolean(node.state);
              ctx.fillStyle = activeTheme.chipBody;
              ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(node.x - halfW, node.y - halfH, spec.width, spec.height, 7);
              ctx.fill();
              ctx.stroke();

              // Crisp Square-Wave Icon inside Oscillator Can
              ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.muted;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(node.x - 22, node.y + 6);
              ctx.lineTo(node.x - 12, node.y + 6);
              ctx.lineTo(node.x - 12, node.y - 6);
              ctx.lineTo(node.x + 2, node.y - 6);
              ctx.lineTo(node.x + 2, node.y + 6);
              ctx.lineTo(node.x + 16, node.y + 6);
              ctx.lineTo(node.x + 16, node.y - 6);
              ctx.lineTo(node.x + 24, node.y - 6);
              ctx.stroke();
            } else if (node.type === 'LED') {
              const isLit = Boolean(node.lit);
              let diodeColor = '#10B981';
              if (node.ledColor === 'red') diodeColor = '#EF4444';
              else if (node.ledColor === 'amber') diodeColor = '#F59E0B';

              // Housing
              ctx.fillStyle = activeTheme.chipBody;
              ctx.strokeStyle = isLit ? diodeColor : activeTheme.chipBorder;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.roundRect(node.x - halfW, node.y - halfH, spec.width, spec.height, 8);
              ctx.fill();
              ctx.stroke();

              // Glowing LED Lens
              if (isLit) {
                ctx.shadowColor = diodeColor;
                ctx.shadowBlur = 18;
              }
              ctx.fillStyle = isLit ? diodeColor : activeTheme.traceLow;
              ctx.beginPath();
              ctx.arc(node.x, node.y, 12, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0;

              // Specular Highlight
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.beginPath();
              ctx.arc(node.x - 3.5, node.y - 3.5, 3, 0, Math.PI * 2);
              ctx.fill();
            } else if (node.type === 'SEVENSEG') {
              // 7-Segment Hexadecimal LED Display Housing
              ctx.fillStyle = '#090B0E';
              ctx.strokeStyle = activeTheme.chipBorder;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.roundRect(node.x - halfW, node.y - halfH, spec.width, spec.height, 8);
              ctx.fill();
              ctx.stroke();

              const val = typeof node.hexValue === 'number' ? node.hexValue & 0xf : 0;
              const segs = SEVEN_SEG_MAP[val] || SEVEN_SEG_MAP[0];
              const litColor = activeTheme.traceHigh;
              const dimColor = 'rgba(255, 255, 255, 0.06)';

              const sx = node.x + 4;
              const sy = node.y;
              const segW = 24;
              const segH = 32;
              const thick = 5;

              const drawHSeg = (cx, cy, on) => {
                ctx.fillStyle = on ? litColor : dimColor;
                if (on) {
                  ctx.shadowColor = activeTheme.traceGlow;
                  ctx.shadowBlur = 10;
                }
                ctx.beginPath();
                ctx.roundRect(cx - segW / 2, cy - thick / 2, segW, thick, 2.5);
                ctx.fill();
                ctx.shadowBlur = 0;
              };

              const drawVSeg = (cx, cy, on) => {
                ctx.fillStyle = on ? litColor : dimColor;
                if (on) {
                  ctx.shadowColor = activeTheme.traceGlow;
                  ctx.shadowBlur = 10;
                }
                ctx.beginPath();
                ctx.roundRect(cx - thick / 2, cy - segH / 2, thick, segH, 2.5);
                ctx.fill();
                ctx.shadowBlur = 0;
              };

              // Segments a, b, c, d, e, f, g
              drawHSeg(sx, sy - segH - 4, segs[0]); // a
              drawVSeg(sx + segW / 2 + 2, sy - segH / 2 - 2, segs[1]); // b
              drawVSeg(sx + segW / 2 + 2, sy + segH / 2 + 2, segs[2]); // c
              drawHSeg(sx, sy + segH + 4, segs[3]); // d
              drawVSeg(sx - segW / 2 - 2, sy + segH / 2 + 2, segs[4]); // e
              drawVSeg(sx - segW / 2 - 2, sy - segH / 2 - 2, segs[5]); // f
              drawHSeg(sx, sy, segs[6]); // g

              // Pin labels D0..D3 on left edge
              ctx.fillStyle = '#94A3B8';
              ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace';
              ctx.textAlign = 'left';
              ['D0', 'D1', 'D2', 'D3'].forEach((lbl, idx) => {
                const p = getPinPosition(node, 'in', idx);
                ctx.fillText(lbl, node.x - halfW + 5, p.y + 2.5);
              });
            } else if (node.type === 'DFF') {
              // D Flip-Flop Rectangular IC Package
              const qHigh = Boolean(node.q);
              ctx.fillStyle = activeTheme.chipBody;
              ctx.strokeStyle = qHigh ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(node.x - halfW, node.y - halfH, spec.width, spec.height, 6);
              ctx.fill();
              ctx.stroke();

              // IC Pin-1 Notch
              ctx.fillStyle = activeTheme.border;
              ctx.beginPath();
              ctx.arc(node.x, node.y - halfH, 5, 0, Math.PI);
              ctx.fill();

              // Pin Labels (D, >CLK, Q, Q_bar)
              ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
              ctx.fillStyle = activeTheme.silkscreen;
              ctx.textAlign = 'left';
              ctx.fillText('D', node.x - halfW + 7, node.y - 10);
              ctx.fillText('>CLK', node.x - halfW + 7, node.y + 16);

              ctx.textAlign = 'right';
              ctx.fillStyle = qHigh ? activeTheme.traceHigh : activeTheme.muted;
              ctx.fillText('Q', node.x + halfW - 7, node.y - 10);
              ctx.fillStyle = !qHigh ? activeTheme.traceHigh : activeTheme.muted;
              ctx.fillText('Q̄', node.x + halfW - 7, node.y + 16);
            } else {
              // ANSI/IEEE Logic Gate Symbols (AND, OR, NOT, NAND, NOR, XOR)
              const outHigh = Boolean(node.outValues?.[0]);
              ctx.fillStyle = activeTheme.chipBody;
              ctx.strokeStyle = outHigh ? activeTheme.traceHigh : activeTheme.chipBorder;
              ctx.lineWidth = 2.2;

              const left = node.x - halfW + 4;
              const right = node.x + halfW - (node.type === 'NAND' || node.type === 'NOR' || node.type === 'NOT' ? 10 : 4);
              const top = node.y - halfH + 4;
              const bot = node.y + halfH - 4;

              ctx.beginPath();
              if (node.type === 'AND' || node.type === 'NAND') {
                const midX = node.x + 2;
                ctx.moveTo(left, top);
                ctx.lineTo(midX, top);
                ctx.arc(midX, node.y, (bot - top) / 2, -Math.PI / 2, Math.PI / 2);
                ctx.lineTo(left, bot);
                ctx.closePath();
              } else if (node.type === 'OR' || node.type === 'NOR' || node.type === 'XOR') {
                ctx.moveTo(left, top);
                ctx.quadraticCurveTo(node.x + 12, top, right, node.y);
                ctx.quadraticCurveTo(node.x + 12, bot, left, bot);
                ctx.quadraticCurveTo(left + 12, node.y, left, top);
                ctx.closePath();
              } else if (node.type === 'NOT') {
                ctx.moveTo(left, top);
                ctx.lineTo(right, node.y);
                ctx.lineTo(left, bot);
                ctx.closePath();
              }
              ctx.fill();
              ctx.stroke();

              // Extra input arc for XOR
              if (node.type === 'XOR') {
                ctx.beginPath();
                ctx.moveTo(left - 5, top);
                ctx.quadraticCurveTo(left + 7, node.y, left - 5, bot);
                ctx.stroke();
              }

              // Inversion Bubble for NOT, NAND, NOR
              if (node.type === 'NOT' || node.type === 'NAND' || node.type === 'NOR') {
                ctx.fillStyle = activeTheme.chipBody;
                ctx.beginPath();
                ctx.arc(right + 4.5, node.y, 4.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }

              // Gate Type Text inside Symbol
              ctx.fillStyle = outHigh ? activeTheme.traceHigh : activeTheme.muted;
              ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, monospace';
              ctx.textAlign = 'center';
              ctx.fillText(node.type, node.x - 3, node.y + 3);
            }

            ctx.restore();
          });

          // ------------------------------------------------------------------
          // RENDER HOVERED PIN VOLTAGE CALLOUT TOOLTIP
          // ------------------------------------------------------------------
          if (sim.hoveredPin) {
            const hp = sim.hoveredPin;
            const node = nodeMap.get(hp.nodeId);
            const isHigh =
              hp.pinType === 'out'
                ? Boolean(node?.outValues?.[hp.pinIndex])
                : Boolean(node?.inValues?.[hp.pinIndex]);

            const badgeText = `${node?.name || hp.nodeId}.${hp.label} • ${
              isHigh ? 'HIGH (+5.0V)' : 'LOW (0.0V)'
            }`;

            ctx.save();
            ctx.font = '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            const textW = ctx.measureText(badgeText).width;
            const bx = Math.min(width - textW - 24, Math.max(12, hp.x - textW / 2));
            const by = Math.max(32, hp.y - 26);

            ctx.fillStyle = activeTheme.panelBg;
            ctx.strokeStyle = isHigh ? activeTheme.traceHigh : activeTheme.border;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(bx - 7, by - 12, textW + 14, 19, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isHigh ? activeTheme.traceHigh : activeTheme.text;
            ctx.textAlign = 'left';
            ctx.fillText(badgeText, bx, by + 1);
            ctx.restore();
          }

          ctx.restore();
        }
      }

      // ----------------------------------------------------------------------
      // 5. RENDER BOTTOM 5-CHANNEL DIGITAL LOGIC ANALYZER WAVEFORMS
      // ----------------------------------------------------------------------
      const aCanvas = analyzerCanvasRef.current;
      const aContainer = analyzerContainerRef.current;
      if (aCanvas && aContainer) {
        const rect = aContainer.getBoundingClientRect();
        const width = Math.max(300, Math.floor(rect.width));
        const height = Math.max(110, Math.floor(rect.height));
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        if (aCanvas.width !== width * dpr || aCanvas.height !== height * dpr) {
          aCanvas.width = width * dpr;
          aCanvas.height = height * dpr;
        }

        const ctx = aCanvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          ctx.fillStyle = activeTheme.panelBg;
          ctx.fillRect(0, 0, width, height);

          const labelColW = 84;
          const plotW = width - labelColW - 12;
          const channels = sim.analyzerChannels || [];
          const rowCount = Math.max(1, channels.length);
          const rowH = height / rowCount;

          // Vertical Time-Division Graticule Lines
          ctx.strokeStyle = activeTheme.border;
          ctx.lineWidth = 1;
          for (let gx = labelColW; gx < width; gx += 48) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, height);
            ctx.stroke();
          }

          const history = sim.analyzerHistory;
          const latestSample = history[history.length - 1] || [0, 0, 0, 0, 0];

          channels.forEach((ch, rowIdx) => {
            const topY = rowIdx * rowH;
            const highY = topY + 6;
            const lowY = topY + rowH - 6;
            const currentBit = latestSample[rowIdx] ? 1 : 0;

            // Row divider
            ctx.strokeStyle = activeTheme.border;
            ctx.beginPath();
            ctx.moveTo(0, topY);
            ctx.lineTo(width, topY);
            ctx.stroke();

            // Channel Name & Live 0/1 Bit Badge
            ctx.fillStyle = currentBit ? activeTheme.traceHigh : activeTheme.muted;
            ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.textAlign = 'left';
            ctx.fillText(ch.label, 10, topY + rowH / 2 + 3.5);

            ctx.textAlign = 'right';
            ctx.fillText(currentBit ? '1' : '0', labelColW - 10, topY + rowH / 2 + 3.5);

            // Digital Square-Wave Trace
            if (history.length > 1) {
              ctx.save();
              ctx.strokeStyle =
                rowIdx === 0 ? activeTheme.accent : activeTheme.traceHigh;
              ctx.lineWidth = 1.8;
              ctx.beginPath();

              const stepX = plotW / 219;
              for (let i = 0; i < history.length; i++) {
                const bit = history[i][rowIdx] ? 1 : 0;
                const x = labelColW + i * stepX;
                const y = bit ? highY : lowY;

                if (i === 0) {
                  ctx.moveTo(x, y);
                } else {
                  const prevBit = history[i - 1][rowIdx] ? 1 : 0;
                  const prevY = prevBit ? highY : lowY;
                  // Crisp vertical rising/falling edge
                  if (prevBit !== bit) {
                    ctx.lineTo(x, prevY);
                  }
                  ctx.lineTo(x, y);
                }
              }
              ctx.stroke();
              ctx.restore();
            }
          });

          ctx.restore();
        }
      }

      // 6. Throttled React Inspector Sync (~140ms)
      inspectorSyncTimer += dt;
      if (inspectorSyncTimer >= 0.14) {
        inspectorSyncTimer = 0;
        syncInspector();
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [clockRunning, clockFreq, syncInspector]);

  /**
   * ==========================================================================
   * INTERACTIVE PCB CANVAS MOUSE HANDLERS (SWITCH FLIP, DRAG IC, WIRE PINS)
   * ==========================================================================
   */
  const findPinAtPoint = (mx, my) => {
    const sim = simRef.current;
    for (let i = sim.nodes.length - 1; i >= 0; i--) {
      const node = sim.nodes[i];
      const spec = COMPONENT_SPECS[node.type];
      if (!spec) continue;

      for (let pIdx = 0; pIdx < spec.outputs.length; pIdx++) {
        const pos = getPinPosition(node, 'out', pIdx);
        if (Math.hypot(mx - pos.x, my - pos.y) <= 10) {
          return {
            nodeId: node.id,
            pinType: 'out',
            pinIndex: pIdx,
            label: pos.label,
            x: pos.x,
            y: pos.y
          };
        }
      }

      for (let pIdx = 0; pIdx < spec.inputs.length; pIdx++) {
        const pos = getPinPosition(node, 'in', pIdx);
        if (Math.hypot(mx - pos.x, my - pos.y) <= 10) {
          return {
            nodeId: node.id,
            pinType: 'in',
            pinIndex: pIdx,
            label: pos.label,
            x: pos.x,
            y: pos.y
          };
        }
      }
    }
    return null;
  };

  const findWireAtPoint = (mx, my) => {
    const sim = simRef.current;
    const nodeMap = new Map(sim.nodes.map((n) => [n.id, n]));

    for (let wIdx = sim.wires.length - 1; wIdx >= 0; wIdx--) {
      const w = sim.wires[wIdx];
      const src = nodeMap.get(w.fromNodeId);
      const dst = nodeMap.get(w.toNodeId);
      if (!src || !dst) continue;
      const p1 = getPinPosition(src, 'out', w.fromPin);
      const p2 = getPinPosition(dst, 'in', w.toPin);
      const pts = computeTraceWaypoints(p1, p2, wIdx);

      for (let s = 0; s < pts.length - 1; s++) {
        const ax = pts[s].x;
        const ay = pts[s].y;
        const bx = pts[s + 1].x;
        const by = pts[s + 1].y;
        const lenSq = (bx - ax) ** 2 + (by - ay) ** 2;
        const t =
          lenSq === 0
            ? 0
            : Math.max(0, Math.min(1, ((mx - ax) * (bx - ax) + (my - ay) * (by - ay)) / lenSq));
        const projX = ax + t * (bx - ax);
        const projY = ay + t * (by - ay);
        if (Math.hypot(mx - projX, my - projY) <= 7) {
          return w;
        }
      }
    }
    return null;
  };

  const handleCanvasMouseMove = (e) => {
    const canvas = pcbCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const sim = simRef.current;
    sim.mouseX = mx;
    sim.mouseY = my;

    // Update dragged component position
    if (sim.draggingNode) {
      const node = sim.nodes.find((n) => n.id === sim.draggingNode.nodeId);
      if (node) {
        const nextX = Math.max(48, Math.min(rect.width - 48, mx - sim.draggingNode.offsetX));
        const nextY = Math.max(42, Math.min(rect.height - 42, my - sim.draggingNode.offsetY));
        if (Math.hypot(nextX - node.x, nextY - node.y) > 2) {
          sim.draggingNode.moved = true;
        }
        node.x = nextX;
        node.y = nextY;
      }
      return;
    }

    // Check pin hover
    sim.hoveredPin = findPinAtPoint(mx, my);
  };

  const handleCanvasMouseDown = (e) => {
    if (e.button !== 0) return;
    const canvas = pcbCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const sim = simRef.current;

    // 1. Check Pin Click for Pin-to-Pin Interactive Wiring
    const clickedPin = findPinAtPoint(mx, my);
    if (clickedPin) {
      if (clickedPin.pinType === 'out') {
        sim.wiringFrom = {
          nodeId: clickedPin.nodeId,
          pinIndex: clickedPin.pinIndex
        };
        setStatusBanner(
          `Routing trace from ${clickedPin.nodeId}.${clickedPin.label} — click any Input Pin (•) to solder.`
        );
        return;
      } else if (clickedPin.pinType === 'in' && sim.wiringFrom) {
        // Complete connection from wiringFrom -> clickedPin
        const exists = sim.wires.some(
          (w) =>
            w.fromNodeId === sim.wiringFrom.nodeId &&
            w.fromPin === sim.wiringFrom.pinIndex &&
            w.toNodeId === clickedPin.nodeId &&
            w.toPin === clickedPin.pinIndex
        );
        if (!exists) {
          sim.wires.push({
            id: `w_${Date.now().toString(36)}`,
            fromNodeId: sim.wiringFrom.nodeId,
            fromPin: sim.wiringFrom.pinIndex,
            toNodeId: clickedPin.nodeId,
            toPin: clickedPin.pinIndex
          });
          evaluateDigitalCircuit(sim);
          audioRef.current?.playSolderBeep();
          setStatusBanner(
            `Soldered trace ${sim.wiringFrom.nodeId} -> ${clickedPin.nodeId}.${clickedPin.label}.`
          );
          syncInspector();
        }
        sim.wiringFrom = null;
        return;
      }
    }

    // Cancel active trace if clicking empty board
    if (sim.wiringFrom) {
      sim.wiringFrom = null;
      setStatusBanner('Trace routing cancelled.');
      return;
    }

    // 2. Check Component Body Click (Select + Start Drag)
    for (let i = sim.nodes.length - 1; i >= 0; i--) {
      const node = sim.nodes[i];
      const spec = COMPONENT_SPECS[node.type];
      if (!spec) continue;
      if (
        Math.abs(mx - node.x) <= spec.width / 2 &&
        Math.abs(my - node.y) <= spec.height / 2
      ) {
        sim.selectedNodeId = node.id;
        sim.selectedWireId = null;
        setSelectedNodeId(node.id);
        setSelectedWireId(null);
        sim.draggingNode = {
          nodeId: node.id,
          offsetX: mx - node.x,
          offsetY: my - node.y,
          moved: false
        };
        syncInspector();
        return;
      }
    }

    // 3. Check Copper Trace Click (Select Wire)
    const hitWire = findWireAtPoint(mx, my);
    if (hitWire) {
      sim.selectedWireId = hitWire.id;
      sim.selectedNodeId = null;
      setSelectedWireId(hitWire.id);
      setSelectedNodeId(null);
      setStatusBanner('Copper trace selected. Press Delete or click Trash to remove.');
      syncInspector();
      return;
    }

    // Clicked blank PCB area
    sim.selectedNodeId = null;
    sim.selectedWireId = null;
    setSelectedNodeId(null);
    setSelectedWireId(null);
    syncInspector();
  };

  const handleCanvasMouseUp = (e) => {
    const sim = simRef.current;
    const canvas = pcbCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Support drag-and-drop pin-to-pin wiring as well as click-click
    if (sim.wiringFrom) {
      const releasePin = findPinAtPoint(mx, my);
      if (releasePin && releasePin.pinType === 'in') {
        const exists = sim.wires.some(
          (w) =>
            w.fromNodeId === sim.wiringFrom.nodeId &&
            w.fromPin === sim.wiringFrom.pinIndex &&
            w.toNodeId === releasePin.nodeId &&
            w.toPin === releasePin.pinIndex
        );
        if (!exists) {
          sim.wires.push({
            id: `w_${Date.now().toString(36)}`,
            fromNodeId: sim.wiringFrom.nodeId,
            fromPin: sim.wiringFrom.pinIndex,
            toNodeId: releasePin.nodeId,
            toPin: releasePin.pinIndex
          });
          evaluateDigitalCircuit(sim);
          audioRef.current?.playSolderBeep();
          setStatusBanner(
            `Soldered trace ${sim.wiringFrom.nodeId} -> ${releasePin.nodeId}.${releasePin.label}.`
          );
          syncInspector();
        }
        sim.wiringFrom = null;
      }
    }

    // If user clicked a Toggle Switch without dragging it, flip 0 <-> 1
    if (sim.draggingNode) {
      const dragInfo = sim.draggingNode;
      sim.draggingNode = null;
      if (!dragInfo.moved) {
        const node = sim.nodes.find((n) => n.id === dragInfo.nodeId);
        if (node && node.type === 'SWITCH') {
          node.state = node.state ? 0 : 1;
          evaluateDigitalCircuit(sim);
          audioRef.current?.playRelayClick(Boolean(node.state));
          setStatusBanner(
            `Toggled ${node.name} -> ${node.state ? 'HIGH (+5.0V)' : 'LOW (0.0V)'}.`
          );
          syncInspector();
        }
      }
    }
  };

  // Right-click on a copper trace removes it cleanly
  const handleCanvasContextMenu = (e) => {
    e.preventDefault();
    const canvas = pcbCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hitWire = findWireAtPoint(mx, my);
    if (hitWire) {
      const sim = simRef.current;
      sim.wires = sim.wires.filter((w) => w.id !== hitWire.id);
      if (sim.selectedWireId === hitWire.id) {
        sim.selectedWireId = null;
        setSelectedWireId(null);
      }
      evaluateDigitalCircuit(sim);
      setStatusBanner('Right-click removed copper trace.');
      syncInspector();
    }
  };

  // Netlist JSON Export Payload
  const netlistExportJson = JSON.stringify(
    {
      simulator: 'SiliconBench v4.0',
      preset: activePresetId,
      clockHz: clockFreq,
      components: simRef.current.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        name: n.name,
        x: Math.round(n.x),
        y: Math.round(n.y),
        outputs: n.outValues || []
      })),
      netlistTraces: simRef.current.wires
    },
    null,
    2
  );

  const handleCopyNetlist = () => {
    navigator.clipboard?.writeText(netlistExportJson).catch(() => {});
    setCopiedNetlist(true);
    setTimeout(() => setCopiedNetlist(false), 1800);
  };

  const selectedSpec = inspectorData.node
    ? COMPONENT_SPECS[inspectorData.node.type]
    : null;

  return (
    <div
      style={{
        backgroundColor: theme.pcbBg,
        color: theme.text
      }}
      className="h-screen w-screen overflow-hidden flex flex-col font-mono select-none"
    >
      {/* ====================================================================
          TOP HARDWARE WORKBENCH BAR (NO SCROLLBARS)
      ==================================================================== */}
      <header
        style={{
          backgroundColor: theme.panelBg,
          borderColor: theme.border
        }}
        className="h-13 shrink-0 border-b px-3 flex items-center justify-between gap-2 overflow-hidden"
      >
        {/* IC Logo + Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            style={{
              backgroundColor: theme.accentSoft,
              borderColor: theme.accent
            }}
            className="w-8 h-8 rounded-lg border flex items-center justify-center"
          >
            <Cpu className="w-4 h-4" style={{ color: theme.accent }} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">SiliconBench</span>
              <span
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accent
                }}
                className="px-1.5 py-0.2 rounded text-[10px] font-bold"
              >
                TTL 5V
              </span>
            </div>
            <div style={{ color: theme.muted }} className="text-[10px] hidden xl:block">
              8-BIT LOGIC &amp; PCB LAB
            </div>
          </div>
        </div>

        {/* 4 Ready-to-Run Circuit Preset Pills */}
        <div className="flex items-center gap-1 overflow-hidden">
          {PRESET_CIRCUITS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPresetCircuit(preset.id)}
                style={{
                  backgroundColor: active ? theme.accentSoft : theme.panelAlt,
                  borderColor: active ? theme.accent : theme.border,
                  color: active ? theme.accent : theme.muted
                }}
                className="px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                <span className="hidden 2xl:inline">{preset.label}</span>
                <span className="2xl:hidden">{preset.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Clock Controls, Frequency Slider, Audio, Theme & Export */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Clock Run/Pause + Single Step */}
          <div
            style={{
              backgroundColor: theme.panelAlt,
              borderColor: theme.border
            }}
            className="flex items-center gap-1 p-1 rounded-md border"
          >
            <button
              type="button"
              onClick={() => setClockRunning((r) => !r)}
              style={{
                backgroundColor: clockRunning ? theme.accentSoft : 'transparent',
                color: clockRunning ? theme.accent : theme.text
              }}
              className="px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1"
            >
              {clockRunning ? (
                <>
                  <Pause className="w-3 h-3" />
                  <span>CLK RUN</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  <span>CLK HALT</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSingleStepClock}
              title="Single-Step Rising Clock Edge"
              style={{ color: theme.text }}
              className="px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 hover:opacity-80"
            >
              <StepForward className="w-3 h-3" style={{ color: theme.accent }} />
              <span className="hidden md:inline">STEP</span>
            </button>
          </div>

          {/* Clock Frequency Slider (0.5 Hz to 8 Hz) */}
          <div
            style={{
              backgroundColor: theme.panelAlt,
              borderColor: theme.border
            }}
            className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md border text-[11px] tabular-nums"
          >
            <Sliders className="w-3 h-3" style={{ color: theme.accent }} />
            <input
              type="range"
              min="0.5"
              max="8"
              step="0.5"
              value={clockFreq}
              onChange={(e) => setClockFreq(parseFloat(e.target.value))}
              className="w-16 accent-current cursor-pointer"
              style={{ color: theme.accent }}
            />
            <span className="font-bold w-11 text-right">{clockFreq.toFixed(1)}Hz</span>
          </div>

          {/* Web Audio Relay Click Toggle */}
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            title="Toggle Hardware Relay Acoustics"
            style={{
              backgroundColor: soundOn ? theme.accentSoft : theme.panelAlt,
              borderColor: soundOn ? theme.accent : theme.border,
              color: soundOn ? theme.accent : theme.muted
            }}
            className="p-1.5 rounded-md border"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* 4 Hardware PCB Theme Swatches */}
          <div
            style={{
              backgroundColor: theme.panelAlt,
              borderColor: theme.border
            }}
            className="hidden sm:flex items-center gap-1 p-1 rounded-md border"
          >
            {Object.values(HARDWARE_THEMES).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeKey(t.id)}
                title={t.name}
                style={{
                  backgroundColor: t.accent,
                  outline: themeKey === t.id ? `2px solid ${theme.text}` : 'none'
                }}
                className="w-3.5 h-3.5 rounded-xs transition-transform hover:scale-110"
              />
            ))}
          </div>

          {/* Export Netlist Modal Button */}
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            style={{
              backgroundColor: theme.panelAlt,
              borderColor: theme.border,
              color: theme.text
            }}
            className="px-2.5 py-1.5 rounded-md border text-[11px] font-semibold flex items-center gap-1 hover:opacity-90"
          >
            <Code2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            <span className="hidden md:inline">Netlist</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          MAIN WORKSPACE: LEFT COMPONENT PALETTE + CENTER PCB & ANALYZER
      ==================================================================== */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT DOCK: SPAWNABLE LOGIC PARTS & SELECTED GATE TRUTH TABLE */}
        <aside
          style={{
            backgroundColor: theme.panelBg,
            borderColor: theme.border
          }}
          className="w-60 shrink-0 border-r flex flex-col justify-between overflow-hidden"
        >
          {/* Spawnable Component Palette */}
          <div className="p-2.5 space-y-2 overflow-y-auto">
            <div className="flex items-center justify-between text-[10.5px] font-bold">
              <span style={{ color: theme.muted }}>IC &amp; I/O PALETTE</span>
              <span style={{ color: theme.accent }}>CLICK TO ADD</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {[
                'SWITCH',
                'CLOCK',
                'AND',
                'OR',
                'NOT',
                'NAND',
                'XOR',
                'DFF',
                'LED',
                'SEVENSEG'
              ].map((typeKey) => {
                const spec = COMPONENT_SPECS[typeKey];
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => handleSpawnComponent(typeKey)}
                    style={{
                      backgroundColor: theme.panelAlt,
                      borderColor: theme.border,
                      color: theme.text
                    }}
                    className="px-2 py-1.5 rounded border text-left hover:opacity-90 flex items-center justify-between gap-1 text-[10.5px] font-semibold"
                  >
                    <span className="truncate">{spec.label}</span>
                    <Plus className="w-3 h-3 shrink-0" style={{ color: theme.accent }} />
                  </button>
                );
              })}
            </div>

            {/* Board Action Row: Delete Selected + Clear Board */}
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={!selectedNodeId && !selectedWireId}
                style={{
                  backgroundColor: theme.panelAlt,
                  borderColor: theme.border,
                  color: selectedNodeId || selectedWireId ? '#EF4444' : theme.muted
                }}
                className="px-2 py-1.5 rounded border text-[10.5px] font-bold flex items-center justify-center gap-1 disabled:opacity-45"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={handleClearBoard}
                style={{
                  backgroundColor: theme.panelAlt,
                  borderColor: theme.border,
                  color: theme.text
                }}
                className="px-2 py-1.5 rounded border text-[10.5px] font-bold flex items-center justify-center gap-1 hover:opacity-85"
              >
                <RotateCcw className="w-3 h-3" style={{ color: theme.accent }} />
                <span>Clear PCB</span>
              </button>
            </div>
          </div>

          {/* Selected Component Inspector & Live Truth Table */}
          <div
            style={{
              backgroundColor: theme.panelAlt,
              borderColor: theme.border
            }}
            className="p-2.5 border-t space-y-2 shrink-0"
          >
            <div className="flex items-center justify-between text-[10.5px] font-bold">
              <span style={{ color: theme.muted }} className="flex items-center gap-1">
                <CircleDot className="w-3 h-3" style={{ color: theme.accent }} />
                IC INSPECTOR
              </span>
              {inspectorData.node && (
                <span style={{ color: theme.accent }}>{inspectorData.node.name}</span>
              )}
            </div>

            {inspectorData.node && selectedSpec ? (
              <div className="space-y-2 text-[10.5px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{selectedSpec.label}</span>
                  <span
                    style={{
                      backgroundColor: theme.accentSoft,
                      color: theme.accent
                    }}
                    className="px-1.5 py-0.2 rounded text-[9.5px] font-bold"
                  >
                    {inspectorData.node.type}
                  </span>
                </div>

                <p style={{ color: theme.muted }} className="text-[10px] leading-snug">
                  {selectedSpec.description}
                </p>

                {/* Live Pin Voltages */}
                <div
                  style={{
                    backgroundColor: theme.panelBg,
                    borderColor: theme.border
                  }}
                  className="p-1.5 rounded border flex items-center justify-between text-[10px] tabular-nums"
                >
                  <span>
                    IN:{' '}
                    <strong style={{ color: theme.text }}>
                      {inspectorData.node.inValues.length
                        ? inspectorData.node.inValues.join('')
                        : '—'}
                    </strong>
                  </span>
                  <span>
                    OUT:{' '}
                    <strong style={{ color: theme.accent }}>
                      {inspectorData.node.outValues.length
                        ? inspectorData.node.outValues.join('')
                        : inspectorData.node.type === 'SEVENSEG'
                          ? (inspectorData.node.hexValue ?? 0).toString(16).toUpperCase()
                          : inspectorData.node.lit
                            ? 'HIGH'
                            : 'LOW'}
                    </strong>
                  </span>
                </div>

                {/* Compact Truth Table */}
                <div
                  style={{
                    backgroundColor: theme.panelBg,
                    borderColor: theme.border
                  }}
                  className="rounded border overflow-hidden text-[10px] tabular-nums"
                >
                  <div
                    style={{
                      backgroundColor: theme.panelAlt,
                      borderColor: theme.border,
                      color: theme.muted
                    }}
                    className="grid grid-cols-3 px-2 py-1 border-b font-bold"
                  >
                    {selectedSpec.truthHeaders.slice(0, 3).map((h) => (
                      <span key={h}>{h}</span>
                    ))}
                  </div>
                  {selectedSpec.truthTable.map((row, idx) => {
                    const cells = [...row.in, ...row.out].slice(0, 3);
                    return (
                      <div
                        key={idx}
                        style={{ borderColor: theme.border }}
                        className="grid grid-cols-3 px-2 py-0.5 border-b last:border-b-0"
                      >
                        {cells.map((val, cIdx) => (
                          <span
                            key={cIdx}
                            style={{
                              color:
                                val === '1' || val === 'LIT'
                                  ? theme.accent
                                  : theme.text
                            }}
                          >
                            {val}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ color: theme.muted }} className="text-[10.5px] py-3">
                Click any IC gate, switch, or LED on the PCB to inspect its live pins and truth
                table.
              </div>
            )}
          </div>
        </aside>

        {/* CENTER STAGE: HIGH-DPI PCB CANVAS + BOTTOM LOGIC ANALYZER */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Interactive PCB Breadboard Canvas */}
          <div ref={pcbContainerRef} className="relative flex-1 min-h-0 overflow-hidden">
            <canvas
              ref={pcbCanvasRef}
              onMouseMove={handleCanvasMouseMove}
              onMouseDown={handleCanvasMouseDown}
              onMouseUp={handleCanvasMouseUp}
              onContextMenu={handleCanvasContextMenu}
              className="w-full h-full block cursor-crosshair"
            />

            {/* Top-Right Live Bus Telemetry Pill */}
            <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-none">
              <div
                style={{
                  backgroundColor: theme.panelBg,
                  borderColor: theme.border
                }}
                className="px-2.5 py-1 rounded-md border text-[10.5px] font-bold flex items-center gap-2.5 tabular-nums shadow-xs"
              >
                <span className="flex items-center gap-1">
                  <Power className="w-3 h-3" style={{ color: theme.accent }} />
                  <span>VCC +5.0V</span>
                </span>
                <span style={{ color: theme.muted }}>|</span>
                <span>PARTS: {inspectorData.nodeCount}</span>
                <span style={{ color: theme.muted }}>|</span>
                <span style={{ color: theme.accent }}>
                  HIGH NETS: {inspectorData.highTraces}/{inspectorData.wireCount}
                </span>
              </div>
            </div>

            {/* Bottom-Left Subtle Guidance Bar */}
            <div
              style={{
                backgroundColor: theme.panelBg,
                borderColor: theme.border,
                color: theme.muted
              }}
              className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded border text-[10.5px] pointer-events-none flex items-center gap-1.5"
            >
              <Zap className="w-3 h-3 shrink-0" style={{ color: theme.accent }} />
              <span>{statusBanner}</span>
            </div>
          </div>

          {/* Bottom Dock: Multi-Channel Digital Logic Analyzer */}
          <div
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.border
            }}
            className="h-36 shrink-0 border-t flex flex-col overflow-hidden"
          >
            <div
              style={{
                backgroundColor: theme.panelAlt,
                borderColor: theme.border
              }}
              className="px-3 py-1 border-b flex items-center justify-between text-[10.5px] font-bold shrink-0"
            >
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                <span>DIGITAL LOGIC ANALYZER (5-CH TIMING OSCILLOSCOPE)</span>
              </div>
              <div style={{ color: theme.muted }} className="tabular-nums">
                SAMPLE RATE: 32 Hz • LOGIC LEVEL: 5.0V CMOS/TTL
              </div>
            </div>

            <div ref={analyzerContainerRef} className="flex-1 min-h-0 overflow-hidden">
              <canvas ref={analyzerCanvasRef} className="w-full h-full block" />
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          EXPORT NETLIST & CIRCUIT JSON MODAL
      ==================================================================== */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.border
            }}
            className="w-full max-w-xl rounded-2xl border p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4" style={{ color: theme.accent }} />
                <span className="text-sm font-bold">
                  SILICONBENCH — PCB NETLIST &amp; LIVE PIN STATE EXPORT
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                style={{
                  backgroundColor: theme.panelAlt,
                  borderColor: theme.border,
                  color: theme.text
                }}
                className="px-2.5 py-1 rounded border text-xs font-bold"
              >
                CLOSE
              </button>
            </div>

            <p style={{ color: theme.muted }} className="text-xs">
              Copy the active schematic component coordinates, copper trace netlist, and real-time pin
              logic states:
            </p>

            <pre
              style={{
                backgroundColor: theme.pcbBg,
                borderColor: theme.border,
                color: theme.accent
              }}
              className="p-3 rounded-xl border text-[11px] max-h-72 overflow-y-auto select-text"
            >
              {netlistExportJson}
            </pre>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopyNetlist}
                style={{
                  backgroundColor: theme.accent,
                  color: theme.isLight ? '#FFFFFF' : theme.pcbBg
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5"
              >
                {copiedNetlist ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedNetlist ? 'COPIED NETLIST' : 'COPY NETLIST JSON'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}