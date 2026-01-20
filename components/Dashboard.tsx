
import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  TrendingUp, 
  Syringe, 
  Info, 
  MapPin, 
  Baby as BabyIcon, 
  Settings2, 
  X,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Hash,
  Map as MapIcon
} from 'lucide-react';
import { Child } from '../types';

type WidgetId = 'profile' | 'vaccinations' | 'growth' | 'tip' | 'alerts' | 'skills';

interface WidgetConfig {
  id: WidgetId;
  label: string;
  description: string;
}

const ALL_WIDGETS: WidgetConfig[] = [
  { id: 'profile', label: 'ملف الطفل', description: 'بيانات الولادة والعمر الحالي' },
  { id: 'vaccinations', label: 'التطعميات', description: 'نسبة الإكمال والموعد القادم' },
  { id: 'growth', label: 'النمو البدني', description: 'آخر قياسات الوزن والزيادة الشهرية' },
  { id: 'tip', label: 'نصيحة اليوم', description: 'توصيات يومية مخصصة لطفلك' },
  { id: 'alerts', label: 'التنبيهات الصحية', description: 'إشعارات المواعيد والتذكيرات' },
  { id: 'skills', label: 'تطور المهارات', description: 'متابعة المهارات الحركية واللغوية' },
];

const DEFAULT_WIDGETS: WidgetId[] = ['profile', 'vaccinations', 'growth', 'tip', 'alerts', 'skills'];

const DEFAULT_CHILD: Child = {
  id: '1',
  name: "آدم",
  birthDate: "2023-10-15",
  birthPlace: "الجزائر العاصمة - مستشفى مصطفى باشا",
  gender: 'male',
  healthRecordNumber: '2023/15420',
  state: 'الجزائر',
  municipality: 'سيدي امحمد'
};

