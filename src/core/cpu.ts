/**
 * 8085 CPU Core Simulation Engine
 * Executes 8085 instructions, updates flags, memory, stack, I/O ports, and tracks performance metrics
 */

import { Registers, Flags, PerformanceMetrics, ExecutionLog, IOPorts } from '../types/8085';

export interface CPUHistoryState {
  registers: Registers;
  flags: Flags;
  memorySlice: Map<number, number>; // Modified memory addresses
  ioPorts: Record<number, number>;
  totalTStates: number;
  totalInstructionsExecuted: number;
  memoryReads: number;
  memoryWrites: number;
  ioReads: number;
  ioWrites: number;
  opcodeCategoryCounts: PerformanceMetrics['opcodeCategoryCounts'];
}

export class CPU8085 {
  public registers: Registers;
  public flags: Flags;
  public memory: Uint8Array;
  public ioPorts: Uint8Array;
  public totalTStates: number;
  public totalInstructionsExecuted: number;
  public memoryReads: number;
  public memoryWrites: number;
  public ioReads: number;
  public ioWrites: number;
  public halted: boolean;
  public history: CPUHistoryState[];
  public executionLogs: ExecutionLog[];
  public opcodeCategoryCounts: PerformanceMetrics['opcodeCategoryCounts'];

  constructor() {
    this.memory = new Uint8Array(65536);
    this.ioPorts = new Uint8Array(256);
    this.registers = { A: 0, B: 0, C: 0, D: 0, E: 0, H: 0, L: 0, PC: 0x2000, SP: 0xFFFF };
    this.flags = { S: false, Z: false, AC: false, P: false, CY: false };
    this.totalTStates = 0;
    this.totalInstructionsExecuted = 0;
    this.memoryReads = 0;
    this.memoryWrites = 0;
    this.ioReads = 0;
    this.ioWrites = 0;
    this.halted = false;
    this.history = [];
    this.executionLogs = [];
    this.opcodeCategoryCounts = {
      dataTransfer: 0,
      arithmetic: 0,
      logical: 0,
      branching: 0,
      stackAndControl: 0
    };
  }

  public reset(startPC = 0x2000, keepMemory = true) {
    if (!keepMemory) {
      this.memory.fill(0);
    }
    this.ioPorts.fill(0);
    this.registers = { A: 0, B: 0, C: 0, D: 0, E: 0, H: 0, L: 0, PC: startPC, SP: 0xFFFF };
    this.flags = { S: false, Z: false, AC: false, P: false, CY: false };
    this.totalTStates = 0;
    this.totalInstructionsExecuted = 0;
    this.memoryReads = 0;
    this.memoryWrites = 0;
    this.ioReads = 0;
    this.ioWrites = 0;
    this.halted = false;
    this.history = [];
    this.executionLogs = [];
    this.opcodeCategoryCounts = {
      dataTransfer: 0,
      arithmetic: 0,
      logical: 0,
      branching: 0,
      stackAndControl: 0
    };
  }

  // Save current state for rewind / step-back
  private pushHistoryState(modifiedMemoryAddrs: number[]) {
    const memSlice = new Map<number, number>();
    modifiedMemoryAddrs.forEach(addr => {
      memSlice.set(addr, this.memory[addr]);
    });

    const ioObj: Record<number, number> = {};
    for (let i = 0; i < 256; i++) {
      if (this.ioPorts[i] !== 0) {
        ioObj[i] = this.ioPorts[i];
      }
    }

    this.history.push({
      registers: { ...this.registers },
      flags: { ...this.flags },
      memorySlice: memSlice,
      ioPorts: ioObj,
      totalTStates: this.totalTStates,
      totalInstructionsExecuted: this.totalInstructionsExecuted,
      memoryReads: this.memoryReads,
      memoryWrites: this.memoryWrites,
      ioReads: this.ioReads,
      ioWrites: this.ioWrites,
      opcodeCategoryCounts: { ...this.opcodeCategoryCounts }
    });

    if (this.history.length > 500) {
      this.history.shift(); // Keep max 500 steps history
    }
  }

  public stepBack(): boolean {
    if (this.history.length === 0) return false;
    const prevState = this.history.pop()!;
    this.registers = { ...prevState.registers };
    this.flags = { ...prevState.flags };
    this.totalTStates = prevState.totalTStates;
    this.totalInstructionsExecuted = prevState.totalInstructionsExecuted;
    this.memoryReads = prevState.memoryReads;
    this.memoryWrites = prevState.memoryWrites;
    this.ioReads = prevState.ioReads;
    this.ioWrites = prevState.ioWrites;
    this.opcodeCategoryCounts = { ...prevState.opcodeCategoryCounts };
    this.halted = false;

    // Restore memory from slice
    prevState.memorySlice.forEach((val, addr) => {
      this.memory[addr] = val;
    });

    if (this.executionLogs.length > 0) {
      this.executionLogs.pop();
    }
    return true;
  }

  // Memory Helper Methods
  public readMemory(address: number): number {
    this.memoryReads++;
    return this.memory[address & 0xFFFF];
  }

