import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client lazily to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Custom stress-relief grounding generation endpoint
app.post("/api/stress-relief", async (req, res) => {
  const { role, trigger, customTrigger, moodLevel } = req.body;
  const finalTrigger = trigger === "Custom" ? (customTrigger || "general work tension") : trigger;

  // Reusable fallback response if API key is invalid/unconfigured or API call throws an error
  const fallbackResponse = {
    isMock: true,
    mindfulReframing: `It is completely natural to feel stressed as a ${role} facing "${finalTrigger}". Right now, your nervous system is in a high-alert 'fight or flight' state. This is just your body attempting to protect you under pressure, but you are safe and in control.`,
    affirmation: "I am doing the best I can with the resources I have right now. It is safe to pause and breathe.",
    somaticRelease: [
      "Sit comfortably and drop your shoulders away from your ears. Slowly tilt your head to the left, holding for 15 seconds, then to the right.",
      "Squeeze both fists tightly for 5 seconds, then completely release them, feeling the tension drain out of your fingers.",
      "Inhale deeply through your nose for 4 seconds, hold for 4 seconds, and exhale with a gentle sigh through your mouth."
    ],
    microBreakAction: "Stare out a window at a distant object for 20 seconds, letting your eye muscles completely relax from screen strain."
  };

  const apiKey = process.env.GEMINI_API_KEY;
  const isUnconfiguredKey = !apiKey || apiKey.includes("MY_GEMINI_API_KEY") || apiKey.includes("YOUR_GEMINI_API_KEY") || apiKey === "";

  if (isUnconfiguredKey) {
    console.warn("Using local fallback stress relief guide because GEMINI_API_KEY is not configured.");
    return res.status(200).json(fallbackResponse);
  }

  try {
    let ai;
    try {
      ai = getAiClient();
    } catch (err: any) {
      console.warn("Gemini client initialization failed, falling back:", err.message);
      return res.status(200).json(fallbackResponse);
    }

    const prompt = `A user is experiencing workplace stress. Here is their profile:
- Role/Occupation: ${role}
- Direct Stress Trigger: ${finalTrigger}
- Current Stress Intensity level: ${moodLevel}/10 (where 10 is severe panic/crisis, 1 is calm focus)

Generate a high-quality, personalized grounding package to help them reset their nervous system in 2-3 minutes at their desk. Keep instructions clear, compassionate, and highly practical. Avoid corporate or AI clichés.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional somatic therapist, occupational health counselor, and expert in workplace stress reduction. Your tone is warm, compassionate, supportive, and scientifically grounded.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mindfulReframing: {
              type: Type.STRING,
              description: "A supportive, neurologically validation of their state as a worker in their role dealing with their trigger. Explains gently what is happening to their energy/nervous system without being overly medical.",
            },
            affirmation: {
              type: Type.STRING,
              description: "A tailored, high-empathy affirmation in the first person. Realistic and grounding, not toxic positivity.",
            },
            somaticRelease: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 quick steps for a physical or somatic exercise (e.g. 5-4-3-2-1 grounding, shaking hands, shoulder drops, specific pressure point stimulation, neck release) optimized for desk space and their current trigger.",
            },
            microBreakAction: {
              type: Type.STRING,
              description: "A specific, physical, 2-minute break action they can do right now to disrupt their current sensory environment (e.g., cold water on wrists, changing posture, eye exercises, drinking water deliberately).",
            },
          },
          required: ["mindfulReframing", "affirmation", "somaticRelease", "microBreakAction"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.warn("Failed calling Gemini API. Falling back to offline therapeutic content. Error details:", error.message || error);
    // Graceful fallback to return therapeutic content directly rather than failing
    res.status(200).json(fallbackResponse);
  }
});

// Vite middleware setup for development, static serve for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
