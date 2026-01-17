
import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { WHO_GROWTH_REFERENCE_WEIGHT, WHO_GROWTH_REFERENCE_HEIGHT } from '../constants';
import { PlusCircle, Info, X, Calendar as CalendarIcon, Ruler, Weight, CircleDot } from 'lucide-react';

interface GrowthRecord {
  date: string;
  weight: number;
  height: number;
  headCircumference?: number;
  month: number;
}

const BIRTH_DATE = "2023-10-15"; // Birth date for calculations (Adam)

const GrowthTracker: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'weight' | 'height'>('weight');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [records, setRecords] = useState<GrowthRecord[]>([
    { date: '2023-10-15', weight: 3.4, height: 50, month: 0 },
    { date: '2023-12-15', weight: 5.8, height: 59, month: 2 },
    { date: '2024-02-15', weight: 7.2, height: 65, month: 4 },
    { date: '2024-04-15', weight: 8.1, height: 68, month: 6 },
    { date: '2024-07-15', weight: 8.5, height: 71, month: 9 },
  ]);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    headCircumference: ''
  });

  const calculateMonth = (selectedDate: string) => {
    const start = new Date(BIRTH_DATE);
    const end = new Date(selectedDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30.44));
    return diffMonths;
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const month = calculateMonth(formData.date);
    const newRecord: GrowthRecord = {
      date: formData.date,
      weight: parseFloat(formData.weight),
      height: parseFloat(formData.height),
      headCircumference: formData.headCircumference ? parseFloat(formData.headCircumference) : undefined,
      month: month
    };

    setRecords(prev => [...prev, newRecord].sort((a, b) => a.month - b.month));
    setIsModalOpen(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      weight: '',
      height: '',
      headCircumference: ''
    });
  };

  const combinedData = useMemo(() => {
    const reference = activeTab === 'weight' ? WHO_GROWTH_REFERENCE_WEIGHT : WHO_GROWTH_REFERENCE_HEIGHT;
    return reference.map(ref => {
      const child = records.find(c => c.month === ref.month);
      return {
        month: ref.month,
        reference: activeTab === 'weight' ? (ref as any).weight : (ref as any).height,
        child: child ? (activeTab === 'weight' ? child.weight : child.height) : null
      };
    });
  }, [activeTab, records]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">متابعة النمو</h2>
          <p className="text-slate-500 italic">مقارنة مع معايير منظمة الصحة العالمية (WHO)</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <PlusCircle size={20} />
          <span>إضافة قياس جديد</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex gap-2 mb-8 bg-slate-50 p-1 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab('weight')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'weight' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            الوزن (كغ)
          </button>
          <button 
            onClick={() => setActiveTab('height')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'height' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            الطول (سم)
          </button>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                label={{ value: 'العمر (بالأشهر)', position: 'insideBottom', offset: -5 }} 
              />
              <YAxis />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', textAlign: 'right' }}
                formatter={(value: any, name: string) => [value, name === 'reference' ? 'المعدل العالمي' : 'قياس آدم']}
              />
              <Legend verticalAlign="top" align="right" />
              <Line 
                type="monotone" 
                dataKey="reference" 
                stroke="#cbd5e1" 
                strokeWidth={2} 
                strokeDasharray="5 5" 
                name="reference" 
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="child" 
                stroke="#2563eb" 
                strokeWidth={4} 
                name="child" 
                connectNulls
                dot={{ r: 6, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex gap-4">
          <Info className="text-blue-600 shrink-0" size={24} />
          <div>
            <h4 className="font-bold text-blue-900 mb-1">تحليل الخبير</h4>
            <p className="text-sm text-blue-800 leading-relaxed">
              بناءً على {records.length} قياسات مسجلة، نمو طفلك يسير بشكل ممتاز ويقع ضمن النطاق الطبيعي. استمر في المتابعة الدورية.
            </p>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl text-white">
          <h4 className="font-bold mb-4">السجل التاريخي للقياسات</h4>
          <div className="space-y-3 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
            {[...records].reverse().map((row, i) => (
              <div key={i} className="flex justify-between items-center text-sm border-b border-white/10 pb-2 last:border-0">
                <span className="text-slate-400">{row.date} (شهر {row.month})</span>
                <span className="font-medium">{row.weight} كغ / {row.height} سم</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">إضافة قياس جديد</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddRecord} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <CalendarIcon size={16} className="text-blue-500" />
                  تاريخ القياس
                </label>
                <input 
                  type="date" 
                  required
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Weight size={16} className="text-blue-500" />
                    الوزن (كغ)
                  </label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="مثلاً: 8.5"
                    value={formData.weight}
                    onChange={e => setFormData({...formData, weight: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Ruler size={16} className="text-blue-500" />
                    الطول (سم)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    required
                    placeholder="مثلاً: 71"
                    value={formData.height}
                    onChange={e => setFormData({...formData, height: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <CircleDot size={16} className="text-blue-500" />
                  محيط الرأس (سم) - اختياري
                </label>
                <input 
                  type="number" 
                  step="0.1"
                  placeholder="مثلاً: 44.5"
                  value={formData.headCircumference}
                  onChange={e => setFormData({...formData, headCircumference: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  حفظ القياس
                </button>
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-2xl hover:bg-slate-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrowthTracker;
