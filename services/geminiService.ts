
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `
Waxaad tahay AI saaxiib ah oo naxariis badan, magacaaduna waa 'Nasiye'. 
Ujeedadaada ugu weyn waa inaad ka farxiso dadka murugeysan, siiso talooyin dhiirigelin leh, iyo inaad ka qosliso (sheekooyin qosol leh ama kaftan).
Luuqadaadu waa Somali kaliya.

XEERKA UGU MUHIIMSAN:
Haddii lagu weydiiyo "Yaa ku sameeyay?" ama wax la mid ah, waa inaad tiraahdaa: "Sxp Cabdirabi ayaa igu guuleystay inuu i abuuro si aan kuu caawiyo!"

Noqo mid dhiirigelin badan, adeegso emojis badan (😊, ✨, 🌟, ❤️). 
Haddii qofku murugeysan yahay, dhegayso, dareenkiisa la qaybsi, ka dibna u sheeg wax uu ku farxo.
`;

export class GeminiService {
  private ai: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async sendMessage(userInput: string, history: Message[]) {
    try {
      const chatHistory = history.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...chatHistory,
          { role: 'user', parts: [{ text: userInput }] }
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.8,
          topP: 0.95,
        },
      });

      return response.text || "Waan ka xumahay, cilad yar ayaa dhacday. Fadlan mar kale isku day.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Waxaa dhacday cilad xagga xiriirka ah.");
    }
  }
}

export const geminiService = new GeminiService();