  public writeMemory(address: number, val: number) {
    this.memoryWrites++;
    this.memory[address & 0xFFFF] = val & 0xFF;
  }

  public getHLAddress(): number {
    return ((this.registers.H << 8) | this.registers.L) & 0xFFFF;
  }

  public setHLAddress(addr: number) {
    this.registers.H = (addr >> 8) & 0xFF;
    this.registers.L = addr & 0xFF;
  }

  public getBCAddress(): number {
    return ((this.registers.B << 8) | this.registers.C) & 0xFFFF;
  }

  public getDEAddress(): number {
    return ((this.registers.D << 8) | this.registers.E) & 0xFFFF;
  }

  // Register Pair Helpers
  public getRegisterPair(pair: 'BC' | 'DE' | 'HL' | 'SP' | 'PSW'): number {
    switch (pair) {
      case 'BC': return (this.registers.B << 8) | this.registers.C;
      case 'DE': return (this.registers.D << 8) | this.registers.E;
      case 'HL': return (this.registers.H << 8) | this.registers.L;
      case 'SP': return this.registers.SP;
      case 'PSW': {
        const flagByte =
          (this.flags.S ? 0x80 : 0) |
          (this.flags.Z ? 0x40 : 0) |
          (this.flags.AC ? 0x10 : 0) |
          (this.flags.P ? 0x04 : 0) |
          (this.flags.CY ? 0x01 : 0) | 0x02; // Bit 1 always 1 in 8085 PSW
        return (this.registers.A << 8) | flagByte;
      }
    }
  }

  public setRegisterPair(pair: 'BC' | 'DE' | 'HL' | 'SP' | 'PSW', val: number) {
    const high = (val >> 8) & 0xFF;
    const low = val & 0xFF;
    switch (pair) {
      case 'BC':
        this.registers.B = high;
        this.registers.C = low;
        break;
      case 'DE':
        this.registers.D = high;
        this.registers.E = low;
        break;
      case 'HL':
        this.registers.H = high;
        this.registers.L = low;
        break;
      case 'SP':
        this.registers.SP = val & 0xFFFF;
        break;
      case 'PSW':
        this.registers.A = high;
        this.flags.S = (low & 0x80) !== 0;
        this.flags.Z = (low & 0x40) !== 0;
        this.flags.AC = (low & 0x10) !== 0;
        this.flags.P = (low & 0x04) !== 0;
        this.flags.CY = (low & 0x01) !== 0;
        break;
    }
  }

  public getRegister(reg: string): number {
    switch (reg) {
      case 'A': return this.registers.A;
      case 'B': return this.registers.B;
      case 'C': return this.registers.C;
      case 'D': return this.registers.D;
      case 'E': return this.registers.E;
      case 'H': return this.registers.H;
      case 'L': return this.registers.L;
      case 'M': return this.readMemory(this.getHLAddress());
      default: return 0;
    }
  }

  public setRegister(reg: string, val: number) {
    const v = val & 0xFF;
    switch (reg) {
      case 'A': this.registers.A = v; break;
      case 'B': this.registers.B = v; break;
      case 'C': this.registers.C = v; break;
      case 'D': this.registers.D = v; break;
      case 'E': this.registers.E = v; break;
      case 'H': this.registers.H = v; break;
      case 'L': this.registers.L = v; break;
      case 'M': this.writeMemory(this.getHLAddress(), v); break;
    }
  }

  // Parity Calculation Helper (1 = Even parity)
  private calculateParity(val: number): boolean {
    let count = 0;
    for (let i = 0; i < 8; i++) {
      if ((val & (1 << i)) !== 0) count++;
    }
    return count % 2 === 0;
  }

  // Update Flags for 8-bit operations
  private updateFlags8(result: number, carry: boolean | null = null, auxCarry: boolean | null = null) {
    const res8 = result & 0xFF;
    this.flags.S = (res8 & 0x80) !== 0;
    this.flags.Z = res8 === 0;
    this.flags.P = this.calculateParity(res8);
    if (carry !== null) this.flags.CY = carry;
    if (auxCarry !== null) this.flags.AC = auxCarry;
  }

  // Push / Pop Stack
  private pushStack(val16: number) {
    this.registers.SP = (this.registers.SP - 1) & 0xFFFF;
    this.writeMemory(this.registers.SP, (val16 >> 8) & 0xFF); // High
    this.registers.SP = (this.registers.SP - 1) & 0xFFFF;
    this.writeMemory(this.registers.SP, val16 & 0xFF);        // Low
  }

  private popStack(): number {
    const low = this.readMemory(this.registers.SP);
    this.registers.SP = (this.registers.SP + 1) & 0xFFFF;
    const high = this.readMemory(this.registers.SP);
    this.registers.SP = (this.registers.SP + 1) & 0xFFFF;
    return (high << 8) | low;
  }

