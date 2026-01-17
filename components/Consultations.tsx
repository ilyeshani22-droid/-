
import React, { useState } from 'react';
import { Stethoscope, PlusCircle, Calendar, User, FileText, X } from 'lucide-react';
import { Consultation } from '../types';

const Consultations: React.FC = () => {
  const [consultations, setConsultations] = useState<Consultation[]>([
    {
      id: '1',
      date: '2024-05-10',
      doctorName: 'د. ليلى بن منصور',
      specialty: 'طبيبة أطفال',
      reason: 'فحص دوري وفحص الحساسية',
      notes: 'الطفل في حالة جيدة، تمت التوصية بالبدء في تقديم الأطعمة الصلبة تدريجياً.'
    },
    {
      id: '2',
      date: '2024-02-15',
      doctorName: 'د. سمير حمادي',
      specialty: 'طبيب عام',
      reason: 'نزلة برد وسعال خفيف',
      notes: 'وصف فيتامين سي وشراب مهدئ للسعال. الحرارة كانت طبيعية.'
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    doctorName: '',
    specialty: '',
    reason: '',
    notes: ''
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: Consultation = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData
    };
    setConsultations([newEntry, ...consultations]);
    setIsModalOpen(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      doctorName: '',
      specialty: '',
      reason: '',
      notes: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">الإستشارات الطبية</h2>
          <p className="text-slate-500 italic">سجل زيارات الطبيب والتشخيصات</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <PlusCircle size={20} />
          <span>إضافة إستشارة</span>
        </button>
      </div>

      <div className="grid gap-6">
        {consultations.length > 0 ? (
          consultations.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <Stethoscope size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{item.reason}</h3>
                    <div className="flex flex-wrap gap-4 mt-1">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <User size={16} />
                        <span>{item.doctorName} - {item.specialty}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar size={16} />
                        <span>{item.date}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" />
                  ملاحظات الطبيب:
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.notes}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-12 rounded-3xl text-center border-2 border-dashed border-slate-200">
            <Stethoscope size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">لا يوجد سجل إستشارات حتى الآن.</p>
          </div>
        )}
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">تسجيل إستشارة طبية</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">التاريخ</label>
                  <input 
                    type="date" 
                    required
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">إسم الطبيب</label>
                  <input 
                    type="text" 
                    required
                    placeholder="مثلاً: د. أحمد"
                    value={formData.doctorName}
                    onChange={e => setFormData({...formData, doctorName: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">التخصص</label>
                <input 
                  type="text" 
                  placeholder="مثلاً: طب أطفال، عام..."
                  value={formData.specialty}
                  onChange={e => setFormData({...formData, specialty: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">سبب الزيارة / التشخيص</label>
                <input 
                  type="text" 
                  required
                  placeholder="مثلاً: فحص روتيني، حمى..."
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">ملاحظات الطبيب</label>
                <textarea 
                  rows={3}
                  placeholder="اكتب تفاصيل التشخيص أو الأدوية الموصوفة..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-all"
                >
                  حفظ الإستشارة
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

export default Consultations;
