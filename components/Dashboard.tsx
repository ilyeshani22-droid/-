
import React from 'react';
import { Calendar, TrendingUp, Syringe, Info, MapPin, Baby as BabyIcon } from 'lucide-react';

const Dashboard: React.FC = () => {
  // Mock child data
  const childInfo = {
    name: "آدم",
    birthDate: "15 أكتوبر 2023",
    birthPlace: "الجزائر العاصمة - مستشفى مصطفى باشا",
    age: "9 أشهر"
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">أهلاً بك، أحمد 👋</h2>
          <p className="text-slate-500">هنا نظرة سريعة على الحالة الصحية لـ "{childInfo.name}"</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
          <Calendar className="text-blue-600" size={20} />
          <div>
            <p className="text-xs text-slate-400">آخر موعد تطعيم</p>
            <p className="text-sm font-semibold">15 فبراير 2024</p>
          </div>
        </div>
      </header>

      {/* Child Profile Card */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-6">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
          <BabyIcon size={40} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 w-full text-center md:text-right">
          <div>
            <p className="text-xs text-slate-400 mb-1">تاريخ الإزدياد</p>
            <p className="font-bold text-slate-800 flex items-center justify-center md:justify-start gap-2">
              <Calendar size={16} className="text-blue-500" />
              {childInfo.birthDate}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">مكان الإزدياد</p>
            <p className="font-bold text-slate-800 flex items-center justify-center md:justify-start gap-2">
              <MapPin size={16} className="text-blue-500" />
              {childInfo.birthPlace}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">العمر الحالي</p>
            <p className="font-bold text-slate-800">{childInfo.age}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
              <Syringe size={24} />
            </div>
            <h3 className="font-semibold text-lg">التطعيمات</h3>
          </div>
          <p className="text-3xl font-bold text-slate-800 mb-1">8/12</p>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
            <div className="bg-green-500 h-full w-[66%]" />
          </div>
          <p className="text-sm text-slate-500">الموعد القادم: <span className="font-medium text-slate-700">لقاح MMR (الشهر 11)</span></p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <TrendingUp size={24} />
            </div>
            <h3 className="font-semibold text-lg">النمو البدني</h3>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <p className="text-3xl font-bold text-slate-800">8.5</p>
            <p className="text-slate-500">كغ</p>
          </div>
          <p className="text-sm text-green-600 flex items-center gap-1 font-medium">
            <span>+0.4 كغ منذ الشهر الماضي</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">آخر قياس: منذ 12 يومًا</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-lg text-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 text-white rounded-2xl">
              <Info size={24} />
            </div>
            <h3 className="font-semibold text-lg">نصيحة اليوم</h3>
          </div>
          <p className="text-sm leading-relaxed mb-4">
            بدأ آدم بمرحلة "الجلوس المستقر". حاول وضع وسائد خلفه وشجعه على استكشاف الألعاب بوضعية الجلوس لتقوية عضلات الظهر.
          </p>
          <button className="text-xs bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors border border-white/20">
            اكتشف المزيد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-lg mb-4">التنبيهات الصحية</h3>
          <div className="space-y-4">
            {[
              { type: 'warning', msg: 'موعد تطعيم MMR يقترب (بعد 5 أيام)', color: 'orange' },
              { type: 'info', msg: 'تحسن ملحوظ في وتيرة النوم الليلي', color: 'blue' },
              { type: 'alert', msg: 'يرجى تسجيل قياس محيط الرأس الشهري', color: 'red' }
            ].map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-2xl bg-${alert.color}-50 border border-${alert.color}-100`}>
                <div className={`mt-1 w-2 h-2 rounded-full bg-${alert.color}-500`} />
                <p className={`text-sm text-${alert.color}-800 font-medium`}>{alert.msg}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">تطور المهارات</h3>
            <span className="text-xs text-blue-600 font-medium cursor-pointer">عرض التفاصيل</span>
          </div>
          <div className="space-y-4">
            {[
              { skill: 'المهارات الحركية الكبرى', progress: 85 },
              { skill: 'التواصل الاجتماعي', progress: 70 },
              { skill: 'المهارات اللغوية', progress: 45 },
            ].map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{s.skill}</span>
                  <span className="text-slate-400">{s.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full" style={{ width: `${s.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
