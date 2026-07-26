/**
 * 8085 Microprocessor Opcode & Instruction Reference
 */

import { OpcodeInfo } from '../types/8085';

export const OPCODE_CATALOG: OpcodeInfo[] = [
  // Data Transfer
  { mnemonic: 'MOV', opcode: 0x40, bytes: 1, tStates: 4, category: 'DATA_TRANSFER', syntax: 'MOV R1, R2 / MOV R, M / MOV M, R', description: 'Salin data dari register/memori sumber ke tujuan.', flagsAffected: 'None' },
  { mnemonic: 'MVI', opcode: 0x06, bytes: 2, tStates: 7, category: 'DATA_TRANSFER', syntax: 'MVI R, data8 / MVI M, data8', description: 'Isi register atau lokasi memori dengan data konstan 8-bit secara langsung.', flagsAffected: 'None' },
  { mnemonic: 'LXI', opcode: 0x01, bytes: 3, tStates: 10, category: 'DATA_TRANSFER', syntax: 'LXI RP, data16', description: 'Isi pasangan register (BC, DE, HL, SP) dengan data 16-bit.', flagsAffected: 'None' },
  { mnemonic: 'LDA', opcode: 0x3A, bytes: 3, tStates: 13, category: 'DATA_TRANSFER', syntax: 'LDA addr16', description: 'Muat isi alamat memori 16-bit ke dalam Accumulator (A).', flagsAffected: 'None' },
  { mnemonic: 'STA', opcode: 0x32, bytes: 3, tStates: 13, category: 'DATA_TRANSFER', syntax: 'STA addr16', description: 'Simpan isi Accumulator (A) ke alamat memori 16-bit.', flagsAffected: 'None' },
  { mnemonic: 'LHLD', opcode: 0x2A, bytes: 3, tStates: 16, category: 'DATA_TRANSFER', syntax: 'LHLD addr16', description: 'Muat register L dari alamat memori, H dari alamat+1.', flagsAffected: 'None' },
  { mnemonic: 'SHLD', opcode: 0x22, bytes: 3, tStates: 16, category: 'DATA_TRANSFER', syntax: 'SHLD addr16', description: 'Simpan register L ke alamat memori, H ke alamat+1.', flagsAffected: 'None' },
  { mnemonic: 'LDAX', opcode: 0x0A, bytes: 1, tStates: 7, category: 'DATA_TRANSFER', syntax: 'LDAX B/D', description: 'Muat Accumulator dari alamat memori yang ditunjuk pasangan BC atau DE.', flagsAffected: 'None' },
  { mnemonic: 'STAX', opcode: 0x02, bytes: 1, tStates: 7, category: 'DATA_TRANSFER', syntax: 'STAX B/D', description: 'Simpan Accumulator ke alamat memori yang ditunjuk pasangan BC atau DE.', flagsAffected: 'None' },
  { mnemonic: 'XCHG', opcode: 0xEB, bytes: 1, tStates: 4, category: 'DATA_TRANSFER', syntax: 'XCHG', description: 'Tukar isi pasangan register DE dengan HL.', flagsAffected: 'None' },

  // Arithmetic
  { mnemonic: 'ADD', opcode: 0x80, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'ADD R / ADD M', description: 'Tambahkan isi register/memori ke Accumulator.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'ADI', opcode: 0xC6, bytes: 2, tStates: 7, category: 'ARITHMETIC', syntax: 'ADI data8', description: 'Tambahkan data 8-bit langsung ke Accumulator.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'ADC', opcode: 0x88, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'ADC R / ADC M', description: 'Tambahkan register/memori + Carry Flag ke Accumulator.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'ACI', opcode: 0xCE, bytes: 2, tStates: 7, category: 'ARITHMETIC', syntax: 'ACI data8', description: 'Tambahkan data 8-bit + Carry Flag ke Accumulator.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'SUB', opcode: 0x90, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'SUB R / SUB M', description: 'Kurangi Accumulator dengan isi register/memori.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'SUI', opcode: 0xD6, bytes: 2, tStates: 7, category: 'ARITHMETIC', syntax: 'SUI data8', description: 'Kurangi Accumulator dengan data 8-bit langsung.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'SBB', opcode: 0x98, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'SBB R / SBB M', description: 'Kurangi Accumulator dengan register/memori dan Carry Flag.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'SBI', opcode: 0xDE, bytes: 2, tStates: 7, category: 'ARITHMETIC', syntax: 'SBI data8', description: 'Kurangi Accumulator dengan data 8-bit dan Carry Flag.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'INR', opcode: 0x04, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'INR R / INR M', description: 'Tambahkan nilai 1 (Increment) pada register/memori.', flagsAffected: 'S, Z, AC, P' },
  { mnemonic: 'DCR', opcode: 0x05, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'DCR R / DCR M', description: 'Kurangi nilai 1 (Decrement) pada register/memori.', flagsAffected: 'S, Z, AC, P' },
  { mnemonic: 'INX', opcode: 0x03, bytes: 1, tStates: 6, category: 'ARITHMETIC', syntax: 'INX RP', description: 'Increment pasangan register 16-bit (BC, DE, HL, SP).', flagsAffected: 'None' },
  { mnemonic: 'DCX', opcode: 0x0B, bytes: 1, tStates: 6, category: 'ARITHMETIC', syntax: 'DCX RP', description: 'Decrement pasangan register 16-bit (BC, DE, HL, SP).', flagsAffected: 'None' },
  { mnemonic: 'DAD', opcode: 0x09, bytes: 1, tStates: 10, category: 'ARITHMETIC', syntax: 'DAD RP', description: 'Tambahkan pasangan register 16-bit ke pasangan HL.', flagsAffected: 'CY' },
  { mnemonic: 'DAA', opcode: 0x27, bytes: 1, tStates: 4, category: 'ARITHMETIC', syntax: 'DAA', description: 'Decimal Adjust Accumulator untuk aritmatika BCD 8-bit.', flagsAffected: 'S, Z, AC, P, CY' },

  // Logical
  { mnemonic: 'ANA', opcode: 0xA0, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'ANA R / ANA M', description: 'Operasi logika AND antara Accumulator dan register/memori.', flagsAffected: 'S, Z, AC=1, P, CY=0' },
  { mnemonic: 'ANI', opcode: 0xE6, bytes: 2, tStates: 7, category: 'LOGICAL', syntax: 'ANI data8', description: 'Operasi logika AND antara Accumulator dan data 8-bit.', flagsAffected: 'S, Z, AC=1, P, CY=0' },
  { mnemonic: 'ORA', opcode: 0xB0, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'ORA R / ORA M', description: 'Operasi logika OR antara Accumulator dan register/memori.', flagsAffected: 'S, Z, AC=0, P, CY=0' },
  { mnemonic: 'ORI', opcode: 0xF6, bytes: 2, tStates: 7, category: 'LOGICAL', syntax: 'ORI data8', description: 'Operasi logika OR antara Accumulator dan data 8-bit.', flagsAffected: 'S, Z, AC=0, P, CY=0' },
  { mnemonic: 'XRA', opcode: 0xA8, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'XRA R / XRA M', description: 'Operasi logika XOR (Exclusive OR) antara Accumulator dan register/memori.', flagsAffected: 'S, Z, AC=0, P, CY=0' },
  { mnemonic: 'XRI', opcode: 0xEE, bytes: 2, tStates: 7, category: 'LOGICAL', syntax: 'XRI data8', description: 'Operasi logika XOR antara Accumulator dan data 8-bit.', flagsAffected: 'S, Z, AC=0, P, CY=0' },
  { mnemonic: 'CMP', opcode: 0xB8, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'CMP R / CMP M', description: 'Bandingkan Accumulator dengan register/memori (A - val tanpa mengubah A).', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'CPI', opcode: 0xFE, bytes: 2, tStates: 7, category: 'LOGICAL', syntax: 'CPI data8', description: 'Bandingkan Accumulator dengan data 8-bit.', flagsAffected: 'S, Z, AC, P, CY' },
  { mnemonic: 'RLC', opcode: 0x07, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'RLC', description: 'Putar bit Accumulator ke kiri (Rotate Accumulator Left). Bit 7 dialihkan ke CY & bit 0.', flagsAffected: 'CY' },
  { mnemonic: 'RRC', opcode: 0x0F, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'RRC', description: 'Putar bit Accumulator ke kanan (Rotate Accumulator Right). Bit 0 dialihkan ke CY & bit 7.', flagsAffected: 'CY' },
  { mnemonic: 'RAL', opcode: 0x17, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'RAL', description: 'Putar bit Accumulator ke kiri melalui Carry Flag.', flagsAffected: 'CY' },
  { mnemonic: 'RAR', opcode: 0x1F, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'RAR', description: 'Putar bit Accumulator ke kanan melalui Carry Flag.', flagsAffected: 'CY' },
  { mnemonic: 'CMA', opcode: 0x2F, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'CMA', description: 'Komplemen 1 isi Accumulator (Invert bit 0->1, 1->0).', flagsAffected: 'None' },
  { mnemonic: 'CMC', opcode: 0x3F, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'CMC', description: 'Balikkan status Carry Flag (CY = !CY).', flagsAffected: 'CY' },
  { mnemonic: 'STC', opcode: 0x37, bytes: 1, tStates: 4, category: 'LOGICAL', syntax: 'STC', description: 'Set Carry Flag menjadi 1 (CY = 1).', flagsAffected: 'CY=1' },

  // Branching
  { mnemonic: 'JMP', opcode: 0xC3, bytes: 3, tStates: 10, category: 'BRANCH', syntax: 'JMP addr16', description: 'Lompat tanpa syarat ke alamat memori 16-bit.', flagsAffected: 'None' },
  { mnemonic: 'JC',  opcode: 0xDA, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JC addr16', description: 'Lompat jika Carry Flag (CY = 1).', flagsAffected: 'None' },
  { mnemonic: 'JNC', opcode: 0xD2, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JNC addr16', description: 'Lompat jika tidak ada Carry (CY = 0).', flagsAffected: 'None' },
  { mnemonic: 'JZ',  opcode: 0xCA, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JZ addr16', description: 'Lompat jika hasil Zero (Z = 1).', flagsAffected: 'None' },
  { mnemonic: 'JNZ', opcode: 0xC2, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JNZ addr16', description: 'Lompat jika hasil tidak Zero (Z = 0).', flagsAffected: 'None' },
  { mnemonic: 'JP',  opcode: 0xF2, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JP addr16', description: 'Lompat jika Positif (S = 0).', flagsAffected: 'None' },
  { mnemonic: 'JM',  opcode: 0xFA, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JM addr16', description: 'Lompat jika Minus/Negatif (S = 1).', flagsAffected: 'None' },
  { mnemonic: 'JPE', opcode: 0xEA, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JPE addr16', description: 'Lompat jika Parity Even/Genap (P = 1).', flagsAffected: 'None' },
  { mnemonic: 'JPO', opcode: 0xE2, bytes: 3, tStates: '10/7', category: 'BRANCH', syntax: 'JPO addr16', description: 'Lompat jika Parity Odd/Ganjil (P = 0).', flagsAffected: 'None' },

  // Call & Return
  { mnemonic: 'CALL', opcode: 0xCD, bytes: 3, tStates: 18, category: 'BRANCH', syntax: 'CALL addr16', description: 'Panggil subroutine pada alamat memori 16-bit (simpan PC ke Stack).', flagsAffected: 'None' },
  { mnemonic: 'CC',   opcode: 0xDC, bytes: 3, tStates: '18/9', category: 'BRANCH', syntax: 'CC addr16', description: 'Panggil subroutine jika Carry (CY = 1).', flagsAffected: 'None' },
  { mnemonic: 'CNC',  opcode: 0xD4, bytes: 3, tStates: '18/9', category: 'BRANCH', syntax: 'CNC addr16', description: 'Panggil subroutine jika tidak Carry (CY = 0).', flagsAffected: 'None' },
  { mnemonic: 'CZ',   opcode: 0xCC, bytes: 3, tStates: '18/9', category: 'BRANCH', syntax: 'CZ addr16', description: 'Panggil subroutine jika Zero (Z = 1).', flagsAffected: 'None' },
  { mnemonic: 'CNZ',  opcode: 0xC4, bytes: 3, tStates: '18/9', category: 'BRANCH', syntax: 'CNZ addr16', description: 'Panggil subroutine jika Not Zero (Z = 0).', flagsAffected: 'None' },
  { mnemonic: 'RET',  opcode: 0xC9, bytes: 1, tStates: 10, category: 'BRANCH', syntax: 'RET', description: 'Kembali dari subroutine (Ambil PC dari Stack).', flagsAffected: 'None' },
  { mnemonic: 'RC',   opcode: 0xD8, bytes: 1, tStates: '12/6', category: 'BRANCH', syntax: 'RC', description: 'Kembali dari subroutine jika Carry (CY = 1).', flagsAffected: 'None' },
  { mnemonic: 'RNC',  opcode: 0xD0, bytes: 1, tStates: '12/6', category: 'BRANCH', syntax: 'RNC', description: 'Kembali dari subroutine jika tidak Carry (CY = 0).', flagsAffected: 'None' },
  { mnemonic: 'RZ',   opcode: 0xC8, bytes: 1, tStates: '12/6', category: 'BRANCH', syntax: 'RZ', description: 'Kembali dari subroutine jika Zero (Z = 1).', flagsAffected: 'None' },
  { mnemonic: 'RNZ',  opcode: 0xC0, bytes: 1, tStates: '12/6', category: 'BRANCH', syntax: 'RNZ', description: 'Kembali dari subroutine jika Not Zero (Z = 0).', flagsAffected: 'None' },

  // Stack & Machine Control
  { mnemonic: 'PUSH', opcode: 0xC5, bytes: 1, tStates: 12, category: 'STACK_CONTROL', syntax: 'PUSH RP / PUSH PSW', description: 'Simpan data 16-bit pasangan register / PSW ke dalam Stack.', flagsAffected: 'None' },
  { mnemonic: 'POP',  opcode: 0xC1, bytes: 1, tStates: 10, category: 'STACK_CONTROL', syntax: 'POP RP / POP PSW', description: 'Ambil data 16-bit dari Stack ke pasangan register / PSW.', flagsAffected: 'If PSW: S, Z, AC, P, CY' },
  { mnemonic: 'XTHL', opcode: 0xE3, bytes: 1, tStates: 16, category: 'STACK_CONTROL', syntax: 'XTHL', description: 'Tukar data puncaknya Stack dengan pasangan register HL.', flagsAffected: 'None' },
  { mnemonic: 'SPHL', opcode: 0xF9, bytes: 1, tStates: 6, category: 'STACK_CONTROL', syntax: 'SPHL', description: 'Salin isi pasangan HL ke Stack Pointer (SP).', flagsAffected: 'None' },
  { mnemonic: 'NOP',  opcode: 0x00, bytes: 1, tStates: 4, category: 'STACK_CONTROL', syntax: 'NOP', description: 'No Operation - Tidak melakukan aksi selain memajukan PC.', flagsAffected: 'None' },
  { mnemonic: 'HLT',  opcode: 0x76, bytes: 1, tStates: 5, category: 'STACK_CONTROL', syntax: 'HLT', description: 'Halt - Hentikan eksekusi mikroprosesor.', flagsAffected: 'None' },
  { mnemonic: 'IN',   opcode: 0xDB, bytes: 2, tStates: 10, category: 'IO_SPECIAL', syntax: 'IN port8', description: 'Baca data 8-bit dari I/O Port ke Accumulator.', flagsAffected: 'None' },
  { mnemonic: 'OUT',  opcode: 0xD3, bytes: 2, tStates: 10, category: 'IO_SPECIAL', syntax: 'OUT port8', description: 'Kirim data 8-bit dari Accumulator ke I/O Port.', flagsAffected: 'None' },
  { mnemonic: 'EI',   opcode: 0xFB, bytes: 1, tStates: 4, category: 'STACK_CONTROL', syntax: 'EI', description: 'Enable Interrupts.', flagsAffected: 'None' },
  { mnemonic: 'DI',   opcode: 0xF3, bytes: 1, tStates: 4, category: 'STACK_CONTROL', syntax: 'DI', description: 'Disable Interrupts.', flagsAffected: 'None' },
];
