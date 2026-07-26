import React, { useState } from 'react';
import { 
  Cpu, 
  Play, 
  FileCode, 
  Download, 
  Upload, 
  FileSpreadsheet, 
  BookOpen, 
  BarChart3, 
  RefreshCw,
  FolderOpen,
  Sparkles
} from 'lucide-react';
import { SAMPLE_PROGRAMS, SampleProgram } from '../data/samplePrograms';
import { ProgramSchema } from '../types/8085';

interface HeaderProps {
  onLoadSample: (sample: SampleProgram) => void;
  onAssemble: () => void;
  onReset: () => void;
  onSaveJSON: () => void;
  onLoadJSON: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenReport: () => void;
  onOpenCheatSheet: () => void;
  onToggleAnalytics: () => void;
  showAnalytics: boolean;
  isAssembled: boolean;
  programTitle: string;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSample,
  onAssemble,
  onReset,
  onSaveJSON,
  onLoadJSON,
  onOpenReport,
  onOpenCheatSheet,
  onToggleAnalytics,
  showAnalytics,
  isAssembled,
  programTitle
}) => {
  const [selectedSampleId, setSelectedSampleId] = useState<string>('add-8bit');

  const handleSampleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedSampleId(id);
    const sample = SAMPLE_PROGRAMS.find(s => s.id === id);
    if (sample) {
      onLoadSample(sample);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 px-4 py-3 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Title and Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold shadow-sm">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg text-slate-900 tracking-tight">
                µP-Simulator <span className="text-blue-600">Enterprise</span>
              </h1>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                8085 v2.0
              </span>
            </div>
            <p className="text-xs text-slate-500 font-sans hidden sm:block">
              Arsitektur Komputer & Mikroprosesor • Teknik Informatika
            </p>
          </div>
        </div>

        {/* Action Controls & Sample Loader */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Preset Sample Selector */}
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700">
            <FolderOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <select
              value={selectedSampleId}
              onChange={handleSampleChange}
              className="bg-transparent text-slate-800 outline-none cursor-pointer font-sans text-xs font-semibold focus:text-blue-600 max-w-[180px] sm:max-w-[220px] truncate"
              title="Pilih Program Sample Pembelajaran"
            >
              {SAMPLE_PROGRAMS.map(sample => (
                <option key={sample.id} value={sample.id} className="bg-white text-slate-800">
                  [{sample.category}] {sample.title}
                </option>
              ))}
            </select>
          </div>

          {/* Assemble Button */}
          <button
            onClick={onAssemble}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
            title="Kompilasi kode assembly ke dalam kode mesin 8085"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kompilasi Kode</span>
          </button>

          {/* Reset CPU */}
          <button
            onClick={onReset}
            className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-300 shadow-2xs transition-colors cursor-pointer"
            title="Reset CPU Registers dan Siklus Clock"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* Save JSON */}
          <button
            onClick={onSaveJSON}
            className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-300 shadow-2xs transition-colors cursor-pointer"
            title="Simpan skema program ke file JSON lokal"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Simpan JSON</span>
          </button>

          {/* Load JSON */}
          <label className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-300 shadow-2xs cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Buka JSON</span>
            <input
              type="file"
              accept=".json,.8085.json"
              onChange={onLoadJSON}
              className="hidden"
            />
          </label>

          {/* Analytics Dashboard Toggle */}
          <button
            onClick={onToggleAnalytics}
            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
              showAnalytics
                ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
            title="Buka / Tutup Panel Analisis Data Performa Real-Time"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden lg:inline">Dashboard Analisis</span>
          </button>

          {/* Export Report */}
          <button
            onClick={onOpenReport}
            className="flex items-center space-x-1 bg-amber-50 hover:bg-amber-100 text-amber-800 px-2.5 py-1.5 rounded-lg border border-amber-300 font-semibold transition-colors cursor-pointer"
            title="Ekspor Laporan Kinerja Teknis Simulasi"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
            <span>Laporan Teknis</span>
          </button>

          {/* Cheat Sheet / Kamus */}
          <button
            onClick={onOpenCheatSheet}
            className="p-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-300 transition-colors cursor-pointer"
            title="Kamus Instruksi & Referensi 8085"
          >
            <BookOpen className="w-4 h-4 text-sky-600" />
          </button>
        </div>
      </div>
    </header>
  );
};
