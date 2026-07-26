import React, { useState } from 'react';
import { X, FileSpreadsheet, Download, Printer, CheckCircle2, User, BookOpen } from 'lucide-react';
import { Registers, Flags, PerformanceMetrics, AssembledLine } from '../../types/8085';

interface ReportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  programTitle: string;
  sourceCode: string;
  assembledLines: AssembledLine[];
  registers: Registers;
  flags: Flags;
  metrics: PerformanceMetrics;
  memory: Uint8Array;
}

export const ReportExportModal: React.FC<ReportExportModalProps> = ({
  isOpen,
  onClose,
  programTitle,
  sourceCode,
  assembledLines,
  registers,
  flags,
  metrics,
  memory
}) => {
  const [studentName, setStudentName] = useState<string>('Mahasiswa Teknik Informatika');
  const [studentNIM, setStudentNIM] = useState<string>('221011001');
  const [courseName, setCourseName] = useState<string>('Arsitektur & Organisasi Komputer');

  if (!isOpen) return null;

  const timestamp = new Date().toLocaleString('id-ID', {
    dateStyle: 'full',
    timeStyle: 'medium'
  });

  const generateHTMLReport = (): string => {
    const flagStr = `S:${flags.S ? 1 : 0} Z:${flags.Z ? 1 : 0} AC:${flags.AC ? 1 : 0} P:${flags.P ? 1 : 0} CY:${flags.CY ? 1 : 0}`;
    const regHex = (v: number, b = 2) => v.toString(16).toUpperCase().padStart(b, '0');

    // Get non-zero memory snippet
    let memRows = '';
    for (let addr = 0x2000; addr < 0x2080; addr += 16) {
      let bytesStr = '';
      for (let i = 0; i < 16; i++) {
        bytesStr += regHex(memory[addr + i]) + ' ';
      }
      memRows += `<tr><td style="padding:4px 8px;font-family:monospace;border:1px solid #cbd5e1;background:#f8fafc;">0x${regHex(addr, 4)}</td><td style="padding:4px 8px;font-family:monospace;border:1px solid #cbd5e1;">${bytesStr}</td></tr>`;
    }

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Laporan Kinerja Teknis Simulasi 8085 - ${studentName}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 30px; color: #0f172a; line-height: 1.5; }
    h1 { color: #1e3a8a; border-bottom: 3px solid #3b82f6; padding-bottom: 8px; margin-bottom: 4px; }
    .subtitle { color: #64748b; font-size: 14px; margin-bottom: 20px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    .metric-box { background: white; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; text-align: center; }
    .metric-val { font-size: 20px; font-weight: bold; color: #2563eb; font-family: monospace; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    th { background: #1e293b; color: white; padding: 8px; text-align: left; }
    td { border: 1px solid #e2e8f0; padding: 6px 8px; }
    pre { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; font-family: monospace; font-size: 12px; overflow-x: auto; }
    @media print { body { margin: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <button class="no-print" onclick="window.print()" style="padding:8px 16px;background:#2563eb;color:white;border:none;border-radius:6px;cursor:pointer;font-weight:bold;margin-bottom:16px;">Cetak / Simpan PDF</button>

  <h1>LAPORAN KINERJA TEKNIS SIMULASI 8085</h1>
  <div class="subtitle">Laboratorium Komputer & Mikroprosesor • Teknik Informatika</div>

  <div class="card">
    <h3 style="margin-top:0;color:#1e293b;">Identitas Praktikan & Program</h3>
    <div class="grid">
      <div><strong>Nama Mahasiswa:</strong> ${studentName}</div>
      <div><strong>NIM:</strong> ${studentNIM}</div>
      <div><strong>Mata Kuliah:</strong> ${courseName}</div>
      <div><strong>Judul Program:</strong> ${programTitle}</div>
      <div><strong>Tanggal Simulasi:</strong> ${timestamp}</div>
    </div>
  </div>

  <div class="card">
    <h3 style="margin-top:0;color:#1e293b;">Metrik Performa Eksekusi CPU</h3>
    <div class="grid">
      <div class="metric-box">
        <div>Total Siklus T-States</div>
        <div class="metric-val">${metrics.totalTStates} T</div>
      </div>
      <div class="metric-box">
        <div>Total Instruksi</div>
        <div class="metric-val">${metrics.totalInstructionsExecuted}</div>
      </div>
      <div class="metric-box">
        <div>CPI (Cycles/Inst)</div>
        <div class="metric-val">${metrics.cpi}</div>
      </div>
      <div class="metric-box">
        <div>Estimasi Waktu (@ 3.072MHz)</div>
        <div class="metric-val">${metrics.estimatedExecutionTimeMicroseconds} µs</div>
      </div>
    </div>
  </div>

  <div class="card">
    <h3 style="margin-top:0;color:#1e293b;">Status Akhir Register & Flag CPU</h3>
    <div class="grid">
      <div><strong>A (Accumulator):</strong> 0x${regHex(registers.A)} (${registers.A})</div>
      <div><strong>B:</strong> 0x${regHex(registers.B)} | <strong>C:</strong> 0x${regHex(registers.C)}</div>
      <div><strong>D:</strong> 0x${regHex(registers.D)} | <strong>E:</strong> 0x${regHex(registers.E)}</div>
      <div><strong>H:</strong> 0x${regHex(registers.H)} | <strong>L:</strong> 0x${regHex(registers.L)}</div>
      <div><strong>PC (Program Counter):</strong> 0x${regHex(registers.PC, 4)}</div>
      <div><strong>SP (Stack Pointer):</strong> 0x${regHex(registers.SP, 4)}</div>
    </div>
    <div style="margin-top:8px;"><strong>Status Flags:</strong> <span style="font-family:monospace;background:#e2e8f0;padding:2px 6px;border-radius:4px;">${flagStr}</span></div>
  </div>

  <div class="card">
    <h3 style="margin-top:0;color:#1e293b;">Kode Sumber Assembly 8085</h3>
    <pre>${sourceCode}</pre>
  </div>

  <div class="card">
    <h3 style="margin-top:0;color:#1e293b;">Cuplikan Memori RAM (0x2000 - 0x207F)</h3>
    <table>
      <thead>
        <tr><th>Alamat Memori</th><th>Isi Hex Byte (16-Bytes Per Baris)</th></tr>
      </thead>
      <tbody>
        ${memRows}
      </tbody>
    </table>
  </div>
</body>
</html>`;
  };

  const handleDownloadHTML = () => {
    const html = generateHTMLReport();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Simulasi_8085_${studentNIM}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadText = () => {
    const reportTxt = `=====================================================
LAPORAN KINERJA TEKNIS SIMULATOR MIKROPROSESOR 8085
=====================================================
Nama Praktikan : ${studentName}
NIM            : ${studentNIM}
Mata Kuliah    : ${courseName}
Judul Program  : ${programTitle}
Waktu Simulasi : ${timestamp}

-----------------------------------------------------
1. METRIK PERFORMA SIMULASI
-----------------------------------------------------
Total Siklus T-States : ${metrics.totalTStates} T-States
Total Instruksi       : ${metrics.totalInstructionsExecuted} Instruksi
Cycles Per Instruction: ${metrics.cpi} CPI
Waktu Eksekusi Est    : ${metrics.estimatedExecutionTimeMicroseconds} us (@ ${metrics.clockFrequencyMHz} MHz)
Operasi Memori        : Read = ${metrics.memoryReads}, Write = ${metrics.memoryWrites}
Operasi I/O           : IN = ${metrics.ioReads}, OUT = ${metrics.ioWrites}

-----------------------------------------------------
2. STATUS AKHIR REGISTER CPU
-----------------------------------------------------
A  : 0x${registers.A.toString(16).toUpperCase().padStart(2, '0')} (${registers.A})
B  : 0x${registers.B.toString(16).toUpperCase().padStart(2, '0')} | C : 0x${registers.C.toString(16).toUpperCase().padStart(2, '0')}
D  : 0x${registers.D.toString(16).toUpperCase().padStart(2, '0')} | E : 0x${registers.E.toString(16).toUpperCase().padStart(2, '0')}
H  : 0x${registers.H.toString(16).toUpperCase().padStart(2, '0')} | L : 0x${registers.L.toString(16).toUpperCase().padStart(2, '0')}
PC : 0x${registers.PC.toString(16).toUpperCase().padStart(4, '0')}
SP : 0x${registers.SP.toString(16).toUpperCase().padStart(4, '0')}
Flags: S:${flags.S ? 1 : 0} Z:${flags.Z ? 1 : 0} AC:${flags.AC ? 1 : 0} P:${flags.P ? 1 : 0} CY:${flags.CY ? 1 : 0}

-----------------------------------------------------
3. KODE ASSEMBLY
-----------------------------------------------------
${sourceCode}
=====================================================
`;

    const blob = new Blob([reportTxt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Simulasi_8085_${studentNIM}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 shadow-xl text-slate-800 max-h-[90vh] flex flex-col font-sans">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Ekspor Laporan Kinerja Teknis</h2>
              <p className="text-xs text-slate-500">Unduh dokumen laporan hasil eksekusi simulasi untuk tugas atau praktikum.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Student Form Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Mahasiswa:</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">NIM:</label>
            <input
              type="text"
              value={studentNIM}
              onChange={(e) => setStudentNIM(e.target.value)}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Mata Kuliah / Kelas:</label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Live Preview Summary Box */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 font-mono text-xs text-slate-700">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 text-blue-700 font-bold font-sans">
            <span>Ringkasan Laporan Praktikum</span>
            <span className="text-slate-500 text-xs font-normal">{timestamp}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="text-slate-500 block">T-States:</span>
              <span className="font-bold text-amber-700 text-sm">{metrics.totalTStates} T</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="text-slate-500 block">CPI Metric:</span>
              <span className="font-bold text-blue-700 text-sm">{metrics.cpi}</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="text-slate-500 block">Waktu Est:</span>
              <span className="font-bold text-purple-700 text-sm">{metrics.estimatedExecutionTimeMicroseconds} µs</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="text-slate-500 block">A Reg Final:</span>
              <span className="font-bold text-emerald-700 text-sm">0x{registers.A.toString(16).toUpperCase().padStart(2, '0')}</span>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 mt-5 pt-3 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-xs transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleDownloadText}
            className="flex items-center space-x-1.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-800 rounded-lg font-medium text-xs border border-slate-300 transition-colors cursor-pointer shadow-2xs"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>Unduh File Text (.txt)</span>
          </button>
          <button
            onClick={handleDownloadHTML}
            className="flex items-center space-x-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Unduh Laporan Cetak (HTML / PDF)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
