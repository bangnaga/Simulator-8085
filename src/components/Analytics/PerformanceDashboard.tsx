import React from 'react';
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  Zap, 
  Clock, 
  Activity, 
  Layers, 
  Database, 
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { PerformanceMetrics, ExecutionLog } from '../../types/8085';

interface PerformanceDashboardProps {
  metrics: PerformanceMetrics;
  logs: ExecutionLog[];
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ metrics, logs }) => {
  // Data for Pie Chart (Category breakdown)
  const categoryData = [
    { name: 'Data Transfer', value: metrics.opcodeCategoryCounts.dataTransfer, color: '#38bdf8' },
    { name: 'Aritmatika', value: metrics.opcodeCategoryCounts.arithmetic, color: '#f59e0b' },
    { name: 'Logika', value: metrics.opcodeCategoryCounts.logical, color: '#10b981' },
    { name: 'Percabangan (Branch)', value: metrics.opcodeCategoryCounts.branching, color: '#ec4899' },
    { name: 'Stack & Kontrol', value: metrics.opcodeCategoryCounts.stackAndControl, color: '#a855f7' }
  ].filter(d => d.value > 0);

  // Timeline data for execution history
  const timelineData = metrics.executionHistory.map((item) => ({
    step: `L` + item.step,
    mnemonic: item.mnemonic,
    'Siklus T-States': item.tStates,
    'Akumulator (A)': item.aReg
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm font-mono text-xs text-slate-800 my-4 space-y-4">
      {/* Dashboard Top Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h2 className="font-bold text-slate-900 text-sm uppercase tracking-wide">
            Dashboard Analisis Data Performa Real-Time 8085
          </h2>
        </div>
        <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-bold">
          Freq CPU: {metrics.clockFrequencyMHz} MHz
        </span>
      </div>

      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Total T-States */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>Total Siklus T-States</span>
            <Zap className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="font-bold text-xl text-amber-800 my-1 font-mono">
            {metrics.totalTStates}
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Siklus Clock CPU</div>
        </div>

        {/* Card 2: Total Instructions */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>Total Instruksi</span>
            <Activity className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="font-bold text-xl text-blue-700 my-1 font-mono">
            {metrics.totalInstructionsExecuted}
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Instruksi Ter-eksekusi</div>
        </div>

        {/* Card 3: CPI */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>CPI (Cycles / Inst)</span>
            <Cpu className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="font-bold text-xl text-emerald-700 my-1 font-mono">
            {metrics.cpi}
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Rata-rata T-State / Instruksi</div>
        </div>

        {/* Card 4: Estimated Execution Time */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>Waktu Eksekusi</span>
            <Clock className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="font-bold text-lg text-purple-800 my-1 font-mono">
            {metrics.estimatedExecutionTimeMicroseconds} <span className="text-xs font-sans">µs</span>
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Pada Freq {metrics.clockFrequencyMHz} MHz</div>
        </div>

        {/* Card 5: Memory Reads & Writes */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>Akses Memori</span>
            <Database className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="font-bold text-base text-indigo-900 my-1 font-mono">
            R:{metrics.memoryReads} | W:{metrics.memoryWrites}
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Read & Write Operasi RAM</div>
        </div>

        {/* Card 6: I/O Operations */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-sans">
            <span>Operasi I/O Port</span>
            <Layers className="w-3.5 h-3.5 text-sky-600" />
          </div>
          <div className="font-bold text-base text-sky-900 my-1 font-mono">
            IN:{metrics.ioReads} | OUT:{metrics.ioWrites}
          </div>
          <div className="text-[9px] text-slate-400 font-sans">Siklus Periferal Port</div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
        {/* Chart 1: Instruction Categories Pie Chart */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between">
          <h3 className="font-bold text-slate-800 text-xs mb-2 flex items-center space-x-1.5 font-sans">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Distribusi Kategori Instruksi 8085</span>
          </h3>

          {categoryData.length > 0 ? (
            <div className="h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px', color: '#334155' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 italic font-sans text-xs">
              Belum ada instruksi yang dieksekusi untuk analisis grafik.
            </div>
          )}
        </div>

        {/* Chart 2: T-States History per Step */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between">
          <h3 className="font-bold text-slate-800 text-xs mb-2 flex items-center space-x-1.5 font-sans">
            <span className="w-2 h-2 rounded-full bg-amber-600" />
            <span>Riwayat Siklus T-States Per Langkah Instruksi Terakhir</span>
          </h3>

          {timelineData.length > 0 ? (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timelineData}>
                  <XAxis dataKey="step" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }}
                  />
                  <Bar dataKey="Siklus T-States" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 italic font-sans text-xs">
              Jalankan program untuk melihat grafik siklus clock real-time.
            </div>
          )}
        </div>
      </div>

      {/* Detailed Instruction Trace Log Table */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
        <h3 className="font-bold text-slate-800 text-xs mb-2 font-sans flex items-center justify-between">
          <span>Jejak Riwayat Eksekusi (Trace Logs)</span>
          <span className="text-[10px] text-slate-500 font-mono">Total {logs.length} Langkah</span>
        </h3>

        <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-lg bg-white">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
              <tr>
                <th className="py-1.5 px-2">Langkah</th>
                <th className="py-1.5 px-2">PC</th>
                <th className="py-1.5 px-2">Instruksi</th>
                <th className="py-1.5 px-2">Hex Byte</th>
                <th className="py-1.5 px-2">T-States</th>
                <th className="py-1.5 px-2">A Reg</th>
                <th className="py-1.5 px-2 font-sans">Aksi / Penjelasan</th>
              </tr>
            </thead>
            <tbody>
              {logs.slice(-15).reverse().map((log) => (
                <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-1 px-2 text-slate-400">#{log.step}</td>
                  <td className="py-1 px-2 text-blue-700 font-bold">0x{log.pc.toString(16).toUpperCase().padStart(4, '0')}</td>
                  <td className="py-1 px-2 text-amber-700 font-bold">{log.mnemonic}</td>
                  <td className="py-1 px-2 text-slate-500">{log.bytesHex}</td>
                  <td className="py-1 px-2 text-purple-700 font-semibold">{log.tStates} T</td>
                  <td className="py-1 px-2 text-emerald-700 font-semibold">0x{log.registers.A.toString(16).toUpperCase().padStart(2, '0')}</td>
                  <td className="py-1 px-2 text-slate-600 font-sans text-[10px]">{log.actionSummary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
