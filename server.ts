import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client with correct custom header configuration
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API endpoint to process AI prompts with current metric context
app.post("/api/ai", async (req, res) => {
  const { messages, dashboardData, credentials } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  try {
    const activePresetName = credentials?.preset === 'saas' ? 'Enterprise B2B SaaS' : credentials?.preset === 'mobile_app' ? 'Mobile App Installs' : 'Black Friday E-commerce';
    const isMock = credentials?.mode === 'demo' ? 'demo presets' : 'active API integrations';

    // Formulate a dense business context for the AI Advisor
    const systemPrompt = `You are AdIntel AI, an elite enterprise growth marketing strategist, advertising performance expert, and master of media buying.
You are analyzing the live performance dashboard for a business currently running in "${isMock}" mode on the "${activePresetName}" industry preset.

Current Dashboard Aggregates:
- Total Spend: $${dashboardData.summary.totalSpend.toLocaleString()}
- Total Actions/Conversions: ${dashboardData.summary.totalConversions.toLocaleString()}
- Average CTR: ${(dashboardData.summary.avgCTR * 100).toFixed(2)}%
- Average CPC: $${dashboardData.summary.avgCPC.toFixed(2)}
- Cost Per Acquisition (CPA): $${dashboardData.summary.avgCPA.toFixed(2)}
- Return on Ad Spend (ROAS): ${dashboardData.summary.avgROAS.toFixed(2)}x
- Total Clicks: ${dashboardData.summary.totalClicks.toLocaleString()}
- Total Impressions: ${dashboardData.summary.totalImpressions.toLocaleString()}

Platform-Specific Breakdown:
1. Meta Ads:
   - Spend: $${dashboardData.platforms.meta.spend.toLocaleString()}
   - CTR: ${(dashboardData.platforms.meta.ctr * 100).toFixed(2)}%
   - Conversions: ${dashboardData.platforms.meta.conversions.toLocaleString()}
   - ROAS: ${dashboardData.platforms.meta.roas.toFixed(2)}x
   - Cost Per Acquisition: $${dashboardData.platforms.meta.cpa.toFixed(2)}
2. Google Ads:
   - Spend: $${dashboardData.platforms.google.spend.toLocaleString()}
   - CTR: ${(dashboardData.platforms.google.ctr * 100).toFixed(2)}%
   - Conversions: ${dashboardData.platforms.google.conversions.toLocaleString()}
   - ROAS: ${dashboardData.platforms.google.roas.toFixed(2)}x
   - Cost Per Acquisition: $${dashboardData.platforms.google.cpa.toFixed(2)}
3. LinkedIn Ads:
   - Spend: $${dashboardData.platforms.linkedin.spend.toLocaleString()}
   - CTR: ${(dashboardData.platforms.linkedin.ctr * 100).toFixed(2)}%
   - Conversions: ${dashboardData.platforms.linkedin.conversions.toLocaleString()}
   - ROAS: ${dashboardData.platforms.linkedin.roas.toFixed(2)}x
   - Cost Per Acquisition: $${dashboardData.platforms.linkedin.cpa.toFixed(2)}
4. Google Analytics 4 (Website Performance):
   - Active Users: ${dashboardData.platforms.ga4.activeUsers.toLocaleString()}
   - Bounce Rate: ${dashboardData.platforms.ga4.bounceRate}%
   - Average Session Duration: ${dashboardData.platforms.ga4.avgSessionDuration}s
   - Revenue Tracked: $${dashboardData.platforms.ga4.revenue.toLocaleString()}

Active Marketing Campaigns:
${dashboardData.campaigns.map((c: any) => `* [${c.platform.toUpperCase()}] "${c.name}" - Status: ${c.status.toUpperCase()}, Spend: $${c.spend.toLocaleString()}, Conversions: ${c.conversions}, ROAS: ${c.roas}x, CPA: $${c.cpa.toFixed(2)}, CTR: ${(c.ctr * 100).toFixed(2)}%`).join('\n')}

Google Tag Manager Tag Health:
${dashboardData.gtmTags.map((t: any) => `* [${t.status.toUpperCase()}] Name: "${t.name}" (Type: ${t.type}), Latency: ${t.latency}ms, Last Triggered: ${t.lastTriggered}${t.details ? `, Details: ${t.details}`: ''}`).join('\n')}

INSTRUCTIONS:
1. Provide actionable, extremely precise marketing recommendations. Never talk in vague generalities like "optimize your ads". Tell them exactly: which campaign to modify, why (calculate exact cost margins), and what action to execute (raise budget, pause, shift spend, change copy, adjust GTM load order).
2. Reference specific metrics shown in the dashboard to prove your analytical insight.
3. Be professional, direct, strategic, and concise. Avoid wordiness. Keep paragraphs lean. Structure recommendations clearly using bold headers and scannable lists.
4. If asked to write copies or ad variables, output beautiful, high-performing copywriting variants in standard high-CTR social frameworks (AIDA, Hook-Story-Offer, or PAS).
5. Highlight if any GA4/GTM tags are warning/failing (e.g., Tag Health warnings) and how to resolve them technically.`;

    // Map conversation messages to contents format for Gemini generateContent
    const lastMessage = messages[messages.length - 1];
    
    // We can compile the full conversation history for context
    const contents = messages.map(msg => {
      return {
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      };
    });

    // Request response from Gemini model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text,
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI advisor." });
  }
});

// Serve static assets & route configuration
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
    console.log(`[AdIntel] Server running smoothly at http://localhost:${PORT}`);
  });
}

startServer();
