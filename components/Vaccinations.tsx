import React, { useState, useEffect } from 'react';
import { ALGERIAN_VACCINATION_SCHEDULE } from '../constants';
import { CheckCircle2, Clock, ShieldCheck, Printer, Loader2 } from 'lucide-react';
import { Vaccination } from '../types';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { collection, query, onSnapshot, doc, setDoc, getDocs, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const Vaccinations: React.FC = () => {
  const { user, isGuest } = useFirebase();
  const { t, language } = useLanguage();
  const [schedule, setSchedule] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    if (isGuest) {
      const stored = localStorage.getItem('guest_vaccinations');
      if (stored) {
        setSchedule(JSON.parse(stored));
      } else {
        localStorage.setItem('guest_vaccinations', JSON.stringify(ALGERIAN_VACCINATION_SCHEDULE));
        setSchedule(ALGERIAN_VACCINATION_SCHEDULE);
      }
      setLoading(false);
      return;
    }

    const vacsRef = collection(db, 'users', user.uid, 'vaccinations');
    
    // Initial setup if empty
    const checkAndInit = async () => {
      const snap = await getDocs(vacsRef);
      if (snap.empty) {
        const batch = writeBatch(db);
        ALGERIAN_VACCINATION_SCHEDULE.forEach(vac => {
          const docRef = doc(vacsRef, vac.id);
          batch.set(docRef, vac);
        });
        await batch.commit();
      }
    };

    checkAndInit().then(() => {
      const unsubscribe = onSnapshot(vacsRef, (snapshot) => {
        const data = snapshot.docs.map(doc => doc.data() as Vaccination);
        // Sort by targetAge
        setSchedule(data.sort((a, b) => a.targetAge - b.targetAge));
        setLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/vaccinations`);
        setLoading(false);
      });
      return unsubscribe;
    });

  }, [user, isGuest]);

  const toggleVaccine = async (id: string) => {
    if (!user) return;
    
    const vac = schedule.find(v => v.id === id);
    if (!vac) return;

    const isCompleted = vac.status === 'completed';
    const updatedVac = {
      ...vac,
      status: isCompleted ? 'pending' : 'completed',
      dateAdministered: isCompleted ? null : new Date().toISOString().split('T')[0]
    };

    if (isGuest) {
      const updatedSchedule = schedule.map(v => v.id === id ? updatedVac : v);
      localStorage.setItem('guest_vaccinations', JSON.stringify(updatedSchedule));
      setSchedule(updatedSchedule);
      return;
    }

    try {
      await setDoc(doc(db, 'users', user.uid, 'vaccinations', id), updatedVac);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/vaccinations/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">{t('vaccinations.loadingSchedule')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{t('vaccinations.title')}</h2>
          <p className="text-slate-500">{t('vaccinations.subtitle')}</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-2xl hover:bg-slate-700 transition-all shadow-md">
          <Printer size={20} />
          <span>{t('vaccinations.exportCertificate')}</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
          <ShieldCheck className="text-blue-600" />
          <h3 className="font-bold">{t('vaccinations.currentSchedule')}</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {schedule.map((vac) => (
            <div key={vac.id} className="p-6 flex flex-col md:flex-row md:items-center gap-6 hover:bg-slate-50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-bold text-slate-800">{vac.name}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    vac.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {vac.status === 'completed' ? t('vaccinations.completed') : t('vaccinations.pending')}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{vac.description}</p>
                {vac.dateAdministered && (
                  <p className="text-xs text-slate-400 mt-2 font-medium">{t('vaccinations.dateAdministered', { date: vac.dateAdministered })}</p>
                )}
              </div>
              
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Clock size={16} className="text-slate-400" />
                  <span>{t('vaccinations.ageMonths', { age: vac.targetAge })}</span>
                </div>
                <button 
                  onClick={() => toggleVaccine(vac.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    vac.status === 'completed' 
                    ? 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {vac.status === 'completed' ? t('vaccinations.cancelConfirmation') : t('vaccinations.confirmVaccination')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Vaccinations;
