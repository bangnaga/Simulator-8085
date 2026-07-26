import React from 'react';
import { Flag, HelpCircle } from 'lucide-react';
import { Flags } from '../../types/8085';

interface FlagsViewProps {
  flags: Flags;
  onToggleFlag: (flagName: keyof Flags) => void;
}

export const FlagsView: React.FC<FlagsViewProps> = ({ flags, onToggleFlag }) => {
  const flagBits = [
    { key: 'S' as keyof Flags, bit: 7, label: 'Sign (S)', active: flags.S, desc: 'Set (1) jika bit paling signifikan (Bit 7) bernilai 1 / negatif.' },
    { key: 'Z' as keyof Flags, bit: 6, label: 'Zero (Z)', active: flags.Z, desc: 'Set (1) jika hasil operasi aritmatika/logika bernilai 0.' },
    { key: null, bit: 5, label: 'X', active: false, desc: 'Bit cadangan (tidak digunakan dalam 8085).' },
    { key: 'AC' as keyof Flags, bit: 4, label: 'Aux Carry (AC)', active: flags.AC, desc: 'Set (1) jika ada carry dari Bit 3 ke Bit 4 (penting untuk operasi BCD DAA).' },
    { key: null, bit: 3, label: 'X', active: false, desc: 'Bit cadangan (tidak digunakan dalam 8085).' },
    { key: 'P' as keyof Flags, bit: 2, label: 'Parity (P)', active: flags.P, desc: 'Set (1) jika jumlah bit 1 pada akumulator berjumlah Genap (Even Parity).' },
    { key: null, bit: 1, label: '1', active: true, desc: 'Bit ini selalu bernilai 1 pada PSW.' },
    { key: 'CY' as keyof Flags, bit: 0, label: 'Carry (CY)', active: flags.CY, desc: 'Set (1) jika terjadi carry dari Bit 7 atau borrow saat pengurangan.' }
  ];

  // Calculate Flag Byte Hex
  const flagByte =
    (flags.S ? 0x80 : 0) |
    (flags.Z ? 0x40 : 0) |
    (flags.AC ? 0x10 : 0) |
    (flags.P ? 0x04 : 0) |
    (flags.CY ? 0x01 : 0) | 0x02;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col font-mono text-xs text-slate-800">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
        <div className="flex items-center space-x-2">
          <Flag className="w-4 h-4 text-blue-600" />
          <h3 className="font-bold text-slate-900 uppercase tracking-wide text-xs">Flag Register (F / PSW Byte)</h3>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-bold text-blue-600 font-mono">
            0x{flagByte.toString(16).toUpperCase().padStart(2, '0')}
          </span>
          <span className="text-[10px] text-slate-500 font-sans ml-1">({flagByte.toString(2).padStart(8, '0')}b)</span>
        </div>
      </div>

      {/* Flag Bits Bar */}
      <div className="grid grid-cols-8 gap-1.5 mb-2">
        {flagBits.map((item, idx) => {
          const isInteractive = item.key !== null;

          return (
            <button
              key={idx}
              disabled={!isInteractive}
              onClick={() => isInteractive && onToggleFlag(item.key!)}
              className={`p-2 rounded-lg border text-center transition-all flex flex-col items-center justify-center ${
                isInteractive ? 'cursor-pointer hover:shadow-2xs' : 'cursor-default opacity-50'
              } ${
                item.active
                  ? 'bg-blue-100 border border-blue-300 text-blue-800 font-bold shadow-2xs'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
              title={item.desc + (isInteractive ? ' (Klik untuk ubah status)' : '')}
            >
              <span className="text-[9px] text-slate-600 font-sans font-bold">{item.key || item.label}</span>
              <span className="text-sm font-mono mt-0.5">{item.active ? '1' : '0'}</span>
              <span className="text-[8px] text-slate-400 font-mono">D{item.bit}</span>
            </button>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 font-sans italic text-center mt-1">
        *Klik bit flag (S, Z, AC, P, CY) untuk menguji kondisi percabangan (Branching) secara interaktif.
      </p>
    </div>
  );
};
