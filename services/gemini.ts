
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeHealthData = async (
  childName: string,
  age: string,
  growthData: any[],
  symptoms: any[],
  location: string
) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        بصفتك مساعدًا طبيًا ذكيًا متخصصًا في طب الأطفال في الجزائر:
        الطفل: ${childName}
        العمر الحالي: ${age}
        الموقع: ${location}
        بيانات النمو (تتضمن BMI وZ-scores المحسوبة): ${JSON.stringify(growthData)}
        الأعراض المسجلة مؤخرًا: ${JSON.stringify(symptoms)}

        قم بتحليل هذه البيانات وتقديم تقرير باللغة العربية يتضمن:
        1. **مؤشرات النمو المتقدمة**:
           - استخدم قيم BMI و Z-scores (zWeight, zHeight) المتوفرة في البيانات.
           - فسر معنى هذه القيم (مثلاً: Z-score بين -2 و +2 يعتبر طبيعي).
           - حدد بوضوح إذا كان هناك أي انحراف يتطلب انتباهاً (مثل نقص الوزن أو الطول).

        2. **التحليل السريري للأعراض**:
           - حلل الأعراض المذكورة ومدى خطورتها بناءً على عمر الطفل.
           - إذا تم بدء الرسالة بـ "تسجيل عرض جديد"، ركز على تحليل هذا العرض تحديداً.

        3. **تنبيهات هامة**:
           - ابدأ التقرير بكلمة [تنبيه هام] إذا وجدت انحرافاً في Z-score يتجاوز الحدود الطبيعية أو أعراضاً تتطلب تدخلاً فورياً.

        4. **توصيات بيئية**:
           - قدم نصائح مخصصة لولاية ${location}.

        ملاحظة: اختم دائماً بأن هذا ليس بديلاً عن الطبيب.
      `,
      config: {
        temperature: 0.7,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "عذرًا، حدث خطأ أثناء تحليل البيانات. يرجى المحاولة لاحقًا.";
  }
};