  // Single Step Execution
  public step(): { success: boolean; mnemonic: string; tStates: number; error?: string } {
    if (this.halted) {
      return { success: false, mnemonic: 'HLT', tStates: 0, error: 'CPU Halted' };
    }

    const currentPC = this.registers.PC;
    const opcode = this.readMemory(currentPC);

    // Track modified memory for stepBack
    const modifiedMem: number[] = [];

    // Decode and execute opcode
    let tStates = 4;
    let mnemonic = 'NOP';
    let category: keyof PerformanceMetrics['opcodeCategoryCounts'] = 'stackAndControl';
    let actionSummary = '';

    // Save history before modifying CPU state
    this.pushHistoryState(modifiedMem);

    // Increment PC initially by 1
    this.registers.PC = (currentPC + 1) & 0xFFFF;

    // Helper to fetch byte / word operands
    const fetchByte = (): number => {
      const b = this.readMemory(this.registers.PC);
      this.registers.PC = (this.registers.PC + 1) & 0xFFFF;
      return b;
    };

    const fetchWord = (): number => {
      const low = fetchByte();
      const high = fetchByte();
      return (high << 8) | low;
    };

    // Decode Opcode Group
    if (opcode === 0x00) { // NOP
      mnemonic = 'NOP';
      tStates = 4;
      category = 'stackAndControl';
      actionSummary = 'No Operation';
    } else if (opcode === 0x76) { // HLT
      mnemonic = 'HLT';
      tStates = 5;
      this.halted = true;
      category = 'stackAndControl';
      actionSummary = 'Eksekusi dihentikan (HALT)';
    }
    // MOV R1, R2
    else if ((opcode & 0xC0) === 0x40) {
      const dstIdx = (opcode >> 3) & 0x07;
      const srcIdx = opcode & 0x07;
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const dst = regs[dstIdx];
      const src = regs[srcIdx];

      mnemonic = `MOV ${dst}, ${src}`;
      category = 'dataTransfer';
      tStates = (dst === 'M' || src === 'M') ? 7 : 4;

      const val = this.getRegister(src);
      this.setRegister(dst, val);
      if (dst === 'M') modifiedMem.push(this.getHLAddress());
      actionSummary = `${dst} <= ${src} (0x${val.toString(16).toUpperCase().padStart(2, '0')})`;
    }
    // MVI R, data8
    else if ((opcode & 0xC7) === 0x06) {
      const rIdx = (opcode >> 3) & 0x07;
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[rIdx];
      const val = fetchByte();

      mnemonic = `MVI ${reg}, ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'dataTransfer';
      tStates = reg === 'M' ? 10 : 7;

      this.setRegister(reg, val);
      if (reg === 'M') modifiedMem.push(this.getHLAddress());
      actionSummary = `${reg} <= 0x${val.toString(16).toUpperCase().padStart(2, '0')}`;
    }
    // LXI RP, data16
    else if ((opcode & 0xCF) === 0x01) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'SP'> = ['BC', 'DE', 'HL', 'SP'];
      const pair = pairs[rpIdx];
      const val16 = fetchWord();

      mnemonic = `LXI ${pair}, ${val16.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'dataTransfer';
      tStates = 10;

      this.setRegisterPair(pair, val16);
      actionSummary = `${pair} <= 0x${val16.toString(16).toUpperCase().padStart(4, '0')}`;
    }
    // LDA addr16
    else if (opcode === 0x3A) {
      const addr = fetchWord();
      mnemonic = `LDA ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'dataTransfer';
      tStates = 13;

      this.registers.A = this.readMemory(addr);
      actionSummary = `A <= Mem[0x${addr.toString(16).toUpperCase()}] (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // STA addr16
    else if (opcode === 0x32) {
      const addr = fetchWord();
      mnemonic = `STA ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'dataTransfer';
      tStates = 13;

      this.writeMemory(addr, this.registers.A);
      modifiedMem.push(addr);
      actionSummary = `Mem[0x${addr.toString(16).toUpperCase()}] <= A (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // LHLD addr16
    else if (opcode === 0x2A) {
      const addr = fetchWord();
      mnemonic = `LHLD ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'dataTransfer';
      tStates = 16;

      this.registers.L = this.readMemory(addr);
      this.registers.H = this.readMemory((addr + 1) & 0xFFFF);
      actionSummary = `L <= Mem[0x${addr.toString(16)}], H <= Mem[0x${(addr + 1).toString(16)}]`;
    }
    // SHLD addr16
    else if (opcode === 0x22) {
      const addr = fetchWord();
      mnemonic = `SHLD ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'dataTransfer';
      tStates = 16;

      this.writeMemory(addr, this.registers.L);
      this.writeMemory((addr + 1) & 0xFFFF, this.registers.H);
      modifiedMem.push(addr, (addr + 1) & 0xFFFF);
      actionSummary = `Mem[0x${addr.toString(16)}] <= L, Mem[0x${(addr + 1).toString(16)}] <= H`;
    }
    // LDAX B/D
    else if (opcode === 0x0A || opcode === 0x1A) {
      const pair = opcode === 0x0A ? 'BC' : 'DE';
      const addr = pair === 'BC' ? this.getBCAddress() : this.getDEAddress();
      mnemonic = `LDAX ${pair}`;
      category = 'dataTransfer';
      tStates = 7;

      this.registers.A = this.readMemory(addr);
      actionSummary = `A <= Mem[${pair}] (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // STAX B/D
    else if (opcode === 0x02 || opcode === 0x12) {
      const pair = opcode === 0x02 ? 'BC' : 'DE';
      const addr = pair === 'BC' ? this.getBCAddress() : this.getDEAddress();
      mnemonic = `STAX ${pair}`;
      category = 'dataTransfer';
      tStates = 7;

      this.writeMemory(addr, this.registers.A);
      modifiedMem.push(addr);
      actionSummary = `Mem[${pair}] <= A (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // XCHG
    else if (opcode === 0xEB) {
      mnemonic = 'XCHG';
      category = 'dataTransfer';
      tStates = 4;

      const tempH = this.registers.H;
      const tempL = this.registers.L;
      this.registers.H = this.registers.D;
      this.registers.L = this.registers.E;
      this.registers.D = tempH;
      this.registers.E = tempL;
      actionSummary = 'Tukar isi DE dan HL';
    }
    // ADD R/M
    else if ((opcode & 0xF8) === 0x80) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `ADD ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 7 : 4;

      const operand = this.getRegister(reg);
      const sum = this.registers.A + operand;
      const auxCarry = ((this.registers.A & 0x0F) + (operand & 0x0F)) > 0x0F;
      this.registers.A = sum & 0xFF;
      this.updateFlags8(this.registers.A, sum > 0xFF, auxCarry);
      actionSummary = `A <= A + ${reg} (Hasil: 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ADI data8
    else if (opcode === 0xC6) {
      const val = fetchByte();
      mnemonic = `ADI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'arithmetic';
      tStates = 7;

      const sum = this.registers.A + val;
      const auxCarry = ((this.registers.A & 0x0F) + (val & 0x0F)) > 0x0F;
      this.registers.A = sum & 0xFF;
      this.updateFlags8(this.registers.A, sum > 0xFF, auxCarry);
      actionSummary = `A <= A + 0x${val.toString(16)} (Hasil: 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ADC R/M
    else if ((opcode & 0xF8) === 0x88) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `ADC ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 7 : 4;

      const carryVal = this.flags.CY ? 1 : 0;
      const operand = this.getRegister(reg);
      const sum = this.registers.A + operand + carryVal;
      const auxCarry = ((this.registers.A & 0x0F) + (operand & 0x0F) + carryVal) > 0x0F;
      this.registers.A = sum & 0xFF;
      this.updateFlags8(this.registers.A, sum > 0xFF, auxCarry);
      actionSummary = `A <= A + ${reg} + CY (Hasil: 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ACI data8
    else if (opcode === 0xCE) {
      const val = fetchByte();
      mnemonic = `ACI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'arithmetic';
      tStates = 7;

      const carryVal = this.flags.CY ? 1 : 0;
      const sum = this.registers.A + val + carryVal;
      const auxCarry = ((this.registers.A & 0x0F) + (val & 0x0F) + carryVal) > 0x0F;
      this.registers.A = sum & 0xFF;
      this.updateFlags8(this.registers.A, sum > 0xFF, auxCarry);
      actionSummary = `A <= A + 0x${val.toString(16)} + CY`;
    }
    // SUB R/M
    else if ((opcode & 0xF8) === 0x90) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `SUB ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 7 : 4;

      const operand = this.getRegister(reg);
      const diff = this.registers.A - operand;
      const auxCarry = (this.registers.A & 0x0F) < (operand & 0x0F);
      this.registers.A = diff & 0xFF;
      this.updateFlags8(this.registers.A, diff < 0, auxCarry);
      actionSummary = `A <= A - ${reg} (Hasil: 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // SUI data8
    else if (opcode === 0xD6) {
      const val = fetchByte();
      mnemonic = `SUI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'arithmetic';
      tStates = 7;

      const diff = this.registers.A - val;
      const auxCarry = (this.registers.A & 0x0F) < (val & 0x0F);
      this.registers.A = diff & 0xFF;
      this.updateFlags8(this.registers.A, diff < 0, auxCarry);
      actionSummary = `A <= A - 0x${val.toString(16)} (Hasil: 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // SBB R/M
    else if ((opcode & 0xF8) === 0x98) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `SBB ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 7 : 4;

      const carryVal = this.flags.CY ? 1 : 0;
      const operand = this.getRegister(reg);
      const diff = this.registers.A - operand - carryVal;
      const auxCarry = (this.registers.A & 0x0F) < ((operand & 0x0F) + carryVal);
      this.registers.A = diff & 0xFF;
      this.updateFlags8(this.registers.A, diff < 0, auxCarry);
      actionSummary = `A <= A - ${reg} - CY`;
    }
    // SBI data8
    else if (opcode === 0xDE) {
      const val = fetchByte();
      mnemonic = `SBI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'arithmetic';
      tStates = 7;

      const carryVal = this.flags.CY ? 1 : 0;
      const diff = this.registers.A - val - carryVal;
      const auxCarry = (this.registers.A & 0x0F) < ((val & 0x0F) + carryVal);
      this.registers.A = diff & 0xFF;
      this.updateFlags8(this.registers.A, diff < 0, auxCarry);
      actionSummary = `A <= A - 0x${val.toString(16)} - CY`;
    }
    // INR R/M
    else if ((opcode & 0xC7) === 0x04) {
      const rIdx = (opcode >> 3) & 0x07;
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[rIdx];

      mnemonic = `INR ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 10 : 4;

      const val = this.getRegister(reg);
      const res = (val + 1) & 0xFF;
      const auxCarry = ((val & 0x0F) + 1) > 0x0F;
      this.setRegister(reg, res);
      if (reg === 'M') modifiedMem.push(this.getHLAddress());
      this.updateFlags8(res, null, auxCarry); // INR does not affect Carry Flag
      actionSummary = `${reg} <= ${reg} + 1 (Hasil: 0x${res.toString(16).toUpperCase()})`;
    }
    // DCR R/M
    else if ((opcode & 0xC7) === 0x05) {
      const rIdx = (opcode >> 3) & 0x07;
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[rIdx];

      mnemonic = `DCR ${reg}`;
      category = 'arithmetic';
      tStates = reg === 'M' ? 10 : 4;

      const val = this.getRegister(reg);
      const res = (val - 1) & 0xFF;
      const auxCarry = (val & 0x0F) < 1;
      this.setRegister(reg, res);
      if (reg === 'M') modifiedMem.push(this.getHLAddress());
      this.updateFlags8(res, null, auxCarry); // DCR does not affect Carry Flag
      actionSummary = `${reg} <= ${reg} - 1 (Hasil: 0x${res.toString(16).toUpperCase()})`;
    }
    // INX RP
    else if ((opcode & 0xCF) === 0x03) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'SP'> = ['BC', 'DE', 'HL', 'SP'];
      const pair = pairs[rpIdx];

      mnemonic = `INX ${pair}`;
      category = 'arithmetic';
      tStates = 6;

      const val = (this.getRegisterPair(pair) + 1) & 0xFFFF;
      this.setRegisterPair(pair, val);
      actionSummary = `${pair} <= ${pair} + 1 (0x${val.toString(16).toUpperCase()})`;
    }
    // DCX RP
    else if ((opcode & 0xCF) === 0x0B) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'SP'> = ['BC', 'DE', 'HL', 'SP'];
      const pair = pairs[rpIdx];

      mnemonic = `DCX ${pair}`;
      category = 'arithmetic';
      tStates = 6;

      const val = (this.getRegisterPair(pair) - 1) & 0xFFFF;
      this.setRegisterPair(pair, val);
      actionSummary = `${pair} <= ${pair} - 1 (0x${val.toString(16).toUpperCase()})`;
    }
    // DAD RP
    else if ((opcode & 0xCF) === 0x09) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'SP'> = ['BC', 'DE', 'HL', 'SP'];
      const pair = pairs[rpIdx];

      mnemonic = `DAD ${pair}`;
      category = 'arithmetic';
      tStates = 10;

      const hlVal = this.getRegisterPair('HL');
      const rpVal = this.getRegisterPair(pair);
      const sum = hlVal + rpVal;
      this.setRegisterPair('HL', sum & 0xFFFF);
      this.flags.CY = sum > 0xFFFF;
      actionSummary = `HL <= HL + ${pair} (0x${(sum & 0xFFFF).toString(16).toUpperCase()})`;
    }
    // DAA (Decimal Adjust Accumulator)
    else if (opcode === 0x27) {
      mnemonic = 'DAA';
      category = 'arithmetic';
      tStates = 4;

      let val = this.registers.A;
      let cy = this.flags.CY;
      let ac = this.flags.AC;

      if ((val & 0x0F) > 9 || ac) {
        val += 6;
        ac = true;
      }
      if ((val & 0xF0) > 0x90 || cy || (val > 0x99)) {
        val += 0x60;
        cy = true;
      }

      this.registers.A = val & 0xFF;
      this.updateFlags8(this.registers.A, cy, ac);
      actionSummary = `Penyesuaian BCD Accumulator (A = 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ANA R/M
    else if ((opcode & 0xF8) === 0xA0) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `ANA ${reg}`;
      category = 'logical';
      tStates = reg === 'M' ? 7 : 4;

      const val = this.getRegister(reg);
      this.registers.A = (this.registers.A & val) & 0xFF;
      this.updateFlags8(this.registers.A, false, true); // 8085 set AC=1 for ANA
      actionSummary = `A <= A AND ${reg} (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ANI data8
    else if (opcode === 0xE6) {
      const val = fetchByte();
      mnemonic = `ANI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'logical';
      tStates = 7;

      this.registers.A = (this.registers.A & val) & 0xFF;
      this.updateFlags8(this.registers.A, false, true);
      actionSummary = `A <= A AND 0x${val.toString(16)} (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ORA R/M
    else if ((opcode & 0xF8) === 0xB0) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `ORA ${reg}`;
      category = 'logical';
      tStates = reg === 'M' ? 7 : 4;

      const val = this.getRegister(reg);
      this.registers.A = (this.registers.A | val) & 0xFF;
      this.updateFlags8(this.registers.A, false, false);
      actionSummary = `A <= A OR ${reg} (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // ORI data8
    else if (opcode === 0xF6) {
      const val = fetchByte();
      mnemonic = `ORI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'logical';
      tStates = 7;

      this.registers.A = (this.registers.A | val) & 0xFF;
      this.updateFlags8(this.registers.A, false, false);
      actionSummary = `A <= A OR 0x${val.toString(16)}`;
    }
    // XRA R/M
    else if ((opcode & 0xF8) === 0xA8) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `XRA ${reg}`;
      category = 'logical';
      tStates = reg === 'M' ? 7 : 4;

      const val = this.getRegister(reg);
      this.registers.A = (this.registers.A ^ val) & 0xFF;
      this.updateFlags8(this.registers.A, false, false);
      actionSummary = `A <= A XOR ${reg} (0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // XRI data8
    else if (opcode === 0xEE) {
      const val = fetchByte();
      mnemonic = `XRI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'logical';
      tStates = 7;

      this.registers.A = (this.registers.A ^ val) & 0xFF;
      this.updateFlags8(this.registers.A, false, false);
      actionSummary = `A <= A XOR 0x${val.toString(16)}`;
    }
    // CMP R/M
    else if ((opcode & 0xF8) === 0xB8) {
      const regs = ['B', 'C', 'D', 'E', 'H', 'L', 'M', 'A'];
      const reg = regs[opcode & 0x07];
      mnemonic = `CMP ${reg}`;
      category = 'logical';
      tStates = reg === 'M' ? 7 : 4;

      const val = this.getRegister(reg);
      const diff = this.registers.A - val;
      const auxCarry = (this.registers.A & 0x0F) < (val & 0x0F);
      this.updateFlags8(diff & 0xFF, diff < 0, auxCarry);
      actionSummary = `Bandingkan A (0x${this.registers.A.toString(16)}) dengan ${reg} (0x${val.toString(16)})`;
    }
    // CPI data8
    else if (opcode === 0xFE) {
      const val = fetchByte();
      mnemonic = `CPI ${val.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'logical';
      tStates = 7;

      const diff = this.registers.A - val;
      const auxCarry = (this.registers.A & 0x0F) < (val & 0x0F);
      this.updateFlags8(diff & 0xFF, diff < 0, auxCarry);
      actionSummary = `Bandingkan A dengan 0x${val.toString(16)}`;
    }
    // RLC
    else if (opcode === 0x07) {
      mnemonic = 'RLC';
      category = 'logical';
      tStates = 4;

      const bit7 = (this.registers.A & 0x80) !== 0;
      this.registers.A = ((this.registers.A << 1) | (bit7 ? 1 : 0)) & 0xFF;
      this.flags.CY = bit7;
      actionSummary = `Rotate Accumulator Left (A = 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // RRC
    else if (opcode === 0x0F) {
      mnemonic = 'RRC';
      category = 'logical';
      tStates = 4;

      const bit0 = (this.registers.A & 0x01) !== 0;
      this.registers.A = ((this.registers.A >> 1) | (bit0 ? 0x80 : 0)) & 0xFF;
      this.flags.CY = bit0;
      actionSummary = `Rotate Accumulator Right (A = 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // RAL
    else if (opcode === 0x17) {
      mnemonic = 'RAL';
      category = 'logical';
      tStates = 4;

      const oldCy = this.flags.CY ? 1 : 0;
      const bit7 = (this.registers.A & 0x80) !== 0;
      this.registers.A = ((this.registers.A << 1) | oldCy) & 0xFF;
      this.flags.CY = bit7;
      actionSummary = 'Rotate Accumulator Left melalui Carry';
    }
    // RAR
    else if (opcode === 0x1F) {
      mnemonic = 'RAR';
      category = 'logical';
      tStates = 4;

      const oldCy = this.flags.CY ? 0x80 : 0;
      const bit0 = (this.registers.A & 0x01) !== 0;
      this.registers.A = ((this.registers.A >> 1) | oldCy) & 0xFF;
      this.flags.CY = bit0;
      actionSummary = 'Rotate Accumulator Right melalui Carry';
    }
    // CMA
    else if (opcode === 0x2F) {
      mnemonic = 'CMA';
      category = 'logical';
      tStates = 4;

      this.registers.A = (~this.registers.A) & 0xFF;
      actionSummary = `Komplemen A (A = 0x${this.registers.A.toString(16).toUpperCase()})`;
    }
    // CMC
    else if (opcode === 0x3F) {
      mnemonic = 'CMC';
      category = 'logical';
      tStates = 4;

      this.flags.CY = !this.flags.CY;
      actionSummary = `Balikkan Carry Flag (CY = ${this.flags.CY ? 1 : 0})`;
    }
    // STC
    else if (opcode === 0x37) {
      mnemonic = 'STC';
      category = 'logical';
      tStates = 4;

      this.flags.CY = true;
      actionSummary = 'Set Carry Flag (CY = 1)';
    }
    // JMP addr16
    else if (opcode === 0xC3) {
      const addr = fetchWord();
      mnemonic = `JMP ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'branching';
      tStates = 10;

      this.registers.PC = addr;
      actionSummary = `Lompat ke 0x${addr.toString(16).toUpperCase()}`;
    }
    // Conditional Jumps: JNZ, JZ, JNC, JC, JPO, JPE, JP, JM
    else if ([0xC2, 0xCA, 0xD2, 0xDA, 0xE2, 0xEA, 0xF2, 0xFA].includes(opcode)) {
      const addr = fetchWord();
      const jumpConds: Record<number, { name: string; cond: boolean }> = {
        0xC2: { name: 'JNZ', cond: !this.flags.Z },
        0xCA: { name: 'JZ', cond: this.flags.Z },
        0xD2: { name: 'JNC', cond: !this.flags.CY },
        0xDA: { name: 'JC', cond: this.flags.CY },
        0xE2: { name: 'JPO', cond: !this.flags.P },
        0xEA: { name: 'JPE', cond: this.flags.P },
        0xF2: { name: 'JP', cond: !this.flags.S },
        0xFA: { name: 'JM', cond: this.flags.S }
      };

      const info = jumpConds[opcode];
      mnemonic = `${info.name} ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'branching';

      if (info.cond) {
        this.registers.PC = addr;
        tStates = 10;
        actionSummary = `Syarat (${info.name}) terpenuhi: Lompat ke 0x${addr.toString(16).toUpperCase()}`;
      } else {
        tStates = 7;
        actionSummary = `Syarat (${info.name}) tidak terpenuhi: Lanjut eksekusi`;
      }
    }
    // CALL addr16
    else if (opcode === 0xCD) {
      const addr = fetchWord();
      mnemonic = `CALL ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'branching';
      tStates = 18;

      this.pushStack(this.registers.PC);
      this.registers.PC = addr;
      actionSummary = `Panggil Subroutine di 0x${addr.toString(16).toUpperCase()} (Simpan PC ke Stack)`;
    }
    // Conditional Calls
    else if ([0xC4, 0xCC, 0xD4, 0xDC, 0xE4, 0xEC, 0xF4, 0xFC].includes(opcode)) {
      const addr = fetchWord();
      const callConds: Record<number, { name: string; cond: boolean }> = {
        0xC4: { name: 'CNZ', cond: !this.flags.Z },
        0xCC: { name: 'CZ', cond: this.flags.Z },
        0xD4: { name: 'CNC', cond: !this.flags.CY },
        0xDC: { name: 'CC', cond: this.flags.CY },
        0xE4: { name: 'CPO', cond: !this.flags.P },
        0xEC: { name: 'CPE', cond: this.flags.P },
        0xF4: { name: 'CP', cond: !this.flags.S },
        0xFC: { name: 'CM', cond: this.flags.S }
      };
      const info = callConds[opcode];
      mnemonic = `${info.name} ${addr.toString(16).toUpperCase().padStart(4, '0')}H`;
      category = 'branching';

      if (info.cond) {
        this.pushStack(this.registers.PC);
        this.registers.PC = addr;
        tStates = 18;
        actionSummary = `Call Syarat (${info.name}) terpenuhi: Panggil Subroutine 0x${addr.toString(16)}`;
      } else {
        tStates = 9;
        actionSummary = `Call Syarat (${info.name}) tidak terpenuhi`;
      }
    }
    // RET
    else if (opcode === 0xC9) {
      mnemonic = 'RET';
      category = 'branching';
      tStates = 10;

      const retAddr = this.popStack();
      this.registers.PC = retAddr;
      actionSummary = `Kembali dari Subroutine ke 0x${retAddr.toString(16).toUpperCase()}`;
    }
    // Conditional Returns
    else if ([0xC0, 0xC8, 0xD0, 0xD8, 0xE0, 0xE8, 0xF0, 0xF8].includes(opcode)) {
      const retConds: Record<number, { name: string; cond: boolean }> = {
        0xC0: { name: 'RNZ', cond: !this.flags.Z },
        0xC8: { name: 'RZ', cond: this.flags.Z },
        0xD0: { name: 'RNC', cond: !this.flags.CY },
        0xD8: { name: 'RC', cond: this.flags.CY },
        0xE0: { name: 'RPO', cond: !this.flags.P },
        0xE8: { name: 'RPE', cond: this.flags.P },
        0xF0: { name: 'RP', cond: !this.flags.S },
        0xF8: { name: 'RM', cond: this.flags.S }
      };
      const info = retConds[opcode];
      mnemonic = info.name;
      category = 'branching';

      if (info.cond) {
        const retAddr = this.popStack();
        this.registers.PC = retAddr;
        tStates = 12;
        actionSummary = `Return Syarat (${info.name}) terpenuhi: Kembali ke 0x${retAddr.toString(16)}`;
      } else {
        tStates = 6;
        actionSummary = `Return Syarat (${info.name}) tidak terpenuhi`;
      }
    }
    // PUSH RP
    else if ((opcode & 0xCF) === 0xC5) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'PSW'> = ['BC', 'DE', 'HL', 'PSW'];
      const pair = pairs[rpIdx];

      mnemonic = `PUSH ${pair}`;
      category = 'stackAndControl';
      tStates = 12;

      const val16 = this.getRegisterPair(pair);
      this.pushStack(val16);
      actionSummary = `Simpan ${pair} (0x${val16.toString(16).toUpperCase()}) ke dalam Stack`;
    }
    // POP RP
    else if ((opcode & 0xCF) === 0xC1) {
      const rpIdx = (opcode >> 4) & 0x03;
      const pairs: Array<'BC' | 'DE' | 'HL' | 'PSW'> = ['BC', 'DE', 'HL', 'PSW'];
      const pair = pairs[rpIdx];

      mnemonic = `POP ${pair}`;
      category = 'stackAndControl';
      tStates = 10;

      const val16 = this.popStack();
      this.setRegisterPair(pair, val16);
      actionSummary = `Ambil nilai 0x${val16.toString(16).toUpperCase()} dari Stack ke ${pair}`;
    }
    // XTHL
    else if (opcode === 0xE3) {
      mnemonic = 'XTHL';
      category = 'stackAndControl';
      tStates = 16;

      const spVal = this.readMemory(this.registers.SP) | (this.readMemory((this.registers.SP + 1) & 0xFFFF) << 8);
      const hlVal = this.getRegisterPair('HL');
      this.writeMemory(this.registers.SP, hlVal & 0xFF);
      this.writeMemory((this.registers.SP + 1) & 0xFFFF, (hlVal >> 8) & 0xFF);
      this.setRegisterPair('HL', spVal);
      actionSummary = 'Tukar puncaknya Stack dengan HL';
    }
    // SPHL
    else if (opcode === 0xF9) {
      mnemonic = 'SPHL';
      category = 'stackAndControl';
      tStates = 6;

      this.registers.SP = this.getRegisterPair('HL');
      actionSummary = `SP <= HL (0x${this.registers.SP.toString(16).toUpperCase()})`;
    }
    // IN port8
    else if (opcode === 0xDB) {
      const port = fetchByte();
      mnemonic = `IN ${port.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'stackAndControl';
      tStates = 10;

      this.ioReads++;
      this.registers.A = this.ioPorts[port & 0xFF];
      actionSummary = `A <= I/O Port 0x${port.toString(16)} (0x${this.registers.A.toString(16)})`;
    }
    // OUT port8
    else if (opcode === 0xD3) {
      const port = fetchByte();
      mnemonic = `OUT ${port.toString(16).toUpperCase().padStart(2, '0')}H`;
      category = 'stackAndControl';
      tStates = 10;

      this.ioWrites++;
      this.ioPorts[port & 0xFF] = this.registers.A;
      actionSummary = `I/O Port 0x${port.toString(16)} <= A (0x${this.registers.A.toString(16)})`;
    } else {
      mnemonic = `DB 0x${opcode.toString(16).toUpperCase()}`;
      tStates = 4;
      actionSummary = `Unknown Opcode 0x${opcode.toString(16)}`;
    }

    // Accumulate metrics
    this.totalTStates += tStates;
    this.totalInstructionsExecuted++;
    this.opcodeCategoryCounts[category]++;

    // Instruction byte count calculation
    const bytesLen = this.registers.PC >= currentPC ? (this.registers.PC - currentPC) : 1;
    const bytesHex = Array.from(this.memory.slice(currentPC, currentPC + bytesLen))
      .map(b => b.toString(16).toUpperCase().padStart(2, '0'))
      .join(' ');

    const logItem: ExecutionLog = {
      id: this.executionLogs.length + 1,
      step: this.totalInstructionsExecuted,
      pc: currentPC,
      mnemonic,
      bytesHex,
      registers: { ...this.registers },
      flags: { ...this.flags },
      tStates,
      cumulativeTStates: this.totalTStates,
      timestamp: Date.now(),
      actionSummary
    };
    this.executionLogs.push(logItem);

    return { success: true, mnemonic, tStates };
  }

  // Calculate CPI and Metrics
  public getPerformanceMetrics(clockFreqMHz = 3.072): PerformanceMetrics {
    const totalInst = this.totalInstructionsExecuted || 1;
    const cpi = Number((this.totalTStates / totalInst).toFixed(2));
    const estMicrosec = Number(((this.totalTStates / (clockFreqMHz * 1000000)) * 1000000).toFixed(2));

    const execHist = this.executionLogs.slice(-20).map(l => ({
      step: l.step,
      pc: l.pc,
      mnemonic: l.mnemonic,
      tStates: l.tStates,
      cumulativeTStates: l.cumulativeTStates,
      aReg: l.registers.A
    }));

    return {
      totalInstructionsExecuted: this.totalInstructionsExecuted,
      totalTStates: this.totalTStates,
      clockFrequencyMHz: clockFreqMHz,
      estimatedExecutionTimeMicroseconds: estMicrosec,
      cpi,
      memoryReads: this.memoryReads,
      memoryWrites: this.memoryWrites,
      ioReads: this.ioReads,
      ioWrites: this.ioWrites,
      opcodeCategoryCounts: { ...this.opcodeCategoryCounts },
      executionHistory: execHist
    };
  }
}
