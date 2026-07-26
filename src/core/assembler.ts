/**
 * 8085 Assembly Language Assembler
 * Parses 8085 Mnemonic code, handles Labels, ORG, DB, DW, EQU, and generates 8085 Machine Code
 */

import { AssembledLine, AssemblyResult, AssemblyError } from '../types/8085';

// Map register names to opcode bit patterns
const REG_CODES: Record<string, number> = {
  'B': 0, 'C': 1, 'D': 2, 'E': 3, 'H': 4, 'L': 5, 'M': 6, 'A': 7
};

const REG_PAIR_CODES: Record<string, number> = {
  'B': 0, 'BC': 0,
  'D': 1, 'DE': 1,
  'H': 2, 'HL': 2,
  'SP': 3,
  'PSW': 3
};

// Parse number string in formats: 20H, 20h, 0x20, 32, 10000000B, 37O
export function parseNumber(numStr: string, symbolTable: Map<string, number> = new Map()): number | null {
  if (!numStr) return null;
  const clean = numStr.trim().toUpperCase();

  // Check symbol table
  if (symbolTable.has(clean)) {
    return symbolTable.get(clean)!;
  }

  // Hexadecimal: 20H or 0X20 or #20
  if (clean.endsWith('H')) {
    const val = parseInt(clean.slice(0, -1), 16);
    return isNaN(val) ? null : val;
  }
  if (clean.startsWith('0X')) {
    const val = parseInt(clean.slice(2), 16);
    return isNaN(val) ? null : val;
  }

  // Binary: 10101010B
  if (clean.endsWith('B') && /^[01]+B$/.test(clean)) {
    const val = parseInt(clean.slice(0, -1), 2);
    return isNaN(val) ? null : val;
  }

  // Octal: 77O
  if (clean.endsWith('O') || clean.endsWith('Q')) {
    const val = parseInt(clean.slice(0, -1), 8);
    return isNaN(val) ? null : val;
  }

  // Decimal
  const decVal = parseInt(clean, 10);
  if (!isNaN(decVal)) return decVal;

  return null;
}

