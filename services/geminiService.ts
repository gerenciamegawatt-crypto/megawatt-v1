import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GlobalState } from "../types";

const apiKey = process.env.API_KEY || '';

export const analyzeBusinessData = async (
  prompt: string, 
  dataContext: GlobalState
): Promise<string> => {
  if (!apiKey) {
    return "Error: API Key no configurada.";
  }

  const ai = new GoogleGenAI({ apiKey });

  // Serializamos el contexto de datos para que la IA entienda el estado del negocio
  const dataSummary = `
    Contexto del Negocio (Datos Actuales):
    - Total Clientes: ${dataContext.clients.length}
    - Total Productos: ${dataContext.products.length}
    - Total Ventas: ${dataContext.sales.length}
    - Stock Bajo: ${dataContext.products.filter(p => p.stock <= p.minStock).map(p => p.name).join(', ')}
    - Ventas Recientes (Últimas 5): ${JSON.stringify(dataContext.sales.slice(0, 5))}
  `;

  const fullPrompt = `
    Actúa como un consultor experto en administración de empresas y analista de datos.
    
    ${dataSummary}

    Pregunta del usuario: ${prompt}

    Responde de manera concisa, profesional y con recomendaciones accionables en formato Markdown.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });
    return response.text || "No se pudo generar una respuesta.";
  } catch (error) {
    console.error("Error llamando a Gemini:", error);
    return "Hubo un error al consultar al asistente inteligente. Por favor verifica tu conexión o API Key.";
  }
};

export const generateEmail = async (
  clientName: string,
  type: 'invoice' | 'reminder' | 'promo'
): Promise<string> => {
  if (!apiKey) return "Falta API Key";

  const ai = new GoogleGenAI({ apiKey });
  
  let context = "";
  if (type === 'invoice') context = "Genera un correo amable adjuntando la factura reciente.";
  if (type === 'reminder') context = "Genera un recordatorio firme pero educado sobre un pago pendiente.";
  if (type === 'promo') context = "Genera un correo promocional ofreciendo nuevos productos.";

  const prompt = `Redacta un correo electrónico para el cliente ${clientName}. ${context} Mantén un tono profesional.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "";
  } catch (e) {
    return "Error generando email.";
  }
};