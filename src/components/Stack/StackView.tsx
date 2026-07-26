import React from 'react';
import { Layers, ArrowDown } from 'lucide-react';

interface StackViewProps {
  memory: Uint8Array;
  spAddress: number;
}

export const StackView: React.FC<StackViewProps> = ({ memory, spAddress }) => {
  // Show 8 bytes from SP upwards (SP, SP+1, SP+2, ...)
  const stackFrames = Array.from({ length: 8 }).map((_, idx) => {
    const addr = (spAddress + idx) & 0xFFFF;
    const val = memory[addr] || 0;
    return {
      offset: idx,
      addr,
      val,
      hexVal: val.toString(16).toUpperCase().padStart(2, '0')
    };
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col font-mono text-xs text-slate-800">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-purple-600" />
          <h3 className="font-bold text-slate-900 uppercase tracking-wide text-xs">Visualisasi Stack Memory</h3>
        </div>
        <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
          SP = 0x{spAddress.toString(16).toUpperCase().padStart(4, '0')}
        </span>
      </div>

      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
        {stackFrames.map((frame, i) => {
          const isTop = i === 0;
          return (
            <div
              key={i}
              className={`p-2 rounded-lg border flex items-center justify-between transition-all ${
                isTop
                  ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold shadow-2xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-slate-500 font-mono w-16">
                  0x{frame.addr.toString(16).toUpperCase().padStart(4, '0')}
                </span>
                {isTop && (
                  <span className="text-[9px] uppercase px-1.5 py-0.2 bg-purple-100 text-purple-800 rounded font-sans border border-purple-200 font-bold">
                    ← SP (Puncak Stack)
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <span className="text-[10px] text-slate-400 font-mono">+{frame.offset}</span>
                <span className={`font-mono font-bold text-sm ${isTop ? 'text-purple-900' : 'text-slate-800'}`}>
                  0x{frame.hexVal}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-slate-500 font-sans mt-2 italic">
        *Instruksi PUSH mengurangi SP (grows downward), sedangkan POP menambah SP.
      </p>
    </div>
  );
};
