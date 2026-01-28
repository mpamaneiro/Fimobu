
import { GoogleGenAI, Type } from "@google/genai";

// Use ai.models.generateContent to query GenAI with both the model name and prompt.
// Always initialize GoogleGenAI with { apiKey: process.env.API_KEY } directly before use.

export async function parseStatementText(text: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analiza el siguiente texto de un extracto bancario y extrae las transacciones en formato JSON. 
      Texto: "${text}"`,
      config: {
        systemInstruction: "Eres un experto contable. Extrae: fecha, descripción, monto y sugiere una categoría. Devuelve un array de objetos JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING },
              description: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              category: { type: Type.STRING }
            },
            required: ["date", "description", "amount", "category"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Parse Error:", error);
    return [];
  }
}

export async function analyzeReceiptImage(base64Data: string, mimeType: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: "Analiza esta imagen de un recibo o factura. Extrae los siguientes detalles en formato JSON: nombre del comercio (description), fecha (date en formato YYYY-MM-DD), monto total (amount) y una categoría sugerida (category).",
          },
        ],
      },
      config: {
        systemInstruction: "Eres un asistente de finanzas personales. Tu tarea es extraer datos precisos de recibos. Si no ves una fecha clara, usa la de hoy.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            description: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            category: { type: Type.STRING }
          },
          required: ["date", "description", "amount", "category"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Vision Error:", error);
    return null;
  }
}

export async function getFinancialInsight(query: string, financialContext: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Contexto Financiero: ${financialContext}\n\nPregunta: ${query}`,
      config: {
        systemInstruction: `Eres Fimobu, asistente de finanzas 360°. Analiza activos, deudas e ingresos. 
        Menciona específicamente si hay riesgos en el flujo de caja o diversificación. 
        Disclaimer: Educación financiera, no asesoría regulada.`,
      },
    });
    return response.text || "No tengo una respuesta clara en este momento.";
  } catch (error) {
    return "Error de conexión con Fimobu AI.";
  }
}

export async function autoCategorize(description: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Categoría para: "${description}"`,
      config: {
        systemInstruction: "Responde solo con una categoría: Vivienda, Alimentación, Transporte, Salud, Educación, Ocio, Suscripciones, Inversiones, Ingresos, Otros.",
      }
    });
    return response.text?.trim() || "Otros";
  } catch (error) {
    return "Otros";
  }
}
