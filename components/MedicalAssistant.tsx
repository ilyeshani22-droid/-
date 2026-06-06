import React, { useState, useEffect, useMemo, useRef } from 'react';
import { WHO_GROWTH_REFERENCE_WEIGHT, WHO_GROWTH_REFERENCE_HEIGHT } from '../constants';
import { 
  Sparkles, 
  Send, 
  BrainCircuit, 
  ShieldAlert, 
  AlertTriangle,
  Activity,
  UserCheck,
  Mic,
  MicOff,
  Scale,
  Thermometer,
  History,
  FileBadge,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { Child, GrowthRecord, Consultation } from '../types';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { doc, getDoc, collection, query, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';

const MedicalAssistant: React.FC = () => {
  const { user, isGuest } = useFirebase();
  const { t, language, dir } = useLanguage();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [userInput, setUserInput] = useState('');
  const [childData, setChildData] = useState<Child | null>(null);
  const [growthRecords, setGrowthRecords] = useState<GrowthRecord[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [activeAnalysisMode, setActiveAnalysisMode] = useState<'general' | 'symptoms'>('general');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setFetchingData(true);
      try {
        if (isGuest) {
          const storedChild = localStorage.getItem('guest_child_data');
          if (storedChild) {
            setChildData(JSON.parse(storedChild));
          }
          const storedGrowth = localStorage.getItem('guest_growth_records');
          setGrowthRecords(storedGrowth ? JSON.parse(storedGrowth) : []);
          setFetchingData(false);
          return;
        }

        const childDoc = await getDoc(doc(db, 'users', user.uid));
        if (childDoc.exists()) {
          setChildData(childDoc.data() as Child);
        }

        const growthSnap = await getDocs(query(collection(db, 'users', user.uid, 'growth'), orderBy('date', 'asc')));
        setGrowthRecords(growthSnap.docs.map(doc => doc.data() as GrowthRecord));
      } catch (error) {
        console.error("Error fetching medical data:", error);
      } finally {
        setFetchingData(false);
      }
    };

    fetchData();
  }, [user, isGuest]);

  const calculateBMI = (weight: number, heightCm: number) => {
    if (!weight || !heightCm) return null;
    const heightM = heightCm / 100;
    return parseFloat((weight / (heightM * heightM)).toFixed(2));
  };

  const getInterpolatedWHO = (ageMonths: number, dataset: { month: number, weight?: number, height?: number, sd: number }[]) => {
    const sorted = [...dataset].sort((a, b) => a.month - b.month);
    let lower = sorted[0];
    let upper = sorted[sorted.length - 1];

    for (let i = 0; i < sorted.length - 1; i++) {
      if (ageMonths >= sorted[i].month && ageMonths <= sorted[i + 1].month) {
        lower = sorted[i];
        upper = sorted[i + 1];
        break;
      }
    }

    if (lower.month === upper.month) return { median: (lower as any).weight || (lower as any).height, sd: lower.sd };

    const ratio = (ageMonths - lower.month) / (upper.month - lower.month);
    const medianLower = (lower as any).weight || (lower as any).height;
    const medianUpper = (upper as any).weight || (upper as any).height;

    return {
      median: medianLower + ratio * (medianUpper - medianLower),
      sd: lower.sd + ratio * (upper.sd - lower.sd)
    };
  };

  const calculateZScore = (value: number, ageMonths: number, type: 'weight' | 'height') => {
    const dataset = type === 'weight' ? WHO_GROWTH_REFERENCE_WEIGHT : WHO_GROWTH_REFERENCE_HEIGHT;
    const { median, sd } = getInterpolatedWHO(ageMonths, dataset);
    return parseFloat(((value - median) / sd).toFixed(2));
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      
      // Select correct speech dialect
      if (language === 'ar') {
        recognitionRef.current.lang = 'ar-DZ';
      } else if (language === 'fr') {
        recognitionRef.current.lang = 'fr-FR';
      } else {
        recognitionRef.current.lang = 'en-US';
      }

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (activeAnalysisMode === 'symptoms') {
          const prefix = language === 'ar' ? 'تسجيل عرض جديد: ' : language === 'fr' ? 'Nouveau symptôme enregistré : ' : 'New symptom logged: ';
          setUserInput(`${prefix}${transcript}`);
        } else {
          setUserInput(prev => prev ? `${prev} ${transcript}` : transcript);
        }
        setIsListening(false);
      };
      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [activeAnalysisMode, language]);

  const toggleListening = (mode: 'general' | 'symptoms' = 'general') => {
    setActiveAnalysisMode(mode);
    if (isListening) recognitionRef.current?.stop();
    else {
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Speech recognition already started");
      }
    }
  };

  const latestStats = useMemo(() => {
    if (!growthRecords.length) return null;
    const latest = growthRecords[growthRecords.length - 1];
    const bmi = calculateBMI(latest.weight, latest.height);
    const zWeight = calculateZScore(latest.weight, latest.ageInMonths, 'weight');
    const zHeight = calculateZScore(latest.height, latest.ageInMonths, 'height');
    
    return { bmi, zWeight, zHeight, weight: latest.weight, height: latest.height, date: latest.date };
  }, [growthRecords]);

  const saveSymptomToHistory = async (text: string) => {
    if (!user) return;

    const clearedSymptom = text
      .replace('تسجيل عرض جديد: ', '')
      .replace('Nouveau symptôme enregistré : ', '')
      .replace('New symptom logged: ', '');

    const newSymptom = {
      date: new Date().toISOString().split('T')[0],
      doctorName: 'AI Assistant',
      specialty: 'Symptom Logging',
      reason: clearedSymptom,
      notes: language === 'ar' 
        ? 'تم التسجيل عبر الصوت من خلال المساعد الصحي الذكي.' 
        : language === 'fr' 
        ? 'Enregistré via la voix par l\'assistant médical intelligent.' 
        : 'Symptom recorded via speech input by the smart medical assistant.',
      updatedAt: new Date().toISOString()
    };

    if (isGuest) {
      const stored = localStorage.getItem('guest_consultations');
      const list = stored ? JSON.parse(stored) : [];
      const updatedList = [
        { id: 'guest_' + Math.random().toString(36).substring(7), ...newSymptom },
        ...list
      ];
      localStorage.setItem('guest_consultations', JSON.stringify(updatedList));
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
      return;
    }

    try {
      await addDoc(collection(db, 'users', user.uid, 'consultations'), {
        ...newSymptom,
        updatedAt: serverTimestamp()
      });
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/consultations`);
    }
  };

  const calculateAge = (birthDate: string) => {
    const start = new Date(birthDate);
    const now = new Date();
    const diffMonths = Math.floor(Math.abs(now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    return `${diffMonths} ${t('common.months')}`;
  };

  const runAnalysis = async (customPrompt?: string) => {
    if (!childData || !user) return;
    setLoading(true);
    
    try {
      let growth: GrowthRecord[] = [];
      let consults: Consultation[] = [];

      if (isGuest) {
        const storedGrowth = localStorage.getItem('guest_growth_records');
        growth = storedGrowth ? JSON.parse(storedGrowth) : [];
        const storedConsults = localStorage.getItem('guest_consultations');
        consults = storedConsults ? JSON.parse(storedConsults) : [];
      } else {
        // FETCH REAL DATA FROM FIRESTORE
        const growthSnap = await getDocs(query(collection(db, 'users', user.uid, 'growth'), orderBy('date', 'asc')));
        growth = growthSnap.docs.map(doc => doc.data() as GrowthRecord);

        const consultsSnap = await getDocs(query(collection(db, 'users', user.uid, 'consultations'), orderBy('date', 'desc')));
        consults = consultsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Consultation));
      }
      
      // ENHANCE WITH BMI AND Z-SCORES
      const enhancedGrowth = growth.map(record => ({
        ...record,
        bmi: calculateBMI(record.weight, record.height),
        zWeight: calculateZScore(record.weight, record.ageInMonths, 'weight'),
        zHeight: calculateZScore(record.height, record.ageInMonths, 'height')
      }));
      
      const symptoms = consults.map(c => ({ symptom: c.reason, notes: c.notes, date: c.date }));
      if (customPrompt) symptoms.push({ symptom: customPrompt, notes: 'Direct Query', date: new Date().toISOString() });

      if (customPrompt && (customPrompt.includes('تسجيل') || customPrompt.includes('Nouveau') || customPrompt.includes('New symptom'))) {
        await saveSymptomToHistory(customPrompt);
      }

      const response = await fetch('/api/analyze-health', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          childName: childData.name,
          age: calculateAge(childData.birthDate),
          growthData: enhancedGrowth,
          symptoms,
          location: `${childData.municipality}، ${childData.state}`,
          language
        })
      });

      if (!response.ok) {
        throw new Error('Failed to analyze health data via backend API');
      }

      const resData = await response.json();
      const result = resData.analysis;
      
      setAnalysis(result || null);
      setUserInput('');
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (childData && !analysis) runAnalysis();
  }, [childData]);

  const alertInfo = useMemo(() => {
    if (!analysis) return null;
    const warningKeywords = ['تنبيه هام', 'انحراف', 'غير طبيعي', 'خطر', 'طوارئ', 'Z-score', 'danger', 'alert', 'urgent', 'deviation', 'critique', 'anormal'];
    const hasConcern = warningKeywords.some(keyword => analysis.toLowerCase().includes(keyword.toLowerCase()));
    return { hasConcern, level: analysis.toLowerCase().includes('طوارئ') || analysis.toLowerCase().includes('urgent') || analysis.toLowerCase().includes('critique') ? 'critical' : 'warning' };
  }, [analysis]);

  if (fetchingData) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">{t('assistant.loadingPrompt') || 'Initializing medical assistant...'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">{t('assistant.title')} <Sparkles className="text-amber-500" size={24} /></h2>
          <p className="text-slate-500 italic">{t('assistant.subtitle', { name: childData?.name || '' })}</p>
        </div>
        {childData && (
          <div className="flex items-center gap-2">
            {showSaveSuccess && (
              <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl border border-emerald-100 text-xs font-bold animate-in fade-in slide-in-from-right-4">
                <CheckCircle size={14} /> {language === 'ar' ? 'تم الحفظ في التقرير' : 'Symptom Saved!'}
              </div>
            )}
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
              <UserCheck size={18} className="text-blue-600" />
              <span className="text-sm font-bold text-blue-800">{childData.name} ({calculateAge(childData.birthDate)})</span>
            </div>
          </div>
        )}
      </div>

      {/* Numerical Stats Card */}
      {latestStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">BMI</span>
            <span className="text-xl font-black text-blue-600">{latestStats.bmi}</span>
            <span className="text-[10px] text-slate-500 mt-1">{t('growth.bmiExpected')}</span>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">Z-Weight</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-xl font-black ${Math.abs(latestStats.zWeight) > 2 ? 'text-amber-500' : 'text-emerald-500'}`}>{latestStats.zWeight}</span>
            </div>
            <span className="text-[10px] text-slate-500 mt-1">{language === 'ar' ? 'انحراف الوزن (WHO)' : 'Weight-for-Age Z'}</span>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">Z-Height</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-xl font-black ${Math.abs(latestStats.zHeight) > 2 ? 'text-amber-500' : 'text-emerald-500'}`}>{latestStats.zHeight}</span>
            </div>
            <span className="text-[10px] text-slate-500 mt-1">{language === 'ar' ? 'انحراف الطول (WHO)' : 'Height-for-Age Z'}</span>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">{language === 'ar' ? 'آخر البيانات' : 'Last Metrics'}</span>
            <span className="text-sm font-bold text-slate-700">{latestStats.weight}{t('common.kg')} / {latestStats.height}{t('common.cm')}</span>
            <span className="text-[10px] text-slate-500 mt-1">{latestStats.date}</span>
          </div>
        </div>
      )}

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden min-h-[500px]">
        {!loading && alertInfo?.hasConcern && (
          <div className={`m-6 p-5 rounded-2xl border-2 flex items-start gap-4 ${alertInfo.level === 'critical' ? 'bg-red-50 border-red-200 text-red-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <AlertTriangle className={alertInfo.level === 'critical' ? 'text-red-600' : 'text-amber-600'} size={24} />
            <div className="flex-1">
              <h4 className="font-bold text-lg mb-1">{language === 'ar' ? 'تنبيه نمو متقدم' : 'Growth Deviation Detected'}</h4>
              <p className="text-sm opacity-90">{language === 'ar' ? 'اكتشف المساعد انحرافاً في مؤشرات النمو أو الأعراض.' : 'The Medical Assistant highlighted specific metric deviations.'}</p>
            </div>
          </div>
        )}

        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shrink-0"><BrainCircuit size={24} /></div>
            <div className="flex-1 bg-slate-50 p-6 rounded-3xl rounded-tr-none text-slate-800 border shadow-sm">
              <span className="text-xs font-bold text-blue-600 uppercase flex items-center gap-2 mb-2"><Activity size={14} /> {language === 'ar' ? 'تحليل السجل الطبي والكشف الذكي' : 'Pediatric AI Consultation'}</span>
              {loading ? (
                <div className="py-10 text-center space-y-3">
                  <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                  <p className="font-bold">{language === 'ar' ? 'جاري مراجعة سجلات النمو والاستشارات...' : 'Reviewing growth metrics and medical references...'}</p>
                </div>
              ) : (
                <div className="prose prose-sm prose-blue max-w-none whitespace-pre-wrap leading-relaxed">
                  {analysis || (language === 'ar' ? 'بانتظار البيانات...' : 'Awaiting metrics for generation...')}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t flex flex-col gap-3">
          <div className="flex gap-2 mb-1">
            <button 
              onClick={() => toggleListening('symptoms')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${isListening && activeAnalysisMode === 'symptoms' ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}
            >
              <Thermometer size={14} /> {t('assistant.voiceInput')}
            </button>
            <button 
              onClick={() => runAnalysis()}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-300 transition-all"
            >
              <History size={14} /> {t('assistant.analyzeComplete')}
            </button>
          </div>
          <div className="flex gap-3 items-center">
            <button 
              onClick={() => toggleListening('general')} 
              className={`p-3.5 rounded-2xl shadow-md ${isListening && activeAnalysisMode === 'general' ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-slate-400 border hover:text-blue-600'}`}
            >
              {isListening && activeAnalysisMode === 'general' ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            <input 
              type="text" 
              value={userInput} 
              onChange={e => setUserInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && runAnalysis(userInput)} 
              placeholder={t('assistant.queryPlaceholder')} 
              className="flex-1 p-3.5 rounded-2xl border outline-none focus:ring-2 focus:ring-blue-500 text-sm" 
            />
            <button 
              onClick={() => runAnalysis(userInput)} 
              className="p-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 shadow-lg"
            >
              <Send size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalAssistant;
