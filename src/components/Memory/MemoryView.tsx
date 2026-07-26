import React, { useState } from 'react';
import { Database, Search, ArrowRight, CornerDownLeft, Edit2 } from 'lucide-react';

interface MemoryViewProps {
  memory: Uint8Array;
  onUpdateMemory: (address: number, value: number) => void;
  pcAddress: number;
  spAddress: number;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  memory,
  onUpdateMemory,
  pcAddress,
  spAddress
}) => {
  const [baseAddress, setBaseAddress] = useState<number>(0x2000);
  const [jumpInput, setJumpInput] = useState<string>('2000');
  const [editingAddr, setEditingAddr] = useState<number | null>(null);
  const [editVal, setEditVal] = useState<string>('');

  const rowsCount = 16;
  const colsCount = 16;

  const handleJump = () => {
    let clean = jumpInput.trim().toUpperCase();
    if (clean.endsWith('H')) clean = clean.slice(0, -1);
    const parsed = parseInt(clean, 16);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 0xFFFF) {
      // Align to 16-byte boundary
      setBaseAddress(parsed & 0xFFF0);
    }
  };

  const startCellEditing = (addr: number, currentVal: number) => {
    setEditingAddr(addr);
    setEditVal(currentVal.toString(16).toUpperCase().padStart(2, '0'));
  };

  const saveCellEdit = (addr: number) => {
    let clean = editVal.trim().toUpperCase();
    if (clean.endsWith('H')) clean = clean.slice(0, -1);
    const parsed = parseInt(clean, 16);
    if (!isNaN(parsed)) {
      onUpdateMemory(addr, parsed & 0xFF);
    }
    setEditingAddr(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col font-mono text-xs text-slate-800">
      {/* Top Header & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-3">
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-blue-600" />
          <h2 className="font-bold text-slate-900 uppercase tracking-wide text-xs">Inspector Memori (RAM 64KB)</h2>
        </div>

        {/* Jump & Quick Nav Shortcuts */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Quick Nav Shortcuts */}
          <div className="flex items-center space-x-1 text-[10px]">
            <button
              onClick={() => { setBaseAddress(0x2000); setJumpInput('2000'); }}
              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-blue-700 font-semibold rounded border border-slate-300 transition-colors cursor-pointer"
            >
              Code (2000H)
            </button>
            <button
              onClick={() => { setBaseAddress(0x2050); setJumpInput('2050'); }}
              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-amber-700 font-semibold rounded border border-slate-300 transition-colors cursor-pointer"
            >
              Data (2050H)
            </button>
            <button
              onClick={() => { setBaseAddress(0x27F0); setJumpInput('27F0'); }}
              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-purple-700 font-semibold rounded border border-slate-300 transition-colors cursor-pointer"
            >
              Stack (27F0H)
            </button>
          </div>

          {/* Jump Address Input */}
          <div className="flex items-center space-x-1 bg-slate-50 border border-slate-300 rounded px-2 py-1">
            <Search className="w-3 h-3 text-slate-400" />
            <span className="text-slate-400 text-[10px]">0x</span>
            <input
              type="text"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJump()}
              className="w-12 bg-transparent text-slate-900 font-bold outline-none uppercase text-xs"
              placeholder="2000"
              maxLength={4}
            />
            <button
              onClick={handleJump}
              className="text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              title="Lompat ke alamat"
            >
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Hex Memory Grid Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg bg-slate-50">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-[10px] font-bold border-b border-slate-200">
              <th className="py-1.5 px-2 text-left font-mono border-r border-slate-200 text-slate-600">Alamat</th>
              {Array.from({ length: colsCount }).map((_, col) => (
                <th key={col} className="py-1.5 px-1 font-mono text-slate-600">
                  +{col.toString(16).toUpperCase()}
                </th>
              ))}
              <th className="py-1.5 px-2 text-slate-500 font-mono hidden lg:table-cell">ASCII</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowsCount }).map((_, row) => {
              const rowAddr = baseAddress + (row * colsCount);
              if (rowAddr > 0xFFFF) return null;

              // ASCII String preview
              let asciiStr = '';
              for (let c = 0; c < colsCount; c++) {
                const b = memory[rowAddr + c] || 0;
                asciiStr += (b >= 32 && b <= 126) ? String.fromCharCode(b) : '.';
              }

              return (
                <tr key={row} className="border-b border-slate-200/60 hover:bg-slate-100/80 transition-colors">
                  {/* Row Base Address */}
                  <td className="py-1 px-2 text-left font-mono text-[11px] font-semibold text-blue-700 border-r border-slate-200 bg-slate-100/60">
                    0x{rowAddr.toString(16).toUpperCase().padStart(4, '0')}
                  </td>

                  {/* 16 Bytes Cells */}
                  {Array.from({ length: colsCount }).map((_, col) => {
                    const cellAddr = rowAddr + col;
                    const val = memory[cellAddr] || 0;
                    const isPC = cellAddr === pcAddress;
                    const isSP = cellAddr === spAddress;
                    const isEditing = editingAddr === cellAddr;

                    let bgStyle = 'hover:bg-slate-200/80 text-slate-700';
                    if (isPC) {
                      bgStyle = 'bg-amber-100 text-amber-900 font-bold border border-amber-400 shadow-2xs animate-pulse';
                    } else if (isSP) {
                      bgStyle = 'bg-purple-100 text-purple-900 font-bold border border-purple-400';
                    } else if (val !== 0) {
                      bgStyle = 'bg-blue-50 text-blue-900 font-bold';
                    }

                    return (
                      <td
                        key={col}
                        onDoubleClick={() => startCellEditing(cellAddr, val)}
                        className={`py-1 px-1 text-[11px] font-mono cursor-pointer transition-all ${bgStyle}`}
                        title={`Alamat: 0x${cellAddr.toString(16).toUpperCase()} | Klik 2x untuk edit nilai`}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            value={editVal}
                            autoFocus
                            onChange={(e) => setEditVal(e.target.value)}
                            onBlur={() => saveCellEdit(cellAddr)}
                            onKeyDown={(e) => e.key === 'Enter' && saveCellEdit(cellAddr)}
                            className="w-6 bg-blue-600 text-white text-center font-bold outline-none rounded text-[10px]"
                            maxLength={2}
                          />
                        ) : (
                          val.toString(16).toUpperCase().padStart(2, '0')
                        )}
                      </td>
                    );
                  })}

                  {/* ASCII Preview */}
                  <td className="py-1 px-2 text-[10px] text-slate-500 font-mono tracking-widest hidden lg:table-cell border-l border-slate-200">
                    {asciiStr}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Address Legend Footer */}
      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 font-sans">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-400" />
            <span>Program Counter (PC)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded bg-purple-100 border border-purple-400" />
            <span>Stack Pointer (SP)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded bg-blue-50 border border-blue-300" />
            <span>Data Memori Non-Zero</span>
          </span>
        </div>
        <span className="italic hidden sm:inline">*Klik dua kali pada sel memori mana saja untuk mengubah nilai Hex secara langsung.</span>
      </div>
    </div>
  );
};
