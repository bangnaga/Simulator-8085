/**
 * Pre-loaded Curated 8085 Assembly Programs for Computer Architecture Students
 */

export interface SampleProgram {
  id: string;
  title: string;
  category: 'Dasar' | 'Aritmatika & BCD' | 'Struktur Data & Memori' | 'Subroutine & Stack' | 'I/O & Timer';
  description: string;
  sourceCode: string;
  startAddress: number;
  initialMemory?: Array<{ address: number; value: number }>;
}

export const SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'add-8bit',
    title: 'Penjumlahan 2 Bilangan 8-bit dengan Carry',
    category: 'Dasar',
    description: 'Program dasar untuk menjumlahkan dua bilangan 8-bit dari memori 2050H dan 2051H, lalu menyimpan hasil dan carry ke 2052H dan 2053H.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0xF8 }, // 248 dalam desimal
      { address: 0x2051, value: 0x15 }  // 21 dalam desimal -> Total: 269 (0x010D)
    ],
    sourceCode: `; ===============================================
; Penjumlahan 2 Bilangan 8-Bit (Dengan Carry)
; Mata Kuliah: Arsitektur Komputer
; ===============================================

ORG 2000H

START:  MVI C, 00H       ; Reset register C untuk menyimpan Carry bit
        LDA 2050H        ; Load operand pertama dari memori 2050H ke Accumulator
        MOV B, A         ; Simpan operand pertama di register B
        LDA 2051H        ; Load operand kedua dari memori 2051H ke Accumulator
        ADD B            ; Tambahkan A = A + B
        JNC NO_CARRY     ; Jika tidak ada Carry (CY=0), lompat ke NO_CARRY
        INR C            ; Jika ada Carry, Increment register C

NO_CARRY:
        STA 2052H        ; Simpan hasil LSByte ke memori 2052H
        MOV A, C         ; Pindahkan status Carry dari C ke A
        STA 2053H        ; Simpan MSByte (Carry) ke memori 2053H
        HLT              ; Hentikan simulasi eksekusi
`
  },
  {
    id: 'multiplication-repeated-addition',
    title: 'Perkalian Dua Bilangan (Repeated Addition)',
    category: 'Aritmatika & BCD',
    description: 'Perkalian dua angka 8-bit menggunakan metode penjumlahan berulang. Angka 1: Memori 2050H, Angka 2: Memori 2051H. Hasil disimpan di 2052H & 2053H.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0x0C }, // 12
      { address: 0x2051, value: 0x09 }  // 9 -> Hasil 108 (0x006C)
    ],
    sourceCode: `; ===============================================
; Perkalian 8-Bit dengan Penjumlahan Berulang
; ===============================================

ORG 2000H

START:  LXI H, 0000H     ; Reset pasangan HL (Penampung hasil 16-bit)
        LDA 2050H        ; Load pengali
        MOV B, A         ; Simpan pengali di B (Penghitung Loop)
        CPI 00H          ; Cek apakah pengali 0
        JZ END_PROG      ; Jika 0, hasil langsung 0

        LDA 2051H        ; Load bilangan yang dikali
        MOV E, A         ; Simpan di E
        MVI D, 00H       ; Reset D (DE = bilangan)

MULT_LOOP:
        DAD D            ; HL = HL + DE
        DCR B            ; Kurangi counter B
        JNZ MULT_LOOP    ; Ulangi jika B != 0

END_PROG:
        SHLD 2052H       ; Simpan hasil 16-bit dari HL ke memori 2052H & 2053H
        HLT
`
  },
  {
    id: 'max-array',
    title: 'Pencarian Nilai Maksimum dalam Array Memori',
    category: 'Struktur Data & Memori',
    description: 'Mencari nilai terbesar dari sebuah array data 8-bit di memori mulai dari alamat 2060H. Jumlah elemen disimpan di 2050H. Nilai maksimum disimpan di 2051H.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0x05 }, // Panjang Array = 5 elemen
      { address: 0x2060, value: 0x12 }, // Element 0: 18
      { address: 0x2061, value: 0x8F }, // Element 1: 143
      { address: 0x2062, value: 0x45 }, // Element 2: 69
      { address: 0x2063, value: 0xE2 }, // Element 3: 226 (Maksimum)
      { address: 0x2064, value: 0x31 }  // Element 4: 49
    ],
    sourceCode: `; ===============================================
; Pencarian Nilai Maksimum dalam Array Memori
; ===============================================

ORG 2000H

START:  LDA 2050H        ; Load jumlah data (Count)
        MOV C, A         ; Simpan count di C
        DCR C            ; Kurangi count untuk perbandingan pertama

        LXI H, 2060H     ; HL menunjuk ke elemen pertama array
        MOV A, M         ; Inisialisasi Max = Elemen Pertama

CHECK_LOOP:
        INX H            ; Geser pointer HL ke elemen berikutnya
        CMP M            ; Bandingkan A dengan isi memori [HL]
        JNC NEXT_ELEM    ; Jika A >= [HL], tidak perlu update Max

        MOV A, M         ; Jika [HL] > A, update Max = [HL]

NEXT_ELEM:
        DCR C            ; Kurangi counter elemen
        JNZ CHECK_LOOP   ; Lanjut loop jika C != 0

        STA 2051H        ; Simpan Nilai Maksimum ke memori 2051H
        HLT
`
  },
  {
    id: 'bubble-sort',
    title: 'Pengurutan Array Memori (Bubble Sort Ascending)',
    category: 'Struktur Data & Memori',
    description: 'Mengurutkan array angka di memori (2060H-2064H) secara menaik (Ascending) menggunakan algoritma Bubble Sort. Jumlah data berada di 2050H.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0x05 }, // 5 Elemen
      { address: 0x2060, value: 0x77 },
      { address: 0x2061, value: 0x12 },
      { address: 0x2062, value: 0x99 },
      { address: 0x2063, value: 0x05 },
      { address: 0x2064, value: 0x40 }
    ],
    sourceCode: `; ===============================================
; Bubble Sort Ascending (Pengurutan Memori)
; ===============================================

ORG 2000H

START:  LDA 2050H        ; Load jumlah data N
        DCR A            ; Outer loop count = N - 1
        STA 2051H        ; Simpan outer counter

OUTER_LOOP:
        LDA 2051H
        MOV C, A         ; C = Inner loop counter
        LXI H, 2060H     ; HL = Alamat awal array

INNER_LOOP:
        MOV A, M         ; Load elemen ke-1 (X)
        INX H            ; HL menunjuk ke-2
        CMP M            ; Bandingkan X dengan Y
        JC NO_SWAP       ; Jika X < Y, urutan sudah benar (Ascending)
        JZ NO_SWAP       ; Jika X == Y, tidak perlu ditukar

        ; TUKAR (SWAP) X & Y
        MOV B, M         ; B = Y
        MOV M, A         ; Memori ke-2 <= X
        DCX H            ; Kembalikan HL ke elemen ke-1
        MOV M, B         ; Memori ke-1 <= Y
        INX H            ; Kembalikan HL ke elemen ke-2

NO_SWAP:
        DCR C            ; Kurangi inner counter
        JNZ INNER_LOOP   ; Loop inner

        LDA 2051H        ; Kurangi outer counter
        DCR A
        STA 2051H
        JNZ OUTER_LOOP   ; Loop outer

        HLT
`
  },
  {
    id: 'fibonacci',
    title: 'Pembangkit Deret Fibonacci',
    category: 'Struktur Data & Memori',
    description: 'Menghasilkan N suku pertama deret Fibonacci dan menyimpannya berturut-turut di memori mulai 2060H. N ditentukan di 2050H.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0x08 } // Generate 8 suku Fibonacci
    ],
    sourceCode: `; ===============================================
; Pembangkit Deret Fibonacci di Memori
; ===============================================

ORG 2000H

START:  LDA 2050H        ; N suku
        MOV C, A         ; C = counter N
        LXI H, 2060H     ; Address awal memori output

        MVI D, 00H       ; Suku pertama = 0
        MVI E, 01H       ; Suku kedua = 1

        MOV M, D         ; Simpan 0 ke memori pertama
        DCR C
        JZ END_FIBO      ; Jika N=1 selesai

        INX H
        MOV M, E         ; Simpan 1 ke memori kedua
        DCR C
        JZ END_FIBO      ; Jika N=2 selesai

FIBO_LOOP:
        INX H
        MOV A, D         ; A = Suku ke (n-2)
        ADD E            ; A = Suku (n-2) + Suku (n-1)
        MOV M, A         ; Simpan suku baru ke memori

        MOV D, E         ; Shift: D = E
        MOV E, A         ; Shift: E = A

        DCR C            ; Kurangi counter
        JNZ FIBO_LOOP

END_FIBO:
        HLT
`
  },
  {
    id: 'subroutine-stack',
    title: 'Penggunaan Subroutine & Stack (CALL / RET)',
    category: 'Subroutine & Stack',
    description: 'Demonstrasi operasi PUSH, POP, CALL, dan RET untuk menghitung kuadrat angka dengan memanggil subroutine.',
    startAddress: 0x2000,
    initialMemory: [
      { address: 0x2050, value: 0x05 } // Hitung 5 * 5 = 25 (0x19)
    ],
    sourceCode: `; ===============================================
; Subroutine & Stack Call Demonstration
; ===============================================

ORG 2000H

START:  LXI SP, 27FFH    ; Inisialisasi Stack Pointer di 27FFH
        LDA 2050H        ; Load angka input
        MOV B, A         ; Simpan di B

        CALL SQUARE_SUB  ; Panggil Subroutine SQUARE_SUB

        STA 2051H        ; Simpan hasil kuadrat ke 2051H
        HLT

; -----------------------------------------------
; SUBROUTINE: SQUARE_SUB (Menghitung A = B * B)
; Input : B
; Output: A
; -----------------------------------------------
SQUARE_SUB:
        PUSH B           ; Simpan register B di Stack
        PUSH D           ; Simpan register D di Stack

        MVI A, 00H       ; Clear Accumulator
        MOV D, B         ; Set counter D = B

SQ_LOOP:
        ADD B            ; Accumulator += B
        DCR D            ; Decrement counter
        JNZ SQ_LOOP

        POP D            ; Restore register D dari Stack
        POP B            ; Restore register B dari Stack
        RET              ; Kembali ke instruksi setelah CALL
`
  },
  {
    id: 'io-led-display',
    title: 'Interaksi I/O Port & LED Counter',
    category: 'I/O & Timer',
    description: 'Membaca nilai dari DIP Switch (Input Port 01H), menambahkannya dengan counter, dan mengeluarkan hasilnya ke LED Panel (Output Port 02H).',
    startAddress: 0x2000,
    initialMemory: [],
    sourceCode: `; ===============================================
; Program I/O Port (DIP Switch IN & LED Output OUT)
; ===============================================

ORG 2000H

START:  IN 01H           ; Baca status sakelar DIP dari Port 01H
        MOV B, A         ; Simpan input di B
        MVI C, 05H       ; Inisialisasi penambahan 5

        ADD C            ; Accumulator = Input + 5
        OUT 02H          ; Tampilkan hasil pada LED Port 02H

        HLT
`
  }
];
