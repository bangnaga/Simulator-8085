import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { CodeEditor } from './components/Editor/CodeEditor';
import { RegisterView } from './components/CPU/RegisterView';
import { FlagsView } from './components/CPU/FlagsView';
import { MemoryView } from './components/Memory/MemoryView';
import { StackView } from './components/Stack/StackView';
import { IOPanel } from './components/IO/IOPanel';
import { Controls } from './components/Debugger/Controls';
import { PerformanceDashboard } from './components/Analytics/PerformanceDashboard';
import { ReportExportModal } from './components/Reports/ReportExportModal';
import { CheatSheetModal } from './components/Docs/CheatSheetModal';

import { CPU8085 } from './core/cpu';
import { assemble8085 } from './core/assembler';
import { SAMPLE_PROGRAMS, SampleProgram } from './data/samplePrograms';
import { 
  Registers, 
  Flags, 
  SimulatorState, 
  AssembledLine, 
  AssemblyError, 
  PerformanceMetrics,
  ProgramSchema
} from './types/8085';

export default function App() {
  // CPU Instance Ref
  const cpuRef = useRef<CPU8085>(new CPU8085());

  // App State
  const [sourceCode, setSourceCode] = useState<string>(SAMPLE_PROGRAMS[0].sourceCode);
  const [programTitle, setProgramTitle] = useState<string>(SAMPLE_PROGRAMS[0].title);
  const [startAddress, setStartAddress] = useState<number>(0x2000);
  
  // Assembled Code & Errors
  const [assembledLinesMap, setAssembledLinesMap] = useState<Map<number, AssembledLine>>(new Map());
  const [lineToAddrMap, setLineToAddrMap] = useState<Map<number, number>>(new Map());
  const [addrToLineMap, setAddrToLineMap] = useState<Map<number, number>>(new Map());
  const [errors, setErrors] = useState<AssemblyError[]>([]);
  const [isAssembled, setIsAssembled] = useState<boolean>(false);

  // Debugger & CPU Reactive State
  const [registers, setRegisters] = useState<Registers>({ ...cpuRef.current.registers });
  const [flags, setFlags] = useState<Flags>({ ...cpuRef.current.flags });
  const [memory, setMemory] = useState<Uint8Array>(new Uint8Array(cpuRef.current.memory));
  const [ioPorts, setIOPorts] = useState<Uint8Array>(new Uint8Array(cpuRef.current.ioPorts));
  const [simState, setSimState] = useState<SimulatorState>('STOPPED');
  
  // Execution Speed & Frequency
  const [speedHz, setSpeedHz] = useState<number>(10);
  const [clockFreqMHz, setClockFreqMHz] = useState<number>(3.072);

  // Breakpoints
  const [breakpoints, setBreakpoints] = useState<Set<number>>(new Set());

  // UI Modals & Panels
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [showCheatSheetModal, setShowCheatSheetModal] = useState<boolean>(false);
  const [showAnalytics, setShowAnalytics] = useState<boolean>(true);

  // Sync state from CPU instance to React state
  const syncCPUState = useCallback(() => {
    setRegisters({ ...cpuRef.current.registers });
    setFlags({ ...cpuRef.current.flags });
    setMemory(new Uint8Array(cpuRef.current.memory));
    setIOPorts(new Uint8Array(cpuRef.current.ioPorts));
  }, []);

  // Assemble Code
  const handleAssemble = useCallback(() => {
    const res = assemble8085(sourceCode, startAddress);
    setErrors(res.errors);

    if (res.success) {
      setAssembledLinesMap(res.codeMap);
      setLineToAddrMap(res.lineToAddressMap);
      setAddrToLineMap(res.addressToLineMap);
      setIsAssembled(true);

      // Load machine code into CPU memory
      cpuRef.current.reset(res.startAddress, false);
      res.codeMap.forEach((line) => {
        line.bytes.forEach((byte, offset) => {
          cpuRef.current.memory[line.address + offset] = byte;
        });
      });

      syncCPUState();
      setSimState('STOPPED');
    } else {
      setIsAssembled(false);
      setSimState('ERROR');
    }
  }, [sourceCode, startAddress, syncCPUState]);

  // Initial Assembly on Load
  useEffect(() => {
    handleAssemble();
  }, []);

  // Load Sample Program
  const handleLoadSample = (sample: SampleProgram) => {
    setSourceCode(sample.sourceCode);
    setProgramTitle(sample.title);
    setStartAddress(sample.startAddress);

    // Reset CPU & assemble
    cpuRef.current.reset(sample.startAddress, false);

    // Apply initial memory preset if available
    if (sample.initialMemory) {
      sample.initialMemory.forEach(item => {
        cpuRef.current.memory[item.address] = item.value;
      });
    }

    const res = assemble8085(sample.sourceCode, sample.startAddress);
    setErrors(res.errors);
    if (res.success) {
      setAssembledLinesMap(res.codeMap);
      setLineToAddrMap(res.lineToAddressMap);
      setAddrToLineMap(res.addressToLineMap);
      setIsAssembled(true);

      res.codeMap.forEach((line) => {
        line.bytes.forEach((byte, offset) => {
          cpuRef.current.memory[line.address + offset] = byte;
        });
      });

      if (sample.initialMemory) {
        sample.initialMemory.forEach(item => {
          cpuRef.current.memory[item.address] = item.value;
        });
      }
    }

    syncCPUState();
    setSimState('STOPPED');
  };

  // Step Forward
  const handleStepForward = useCallback(() => {
    if (!isAssembled) {
      handleAssemble();
    }

    if (cpuRef.current.halted) {
      setSimState('HALTED');
      return;
    }

    const currentLine = addrToLineMap.get(cpuRef.current.registers.PC);

    // Check breakpoint before executing
    if (currentLine && breakpoints.has(currentLine) && simState === 'RUNNING') {
      setSimState('PAUSED');
      return;
    }

    const stepRes = cpuRef.current.step();
    syncCPUState();

    if (cpuRef.current.halted) {
      setSimState('HALTED');
    } else if (!stepRes.success) {
      setSimState('ERROR');
    }
  }, [isAssembled, handleAssemble, addrToLineMap, breakpoints, simState, syncCPUState]);

  // Step Back
  const handleStepBack = () => {
    const ok = cpuRef.current.stepBack();
    if (ok) {
      syncCPUState();
      setSimState('PAUSED');
    }
  };

  // Reset Simulation
  const handleReset = () => {
    cpuRef.current.reset(startAddress, true);
    // Reload assembled binary into memory
    assembledLinesMap.forEach((line) => {
      line.bytes.forEach((byte, offset) => {
        cpuRef.current.memory[line.address + offset] = byte;
      });
    });
    syncCPUState();
    setSimState('STOPPED');
  };

  // Auto Run Timer Loop
  useEffect(() => {
    let intervalId: any = null;

    if (simState === 'RUNNING') {
      const intervalMs = Math.max(10, Math.floor(1000 / speedHz));
      intervalId = setInterval(() => {
        const nextPC = cpuRef.current.registers.PC;
        const currentLine = addrToLineMap.get(nextPC);

        if (currentLine && breakpoints.has(currentLine)) {
          setSimState('PAUSED');
          clearInterval(intervalId);
          return;
        }

        if (cpuRef.current.halted) {
          setSimState('HALTED');
          clearInterval(intervalId);
          return;
        }

        handleStepForward();
      }, intervalMs);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [simState, speedHz, handleStepForward, addrToLineMap, breakpoints]);

  // Toggle Breakpoint
  const handleToggleBreakpoint = (lineNum: number) => {
    setBreakpoints(prev => {
      const next = new Set(prev);
      if (next.has(lineNum)) next.delete(lineNum);
      else next.add(lineNum);
      return next;
    });
  };

  // Save JSON Program Schema
  const handleSaveJSON = () => {
    const schema: ProgramSchema = {
      version: '2.0',
      title: programTitle,
      description: 'Program Assembly 8085 Simulator',
      createdDate: new Date().toISOString(),
      sourceCode,
      startAddress,
      breakpoints: Array.from(breakpoints)
    };

    const jsonStr = JSON.stringify(schema, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${programTitle.toLowerCase().replace(/\s+/g, '_')}.8085.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Load JSON Program Schema
  const handleLoadJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const schema: ProgramSchema = JSON.parse(content);

        if (schema.sourceCode) {
          setSourceCode(schema.sourceCode);
          if (schema.title) setProgramTitle(schema.title);
          if (schema.startAddress) setStartAddress(schema.startAddress);
          if (schema.breakpoints) setBreakpoints(new Set(schema.breakpoints));

          // Auto-assemble loaded program
          setTimeout(() => handleAssemble(), 100);
        }
      } catch (err) {
        alert('Format file JSON tidak valid!');
      }
    };
    reader.readAsText(file);
  };

  // Register Update Handler
  const handleUpdateRegister = (reg: any, val: number) => {
    if (reg === 'PC') {
      cpuRef.current.registers.PC = val & 0xFFFF;
    } else if (reg === 'SP') {
      cpuRef.current.registers.SP = val & 0xFFFF;
    } else {
      cpuRef.current.setRegister(reg, val);
    }
    syncCPUState();
  };

  // Flag Toggle Handler
  const handleToggleFlag = (flagName: keyof Flags) => {
    cpuRef.current.flags[flagName] = !cpuRef.current.flags[flagName];
    syncCPUState();
  };

  // Memory Update Handler
  const handleUpdateMemory = (addr: number, val: number) => {
    cpuRef.current.memory[addr] = val & 0xFF;
    syncCPUState();
  };

  // I/O Port Update Handler
  const handleUpdateIOPort = (port: number, val: number) => {
    cpuRef.current.ioPorts[port & 0xFF] = val & 0xFF;
    syncCPUState();
  };

  const currentLineNumber = addrToLineMap.get(registers.PC) || null;
  const metrics = cpuRef.current.getPerformanceMetrics(clockFreqMHz);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header
        onLoadSample={handleLoadSample}
        onAssemble={handleAssemble}
        onReset={handleReset}
        onSaveJSON={handleSaveJSON}
        onLoadJSON={handleLoadJSON}
        onOpenReport={() => setShowReportModal(true)}
        onOpenCheatSheet={() => setShowCheatSheetModal(true)}
        onToggleAnalytics={() => setShowAnalytics(!showAnalytics)}
        showAnalytics={showAnalytics}
        isAssembled={isAssembled}
        programTitle={programTitle}
      />

      {/* Main Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 space-y-4">
        {/* Debugger Controls Toolbar */}
        <Controls
          state={simState}
          onPlay={() => setSimState('RUNNING')}
          onPause={() => setSimState('PAUSED')}
          onStepForward={handleStepForward}
          onStepBack={handleStepBack}
          onReset={handleReset}
          speedHz={speedHz}
          onChangeSpeed={setSpeedHz}
          clockFreqMHz={clockFreqMHz}
          onChangeClockFreq={setClockFreqMHz}
          canStepBack={cpuRef.current.history.length > 0}
          totalTStates={metrics.totalTStates}
          totalInstructions={metrics.totalInstructionsExecuted}
        />

        {/* Core Workspace: Code Editor (Left) & Registers + Flags (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Code Editor Panel (7 cols on Desktop) */}
          <div className="lg:col-span-7 h-[540px]">
            <CodeEditor
              code={sourceCode}
              onChangeCode={setSourceCode}
              breakpoints={breakpoints}
              onToggleBreakpoint={handleToggleBreakpoint}
              currentLineNumber={currentLineNumber}
              assembledLinesMap={assembledLinesMap}
              errors={errors}
              onAssemble={handleAssemble}
              isAssembled={isAssembled}
              startAddress={startAddress}
              onChangeStartAddress={setStartAddress}
            />
          </div>

          {/* CPU Registers, Flags & Stack Inspection (5 cols on Desktop) */}
          <div className="lg:col-span-5 space-y-4">
            <RegisterView
              registers={registers}
              onUpdateRegister={handleUpdateRegister}
            />
            <FlagsView
              flags={flags}
              onToggleFlag={handleToggleFlag}
            />
            <StackView
              memory={memory}
              spAddress={registers.SP}
            />
          </div>
        </div>

        {/* Real-time Analytics Dashboard Toggleable */}
        {showAnalytics && (
          <PerformanceDashboard
            metrics={metrics}
            logs={cpuRef.current.executionLogs}
          />
        )}

        {/* Memory Inspector (RAM 64KB) & Virtual I/O Peripheral Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <MemoryView
              memory={memory}
              onUpdateMemory={handleUpdateMemory}
              pcAddress={registers.PC}
              spAddress={registers.SP}
            />
          </div>
          <div className="lg:col-span-5">
            <IOPanel
              ioPorts={ioPorts}
              onUpdateIOPort={handleUpdateIOPort}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-500 font-sans mt-8 shadow-2xs">
        <p>Simulator Mikroprosesor 8085 Real-Time • Modul Praktikum Arsitektur Komputer & Organisasi Komputer</p>
      </footer>

      {/* Report Export Modal */}
      <ReportExportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        programTitle={programTitle}
        sourceCode={sourceCode}
        assembledLines={Array.from(assembledLinesMap.values())}
        registers={registers}
        flags={flags}
        metrics={metrics}
        memory={memory}
      />

      {/* Cheat Sheet Modal */}
      <CheatSheetModal
        isOpen={showCheatSheetModal}
        onClose={() => setShowCheatSheetModal(false)}
      />
    </div>
  );
}
