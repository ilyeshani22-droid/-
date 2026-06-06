import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { WHO_GROWTH_REFERENCE_WEIGHT, WHO_GROWTH_REFERENCE_HEIGHT } from '../constants';
import { PlusCircle, Info, X, Calendar as CalendarIcon, Ruler, Weight, CircleDot, Loader2 } from 'lucide-react';
import { GrowthRecord, Child } from '../types';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const GrowthTracker: React.FC = () => {
  const { user, isGuest } = useFirebase();
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab ] = useState<'weight' | 'height'>('weight');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [birthDate, setBirthDate] = useState<string>("2023-10-15");
  const [records, setRecords] = useState<GrowthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    headCircumference: ''
  });

  useEffect(() => {
    if (!user) return;

    if (isGuest) {
      const storedChild = localStorage.getItem('guest_child_data');
      if (storedChild) {
        setBirthDate(JSON.parse(storedChild).birthDate);
      }
      const storedGrowth = localStorage.getItem('guest_growth_records');
      setRecords(storedGrowth ? JSON.parse(storedGrowth) : []);
      setLoading(false);
      return;
    }

    const fetchChildData = async () => {
      try {
        const childDoc = await getDoc(doc(db, 'users', user.uid));
        if (childDoc.exists()) {
          setBirthDate((childDoc.data() as Child).birthDate);
        }
      } catch (error) {
        console.error("Error fetching child data:", error);
      }
    };

    fetchChildData();

    const q = query(collection(db, 'users', user.uid, 'growth'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as GrowthRecord);
      setRecords(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/growth`);
      setLoading(false);
    });

    return unsubscribe;
  }, [user, isGuest]);

  const calculateMonth = (selectedDate: string) => {
    const start = new Date(birthDate);
    const end = new Date(selectedDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30.44));
    return diffMonths;
  };

  const calculateBMI = (weight: number, heightCm: number) => {
    if (!weight || !heightCm) return 0;
    const heightM = heightCm / 100;
    return parseFloat((weight / (heightM * heightM)).toFixed(2));
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const month = calculateMonth(formData.date);
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    const newRecord = {
      date: formData.date,
      weight: weight,
      height: height,
      headCircumference: formData.headCircumference ? parseFloat(formData.headCircumference) : null,
      bmi: calculateBMI(weight, height),
      ageInMonths: month,
      updatedAt: new Date().toISOString()
    };

    if (isGuest) {
      const storedGrowth = localStorage.getItem('guest_growth_records');
      const currentList: any[] = storedGrowth ? JSON.parse(storedGrowth) : [];
      const updatedList = [...currentList, newRecord].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      localStorage.setItem('guest_growth_records', JSON.stringify(updatedList));
      setRecords(updatedList);
      setIsModalOpen(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        weight: '',
        height: '',
        headCircumference: ''
      });
      return;
    }

    try {
      await addDoc(collection(db, 'users', user.uid, 'growth'), {
        ...newRecord,
        updatedAt: serverTimestamp()
      });
      setIsModalOpen(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        weight: '',
        height: '',
        headCircumference: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/growth`);
    }
  };

  const combinedData = useMemo(() => {
    const reference = activeTab === 'weight' ? WHO_GROWTH_REFERENCE_WEIGHT : WHO_GROWTH_REFERENCE_HEIGHT;
    return reference.map(ref => {
      const child = records.find(c => Math.abs(c.ageInMonths - ref.month) <= 1);
      return {
        month: ref.month,
        reference: activeTab === 'weight' ? (ref as any).weight : (ref as any).height,
        child: child ? (activeTab === 'weight' ? child.weight : child.height) : null
      };
    });
  }, [activeTab, records]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">{t('growth.loadingRecords')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{t('growth.title')}</h2>
          <p className="text-slate-500 italic">{t('growth.subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <PlusCircle size={20} />
          <span>{t('growth.newMeasurement')}</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex gap-2 mb-8 bg-slate-50 p-1 rounded-2xl w-fit">
          <button 
            onClick={() => setActiveTab('weight')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'weight' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            {t('growth.weight')}
          </button>
          <button 
            onClick={() => setActiveTab('height')}
            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'height' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
          >
            {t('growth.height')}
          </button>
        </div>

        <div className="h-[400px] w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" label={{ value: language === 'ar' ? 'الأشهر' : 'Months', position: 'insideBottom', offset: -5 }} />
              <YAxis />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: any, name: string) => [
                  value, 
                  name === 'reference' ? t('growth.worldStandard') : t('growth.myChild')
                ]}
              />
              <Legend verticalAlign="top" align="right" />
              <Line type="monotone" dataKey="reference" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="5 5" name="reference" dot={false} />
              <Line type="monotone" dataKey="child" stroke="#2563eb" strokeWidth={4} name="child" connectNulls dot={{ r: 6, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {records.length > 0 && (
        <div className="bg-slate-900 p-6 rounded-3xl text-white">
          <h4 className="font-bold mb-4">{t('growth.historyTitle')} ({records.length})</h4>
          <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {[...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((row, i) => (
              <div key={i} className="flex justify-between items-center text-sm border-b border-white/10 pb-2 last:border-0">
                <span className="text-slate-400">{row.date} ({row.ageInMonths} {t('common.months')})</span>
                <div className="flex flex-col items-end">
                  <span className="font-medium text-white">
                    {row.weight} {t('common.kg')} / {row.height} {t('common.cm')}
                  </span>
                  {row.bmi && (
                    <span className="text-[10px] text-blue-400 font-bold">BMI: {row.bmi}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">{t('growth.newMeasurement')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddRecord} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold flex items-center gap-2"><CalendarIcon size={16} className="text-blue-500" />{t('growth.measurementDate')}</label>
                <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold flex items-center gap-2"><Weight size={16} className="text-blue-500" />{t('growth.weight')}</label>
                  <input type="number" step="0.01" required placeholder="8.5" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold flex items-center gap-2"><Ruler size={16} className="text-blue-500" />{t('growth.height')}</label>
                  <input type="number" step="0.1" required placeholder="71" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-2xl outline-none" />
                </div>
              </div>
              
              {(formData.weight && formData.height) && (
                <div className="bg-blue-50 p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-700">
                    <CircleDot size={18} />
                    <span className="text-sm font-bold">{t('growth.bmiExpected')}</span>
                  </div>
                  <span className="text-lg font-black text-blue-600">
                    {calculateBMI(parseFloat(formData.weight), parseFloat(formData.height))}
                  </span>
                </div>
              )}
              
              <div className="pt-2 flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-100">{t('growth.saveMeasurement')}</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-2xl">{t('common.cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrowthTracker;