export function assemble8085(sourceCode: string, defaultOrigin = 0x2000): AssemblyResult {
  const lines = sourceCode.split('\n');
  const errors: AssemblyError[] = [];
  const symbolTable = new Map<string, number>();
  const assembledLines: AssembledLine[] = [];
  const codeMap = new Map<number, AssembledLine>();
  const lineToAddressMap = new Map<number, number>();
  const addressToLineMap = new Map<number, number>();
  const binaryMemory = new Uint8Array(65536);

  let currentAddress = defaultOrigin;
  let startAddress = defaultOrigin;
  let isFirstOrigin = true;

  // PASS 1: Calculate addresses & build symbol table
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    let rawLine = lines[lineIdx].trim();
    // Remove comments
    const commentIdx = rawLine.indexOf(';');
    let comment = '';
    if (commentIdx !== -1) {
      comment = rawLine.substring(commentIdx + 1).trim();
      rawLine = rawLine.substring(0, commentIdx).trim();
    }

    if (!rawLine) continue;

    // Check for label definition e.g. "START:" or "LOOP: MOV A, B"
    let label = '';
    if (rawLine.includes(':')) {
      const parts = rawLine.split(':');
      label = parts[0].trim().toUpperCase();
      rawLine = parts.slice(1).join(':').trim();

      if (label) {
        if (symbolTable.has(label)) {
          errors.push({ line: lineIdx + 1, message: `Label ganda terdeteksi: '${label}'`, text: lines[lineIdx] });
        } else {
          symbolTable.set(label, currentAddress);
        }
      }
    }

    if (!rawLine) continue;

    // Split into opcode and operands
    const tokens = rawLine.split(/\s+/);
    const mnemonic = tokens[0].toUpperCase();
    const restStr = rawLine.substring(mnemonic.length).trim();
    const operands = restStr ? restStr.split(',').map(s => s.trim()) : [];

    // Directives handling
    if (mnemonic === 'ORG') {
      const addr = parseNumber(operands[0]);
      if (addr !== null && addr >= 0 && addr <= 0xFFFF) {
        currentAddress = addr;
        if (isFirstOrigin) {
          startAddress = currentAddress;
          isFirstOrigin = false;
        }
      } else {
        errors.push({ line: lineIdx + 1, message: `Alamat ORG tidak valid: '${operands[0]}'`, text: lines[lineIdx] });
      }
      continue;
    }

    if (mnemonic === 'EQU') {
      if (label && operands.length > 0) {
        const val = parseNumber(operands[0]);
        if (val !== null) {
          symbolTable.set(label, val & 0xFFFF);
        }
      }
      continue;
    }

    if (mnemonic === 'DB') {
      // Data Byte (8-bit)
      const count = Math.max(1, operands.length);
      currentAddress += count;
      continue;
    }

    if (mnemonic === 'DW') {
      // Data Word (16-bit)
      const count = Math.max(1, operands.length) * 2;
      currentAddress += count;
      continue;
    }

    // Estimate byte length for instruction
    const byteSize = getInstructionLength(mnemonic, operands);
    if (byteSize > 0) {
      currentAddress += byteSize;
    }
  }

  // PASS 2: Assemble machine code with full symbol table
  currentAddress = startAddress;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    let rawLine = lines[lineIdx].trim();
    const commentIdx = rawLine.indexOf(';');
    let comment = '';
    if (commentIdx !== -1) {
      comment = rawLine.substring(commentIdx + 1).trim();
      rawLine = rawLine.substring(0, commentIdx).trim();
    }

    if (!rawLine) continue;

    // Handle label
    let label = '';
    if (rawLine.includes(':')) {
      const parts = rawLine.split(':');
      label = parts[0].trim().toUpperCase();
      rawLine = parts.slice(1).join(':').trim();
    }

    if (!rawLine) continue;

    const tokens = rawLine.split(/\s+/);
    const mnemonic = tokens[0].toUpperCase();
    const restStr = rawLine.substring(mnemonic.length).trim();
    const operands = restStr ? restStr.split(',').map(s => s.trim()) : [];

    if (mnemonic === 'ORG') {
      const addr = parseNumber(operands[0], symbolTable);
      if (addr !== null) currentAddress = addr;
      continue;
    }

    if (mnemonic === 'EQU') continue;

    if (mnemonic === 'DB') {
      const bytes: number[] = [];
      for (const op of operands) {
        const val = parseNumber(op, symbolTable);
        if (val !== null) {
          bytes.push(val & 0xFF);
        } else {
          // Check for string "A" or 'A'
          if ((op.startsWith('"') && op.endsWith('"')) || (op.startsWith("'") && op.endsWith("'"))) {
            const strVal = op.slice(1, -1);
            for (let i = 0; i < strVal.length; i++) {
              bytes.push(strVal.charCodeAt(i));
            }
          } else {
            errors.push({ line: lineIdx + 1, message: `Nilai DB tidak valid: ${op}`, text: lines[lineIdx] });
            bytes.push(0);
          }
        }
      }
      const addr = currentAddress;
      bytes.forEach((b, idx) => {
        binaryMemory[addr + idx] = b;
      });
      const assembled: AssembledLine = {
        lineNumber: lineIdx + 1,
        address: addr,
        bytes,
        mnemonic: `DB ${operands.join(', ')}`,
        originalText: lines[lineIdx],
        label,
        tStates: 0,
        comment
      };
      assembledLines.push(assembled);
      codeMap.set(addr, assembled);
      lineToAddressMap.set(lineIdx + 1, addr);
      addressToLineMap.set(addr, lineIdx + 1);
      currentAddress += bytes.length;
      continue;
    }

    if (mnemonic === 'DW') {
      const bytes: number[] = [];
      for (const op of operands) {
        const val = parseNumber(op, symbolTable);
        if (val !== null) {
          bytes.push(val & 0xFF);        // LSB first (Little Endian)
          bytes.push((val >> 8) & 0xFF); // MSB
        } else {
          errors.push({ line: lineIdx + 1, message: `Nilai DW tidak valid: ${op}`, text: lines[lineIdx] });
          bytes.push(0, 0);
        }
      }
      const addr = currentAddress;
      bytes.forEach((b, idx) => {
        binaryMemory[addr + idx] = b;
      });
      const assembled: AssembledLine = {
        lineNumber: lineIdx + 1,
        address: addr,
        bytes,
        mnemonic: `DW ${operands.join(', ')}`,
        originalText: lines[lineIdx],
        label,
        tStates: 0,
        comment
      };
      assembledLines.push(assembled);
      codeMap.set(addr, assembled);
      lineToAddressMap.set(lineIdx + 1, addr);
      addressToLineMap.set(addr, lineIdx + 1);
      currentAddress += bytes.length;
      continue;
    }

    // Translate Opcode
    const encodeRes = encodeInstruction(mnemonic, operands, symbolTable);
    if (encodeRes.error) {
      errors.push({ line: lineIdx + 1, message: encodeRes.error, text: lines[lineIdx] });
      continue;
    }

    const addr = currentAddress;
    encodeRes.bytes.forEach((b, idx) => {
      binaryMemory[addr + idx] = b;
    });

    const assembled: AssembledLine = {
      lineNumber: lineIdx + 1,
      address: addr,
      bytes: encodeRes.bytes,
      mnemonic: `${mnemonic} ${operands.join(', ')}`.trim(),
      originalText: lines[lineIdx],
      label,
      tStates: encodeRes.tStates,
      comment
    };

    assembledLines.push(assembled);
    codeMap.set(addr, assembled);
    lineToAddressMap.set(lineIdx + 1, addr);
    addressToLineMap.set(addr, lineIdx + 1);

    currentAddress += encodeRes.bytes.length;
  }

  return {
    success: errors.length === 0,
    codeMap,
    lineToAddressMap,
    addressToLineMap,
    symbolTable,
    binaryOutput: binaryMemory,
    startAddress,
    errors,
    assembledLines
  };
}

