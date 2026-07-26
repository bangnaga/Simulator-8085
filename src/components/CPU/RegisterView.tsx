import React from 'react';
import { Cpu, Edit3, ArrowRightLeft } from 'lucide-react';
import { Registers, RegisterName } from '../../types/8085';

interface RegisterViewProps {
  registers: Registers;
  onUpdateRegister: (reg: RegisterName | 'PC' | 'SP', value: number) => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ registers, onUpdateRegister }) => {
  const formatHex = (val: number, bits = 8) => {
    const pad = bits === 16 ? 4 : 2;
    return val.toString(16).toUpperCase().padStart(pad, '0');
  };

  const formatBin = (val: number, bits = 8) => {
    return val.toString(2).padStart(bits, '0');
  };

  const handleRegisterChange = (regName: RegisterName | 'PC' | 'SP', rawStr: string) => {
    let clean = rawStr.trim().toUpperCase();
    if (clean.endsWith('H')) clean = clean.slice(0, -1);
    const parsed = parseInt(clean, 16);
    if (!isNaN(parsed)) {
      const max = (regName === 'PC' || regName === 'SP') ? 0xFFFF : 0xFF;
      onUpdateRegister(regName, Math.max(0, Math.min(max, parsed)));
    }
  };

  const singleRegs: Array<{ name: RegisterName; label: string; color: string }> = [
    { name: 'A', label: 'Accumulator (A)', color: 'text-amber-700 border-amber-200 bg-amber-50/60' },
    { name: 'B', label: 'Register B', color: 'text-slate-800 border-slate-200 bg-slate-50' },
    { name: 'C', label: 'Register C', color: 'text-slate-800 border-slate-200 bg-slate-50' },
    { name: 'D', label: 'Register D', color: 'text-slate-800 border-slate-200 bg-slate-50' },
    { name: 'E', label: 'Register E', color: 'text-slate-800 border-slate-200 bg-slate-50' },
    { name: 'H', label: 'Register H', color: 'text-emerald-700 border-emerald-200 bg-emerald-50/60' },
    { name: 'L', label: 'Register L', color: 'text-emerald-700 border-emerald-200 bg-emerald-50/60' }
  ];

  const bcVal = ((registers.B << 8) | registers.C).toString(16).toUpperCase().padStart(4, '0');
  const deVal = ((registers.D << 8) | registers.E).toString(16).toUpperCase().padStart(4, '0');
  const hlVal = ((registers.H << 8) | registers.L).toString(16).toUpperCase().padStart(4, '0');

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col font-mono text-xs text-slate-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-blue-600" />
          <h2 className="font-bold text-slate-900 uppercase tracking-wide text-xs">Visualisasi Register 8085</h2>
        </div>
        <span className="text-[10px] text-slate-500 font-sans">8-bit & 16-bit Pointers</span>
      </div>

      {/* 8-bit Single Registers Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mb-4">
        {singleRegs.map(({ name, label, color }) => {
          const val = registers[name];
          const hex = formatHex(val, 8);
          const bin = formatBin(val, 8);

          return (
            <div
              key={name}
              className={`p-2.5 rounded-lg border ${color} flex flex-col justify-between transition-all hover:shadow-xs`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-sans font-bold mb-1">
                <span>{name}</span>
                <span className="text-[9px] text-slate-400 font-mono">8-BIT</span>
              </div>

              {/* Editable Hex Input */}
              <div className="flex items-baseline space-x-1 mb-1">
                <span className="text-slate-400 text-[10px]">0x</span>
                <input
                  type="text"
                  value={hex}
                  onChange={(e) => handleRegisterChange(name, e.target.value)}
                  className="w-full bg-transparent font-bold text-base text-slate-900 outline-none border-b border-slate-300 focus:border-blue-600 uppercase tracking-wider"
                  maxLength={2}
                  title={`Ubah nilai Hex Register ${name}`}
                />
              </div>

              {/* Binary & Decimal Display */}
              <div className="text-[10px] text-slate-500 space-y-0.5 font-mono">
                <div className="text-[9px] tracking-tight text-blue-600 font-semibold">{bin}b</div>
                <div className="text-[10px] text-slate-700 font-sans">{val} <span className="text-[9px] text-slate-400">(dec)</span></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 16-bit Special Registers (PC & SP) and Register Pairs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-200">
        {/* Program Counter PC */}
        <div className="p-2.5 bg-blue-50/50 border border-blue-200 rounded-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-blue-700 font-sans font-bold">
            <span>PC (Program Counter)</span>
            <span className="text-[9px] text-slate-400">16-BIT</span>
          </div>
          <div className="flex items-baseline space-x-1 my-1">
            <span className="text-slate-400 text-[10px]">0x</span>
            <input
              type="text"
              value={formatHex(registers.PC, 16)}
              onChange={(e) => handleRegisterChange('PC', e.target.value)}
              className="w-full bg-transparent font-bold text-base text-blue-900 outline-none border-b border-blue-300 focus:border-blue-600 uppercase tracking-wider"
              maxLength={4}
              title="Program Counter 16-bit"
            />
          </div>
          <div className="text-[9px] text-slate-500 font-sans truncate">
            Alamat Memori Eksekusi
          </div>
        </div>

        {/* Stack Pointer SP */}
        <div className="p-2.5 bg-purple-50/50 border border-purple-200 rounded-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] text-purple-700 font-sans font-bold">
            <span>SP (Stack Pointer)</span>
            <span className="text-[9px] text-slate-400">16-BIT</span>
          </div>
          <div className="flex items-baseline space-x-1 my-1">
            <span className="text-slate-400 text-[10px]">0x</span>
            <input
              type="text"
              value={formatHex(registers.SP, 16)}
              onChange={(e) => handleRegisterChange('SP', e.target.value)}
              className="w-full bg-transparent font-bold text-base text-purple-900 outline-none border-b border-purple-300 focus:border-purple-600 uppercase tracking-wider"
              maxLength={4}
              title="Stack Pointer 16-bit"
            />
          </div>
          <div className="text-[9px] text-slate-500 font-sans truncate">
            Puncak Memori Stack
          </div>
        </div>

        {/* Register Pairs summary (BC, DE, HL) */}
        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between">
          <div className="text-[10px] text-slate-500 font-sans font-bold">Pair BC</div>
          <div className="font-bold text-sm text-slate-900 my-0.5">0x{bcVal}</div>
          <div className="text-[9px] text-slate-400">B={formatHex(registers.B)} C={formatHex(registers.C)}</div>
        </div>

        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between">
          <div className="text-[10px] text-slate-500 font-sans font-bold">Pair DE</div>
          <div className="font-bold text-sm text-slate-900 my-0.5">0x{deVal}</div>
          <div className="text-[9px] text-slate-400">D={formatHex(registers.D)} E={formatHex(registers.E)}</div>
        </div>

        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-between">
          <div className="text-[10px] text-emerald-700 font-sans font-bold">Pair HL (Memori M)</div>
          <div className="font-bold text-sm text-emerald-900 my-0.5">0x{hlVal}</div>
          <div className="text-[9px] text-slate-400">H={formatHex(registers.H)} L={formatHex(registers.L)}</div>
        </div>
      </div>
    </div>
  );
};