const Dashboard: React.FC = () => {
  const [activeWidgets, setActiveWidgets] = useState<WidgetId[]>([]);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [childData, setChildData] = useState<Child>(DEFAULT_CHILD);

  // Initialize from localStorage
  useEffect(() => {
    const savedWidgets = localStorage.getItem('dashboard_widgets');
    const savedChild = localStorage.getItem('child_profile');

    if (savedWidgets) {
      try { setActiveWidgets(JSON.parse(savedWidgets)); } catch (e) { setActiveWidgets(DEFAULT_WIDGETS); }
    } else { setActiveWidgets(DEFAULT_WIDGETS); }

    if (savedChild) {
      try { setChildData(JSON.parse(savedChild)); } catch (e) { setChildData(DEFAULT_CHILD); }
    }
  }, []);

  const saveWidgets = (widgets: WidgetId[]) => {
    setActiveWidgets(widgets);
    localStorage.setItem('dashboard_widgets', JSON.stringify(widgets));
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('child_profile', JSON.stringify(childData));
    setIsProfileOpen(false);
  };

  const toggleWidget = (id: WidgetId) => {
    const newWidgets = activeWidgets.includes(id)
      ? activeWidgets.filter(w => w !== id)
      : [...activeWidgets, id];
    saveWidgets(newWidgets);
  };

  const calculateAge = (birthDate: string) => {
    const start = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffMonths = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30.44));
    return `${diffMonths} أشهر`;
  };

  const isVisible = (id: WidgetId) => activeWidgets.includes(id);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">أهلاً بك، أحمد 👋</h2>
          <p className="text-slate-500">هنا نظرة سريعة على الحالة الصحية لـ "{childData.name}"</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsCustomizeOpen(true)}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Settings2 size={18} />
            <span className="text-sm font-semibold">تخصيص الواجهة</span>
          </button>
          <div className="hidden sm:flex bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 items-center gap-3">
            <Calendar className="text-blue-600" size={20} />
            <div>
              <p className="text-xs text-slate-400">آخر موعد تطعيم</p>
              <p className="text-sm font-semibold">15 فبراير 2024</p>
            </div>
          </div>
        </div>
      </header>

      {/* Child Profile Card */}
      {isVisible('profile') && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
              <BabyIcon size={40} />
            </div>
            <div className="flex-1 text-center md:text-right">
              <div className="flex items-center justify-center md:justify-start gap-4 mb-1">
                <h3 className="text-2xl font-bold text-slate-800">{childData.name}</h3>
                <button 
                  onClick={() => setIsProfileOpen(true)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  <Edit3 size={18} />
                </button>
              </div>
              <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <Hash size={14} className="text-blue-500" />
                  <span>رقم الدفتر: {childData.healthRecordNumber || 'غير مسجل'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapIcon size={14} className="text-blue-500" />
                  <span>{childData.municipality}، {childData.state}</span>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 text-center">
              <p className="text-xs text-slate-400 mb-1">العمر الحالي</p>
              <p className="text-lg font-bold text-blue-600">{calculateAge(childData.birthDate)}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-50">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
              <Calendar size={18} className="text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">تاريخ الإزدياد</p>
                <p className="text-sm font-semibold text-slate-700">{childData.birthDate}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl">
              <MapPin size={18} className="text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">مكان الإزدياد</p>
                <p className="text-sm font-semibold text-slate-700">{childData.birthPlace}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats Grid */}
      {(isVisible('vaccinations') || isVisible('growth') || isVisible('tip')) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isVisible('vaccinations') && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in zoom-in duration-300">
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
          )}

          {isVisible('growth') && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in zoom-in duration-300">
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
          )}

          {isVisible('tip') && (
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-lg text-white animate-in fade-in zoom-in duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white/20 text-white rounded-2xl">
                  <Info size={24} />
                </div>
                <h3 className="font-semibold text-lg">نصيحة اليوم</h3>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                بدأ {childData.name} بمرحلة "الجلوس المستقر". حاول وضع وسائد خلفه وشجعه على استكشاف الألعاب بوضعية الجلوس لتقوية عضلات الظهر.
              </p>
              <button className="text-xs bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors border border-white/20">
                اكتشف المزيد
              </button>
            </div>
          )}
        </div>
      )}

      {(isVisible('alerts') || isVisible('skills')) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isVisible('alerts') && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="font-bold text-lg mb-4">التنبيهات الصحية</h3>
              <div className="space-y-4">
                {[
                  { type: 'warning', msg: 'موعد تطعيم MMR يقترب (بعد 5 أيام)', color: 'orange' },
                  { type: 'info', msg: 'تحسن ملحوظ في وتيرة النوم الليلي', color: 'blue' },
                  { type: 'alert', msg: 'يرجى تسجيل قياس محيط الرأس الشهري', color: 'red' }
                ].map((alert, i) => (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-2xl border`} style={{
                    backgroundColor: alert.color === 'orange' ? '#fffbeb' : alert.color === 'blue' ? '#eff6ff' : '#fef2f2',
                    borderColor: alert.color === 'orange' ? '#fef3c7' : alert.color === 'blue' ? '#dbeafe' : '#fee2e2'
                  }}>
                    <div className="mt-1" style={{ color: alert.color === 'orange' ? '#f59e0b' : alert.color === 'blue' ? '#3b82f6' : '#ef4444' }}>
                      <AlertCircle size={16} />
                    </div>
                    <p className="text-sm font-medium" style={{ color: alert.color === 'orange' ? '#92400e' : alert.color === 'blue' ? '#1e40af' : '#991b1b' }}>{alert.msg}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isVisible('skills') && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-left-4 duration-300">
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
          )}
        </div>
      )}

      {/* Profile Edit Modal */}
      {isProfileOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xl font-bold text-slate-800">تعديل بيانات الطفل</h3>
                <p className="text-sm text-slate-500">أدخل المعلومات الرسمية من الدفتر الصحي</p>
              </div>
              <button onClick={() => setIsProfileOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">إسم الطفل</label>
                  <input 
                    type="text"
                    required
                    value={childData.name}
                    onChange={e => setChildData({...childData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">رقم الدفتر الصحي الوطني</label>
                  <input 
                    type="text"
                    placeholder="مثلاً: 2023/15420"
                    value={childData.healthRecordNumber || ''}
                    onChange={e => setChildData({...childData, healthRecordNumber: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">تاريخ الإزدياد</label>
                  <input 
                    type="date"
                    required
                    value={childData.birthDate}
                    onChange={e => setChildData({...childData, birthDate: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">مكان الإزدياد</label>
                  <input 
                    type="text"
                    required
                    value={childData.birthPlace}
                    onChange={e => setChildData({...childData, birthPlace: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">الولاية</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثلاً: الجزائر"
                    value={childData.state || ''}
                    onChange={e => setChildData({...childData, state: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">البلدية</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثلاً: سيدي امحمد"
                    value={childData.municipality || ''}
                    onChange={e => setChildData({...childData, municipality: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="submit"
                  className="flex-1 bg-blue-600 text-white font-bold py-3.5 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  حفظ البيانات
                </button>
                <button 
                  type="button"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex-1 bg-slate-100 text-slate-600 font-bold py-3.5 rounded-2xl hover:bg-slate-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customize Modal */}
      {isCustomizeOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-800">تخصيص لوحة المعلومات</h3>
                <p className="text-sm text-slate-500">اختر العناصر التي تريد رؤيتها في الصفحة الرئيسية</p>
              </div>
              <button onClick={() => setIsCustomizeOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              {ALL_WIDGETS.map((widget) => {
                const isActive = activeWidgets.includes(widget.id);
                return (
                  <button
                    key={widget.id}
                    onClick={() => toggleWidget(widget.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-right ${
                      isActive 
                        ? 'bg-blue-50 border-blue-500 shadow-sm' 
                        : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      isActive ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white border-slate-300'
                    }`}>
                      {isActive && <CheckCircle2 size={16} />}
                    </div>
                    <div className="flex-1">
                      <p className={`font-bold ${isActive ? 'text-blue-900' : 'text-slate-700'}`}>
                        {widget.label}
                      </p>
                      <p className={`text-xs ${isActive ? 'text-blue-700/70' : 'text-slate-400'}`}>
                        {widget.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-6 bg-slate-50 flex gap-3">
              <button 
                onClick={() => setIsCustomizeOpen(false)}
                className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                حفظ التغييرات
              </button>
              <button 
                onClick={() => saveWidgets(DEFAULT_WIDGETS)}
                className="flex-1 bg-white text-slate-600 font-bold py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all"
              >
                إعادة التعيين
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