function getInstructionLength(mnemonic: string, operands: string[]): number {
  const m = mnemonic.toUpperCase();

  if (['NOP', 'RLC', 'RRC', 'RAL', 'RAR', 'CMA', 'CMC', 'STC', 'DAA', 'HLT', 'EI', 'DI', 'RET', 'RC', 'RNC', 'RZ', 'RNZ', 'RP', 'RM', 'RPE', 'RPO', 'XCHG', 'XTHL', 'SPHL'].includes(m)) return 1;
  if (['MOV', 'ADD', 'ADC', 'SUB', 'SBB', 'ANA', 'XRA', 'ORA', 'CMP', 'INR', 'DCR', 'INX', 'DCX', 'DAD', 'PUSH', 'POP', 'LDAX', 'STAX'].includes(m)) return 1;

  if (['MVI', 'ADI', 'ACI', 'SUI', 'SBI', 'ANI', 'XRI', 'ORI', 'CPI', 'IN', 'OUT'].includes(m)) return 2;

  if (['LXI', 'LDA', 'STA', 'LHLD', 'SHLD', 'JMP', 'JC', 'JNC', 'JZ', 'JNZ', 'JP', 'JM', 'JPE', 'JPO', 'CALL', 'CC', 'CNC', 'CZ', 'CNZ', 'CP', 'CM', 'CPE', 'CPO'].includes(m)) return 3;

  return 1;
}

interface EncodingOutput {
  bytes: number[];
  tStates: number;
  error?: string;
}

