import React, { useState } from 'react';
import { X, Search, BookOpen, Layers, Cpu, HelpCircle } from 'lucide-react';
import { OPCODE_CATALOG } from '../../core/opcodes';
import { OpcodeInfo } from '../../types/8085';

interface CheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheatSheetModal: React.FC<CheatSheetModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (!isOpen) return null;

  const categories = [
    { id: 'ALL', name: 'Semua Instruksi' },
    { id: 'DATA_TRANSFER', name: 'Data Transfer' },
    { id: 'ARITHMETIC', name: 'Aritmatika' },
    { id: 'LOGICAL', name: 'Logika' },
    { id: 'BRANCH', name: 'Percabangan (Branch)' },
    { id: 'STACK_CONTROL', name: 'Stack & Kontrol' },
    { id: 'IO_SPECIAL', name: 'I/O Periferal' }
  ];

  const filteredOpcodes = OPCODE_CATALOG.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = item.mnemonic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.syntax.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 shadow-xl text-slate-800 max-h-[90vh] flex flex-col font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Kamus Instruksi & Referensi 8085</h2>
              <p className="text-xs text-slate-500">Daftar lengkap mnemonic, sintaks, siklus T-States, dan flag yang terpengaruh.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Category Tabs */}
        <div className="my-4 space-y-3">
          {/* Search Input */}
          <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari instruksi (contoh: MOV, LXI, ADD, JMP, MVI)..."
              className="w-full bg-transparent text-slate-900 font-mono text-xs outline-none"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-sm font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Opcodes Table List */}
        <div className="flex-1 overflow-y-auto border border-slate-200 rounded-xl bg-slate-50">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200 font-bold font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Mnemonic</th>
                <th className="py-2.5 px-3">Sintaks Contoh</th>
                <th className="py-2.5 px-3">Ukuran Byte</th>
                <th className="py-2.5 px-3">Siklus T-States</th>
                <th className="py-2.5 px-3">Flag Terpengaruh</th>
                <th className="py-2.5 px-3">Deskripsi Fungsi</th>
              </tr>
            </thead>
            <tbody>
              {filteredOpcodes.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-200/70 hover:bg-white transition-colors">
                  <td className="py-2 px-3 font-mono font-bold text-blue-700">{item.mnemonic}</td>
                  <td className="py-2 px-3 font-mono text-amber-700 font-medium text-[11px]">{item.syntax}</td>
                  <td className="py-2 px-3 font-mono text-slate-600">{item.bytes} Byte</td>
                  <td className="py-2 px-3 font-mono text-purple-700 font-bold">{item.tStates} T</td>
                  <td className="py-2 px-3 font-mono text-emerald-700 font-semibold text-[10px]">{item.flagsAffected}</td>
                  <td className="py-2 px-3 text-slate-700 text-[11px]">{item.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
