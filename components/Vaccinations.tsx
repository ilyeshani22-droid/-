
import React from 'react';
import { ALGERIAN_VACCINATION_SCHEDULE } from '../constants';
import { CheckCircle2, Clock, ShieldCheck, Printer } from 'lucide-react';

const Vaccinations: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">برنامج التطعيمات</h2>
          <p className="text-slate-500">الجدول الوطني للتلقيح - الجمهورية الجزائرية</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2.5 rounded-2xl hover:bg-slate-700 transition-all shadow-md">
          <Printer size={20} />
          <span>استخراج شهادة تلقيح</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
          <ShieldCheck className="text-blue-600" />
          <h3 className="font-bold">سجل اللقاحات الحالي</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {ALGERIAN_VACCINATION_SCHEDULE.map((vac) => (
            <div key={vac.id} className="p-6 flex flex-col md:flex-row md:items-center gap-6 hover:bg-slate-50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-bold text-slate-800">{vac.name}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    vac.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {vac.status === 'completed' ? 'مكتمل' : 'قيد الانتظار'}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{vac.description}</p>
                {vac.dateAdministered && (
                  <p className="text-xs text-slate-400 mt-2">تاريخ التلقيح: {vac.dateAdministered}</p>
                )}
              </div>
              
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Clock size={16} className="text-slate-400" />
                  <span>عمر {vac.targetAge} شهرًا</span>
                </div>
                {vac.status === 'completed' ? (
                  <div className="flex items-center gap-2 text-green-600 font-bold">
                    <CheckCircle2 size={20} />
                    <span className="text-sm">تم بنجاح</span>
                  </div>
                ) : (
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-700 transition-all">
                    تأكيد التلقيح
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
        <h4 className="font-bold text-amber-900 mb-2">ملاحظات هامة بعد التلقيح</h4>
        <ul className="text-sm text-amber-800 space-y-2 list-disc list-inside">
          <li>قد يعاني الطفل من حمى خفيفة خلال 24 ساعة القادمة.</li>
          <li>يمكن وضع كمادات باردة على مكان الحقنة في حال وجود تورم.</li>
          <li>استشر الطبيب في حال استمرار الحمى لأكثر من 48 ساعة أو ظهور طفح جلدي غير عادي.</li>
        </ul>
      </div>
    </div>
  );
};

export default Vaccinations;
