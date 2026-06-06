import React, { useState, useEffect } from 'react';
import { Stethoscope, PlusCircle, Calendar, User, FileText, X, Loader2 } from 'lucide-react';
import { Consultation } from '../types';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const Consultations: React.FC = () => {
  const { user, isGuest } = useFirebase();
  const { t } = useLanguage();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    if (isGuest) {
      const stored = localStorage.getItem('guest_consultations');
      setConsultations(stored ? JSON.parse(stored) : []);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users', user.uid, 'consultations'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Consultation));
      setConsultations(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/consultations`);
      setLoading(false);
    });

    return unsubscribe;
  }, [user, isGuest]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    doctorName: '',
    specialty: '',
    reason: '',
    notes: ''
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (isGuest) {
      const stored = localStorage.getItem('guest_consultations');
      const list = stored ? JSON.parse(stored) : [];
      const newConsult = {
        id: 'guest_' + Math.random().toString(36).substring(7),
        ...formData,
        updatedAt: new Date().toISOString()
      };
      const updatedList = [newConsult, ...list];
      localStorage.setItem('guest_consultations', JSON.stringify(updatedList));
      setConsultations(updatedList);
      setIsModalOpen(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        doctorName: '',
        specialty: '',
        reason: '',
        notes: ''
      });
      return;
    }

    try {
      await addDoc(collection(db, 'users', user.uid, 'consultations'), {
        ...formData,
        updatedAt: serverTimestamp()
      });
      setIsModalOpen(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        doctorName: '',
        specialty: '',
        reason: '',
        notes: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/consultations`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">{t('consultations.loadingHistory')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{t('consultations.title')}</h2>
          <p className="text-slate-500 italic">{t('consultations.subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl hover:bg-blue-700 transition-all shadow-md"
        >
          <PlusCircle size={20} />
          <span>{t('consultations.addConsultation')}</span>
        </button>
      </div>

      <div className="grid gap-6">
        {consultations.length > 0 ? (
          consultations.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Stethoscope size={24} /></div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{item.reason}</h3>
                    <div className="flex flex-wrap gap-4 mt-1 text-sm text-slate-500">
                      <div className="flex items-center gap-2"><User size={16} /><span>{item.doctorName} - {item.specialty}</span></div>
                      <div className="flex items-center gap-2"><Calendar size={16} /><span>{item.date}</span></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border">
                <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"><FileText size={16} className="text-blue-500" />{t('consultations.doctorNotes')}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{item.notes}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-12 rounded-3xl text-center border-2 border-dashed border-slate-200">
            <Stethoscope size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">{t('consultations.noConsultations')}</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">{t('consultations.recordingTitle')}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-sm font-semibold">{t('growth.measurementDate')}</label><input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none" /></div>
                <div className="space-y-1"><label className="text-sm font-semibold">{t('consultations.doctorName')}</label><input required placeholder="Dr. ..." value={formData.doctorName} onChange={e => setFormData({...formData, doctorName: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none" /></div>
              </div>
              <div className="space-y-1"><label className="text-sm font-semibold">{t('consultations.specialty')}</label><input placeholder="..." value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none" /></div>
              <div className="space-y-1"><label className="text-sm font-semibold">{t('consultations.reason')}</label><input required placeholder="..." value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none" /></div>
              <div className="space-y-1"><label className="text-sm font-semibold">{t('consultations.notes')}</label><textarea rows={3} placeholder="..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-3 bg-slate-50 border rounded-xl outline-none resize-none" /></div>
              <div className="pt-2 flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-100">{t('consultations.saveConsultation')}</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl">{t('common.cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Consultations;
