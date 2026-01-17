
import React, { useState, useEffect } from 'react';
import { analyzeHealthData } from '../services/gemini';
import { Sparkles, Send, BrainCircuit, ShieldAlert } from 'lucide-react';

const MedicalAssistant: React.FC = () => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userInput, setUserInput] = useState('');

  const runInitialAnalysis = async () => {
    setLoading(true);
    const result = await analyzeHealthData(
      "آدم",
      9,
      [{ month: 9, weight: 8.5, height: 71 }],
      [{ symptom: "إسهال خفيف", date: "2024-05-18", notes: "بدأ بعد تغيير نوع الحليب" }]
    );
    setAnalysis(result);
    setLoading(false);
  };

  useEffect(() => {
    runInitialAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            المساعد الصحي الذكي
            <Sparkles className="text-amber-500" size={24} />
          </h2>
          <p className="text-slate-500 italic">تحليلات مدعومة بالذكاء الاصطناعي لمتابعة صحة طفلك</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden min-h-[500px]">
        {/* Chat / Analysis Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-600 text-white rounded-2xl">
              <BrainCircuit size={24} />
            </div>
            <div className="flex-1 bg-blue-50 p-5 rounded-3xl rounded-tr-none text-blue-900 border border-blue-100">
              <p className="font-bold mb-2">مرحباً! لقد قمت بتحليل أحدث بيانات آدم.</p>
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                  <span className="text-sm italic">جاري التفكير والتحليل...</span>
                </div>
              ) : (
                <div className="prose prose-sm prose-blue max-w-none whitespace-pre-wrap">
                  {analysis}
                </div>
              )}
            </div>
          </div>

          <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex gap-3">
            <ShieldAlert className="text-red-500 shrink-0" />
            <p className="text-xs text-red-700 leading-relaxed">
              تنبيه: المعلومات المقدمة من الذكاء الاصطناعي هي للأغراض التعليمية فقط ولا تغني عن استشارة الطبيب المختص. في الحالات الطارئة، يرجى التوجه لأقرب مستشفى فوراً.
            </p>
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-50 border-t border-slate-100">
          <div className="max-w-3xl mx-auto flex gap-3">
            <input 
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="اسأل عن أعراض، تغذية، أو مراحل التطور..."
              className="flex-1 px-5 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
            />
            <button className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalAssistant;
