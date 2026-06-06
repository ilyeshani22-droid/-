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
  Map as MapIcon,
  Plus,
  ShoppingBag,
  Stethoscope,
  Star,
  ChevronLeft,
  Megaphone,
  ArrowRight,
  LogIn,
  LogOut,
  Loader2,
  User
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Child, GrowthRecord, Vaccination } from '../types';
import { ALGERIAN_VACCINATION_SCHEDULE } from '../constants';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { doc, getDoc, setDoc, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

type WidgetId = 'profile' | 'vaccinations' | 'growth' | 'services' | 'tip' | 'alerts' | 'campaign';

const DEFAULT_WIDGETS: WidgetId[] = ['profile', 'vaccinations', 'growth', 'services', 'tip', 'alerts', 'campaign'];

const Dashboard: React.FC = () => {
  const { user, login, logout, enterAsGuest, isGuest, loading: authLoading } = useFirebase();
  const { t, language } = useLanguage();
  const [activeWidgets, setActiveWidgets] = useState<WidgetId[]>([]);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [childData, setChildData] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    vaccineProgress: 0,
    lastWeight: 0,
    nextVaccine: '...'
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        if (isGuest) {
          const storedChild = localStorage.getItem('guest_child_data');
          if (storedChild) {
            setChildData(JSON.parse(storedChild));
            setIsOnboarding(false);
          } else {
            setIsOnboarding(true);
          }

          const savedWidgets = localStorage.getItem('dashboard_widgets');
          if (savedWidgets) {
            try { setActiveWidgets(JSON.parse(savedWidgets)); } catch (e) { setActiveWidgets(DEFAULT_WIDGETS); }
          } else { setActiveWidgets(DEFAULT_WIDGETS); }

          const storedGrowth = localStorage.getItem('guest_growth_records');
          const growth: GrowthRecord[] = storedGrowth ? JSON.parse(storedGrowth) : [];
          const lastWeight = growth.length > 0 ? growth[growth.length - 1].weight : 0;

          const storedVacs = localStorage.getItem('guest_vaccinations');
          const vacs: Vaccination[] = storedVacs ? JSON.parse(storedVacs) : ALGERIAN_VACCINATION_SCHEDULE;
          const completed = vacs.filter(v => v.status === 'completed').length;
          const nextVac = vacs.find(v => v.status === 'pending');

          setStats({
            vaccineProgress: Math.round((completed / vacs.length) * 100),
            lastWeight,
            nextVaccine: nextVac ? nextVac.name : (language === 'ar' ? 'مكتمل' : 'Completed')
          });
          setLoading(false);
          return;
        }

        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const data = userDoc.data() as Child;
          setChildData(data);
          setIsOnboarding(false);
        } else {
          setIsOnboarding(true);
        }

        // Fetch Widgets (could also be in Firestore, but localStorage is fine for UI preferences)
        const savedWidgets = localStorage.getItem('dashboard_widgets');
        if (savedWidgets) {
          try { setActiveWidgets(JSON.parse(savedWidgets)); } catch (e) { setActiveWidgets(DEFAULT_WIDGETS); }
        } else { setActiveWidgets(DEFAULT_WIDGETS); }

        // Fetch Stats from Firestore Subcollections
        const growthColl = query(collection(db, 'users', user.uid, 'growth'), orderBy('date', 'desc'));
        const growthSnap = await getDocs(growthColl);
        const growth: GrowthRecord[] = growthSnap.docs.map(d => d.data() as GrowthRecord);
        const lastWeight = growth.length > 0 ? growth[0].weight : 0;

        const vacsColl = collection(db, 'users', user.uid, 'vaccinations');
        const vacsSnap = await getDocs(vacsColl);
        const vacs: Vaccination[] = vacsSnap.empty ? ALGERIAN_VACCINATION_SCHEDULE : vacsSnap.docs.map(d => d.data() as Vaccination);
        
        const completed = vacs.filter(v => v.status === 'completed').length;
        const nextVac = vacs.find(v => v.status === 'pending');

        setStats({
          vaccineProgress: Math.round((completed / vacs.length) * 100),
          lastWeight,
          nextVaccine: nextVac ? nextVac.name : (language === 'ar' ? 'مكتمل' : 'Completed')
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, language, isGuest]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (childData && user) {
      if (isGuest) {
        localStorage.setItem('guest_child_data', JSON.stringify(childData));
        setIsProfileOpen(false);
        setIsOnboarding(false);
        return;
      }
      try {
        await setDoc(doc(db, 'users', user.uid), childData);
        setIsProfileOpen(false);
        setIsOnboarding(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }
    }
  };

  const calculateAge = (birthDate: string) => {
    const start = new Date(birthDate);
    const now = new Date();
    const diffMonths = Math.floor(Math.abs(now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    return `${diffMonths} ${t('common.months')}`;
  };

  const isVisible = (id: WidgetId) => activeWidgets.includes(id);

  if (authLoading || (user && loading)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">{t('dashboard.loadingData')}</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100 max-w-lg w-full text-center space-y-8 animate-in fade-in zoom-in slide-in-from-bottom-12">
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-xl shadow-blue-200 rotate-3">
            <BabyIcon size={48} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">{t('dashboard.title')}</h1>
            <p className="text-slate-500 mt-3 leading-relaxed">
              {t('dashboard.subtitle')}
            </p>
          </div>
          
          <div className="space-y-4">
            <button 
              onClick={login}
              className="w-full bg-blue-600 text-white font-bold py-5 rounded-[1.5rem] flex items-center justify-center gap-4 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 group"
            >
              <LogIn size={24} className="group-hover:translate-x-1 transition-transform" />
              {t('dashboard.loginGoogle')}
            </button>
            
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <div className="h-[1px] bg-slate-100 flex-1"></div>
              <span>{t('common.or')}</span>
              <div className="h-[1px] bg-slate-100 flex-1"></div>
            </div>

            <button 
              onClick={enterAsGuest}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 font-bold py-4 rounded-[1.5rem] flex items-center justify-center gap-3 hover:bg-slate-100 transition-all group"
            >
              <User size={20} className="text-slate-500" />
              {t('dashboard.loginGuest')}
            </button>
          </div>

          <p className="text-[10px] text-slate-400">{t('dashboard.encryptionDisclaimer')}</p>
        </div>
      </div>
    );
  }

  if (isOnboarding) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 max-w-lg w-full text-center space-y-6 animate-in fade-in slide-in-from-bottom-8">
          <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-200 rotate-3">
            <BabyIcon size={48} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">{t('dashboard.onboardingTitle', { name: user.displayName || '' })}</h1>
            <p className="text-slate-500 mt-2">{t('dashboard.onboardingSubtitle')}</p>
          </div>
          <button 
            onClick={() => {
              setChildData({ id: user.uid, name: '', birthDate: '', birthPlace: '', gender: 'male' });
              setIsProfileOpen(true);
            }}
            className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Plus size={24} />
            {t('dashboard.onboardingAddChild')}
          </button>
          <button onClick={logout} className="text-slate-400 text-sm hover:text-red-500 flex items-center gap-2 mx-auto decoration-dotted underline underline-offset-4">
            <LogOut size={16} /> {t('dashboard.onboardingLogout')}
          </button>
        </div>
        {isProfileOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-800">{t('dashboard.setupChildProfile')}</h3>
                <button onClick={() => setIsProfileOpen(false)} className="p-2 hover:bg-white rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleUpdateProfile} className="p-8 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold">{t('dashboard.childName')}</label>
                    <input required className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" onChange={e => setChildData({...childData!, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold">{t('dashboard.birthDate')}</label>
                    <input type="date" required className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" onChange={e => setChildData({...childData!, birthDate: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold">{t('dashboard.birthPlace')}</label>
                  <input required className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" onChange={e => setChildData({...childData!, birthPlace: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold">{t('dashboard.state')}</label>
                    <input required className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" onChange={e => setChildData({...childData!, state: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold">{t('dashboard.municipality')}</label>
                    <input required className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200" onChange={e => setChildData({...childData!, municipality: e.target.value})} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-4">{t('dashboard.saveData')}</button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.photoURL && <img src={user.photoURL} alt={user.displayName || ''} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />}
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{t('dashboard.welcome', { name: user.displayName?.split(' ')[0] || '' })}</h2>
            <p className="text-slate-500">{t('dashboard.overview', { childName: childData?.name || '' })}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsCustomizeOpen(true)}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Settings2 size={18} />
            <span className="text-sm font-semibold">{t('dashboard.customizeInterface')}</span>
          </button>
          <button 
            onClick={logout}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} />
            <span className="text-sm font-semibold">{t('dashboard.logout')}</span>
          </button>
        </div>
      </header>

      {/* Campaign Highlight Widget */}
      {isVisible('campaign') && (
        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-[2rem] flex items-center justify-between gap-4 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-200">
              <Megaphone size={24} />
            </div>
            <div>
              <h4 className="font-bold text-emerald-900">{t('dashboard.campaignAlertTitle')}</h4>
              <p className="text-xs text-emerald-700 opacity-80 mt-0.5 leading-relaxed">{t('dashboard.campaignAlertText')}</p>
            </div>
          </div>
          <Link to="/services" className="bg-white text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 hover:bg-emerald-100 transition-all shrink-0">
            {t('common.details')} <ArrowRight size={14} className="rtl:rotate-180" />
          </Link>
        </div>
      )}

      {/* Child Profile Card */}
      {isVisible('profile') && childData && (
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
                  <span>{t('dashboard.healthRecordNumber')}: {childData.healthRecordNumber || '---'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapIcon size={14} className="text-blue-500" />
                  <span>{childData.municipality}، {childData.state}</span>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 text-center">
              <p className="text-xs text-slate-400 mb-1">{language === 'ar' ? 'العمر الحالي' : 'Current Age'}</p>
              <p className="text-lg font-bold text-blue-600">{calculateAge(childData.birthDate)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Services and Partnerships Section */}
      {isVisible('services') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              {t('services.title')} <ShoppingBag size={20} className="text-blue-600" />
            </h3>
            <Link to="/services" className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:underline">
              {t('services.allServices')} <ChevronLeft size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pharmacy Offers Widget */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl"><ShoppingBag size={20} /></div>
                <h4 className="font-bold">{t('services.offersPharmacy')}</h4>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {[
                  { name: language === 'ar' ? 'حفاظات أطفال ناعمة' : 'Soft Baby Diapers', price: '1200 دج', brand: 'Dali', img: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=100' },
                  { name: language === 'ar' ? 'حليب أطفال نان 1' : 'NAN Pro Baby Milk 1', price: '950 دج', brand: 'Nestle', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=100' }
                ].map((product, i) => (
                  <div key={i} className="min-w-[140px] bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col items-center text-center">
                    <img src={product.img} alt={product.name} className="w-16 h-16 object-contain mb-2 rounded-lg" />
                    <p className="text-[10px] text-slate-400 font-bold">{product.brand}</p>
                    <p className="text-xs font-bold text-slate-800 truncate w-full">{product.name}</p>
                    <p className="text-xs font-bold text-blue-600 mt-1">{product.price}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Doctors Booking Widget */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Stethoscope size={20} /></div>
                <h4 className="font-bold">{t('services.bookDoctor')}</h4>
              </div>
              <div className="space-y-3">
                {[
                  { name: language === 'ar' ? 'د. سمير بلعيد' : 'Dr. Samir Belaid', specialty: language === 'ar' ? 'طبيب أطفال' : 'Pediatrician', location: language === 'ar' ? 'الجزائر الوسطى' : 'Alger-Centre', rate: 4.8 },
                  { name: language === 'ar' ? 'د. ليلى حميدي' : 'Dr. Leila Hamidi', specialty: language === 'ar' ? 'أخصائية تغذية أطفال' : 'Pediatric Nutritionist', location: language === 'ar' ? 'حي الموز' : 'Cité El Mouz', rate: 4.9 }
                ].map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><BabyIcon size={20} /></div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{doc.name}</p>
                        <p className="text-[10px] text-slate-500">{doc.specialty} • {doc.location}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 text-amber-500 mb-1"><Star size={12} fill="currentColor" /><span className="text-[10px] font-bold">{doc.rate}</span></div>
                      <Link to="/services" className="text-[10px] bg-blue-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-blue-700 transition-colors">{t('services.bookDoctor')}</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isVisible('vaccinations') && (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-50 text-green-600 rounded-2xl"><Syringe size={24} /></div>
              <h3 className="font-semibold text-lg">{t('dashboard.vaccineProgress')}</h3>
            </div>
            <p className="text-3xl font-bold text-slate-800 mb-1">{stats.vaccineProgress}%</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
              <div className="bg-green-500 h-full transition-all duration-1000" style={{ width: `${stats.vaccineProgress}%` }} />
            </div>
            <p className="text-sm text-slate-500">{t('dashboard.nextVaccine', { vaccine: stats.nextVaccine })}</p>
          </div>
        )}

        {isVisible('growth') && (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><TrendingUp size={24} /></div>
              <h3 className="font-semibold text-lg">{t('dashboard.statsGrowth')}</h3>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <p className="text-3xl font-bold text-slate-800">{stats.lastWeight || '--'}</p>
              <p className="text-slate-500">{t('common.kg')}</p>
            </div>
            <p className="text-xs text-slate-400 mt-2">{t('dashboard.lastWeight')}</p>
          </div>
        )}

        {isVisible('tip') && (
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-lg text-white">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/20 text-white rounded-2xl"><Info size={24} /></div>
              <h3 className="font-semibold text-lg">{t('dashboard.tipOfDay')}</h3>
            </div>
            <p className="text-sm leading-relaxed mb-4 italic">
              {t('dashboard.tipContent')}
            </p>
          </div>
        )}
      </div>

      {/* Customize UI Modal */}
      {isCustomizeOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">{t('dashboard.customizeInterface')}</h3>
              <button onClick={() => setIsCustomizeOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-3">
              {DEFAULT_WIDGETS.map((id) => (
                <button 
                  key={id}
                  onClick={() => {
                    const next = activeWidgets.includes(id) 
                      ? activeWidgets.filter(w => w !== id) 
                      : [...activeWidgets, id];
                    setActiveWidgets(next);
                    localStorage.setItem('dashboard_widgets', JSON.stringify(next));
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    activeWidgets.includes(id) 
                      ? 'bg-blue-50 border-blue-200 text-blue-700' 
                      : 'bg-white border-slate-100 text-slate-500'
                  }`}
                >
                  <span className="font-bold text-sm">
                    {id === 'profile' ? (language === 'ar' ? 'بطاقة التعريف' : 'ID Card Profile') : 
                     id === 'vaccinations' ? t('dashboard.vaccineProgress') : 
                     id === 'growth' ? t('dashboard.statsGrowth') : 
                     id === 'services' ? (language === 'ar' ? 'خدمات الشركاء' : 'Partner Solutions') :
                     id === 'campaign' ? (language === 'ar' ? 'تنبيهات الحملات' : 'Campaign Alerts') :
                     id === 'tip' ? t('dashboard.tipOfDay') : (language === 'ar' ? 'التنبيهات الصحية' : 'Health Notices')}
                  </span>
                  {activeWidgets.includes(id) && <CheckCircle2 size={20} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isProfileOpen && childData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800">{t('dashboard.editChildProfile')}</h3>
              <button onClick={() => setIsProfileOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdateProfile} className="p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold">{t('dashboard.childName')}</label>
                  <input required className="w-full p-3 bg-slate-50 rounded-xl border" value={childData.name} onChange={e => setChildData({...childData, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold">{t('dashboard.healthRecordNumber')}</label>
                  <input className="w-full p-3 bg-slate-50 rounded-xl border" value={childData.healthRecordNumber || ''} onChange={e => setChildData({...childData, healthRecordNumber: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold">{t('dashboard.birthDate')}</label>
                  <input type="date" required className="w-full p-3 bg-slate-50 rounded-xl border" value={childData.birthDate} onChange={e => setChildData({...childData, birthDate: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold">{t('dashboard.birthPlace')}</label>
                  <input required className="w-full p-3 bg-slate-50 rounded-xl border" value={childData.birthPlace} onChange={e => setChildData({...childData, birthPlace: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl mt-4">{t('dashboard.saveData')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
