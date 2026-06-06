import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK with recommended user agent/telemetry and proper fallback keys
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export const analyzeHealthData = async (
  childName: string,
  age: string,
  growthData: any[],
  symptoms: any[],
  location: string,
  language: 'ar' | 'en' | 'fr' = 'ar'
) => {
  try {
    const langName = language === 'ar' ? 'Arabic (بالعربية)' : language === 'en' ? 'English' : 'French (Français)';
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `
        You are an intelligent AI pediatric medical assistant expert operating in Algeria.
        Child Name: ${childName}
        Age: ${age}
        Location/Wilaya: ${location}
        Growth Data (incorporating BMI and calculated Z-scores): ${JSON.stringify(growthData)}
        Symptoms reported: ${JSON.stringify(symptoms)}

        Analyze this child's health metrics and generate a very supportive, detailed, and structured report in ${langName}.
        
        Ensure your analysis structure includes:
        1. ADVANCED GROWTH METRICS (Explain BMI, interpret Weight-for-Age & Height-for-Age Z-scores, indicating whether they fall in the normal range between -2 and +2).
        2. CLINICAL SYMPTOM ANNOTATIONS (Assess recent symptoms, their typical severity given the child's age, and recommended next steps).
        3. HEALTH ALERT (If any calculated Z-score is severely deviant or high-risk symptoms exist, prominently prefix or label with an URGENT notice).
        4. CUSTOM ENVIRONMENTAL ADVICE (Relevant to Algiers/Algeria, current regional seasonal health concerns for ${location}).

        Disclaimer reminder: Always conclude with a kind disclaimer stating that the AI assistant does not replace a physical pediatrician visit.
      `,
      config: {
        temperature: 0.7,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    const errMsgs = {
      ar: "عذرًا، حدث خطأ أثناء تحليل البيانات. يرجى المحاولة لاحقًا.",
      en: "Sorry, an error occurred during analysis. Please try again later.",
      fr: "Désolé, une erreur est survenue lors de l'analyse. Veuillez réessayer plus tard."
    };
    return errMsgs[language] || errMsgs['ar'];
  }
};
