import React, { useState } from 'react';
import { Radio, Terminal, Sliders, Cpu, Power } from 'lucide-react';

interface IOPanelProps {
  ioPorts: Uint8Array;
  onUpdateIOPort: (port: number, val: number) => void;
}

export const IOPanel: React.FC<IOPanelProps> = ({ ioPorts, onUpdateIOPort }) => {
  const [terminalHistory, setTerminalHistory] = useState<string>('--- Konsol Serial I/O 8085 ---\n');
  const [terminalInput, setTerminalInput] = useState<string>('');

  // DIP Switches on Port 01H
  const port1Val = ioPorts[0x01] || 0;
  const toggleDipSwitch = (bitIndex: number) => {
    const newVal = port1Val ^ (1 << bitIndex);
    onUpdateIOPort(0x01, newVal);
  };

  // LED Panel on Port 02H
  const port2Val = ioPorts[0x02] || 0;

  // 7-Segment on Port 03H
  const port3Val = ioPorts[0x03] || 0;

  // Terminal Port 04H output
  const port4Val = ioPorts[0x04] || 0;

  // Send input to Port 04H
  const handleSendTerminal = () => {
    if (!terminalInput) return;
    const charCode = terminalInput.charCodeAt(0);
    onUpdateIOPort(0x04, charCode);
    setTerminalHistory(prev => prev + `[IN 04H] > '${terminalInput[0]}' (0x${charCode.toString(16).toUpperCase()})\n`);
    setTerminalInput('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col font-mono text-xs text-slate-800">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-blue-600" />
          <h2 className="font-bold text-slate-900 uppercase tracking-wide text-xs">Periferal I/O Virtual (IN / OUT Ports)</h2>
        </div>
        <span className="text-[10px] text-slate-500 font-sans">Ports 00H - FFH</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DIP Switch Input (Port 01H) */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-800 flex items-center space-x-1.5 font-sans">
              <Sliders className="w-3.5 h-3.5 text-amber-600" />
              <span>DIP Switches Input (Port 01H)</span>
            </span>
            <span className="text-amber-800 font-mono font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              0x{port1Val.toString(16).toUpperCase().padStart(2, '0')}
            </span>
          </div>

          <div className="grid grid-cols-8 gap-1 my-2">
            {Array.from({ length: 8 }).map((_, i) => {
              const bitIndex = 7 - i;
              const isOn = (port1Val & (1 << bitIndex)) !== 0;

              return (
                <button
                  key={bitIndex}
                  onClick={() => toggleDipSwitch(bitIndex)}
                  className={`p-1.5 rounded flex flex-col items-center justify-between border cursor-pointer transition-all ${
                    isOn
                      ? 'bg-amber-100 border-amber-300 text-amber-900 font-bold'
                      : 'bg-white border-slate-300 text-slate-500 hover:border-slate-400'
                  }`}
                  title={`Toggle Bit ${bitIndex} pada Port 01H`}
                >
                  <span className="text-[9px] text-slate-500">D{bitIndex}</span>
                  <div className={`w-3 h-5 rounded my-1 flex items-center justify-center ${isOn ? 'bg-amber-600' : 'bg-slate-300'}`}>
                    <div className={`w-2 h-2 rounded-full ${isOn ? 'bg-white' : 'bg-slate-500'}`} />
                  </div>
                  <span className="text-[9px]">{isOn ? '1' : '0'}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 font-sans italic">
            Gunakan instruksi <code className="text-amber-700 font-mono font-bold">IN 01H</code> untuk membaca data sakelar ini ke Accumulator.
          </p>
        </div>

        {/* LED Display Output (Port 02H) */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-800 flex items-center space-x-1.5 font-sans">
              <Power className="w-3.5 h-3.5 text-emerald-600" />
              <span>LED Display Output (Port 02H)</span>
            </span>
            <span className="text-emerald-800 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              0x{port2Val.toString(16).toUpperCase().padStart(2, '0')}
            </span>
          </div>

          <div className="grid grid-cols-8 gap-1.5 my-3">
            {Array.from({ length: 8 }).map((_, i) => {
              const bitIndex = 7 - i;
              const isOn = (port2Val & (1 << bitIndex)) !== 0;

              return (
                <div
                  key={bitIndex}
                  className={`p-1.5 rounded flex flex-col items-center justify-center border transition-all ${
                    isOn
                      ? 'bg-emerald-100 border-emerald-300'
                      : 'bg-white border-slate-200 opacity-60'
                  }`}
                >
                  <span className="text-[8px] text-slate-500 mb-1">LED{bitIndex}</span>
                  <div className={`w-4 h-4 rounded-full border ${isOn ? 'bg-emerald-500 border-emerald-400 shadow-sm animate-pulse' : 'bg-slate-300 border-slate-400'}`} />
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 font-sans italic">
            Gunakan instruksi <code className="text-emerald-700 font-mono font-bold">OUT 02H</code> untuk mengeluarkan nilai Accumulator ke LED.
          </p>
        </div>
      </div>

      {/* Terminal Serial Console (Port 04H) */}
      <div className="mt-3 p-3 bg-slate-900 border border-slate-800 rounded-lg text-slate-100">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-slate-100 flex items-center space-x-1.5 font-sans">
            <Terminal className="w-3.5 h-3.5 text-blue-400" />
            <span>Konsol Serial Terminal (Port 04H ASCII Output/Input)</span>
          </span>
          <span className="text-slate-400 text-[10px]">Data Terakhir: 0x{port4Val.toString(16).toUpperCase().padStart(2, '0')}</span>
        </div>

        <div className="bg-black/90 p-2.5 rounded font-mono text-[11px] text-emerald-400 border border-slate-800 h-20 overflow-y-auto whitespace-pre-wrap">
          {terminalHistory}
          {port4Val > 0 && (
            <span className="text-sky-300 font-bold">
              [OUT 04H] &gt; '{String.fromCharCode(port4Val)}' (Hex: 0x{port4Val.toString(16).toUpperCase()})
            </span>
          )}
        </div>

        {/* Input trigger */}
        <div className="flex items-center space-x-2 mt-2">
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendTerminal()}
            placeholder="Ketik karakter untuk dikirim ke Port 04H..."
            className="flex-1 bg-slate-950 border border-slate-700 text-slate-100 rounded px-2.5 py-1 text-xs outline-none focus:border-blue-500"
            maxLength={1}
          />
          <button
            onClick={handleSendTerminal}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-xs cursor-pointer transition-colors shadow-2xs"
          >
            Kirim ke Port 04H
          </button>
        </div>
      </div>
    </div>
  );
};
