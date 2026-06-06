import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Stethoscope, 
  Search, 
  MapPin, 
  Star, 
  CheckCircle,
  Clock,
  ExternalLink,
  ChevronLeft,
  Building2,
  Phone,
  Megaphone,
  ArrowRight,
  ShieldCheck,
  CalendarDays,
  X,
  Info,
  Calendar,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const Services: React.FC = () => {
  const { user, isGuest } = useFirebase();
  const { t, language, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<'pharmacy' | 'doctors' | 'hospitals'>(() => {
    const saved = localStorage.getItem('services_active_tab');
    if (saved === 'pharmacy' || saved === 'doctors' || saved === 'hospitals') return saved;
    return 'doctors';
  });

  const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<any>(null);
  const [bookingDetails, setBookingDetails] = useState({ date: '', time: '' });
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    localStorage.setItem('services_active_tab', activeTab);
  }, [activeTab]);

  const campaigns = [
    {
      id: 'c1',
      title: language === 'ar' ? 'حملة التطعيم الوطنية ضد الحصبة' : language === 'en' ? 'National Measles Vaccination Campaign' : 'Campagne nationale contre la rougeole',
      content: language === 'ar' ? 'نحن نشجع كل الأولياء على التوجه لأقرب مركز صحي أو مستشفى شريك لإتمام تلقيحات أطفالهم. الوقاية هي خير علاج.' : language === 'en' ? 'We urge all parents to visit the nearest healthcare center or partner hospital to complete target vaccines.' : 'Nous encourageons vivement tous les parents à se rendre au centre de santé agréé pour compléter les vaccins requis.',
      fullDescription: language === 'ar' ? 'تهدف هذه الحملة الوطنية الكبرى إلى القضاء على بؤر انتشار الحصبة في الجزائر. سيتم توفير اللقاحات مجانًا في جميع المستشفيات والمراكز الصحية الشريكة للتطبيق. نرجو من الأولياء إحضار الدفتر الصحي الورقي أو إظهار النسخة الرقمية من هذا التطبيق لتسجيل التلقيح فوراً.' : language === 'en' ? 'This major national campaign aims to prevent and eradicate measles outbreaks in Algeria. Free vaccinations are provided at all partner centers. Keep your app-ready record updated!' : 'Cette campagne nationale vise à éradiquer la rougeole en Algérie. Les vaccins sont fournis gratuitement dans tous les hôpitaux partenaires. Veuillez présenter votre carnet numérique.',
      date: language === 'ar' ? '15 - 30 ماي 2024' : language === 'en' ? 'May 15 - May 30, 2024' : '15mai - 30mai 2024',
      type: 'vaccination',
      color: 'bg-emerald-600',
      location: language === 'ar' ? 'جميع الولايات' : language === 'en' ? 'All Wilayas' : 'Toutes les Wilayas',
      isUrgent: true
    },
    {
      id: 'c2',
      title: language === 'ar' ? 'أسبوع التغذية الصحية للرضع' : language === 'en' ? 'Infant Healthy Nutrition Week' : 'Semaine de nutrition pour nourrissons',
      content: language === 'ar' ? 'شراكة خاصة مع أخصائيي التغذية لتقديم استشارات مجانية حول الرضاعة الطبيعية والأكل الصلب.' : language === 'en' ? 'A special partnership with skilled nutritionists to offer free breast milk and solid food plans.' : 'Un partenariat spécial pour offrir des consultations gratuites sur l\'allaitement et l\'alimentation solide.',
      fullDescription: language === 'ar' ? 'ينظم الدفتر الصحي بالتعاون مع جمعية أطباء الأطفال "أسبوع التغذية السليمة". ستتم استضافة ندوات افتراضية عبر التطبيق وجلسات فحص وزن مجانية لضمان نمو بدني سليم لأطفالكم.' : language === 'en' ? 'Organized in collaboration with the Pediatric Society. Access virtual nutrition webinars and free growth clinics.' : 'Organisé en coopération avec la société de pédiatrie. Rejoignez nos webinaires et profitez d\'examens de croissance gratuits.',
      date: language === 'ar' ? '1 - 7 جوان 2024' : language === 'en' ? 'June 1 - June 7, 2024' : '01juin - 07juin 2024',
      type: 'nutrition',
      color: 'bg-blue-600',
      location: language === 'ar' ? 'عيادات العاصمة وسطيف' : language === 'en' ? 'Algiers & Sétif' : 'Alger et Sétif'
    },
    {
      id: 'c3',
      title: language === 'ar' ? 'حملة التوعية بلقاح شلل الأطفال' : language === 'en' ? 'Polio Vaccination Awareness Drive' : 'Sensibilisation au vaccin contre la polio',
      content: language === 'ar' ? 'حملة وطنية لضمان حماية أطفالنا من شلل الأطفال. اللقاح متوفر في جميع مراكزنا.' : language === 'en' ? 'Actionable steps to safeguard infants against poliomyelitis. Oral vaccine is available free.' : 'Une campagne nationale pour éliminer la poliomyélite. Le vaccin buccal gratuit est disponible partout.',
      fullDescription: language === 'ar' ? 'شلل الأطفال مرض خطير يمكن الوقاية منه تماماً باللقاح. تهدف هذه الحملة إلى الوصول لنسبة تغطية 100% في جميع مناطق الوطن. اللقاح يعطى عن طريق الفم وهو آمن وفعال جداً.' : language === 'en' ? 'Polio is highly infectious but fully preventable. This key task targets 100% complete vaccination coverage. It is safe and effective!' : 'La poliomyélite est très grave mais évitable par le vaccin qui est administré par voie orale. Sécurisé, gratuit et efficace.',
      date: language === 'ar' ? '20 - 25 جوان 2024' : language === 'en' ? 'June 20 - June 25, 2024' : '20juin - 25juin 2024',
      type: 'vaccination',
      color: 'bg-emerald-600',
      location: language === 'ar' ? 'جميع المراكز الصحية الجوارية' : language === 'en' ? 'All local clinics' : 'Tous les dispensaires',
      isUrgent: true
    }
  ];

  const products = [
    { id: '1', name: language === 'ar' ? 'نان برو 1 - حليب أطفال 400غ' : language === 'en' ? 'NAN Pro 1 - Baby Milk 400g' : 'Lait infantile NAN Pro 1 - 400g', brand: 'Nestle', price: '950 DA', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200', desc: language === 'ar' ? 'حليب نمو للأطفال من الولادة حتى 6 أشهر' : 'Infant milk formula from birth up to 6 months' },
    { id: '2', name: language === 'ar' ? 'حفاظات أطفال دالي - مقاس 3' : language === 'en' ? 'Dali Baby Diapers - Size 3' : 'Couches bébé Dali - Taille 3', brand: 'Dali', price: '1250 DA', image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=200', desc: language === 'ar' ? 'حماية فائقة وراحة تدوم طوال اليوم' : 'Premium comfort shield lasting all day long' },
    { id: '3', name: language === 'ar' ? 'شامبو أطفال جونسون 200مل' : language === 'en' ? 'Johnsons Baby Shampoo 200ml' : 'Shampooing bébé Johnson\'s 200ml', brand: 'Johnson', price: '450 DA', image: 'https://images.unsplash.com/photo-1619451334792-150fd785ee74?auto=format&fit=crop&q=80&w=200', desc: language === 'ar' ? 'لا دموع بعد اليوم، ينظف بلطف' : 'No more tears, cleanses hair gently and safely' }
  ];

  const doctors = [
    { id: '1', name: language === 'ar' ? 'د. سمير بلعيد' : 'Dr. Samir Belaid', specialty: language === 'ar' ? 'طبيب أطفال وحديثي الولادة' : 'Pediatrician & Neonatologist', clinic: language === 'ar' ? 'عيادة الشفاء' : 'Clinique El Shifa', location: language === 'ar' ? 'الجزائر الوسطى' : 'Alger-Centre', rate: 4.8, reviews: 124, status: language === 'ar' ? 'متاح اليوم' : 'Available today', image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200' },
    { id: '2', name: language === 'ar' ? 'د. ليلى حميدي' : 'Dr. Leila Hamidi', specialty: language === 'ar' ? 'أخصائية تغذية ونمو أطفال' : 'Child Growth & Diet Specialist', clinic: language === 'ar' ? 'مركز النور' : 'Centre El Nour', location: language === 'ar' ? 'بئر مراد رايس' : 'Bir Mourad Raïs', rate: 4.9, reviews: 89, status: language === 'ar' ? 'متاح غداً' : 'Available tomorrow', image: 'https://images.unsplash.com/photo-1559839734-2b71f1e3588e?auto=format&fit=crop&q=80&w=200' }
  ];

  const hospitals = [
    { id: 'h1', name: language === 'ar' ? 'مستشفى الأطفال التخصصي' : 'Specialized Pediatric Hospital', address: language === 'ar' ? 'ديدوش مراد، الجزائر العاصمة' : 'Didouche Mourad, Algiers', specialties: [language === 'ar' ? 'جراحة أطفال' : 'Pediatric Surgery', language === 'ar' ? 'تلقيحات' : 'Vaccinations'], rating: 4.6, phone: '021 XX XX XX', image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&q=80&w=400' }
  ];

  const handleBookingConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedDoctorForBooking) return;

    setIsSubmitting(true);

    if (isGuest) {
      const stored = localStorage.getItem('guest_appointments');
      const list = stored ? JSON.parse(stored) : [];
      const newAppt = {
        id: 'guest_' + Math.random().toString(36).substring(7),
        doctorId: selectedDoctorForBooking.id,
        doctorName: selectedDoctorForBooking.name,
        clinic: selectedDoctorForBooking.clinic,
        date: bookingDetails.date,
        time: bookingDetails.time,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('guest_appointments', JSON.stringify([newAppt, ...list]));
      
      setShowSuccessToast(true);
      setSelectedDoctorForBooking(null);
      setBookingDetails({ date: '', time: '' });
      setIsSubmitting(false);
      setTimeout(() => setShowSuccessToast(false), 4500);
      return;
    }

    try {
      await addDoc(collection(db, 'users', user.uid, 'appointments'), {
        doctorId: selectedDoctorForBooking.id,
        doctorName: selectedDoctorForBooking.name,
        clinic: selectedDoctorForBooking.clinic,
        date: bookingDetails.date,
        time: bookingDetails.time,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      setShowSuccessToast(true);
      setSelectedDoctorForBooking(null);
      setBookingDetails({ date: '', time: '' });
      setTimeout(() => setShowSuccessToast(false), 4500);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/appointments`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-10 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{t('services.title')}</h2>
          <p className="text-slate-500 italic">{t('services.subtitle')}</p>
        </div>
      </div>

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4">
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
            <CheckCircle size={24} />
            <div className="text-sm">
              <p className="font-bold">{t('services.bookingSuccess')}</p>
              <p className="opacity-90">{t('services.bookingSuccessSub')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Vaccination Spotlight Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-800">
            <ShieldCheck className="text-emerald-600" size={24} />
            <h3 className="font-bold text-xl">{t('services.majorCampaigns')}</h3>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1">
            <AlertCircle size={14} /> {t('services.vitalAppointments')}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {campaigns.filter(c => c.type === 'vaccination').map((camp) => (
            <div 
              key={`spotlight-${camp.id}`}
              className="relative overflow-hidden group bg-white rounded-[2.5rem] p-1 border-2 border-emerald-100/50 shadow-xl shadow-emerald-50/50 hover:shadow-2xl hover:shadow-emerald-100/60 transition-all duration-500"
            >
              <div className={`${camp.color} rounded-[2.2rem] p-8 text-white h-full flex flex-col justify-between min-h-[300px]`}>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <span className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                      <ShieldCheck size={14} /> {t('services.officialVaccination')}
                    </span>
                    <div className="flex items-center gap-2 bg-black/10 px-3 py-1.5 rounded-xl text-xs font-bold">
                      <CalendarDays size={14}/> {camp.date}
                    </div>
                  </div>
                  <h4 className="text-3xl font-bold mb-4 leading-tight">{camp.title}</h4>
                  <p className="text-sm opacity-90 leading-relaxed mb-8 max-w-lg">
                    {camp.content}
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap gap-3">
                  <button 
                    onClick={() => setSelectedCampaign(camp)}
                    className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-white text-slate-900 px-6 py-4 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-lg active:scale-95"
                  >
                    <Info size={18} /> {t('services.campaignDetails')}
                  </button>
                  <button 
                    onClick={() => {
                      alert(language === 'ar' ? 'تم تسجيل اهتمامك بقسم التلقيح بنجاح!' : 'Your preference has been registered!');
                    }}
                    className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-emerald-950/20 backdrop-blur-sm text-white border border-white/40 px-6 py-4 rounded-2xl text-sm font-bold hover:bg-emerald-950/30 transition-all active:scale-95"
                  >
                    <CheckCircle size={18} /> {t('services.bookCenter')}
                  </button>
                </div>
                
                <ShieldCheck className="absolute -bottom-16 -left-16 text-white/10 w-64 h-64 rotate-12 group-hover:rotate-0 transition-transform duration-1000 pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Other Awareness Campaigns Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-800">
            <Megaphone className="text-blue-600" size={24} />
            <h3 className="font-bold text-xl">{t('services.generalCampaigns')}</h3>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.filter(c => c.type !== 'vaccination').map((camp) => (
            <div 
              key={camp.id} 
              className={`${camp.color} rounded-[2.5rem] p-6 text-white shadow-xl shadow-slate-200/50 relative overflow-hidden group flex flex-col justify-between min-h-[300px] hover:scale-[1.02] transition-all duration-300`}
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest">
                      {camp.type === 'nutrition' ? (language === 'ar' ? 'تغذية' : 'Nutrition') : (language === 'ar' ? 'وقاية' : 'Prevention')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] opacity-90 font-bold">
                    <CalendarDays size={12}/> {camp.date}
                  </div>
                </div>
                <h4 className="text-xl font-bold mb-3 leading-tight">{camp.title}</h4>
                <p className="text-xs opacity-90 leading-relaxed mb-6 line-clamp-4">
                  {camp.content}
                </p>
              </div>

              <div className="relative z-10 flex flex-col gap-2">
                <button 
                  onClick={() => setSelectedCampaign(camp)}
                  className="w-full flex items-center justify-center gap-2 bg-white text-slate-900 px-4 py-3 rounded-2xl text-xs font-bold hover:bg-slate-50 transition-all shadow-lg"
                >
                  <Info size={16} /> {t('services.learnMore')}
                </button>
                <button 
                  onClick={() => alert(language === 'ar' ? 'شكراً لاهتمامك بالبرنامج!' : 'Thank you for your active interest!')}
                  className="w-full flex items-center justify-center gap-2 bg-black/20 backdrop-blur-sm text-white border border-white/30 px-4 py-3 rounded-2xl text-xs font-bold hover:bg-white/10 transition-all"
                >
                  <CheckCircle size={16} /> {t('services.shareNow')}
                </button>
              </div>

              <Megaphone className="absolute -bottom-10 -left-10 text-white/10 w-40 h-40 rotate-12 group-hover:rotate-0 transition-transform duration-700 pointer-events-none" />
            </div>
          ))}
        </div>
      </section>

      {/* Tabs Menu */}
      <div className="flex flex-wrap gap-3 p-1.5 bg-white rounded-2xl shadow-sm border border-slate-100 w-full md:w-fit">
        <button 
          onClick={() => setActiveTab('doctors')}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm ${activeTab === 'doctors' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Stethoscope size={18} /> {language === 'ar' ? 'أطباء مختصون' : language === 'en' ? 'Doctors' : 'Médecins'}
        </button>
        <button 
          onClick={() => setActiveTab('pharmacy')}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm ${activeTab === 'pharmacy' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <ShoppingBag size={18} /> {language === 'ar' ? 'عروض الصيدليات' : language === 'en' ? 'Pharmacy Offers' : 'Offres Pharmacies'}
        </button>
        <button 
          onClick={() => setActiveTab('hospitals')}
          className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm ${activeTab === 'hospitals' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Building2 size={18} /> {language === 'ar' ? 'المستشفيات والمصحات' : language === 'en' ? 'Hospitals & Clinics' : 'Hôpitaux'}
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <div className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-400 ${dir === 'rtl' ? 'right-0 pr-4' : 'left-0 pl-4'}`}>
          <Search size={20} />
        </div>
        <input 
          type="text" 
          placeholder={
            activeTab === 'doctors' 
              ? (language === 'ar' ? "ابحث عن طبيب أو تخصص..." : language === 'en' ? "Search for pediatricians..." : "Rechercher un pédiatre...") 
              : activeTab === 'pharmacy' 
              ? (language === 'ar' ? "ابحث عن منتج أو لوازم..." : language === 'en' ? "Search for baby items..." : "Rechercher des produits...") 
              : (language === 'ar' ? "ابحث عن مستشفى أو عيادة..." : language === 'en' ? "Search for clinics..." : "Rechercher un centre...")
          }
          className={`w-full py-4 bg-white rounded-2xl shadow-sm border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm ${dir === 'rtl' ? 'pr-12 pl-4' : 'pl-12 pr-4'}`}
        />
      </div>

      {/* Content Area */}
      <div className="animate-in fade-in duration-500">
        {activeTab === 'pharmacy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col group hover:-translate-y-1">
                <div className="relative mb-4 overflow-hidden rounded-2xl bg-slate-50 flex items-center justify-center p-4 h-48">
                  <img src={product.image} alt={product.name} className="max-h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                  <span className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-amber-600 border border-amber-100">{t('services.specialOffer')}</span>
                </div>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mb-1">{product.brand}</p>
                <h4 className="font-bold text-slate-800 mb-2 truncate" title={product.name}>{product.name}</h4>
                <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">{product.desc}</p>
                <div className="mt-auto flex items-center justify-between border-t border-slate-50 pt-4">
                  <span className="text-lg font-bold text-slate-900">{product.price}</span>
                  <button className="p-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors shadow-lg">
                    <ShoppingBag size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                <div className="flex items-start gap-4 mb-6">
                  <img src={doctor.image} alt={doctor.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-50" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800">{doctor.name}</h4>
                      <div className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor" /><span className="text-xs font-bold">{doctor.rate}</span></div>
                    </div>
                    <p className="text-xs text-blue-600 font-bold mt-0.5">{doctor.specialty}</p>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1"><MapPin size={10} /> {doctor.location} • {doctor.clinic}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedDoctorForBooking(doctor)}
                    className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all text-sm shadow-md"
                  >
                    {t('services.bookDoctor')}
                  </button>
                  <button className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all">
                    <ChevronLeft size={20} className="rtl:rotate-180" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'hospitals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hospitals.map((hospital) => (
              <div key={hospital.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row group hover:shadow-xl transition-all duration-500">
                <div className="md:w-2/5 h-48 md:h-auto overflow-hidden relative">
                  <img src={hospital.image} alt={hospital.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute top-4 right-4 bg-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <ShieldCheck size={12} /> {t('services.approvedPartner')}
                  </div>
                </div>
                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-xl font-bold text-slate-800">{hospital.name}</h4>
                      <div className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor" /><span className="text-xs font-bold">{hospital.rating}</span></div>
                    </div>
                    <p className="text-sm text-slate-500 flex items-center gap-1 mb-4"><MapPin size={16} className="text-blue-500" /> {hospital.address}</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {hospital.specialties.map((s, i) => (
                        <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-bold">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 mt-auto">
                    <button className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-2xl hover:bg-emerald-700 transition-all text-sm shadow-lg shadow-emerald-100 flex items-center justify-center gap-2">
                      <CalendarDays size={18} /> {t('services.bookVisit')}
                    </button>
                    <a href={`tel:${hospital.phone}`} className="p-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all">
                      <Phone size={20} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Campaign Details Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className={`p-10 ${selectedCampaign.color} text-white relative`}>
              <button 
                onClick={() => setSelectedCampaign(null)}
                className="absolute top-6 right-6 p-2 bg-black/10 hover:bg-black/20 rounded-full transition-all"
              >
                <X size={20} />
              </button>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">{t('services.campaignDetails')}</span>
              </div>
              <h3 className="text-3xl font-bold">{selectedCampaign.title}</h3>
            </div>
            <div className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{t('services.campaignDate')}</p>
                  <p className="text-sm font-bold text-slate-700">{selectedCampaign.date}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{t('services.campaignLocation')}</p>
                  <p className="text-sm font-bold text-slate-700">{selectedCampaign.location}</p>
                </div>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-2">{language === 'ar' ? 'وصف الحملة:' : 'Campaign Description:'}</h4>
                <p className="text-slate-600 leading-relaxed">
                  {selectedCampaign.fullDescription}
                </p>
              </div>
              <div className="pt-4 border-t flex gap-4">
                <button 
                  onClick={() => {
                    alert(language === 'ar' ? 'تم تسجيل اهتمامك بنجاح! ستصلك إشعارات تذكيرية.' : 'Interest recorded successfully!');
                    setSelectedCampaign(null);
                  }}
                  className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-blue-700 transition-all"
                >
                  {t('services.confirmParticipation')}
                </button>
                <button 
                  onClick={() => setSelectedCampaign(null)}
                  className="px-8 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all"
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Appointment Booking Modal */}
      {selectedDoctorForBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center gap-4">
              <div className="p-3 bg-blue-600 text-white rounded-2xl">
                <Calendar size={28} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{t('services.confirmDoctorAppointment')}</h3>
                <p className="text-sm text-slate-500">{language === 'ar' ? 'حجز مع' : 'Booking with'} {selectedDoctorForBooking.name}</p>
              </div>
              <button 
                onClick={() => setSelectedDoctorForBooking(null)}
                className={`${dir === 'rtl' ? 'mr-auto' : 'ml-auto'} p-2 hover:bg-slate-200 rounded-full transition-colors`}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleBookingConfirm} className="p-8 space-y-6">
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-start gap-3">
                <AlertCircle className="text-blue-600 shrink-0" size={20} />
                <p className="text-xs text-blue-800 leading-relaxed font-medium">
                  {t('services.bookingDisclaimer', { clinic: selectedDoctorForBooking.clinic })}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <CalendarDays size={16} className="text-blue-500" /> {t('services.selectPreferredDate')}
                  </label>
                  <input 
                    type="date" 
                    required 
                    value={bookingDetails.date}
                    onChange={(e) => setBookingDetails({...bookingDetails, date: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Clock size={16} className="text-blue-500" /> {t('services.timePeriodSlot')}
                  </label>
                  <select 
                    required
                    value={bookingDetails.time}
                    onChange={(e) => setBookingDetails({...bookingDetails, time: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                  >
                    <option value="">{language === 'ar' ? 'اختر الفترة...' : 'Select slot...'}</option>
                    <option value="morning">{t('services.morningSlot')}</option>
                    <option value="afternoon">{t('services.afternoonSlot')}</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>{t('services.processing')}</span>
                    </>
                  ) : (
                    <span>{t('services.confirmBooking')}</span>
                  )}
                </button>
                <button 
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setSelectedDoctorForBooking(null)}
                  className="px-6 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all disabled:opacity-50"
                >
                  {t('services.cancelBooking')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partners CTA Section */}
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-3xl font-bold mb-4">{t('services.registerPartnerCTA')}</h3>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">{t('services.registerPartnerDesc')}</p>
            <button className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-2xl text-lg">{t('services.registerPartnerBtn')}</button>
          </div>
          <div className="hidden lg:flex justify-end">
            <div className="w-64 h-64 bg-white/5 rounded-full flex items-center justify-center border border-white/10 animate-pulse">
               <Building2 size={120} className="text-white/20" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;
