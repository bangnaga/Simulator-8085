/**
 * 8085 Microprocessor Simulator Types
 */

export interface Flags {
  S: boolean;  // Sign Flag
  Z: boolean;  // Zero Flag
  AC: boolean; // Auxiliary Carry Flag
  P: boolean;  // Parity Flag
  CY: boolean; // Carry Flag
}

export interface Registers {
  A: number; // Accumulator (8-bit)
  B: number; // 8-bit
  C: number; // 8-bit
  D: number; // 8-bit
  E: number; // 8-bit
  H: number; // 8-bit
  L: number; // 8-bit
  PC: number; // Program Counter (16-bit)
  SP: number; // Stack Pointer (16-bit)
}

export type RegisterName = 'A' | 'B' | 'C' | 'D' | 'E' | 'H' | 'L';
export type RegisterPair = 'BC' | 'DE' | 'HL' | 'SP' | 'PSW';

export interface AssembledLine {
  lineNumber: number;
  address: number;
  bytes: number[];
  mnemonic: string;
  originalText: string;
  label?: string;
  tStates: number;
  comment?: string;
}

export interface AssemblyResult {
  success: boolean;
  codeMap: Map<number, AssembledLine>; // Key: memory address
  lineToAddressMap: Map<number, number>; // Key: source code line index -> memory address
  addressToLineMap: Map<number, number>; // Key: memory address -> source code line index
  symbolTable: Map<string, number>; // Labels to address
  binaryOutput: Uint8Array;
  startAddress: number;
  errors: AssemblyError[];
  assembledLines: AssembledLine[];
}

export interface AssemblyError {
  line: number;
  message: string;
  text: string;
}

export interface ExecutionLog {
  id: number;
  step: number;
  pc: number;
  mnemonic: string;
  bytesHex: string;
  registers: Registers;
  flags: Flags;
  tStates: number;
  cumulativeTStates: number;
  timestamp: number;
  actionSummary: string;
}

export interface PerformanceMetrics {
  totalInstructionsExecuted: number;
  totalTStates: number;
  clockFrequencyMHz: number; // Default 3.072 MHz for 8085
  estimatedExecutionTimeMicroseconds: number;
  cpi: number; // Cycles per instruction
  memoryReads: number;
  memoryWrites: number;
  ioReads: number;
  ioWrites: number;
  opcodeCategoryCounts: {
    dataTransfer: number;
    arithmetic: number;
    logical: number;
    branching: number;
    stackAndControl: number;
  };
  executionHistory: Array<{
    step: number;
    pc: number;
    mnemonic: string;
    tStates: number;
    cumulativeTStates: number;
    aReg: number;
  }>;
}

export interface ProgramSchema {
  version: string;
  title: string;
  description: string;
  author?: string;
  nim?: string;
  createdDate: string;
  sourceCode: string;
  startAddress: number;
  initialMemory?: Array<{ address: number; value: number }>;
  initialRegisters?: Partial<Registers>;
  breakpoints?: number[]; // Line numbers
}

export interface IOPorts {
  [portHex: string]: number; // 0x00 to 0xFF -> 8-bit value
}

export type SimulatorState = 'STOPPED' | 'RUNNING' | 'PAUSED' | 'HALTED' | 'ERROR';

export type InstructionCategory = 'DATA_TRANSFER' | 'ARITHMETIC' | 'LOGICAL' | 'BRANCH' | 'STACK_CONTROL' | 'IO_SPECIAL';

export interface OpcodeInfo {
  mnemonic: string;
  opcode: number;
  bytes: number;
  tStates: number | string; // e.g., 4 or "10/7" for conditional
  category: InstructionCategory;
  description: string;
  syntax: string;
  flagsAffected: string;
}
