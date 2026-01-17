
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeHealthData = async (
  childName: string,
  age: number,
  growthData: any[],
  symptoms: any[]
) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        بصفتك مساعدًا طبيًا ذكيًا متخصصًا في طب الأطفال:
        الطفل: ${childName}
        العمر: ${age} شهرًا
        بيانات النمو: ${JSON.stringify(growthData)}
        الأعراض المسجلة: ${JSON.stringify(symptoms)}

        قم بتحليل هذه البيانات وتقديم تقرير باللغة العربية يشمل:
        1. تقييم سريع للحالة الصحية.
        2. تنبيهات في حال وجود أي انحراف عن منحنيات النمو الطبيعية.
        3. توصيات للأهل بناءً على الأعراض (إن وجدت).
        4. ملاحظات حول التطور النمائي المتوقع لهذا العمر.
        
        ملاحظة: هذا التحليل استرشادي فقط ويجب استشارة الطبيب.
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