function encodeInstruction(mnemonic: string, operands: string[], symbolTable: Map<string, number>): EncodingOutput {
  const m = mnemonic.toUpperCase();
  const op1 = operands[0] ? operands[0].toUpperCase() : '';
  const op2 = operands[1] ? operands[1].toUpperCase() : '';

  // 1. MOV R1, R2 / MOV R, M / MOV M, R
  if (m === 'MOV') {
    if (REG_CODES[op1] === undefined || REG_CODES[op2] === undefined) {
      return { bytes: [], tStates: 0, error: `Register tidak valid untuk MOV: '${op1}', '${op2}'` };
    }
    if (op1 === 'M' && op2 === 'M') {
      return { bytes: [], tStates: 0, error: `MOV M, M tidak diperbolehkan dalam 8085` };
    }
    const opcode = 0x40 | (REG_CODES[op1] << 3) | REG_CODES[op2];
    const tStates = (op1 === 'M' || op2 === 'M') ? 7 : 4;
    return { bytes: [opcode], tStates };
  }

  // 2. MVI R, data8
  if (m === 'MVI') {
    if (REG_CODES[op1] === undefined) {
      return { bytes: [], tStates: 0, error: `Register tidak valid untuk MVI: '${op1}'` };
    }
    const val = parseNumber(op2, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Nilai data 8-bit MVI tidak valid: '${op2}'` };
    const opcode = 0x06 | (REG_CODES[op1] << 3);
    const tStates = op1 === 'M' ? 10 : 7;
    return { bytes: [opcode, val & 0xFF], tStates };
  }

  // 3. LXI RP, data16
  if (m === 'LXI') {
    const rpCode = REG_PAIR_CODES[op1];
    if (rpCode === undefined) return { bytes: [], tStates: 0, error: `Pasangan register LXI tidak valid: '${op1}'` };
    const val = parseNumber(op2, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Alamat/data 16-bit LXI tidak valid: '${op2}'` };
    const opcode = 0x01 | (rpCode << 4);
    return { bytes: [opcode, val & 0xFF, (val >> 8) & 0xFF], tStates: 10 };
  }

  // 4. LDA / STA / LHLD / SHLD addr16
  if (['LDA', 'STA', 'LHLD', 'SHLD'].includes(m)) {
    const val = parseNumber(op1, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Alamat memori 16-bit tidak valid: '${op1}'` };
    let op = 0x3A;
    let t = 13;
    if (m === 'STA') { op = 0x32; t = 13; }
    if (m === 'LHLD') { op = 0x2A; t = 16; }
    if (m === 'SHLD') { op = 0x22; t = 16; }
    return { bytes: [op, val & 0xFF, (val >> 8) & 0xFF], tStates: t };
  }

  // 5. LDAX B/D, STAX B/D
  if (m === 'LDAX') {
    if (op1 === 'B' || op1 === 'BC') return { bytes: [0x0A], tStates: 7 };
    if (op1 === 'D' || op1 === 'DE') return { bytes: [0x1A], tStates: 7 };
    return { bytes: [], tStates: 0, error: `LDAX hanya mendukung register pair B atau D` };
  }
  if (m === 'STAX') {
    if (op1 === 'B' || op1 === 'BC') return { bytes: [0x02], tStates: 7 };
    if (op1 === 'D' || op1 === 'DE') return { bytes: [0x12], tStates: 7 };
    return { bytes: [], tStates: 0, error: `STAX hanya mendukung register pair B atau D` };
  }

  // 6. ADD, ADC, SUB, SBB, ANA, XRA, ORA, CMP R/M
  const aluOpcodes: Record<string, { base: number; tReg: number; tMem: number }> = {
    'ADD': { base: 0x80, tReg: 4, tMem: 7 },
    'ADC': { base: 0x88, tReg: 4, tMem: 7 },
    'SUB': { base: 0x90, tReg: 4, tMem: 7 },
    'SBB': { base: 0x98, tReg: 4, tMem: 7 },
    'ANA': { base: 0xA0, tReg: 4, tMem: 7 },
    'XRA': { base: 0xA8, tReg: 4, tMem: 7 },
    'ORA': { base: 0xB0, tReg: 4, tMem: 7 },
    'CMP': { base: 0xB8, tReg: 4, tMem: 7 }
  };
  if (aluOpcodes[m]) {
    if (REG_CODES[op1] === undefined) return { bytes: [], tStates: 0, error: `Register ALU tidak valid: '${op1}'` };
    const info = aluOpcodes[m];
    const opcode = info.base | REG_CODES[op1];
    const tStates = op1 === 'M' ? info.tMem : info.tReg;
    return { bytes: [opcode], tStates };
  }

  // 7. Immediate ALU: ADI, ACI, SUI, SBI, ANI, XRI, ORI, CPI data8
  const immAluOpcodes: Record<string, number> = {
    'ADI': 0xC6, 'ACI': 0xCE, 'SUI': 0xD6, 'SBI': 0xDE,
    'ANI': 0xE6, 'XRI': 0xEE, 'ORI': 0xF6, 'CPI': 0xFE
  };
  if (immAluOpcodes[m] !== undefined) {
    const val = parseNumber(op1, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Data 8-bit immediate tidak valid: '${op1}'` };
    return { bytes: [immAluOpcodes[m], val & 0xFF], tStates: 7 };
  }

  // 8. INR, DCR R/M
  if (m === 'INR' || m === 'DCR') {
    if (REG_CODES[op1] === undefined) return { bytes: [], tStates: 0, error: `Register tidak valid untuk ${m}: '${op1}'` };
    const base = m === 'INR' ? 0x04 : 0x05;
    const opcode = base | (REG_CODES[op1] << 3);
    const tStates = op1 === 'M' ? 10 : 4;
    return { bytes: [opcode], tStates };
  }

  // 9. INX, DCX RP
  if (m === 'INX' || m === 'DCX') {
    const rpCode = REG_PAIR_CODES[op1];
    if (rpCode === undefined) return { bytes: [], tStates: 0, error: `Pasangan register tidak valid untuk ${m}: '${op1}'` };
    const base = m === 'INX' ? 0x03 : 0x0B;
    const opcode = base | (rpCode << 4);
    return { bytes: [opcode], tStates: 6 };
  }

  // 10. DAD RP
  if (m === 'DAD') {
    const rpCode = REG_PAIR_CODES[op1];
    if (rpCode === undefined) return { bytes: [], tStates: 0, error: `Pasangan register DAD tidak valid: '${op1}'` };
    return { bytes: [0x09 | (rpCode << 4)], tStates: 10 };
  }

  // 11. Branching: JMP, JC, JNC, JZ, JNZ, JP, JM, JPE, JPO addr16
  const jumpOpcodes: Record<string, number> = {
    'JMP': 0xC3, 'JNZ': 0xC2, 'JZ': 0xCA, 'JNC': 0xD2, 'JC': 0xDA,
    'JPO': 0xE2, 'JPE': 0xEA, 'JP': 0xF2, 'JM': 0xFA
  };
  if (jumpOpcodes[m] !== undefined) {
    const val = parseNumber(op1, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Alamat lompat (label/hex) tidak terdefinisi atau tidak valid: '${op1}'` };
    return { bytes: [jumpOpcodes[m], val & 0xFF, (val >> 8) & 0xFF], tStates: 10 };
  }

  // 12. CALL & Condition Calls
  const callOpcodes: Record<string, number> = {
    'CALL': 0xCD, 'CNZ': 0xC4, 'CZ': 0xCC, 'CNC': 0xD4, 'CC': 0xDC,
    'CPO': 0xE4, 'CPE': 0xEC, 'CP': 0xF4, 'CM': 0xFC
  };
  if (callOpcodes[m] !== undefined) {
    const val = parseNumber(op1, symbolTable);
    if (val === null) return { bytes: [], tStates: 0, error: `Alamat CALL tidak valid: '${op1}'` };
    return { bytes: [callOpcodes[m], val & 0xFF, (val >> 8) & 0xFF], tStates: 18 };
  }

  // 13. RET & Condition Returns
  const retOpcodes: Record<string, number> = {
    'RET': 0xC9, 'RNZ': 0xC0, 'RZ': 0xC8, 'RNC': 0xD0, 'RC': 0xD8,
    'RPO': 0xE0, 'RPE': 0xE8, 'RP': 0xF0, 'RM': 0xF8
  };
  if (retOpcodes[m] !== undefined) {
    return { bytes: [retOpcodes[m]], tStates: 10 };
  }

  // 14. PUSH & POP
  if (m === 'PUSH' || m === 'POP') {
    const rpCode = REG_PAIR_CODES[op1];
    if (rpCode === undefined) return { bytes: [], tStates: 0, error: `Register pair tidak valid untuk ${m}: '${op1}'` };
    const base = m === 'PUSH' ? 0xC5 : 0xC1;
    const opcode = base | (rpCode << 4);
    const tStates = m === 'PUSH' ? 12 : 10;
    return { bytes: [opcode], tStates };
  }

  // 15. Single byte fixed opcodes
  const singleByteOpcodes: Record<string, { op: number; t: number }> = {
    'NOP': { op: 0x00, t: 4 },
    'RLC': { op: 0x07, t: 4 },
    'RRC': { op: 0x0F, t: 4 },
    'RAL': { op: 0x17, t: 4 },
    'RAR': { op: 0x1F, t: 4 },
    'DAA': { op: 0x27, t: 4 },
    'CMA': { op: 0x2F, t: 4 },
    'STC': { op: 0x37, t: 4 },
    'CMC': { op: 0x3F, t: 4 },
    'HLT': { op: 0x76, t: 5 },
    'XCHG': { op: 0xEB, t: 4 },
    'XTHL': { op: 0xE3, t: 16 },
    'SPHL': { op: 0xF9, t: 6 },
    'EI':   { op: 0xFB, t: 4 },
    'DI':   { op: 0xF3, t: 4 }
  };
  if (singleByteOpcodes[m]) {
    return { bytes: [singleByteOpcodes[m].op], tStates: singleByteOpcodes[m].t };
  }

  // 16. IN & OUT port8
  if (m === 'IN' || m === 'OUT') {
    const port = parseNumber(op1, symbolTable);
    if (port === null) return { bytes: [], tStates: 0, error: `Port I/O tidak valid: '${op1}'` };
    const op = m === 'IN' ? 0xDB : 0xD3;
    return { bytes: [op, port & 0xFF], tStates: 10 };
  }

  return { bytes: [], tStates: 0, error: `Instruksi / Mnemonic tidak dikenali: '${mnemonic}'` };
}
