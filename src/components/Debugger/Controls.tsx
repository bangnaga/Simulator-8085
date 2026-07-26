import React from 'react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, Zap, Gauge, AlertCircle } from 'lucide-react';
import { SimulatorState } from '../../types/8085';

interface ControlsProps {
  state: SimulatorState;
  onPlay: () => void;
  onPause: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onReset: () => void;
  speedHz: number;
  onChangeSpeed: (speedHz: number) => void;
  clockFreqMHz: number;
  onChangeClockFreq: (freqMHz: number) => void;
  canStepBack: boolean;
  totalTStates: number;
  totalInstructions: number;
}

export const Controls: React.FC<ControlsProps> = ({
  state,
  onPlay,
  onPause,
  onStepForward,
  onStepBack,
  onReset,
  speedHz,
  onChangeSpeed,
  clockFreqMHz,
  onChangeClockFreq,
  canStepBack,
  totalTStates,
  totalInstructions
}) => {
  const getStateBadge = () => {
    switch (state) {
      case 'RUNNING':
        return (
          <span className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-bold text-xs animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>BERJALAN (RUNNING)</span>
          </span>
        );
      case 'PAUSED':
        return (
          <span className="flex items-center space-x-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold text-xs">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>DIHENTIKAN SEMENTARA (PAUSED)</span>
          </span>
        );
      case 'HALTED':
        return (
          <span className="flex items-center space-x-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-bold text-xs">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>HLT (HALTED)</span>
          </span>
        );
      case 'ERROR':
        return (
          <span className="flex items-center space-x-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-bold text-xs">
            <AlertCircle className="w-3 h-3 text-rose-600" />
            <span>KESALAHAN (ERROR)</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center space-x-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full font-bold text-xs">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>SIAP (STOPPED)</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-800">
      {/* Play/Pause & Step Control Buttons */}
      <div className="flex items-center space-x-2">
        {state === 'RUNNING' ? (
          <button
            onClick={onPause}
            className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-lg shadow-sm transition-all cursor-pointer active:scale-95"
            title="Jeda eksekusi otomatis"
          >
            <Pause className="w-4 h-4 fill-white" />
            <span>Jeda</span>
          </button>
        ) : (
          <button
            onClick={onPlay}
            disabled={state === 'HALTED'}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg shadow-sm transition-all cursor-pointer active:scale-95"
            title="Jalankan simulasi secara otomatis"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Jalankan</span>
          </button>
        )}

        {/* Step Forward */}
        <button
          onClick={onStepForward}
          disabled={state === 'RUNNING' || state === 'HALTED'}
          className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold px-3 py-2 rounded-lg shadow-sm transition-all cursor-pointer active:scale-95"
          title="Eksekusi 1 instruksi ke depan (Step Forward)"
        >
          <SkipForward className="w-4 h-4" />
          <span className="hidden sm:inline">Maju 1 Langkah</span>
        </button>

        {/* Step Back / Rewind */}
        <button
          onClick={onStepBack}
          disabled={!canStepBack || state === 'RUNNING'}
          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 px-3 py-2 rounded-lg border border-slate-300 transition-all cursor-pointer active:scale-95"
          title="Mundurkan 1 instruksi (Undo Step Back)"
        >
          <SkipBack className="w-4 h-4 text-amber-600" />
          <span className="hidden sm:inline">Mundur</span>
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-300 transition-all cursor-pointer active:scale-95"
          title="Reset posisi PC dan siklus CPU"
        >
          <RotateCcw className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {/* Speed & Frequency Sliders */}
      <div className="flex items-center flex-wrap gap-4 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
        {/* Execution Speed */}
        <div className="flex items-center space-x-2">
          <Gauge className="w-3.5 h-3.5 text-blue-600" />
          <span className="text-[11px] text-slate-500 font-sans font-medium">Kecepatan:</span>
          <input
            type="range"
            min="1"
            max="100"
            value={speedHz}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="w-20 accent-blue-600 cursor-pointer"
            title={`Kecepatan eksekusi: ${speedHz} Step / Detik`}
          />
          <span className="text-blue-700 font-bold w-12 text-[11px]">{speedHz} Hz</span>
        </div>

        {/* Clock Frequency */}
        <div className="flex items-center space-x-2 border-l border-slate-200 pl-3 hidden md:flex">
          <Zap className="w-3.5 h-3.5 text-amber-600" />
          <span className="text-[11px] text-slate-500 font-sans font-medium">Clock CPU:</span>
          <select
            value={clockFreqMHz}
            onChange={(e) => onChangeClockFreq(Number(e.target.value))}
            className="bg-white border border-slate-300 text-slate-800 rounded px-2 py-0.5 font-bold outline-none cursor-pointer text-xs"
          >
            <option value={3.072}>3.072 MHz (Standard 8085)</option>
            <option value={1.0}>1.000 MHz (Low Frequency)</option>
            <option value={2.0}>2.000 MHz</option>
            <option value={5.0}>5.000 MHz (8085A-2)</option>
            <option value={6.0}>6.000 MHz (High Performance)</option>
          </select>
        </div>
      </div>

      {/* Simulator State Badge & Metrics Summary */}
      <div className="flex items-center space-x-3">
        {getStateBadge()}
        <div className="hidden lg:flex items-center space-x-3 text-[11px] text-slate-600 font-sans">
          <div>T-States: <span className="font-bold font-mono text-slate-900">{totalTStates}</span></div>
          <div>Instruksi: <span className="font-bold font-mono text-blue-600">{totalInstructions}</span></div>
        </div>
      </div>
    </div>
  );
};
