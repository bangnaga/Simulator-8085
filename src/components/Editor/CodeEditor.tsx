import React, { useState, useEffect, useRef } from 'react';
import { Play, Octagon, CheckCircle2, AlertTriangle, Code2, Layers, Cpu, Sparkles } from 'lucide-react';
import { AssembledLine, AssemblyError } from '../../types/8085';
import { highlight8085Code } from '../../utils/assemblyHighlighter';

interface CodeEditorProps {
  code: string;
  onChangeCode: (code: string) => void;
  breakpoints: Set<number>;
  onToggleBreakpoint: (lineNumber: number) => void;
  currentLineNumber: number | null;
  assembledLinesMap: Map<number, AssembledLine>;
  errors: AssemblyError[];
  onAssemble: () => void;
  isAssembled: boolean;
  startAddress: number;
  onChangeStartAddress: (addr: number) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChangeCode,
  breakpoints,
  onToggleBreakpoint,
  currentLineNumber,
  assembledLinesMap,
  errors,
  onAssemble,
  isAssembled,
  startAddress,
  onChangeStartAddress
}) => {
  const lineCount = Math.max(1, code.split('\n').length);
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const lineHighlightsRef = useRef<HTMLDivElement>(null);
  const syntaxOverlayRef = useRef<HTMLDivElement>(null);
  const hexPanelRef = useRef<HTMLDivElement>(null);

  const errorLineMap = new Map<number, string>();
  errors.forEach(e => errorLineMap.set(e.line, e.message));

  const handleScroll = () => {
    if (textareaRef.current) {
      const { scrollTop, scrollLeft } = textareaRef.current;
      if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = scrollTop;
      if (lineHighlightsRef.current) lineHighlightsRef.current.scrollTop = scrollTop;
      if (syntaxOverlayRef.current) {
        syntaxOverlayRef.current.scrollTop = scrollTop;
        syntaxOverlayRef.current.scrollLeft = scrollLeft;
      }
      if (hexPanelRef.current) hexPanelRef.current.scrollTop = scrollTop;
    }
  };

  return (
    <div className="bg-[#1E293B] border border-slate-800 rounded-xl shadow-lg flex flex-col h-full overflow-hidden">
      {/* Editor Top Bar */}
      <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center space-x-2 font-mono">
          <Code2 className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-slate-100">Editor Kode Assembly 8085</span>
          {isAssembled ? (
            <span className="flex items-center space-x-1 text-[11px] bg-emerald-950 text-emerald-400 border border-emerald-800/60 px-2 py-0.5 rounded font-sans font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              <span>Terkompilasi</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1 text-[11px] bg-amber-950 text-amber-400 border border-amber-800/60 px-2 py-0.5 rounded font-sans font-semibold">
              <AlertTriangle className="w-3 h-3" />
              <span>Belum Terkompilasi</span>
            </span>
          )}

          <span className="hidden sm:inline-flex items-center space-x-1 text-[10px] bg-sky-950/80 text-sky-400 border border-sky-800/60 px-2 py-0.5 rounded font-mono font-medium">
            <Sparkles className="w-3 h-3 text-sky-400" />
            <span>Syntax Highlight</span>
          </span>
        </div>

        {/* Start Address Origin Settings */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          <label className="text-slate-400 hidden sm:inline">ORG (Alamat Awal):</label>
          <div className="flex items-center bg-slate-950 border border-slate-700 rounded px-2 py-0.5">
            <span className="text-slate-500 mr-1">0x</span>
            <input
              type="text"
              value={startAddress.toString(16).toUpperCase()}
              onChange={(e) => {
                const val = parseInt(e.target.value, 16);
                if (!isNaN(val) && val >= 0 && val <= 0xFFFF) {
                  onChangeStartAddress(val);
                }
              }}
              className="w-14 bg-transparent outline-none text-blue-400 font-bold uppercase"
              maxLength={4}
              title="Ubah alamat memori awal eksekusi program (ORG)"
            />
          </div>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 flex overflow-hidden relative font-mono text-sm">
        {/* Line Numbers & Breakpoints */}
        <div
          ref={lineNumbersRef}
          className="w-14 bg-slate-950 text-slate-500 select-none py-3 flex flex-col items-end pr-2 border-r border-slate-800 shrink-0 font-mono text-xs overflow-hidden"
        >
          {lineNumbers.map((lineNum) => {
            const hasBreakpoint = breakpoints.has(lineNum);
            const isCurrentPC = currentLineNumber === lineNum;
            const hasError = errorLineMap.has(lineNum);

            return (
              <div
                key={lineNum}
                onClick={() => onToggleBreakpoint(lineNum)}
                className={`h-6 leading-6 flex items-center justify-between w-full px-1 cursor-pointer transition-colors group ${
                  isCurrentPC
                    ? 'bg-amber-500/20 text-amber-300 font-bold'
                    : hasError
                    ? 'bg-rose-950/40 text-rose-400'
                    : 'hover:bg-slate-800 text-slate-500'
                }`}
                title={`Klik untuk toggle breakpoint baris ${lineNum}`}
              >
                <div className="w-3 flex items-center justify-center">
                  {hasBreakpoint ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50 animate-pulse" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500/0 group-hover:bg-rose-500/30 transition-all" />
                  )}
                </div>
                <span>{lineNum}</span>
              </div>
            );
          })}
        </div>

        {/* Text Area & Line Highlight Layer */}
        <div className="flex-1 relative bg-slate-900/90 font-mono overflow-hidden">
          {/* Highlight Background Layer */}
          <div
            ref={lineHighlightsRef}
            className="absolute inset-0 pointer-events-none py-3 overflow-hidden z-0"
          >
            {lineNumbers.map((lineNum) => {
              const isCurrentPC = currentLineNumber === lineNum;
              const hasError = errorLineMap.has(lineNum);

              return (
                <div
                  key={lineNum}
                  className={`h-6 leading-6 flex items-center px-4 transition-colors ${
                    isCurrentPC
                      ? 'bg-amber-500/20 border-l-4 border-amber-400'
                      : hasError
                      ? 'bg-rose-900/30 border-l-4 border-rose-500'
                      : ''
                  }`}
                />
              );
            })}
          </div>

          {/* Syntax Highlight Overlay Layer */}
          <div
            ref={syntaxOverlayRef}
            className="absolute inset-0 p-3 pointer-events-none overflow-hidden font-mono text-xs sm:text-sm leading-6 whitespace-pre tab-4 z-10 text-slate-100 select-none"
          >
            {highlight8085Code(code)}
          </div>

          {/* Actual Editable Text Area */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onScroll={handleScroll}
            spellCheck={false}
            className="w-full h-full bg-transparent p-3 outline-none resize-none leading-6 font-mono text-xs sm:text-sm whitespace-pre tab-4 relative z-20 caret-blue-400 selection:bg-blue-600/40 text-transparent"
            style={{ WebkitTextFillColor: 'transparent', caretColor: '#38bdf8' }}
            placeholder="Tulis kode assembly 8085 di sini... (Contoh: MVI A, 05H)"
          />
        </div>

        {/* Assembled Byte Output Inspector Panel (Right side) */}
        <div
          ref={hexPanelRef}
          className="w-36 sm:w-44 bg-slate-950/60 border-l border-slate-800/80 hidden md:block py-3 overflow-hidden shrink-0 select-none font-mono text-[11px]"
        >
          <div className="px-2 pb-2 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-800 mb-1 flex items-center space-x-1">
            <Cpu className="w-3 h-3 text-blue-400" />
            <span>Kode Mesin (Hex)</span>
          </div>
          {lineNumbers.map((lineNum) => {
            const assembled = assembledLinesMap.get(lineNum);
            if (!assembled) {
              return <div key={lineNum} className="h-6 px-2 text-slate-700 leading-6 text-right">—</div>;
            }
            const hexBytes = assembled.bytes.map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
            return (
              <div key={lineNum} className="h-6 px-2 flex items-center justify-between text-slate-400 hover:text-slate-200">
                <span className="text-slate-600 font-mono text-[10px]">0x{assembled.address.toString(16).toUpperCase().padStart(4, '0')}</span>
                <span className="font-bold text-amber-400/90 text-[11px] truncate">{hexBytes}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compiler Error Diagnostics Footer */}
      {errors.length > 0 && (
        <div className="bg-rose-950/90 border-t border-rose-800 text-rose-200 p-2.5 max-h-28 overflow-y-auto text-xs font-mono">
          <div className="font-bold mb-1 flex items-center space-x-1 text-rose-300">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Kesalahan Kompilasi Assembly ({errors.length}):</span>
          </div>
          <ul className="space-y-1">
            {errors.map((err, i) => (
              <li key={i} className="text-[11px] flex items-start space-x-1">
                <span className="font-bold text-rose-400">[Baris {err.line}]:</span>
                <span>{err.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

