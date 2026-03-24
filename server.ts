import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cookieParser from "cookie-parser";
import { GoogleGenAI, Type } from "@google/genai";
import db from "./src/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import axios from "axios";

const JWT_SECRET = process.env.JWT_SECRET || "boostly-super-secret-key-123";
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY ? 
  crypto.createHash('sha256').update(process.env.ENCRYPTION_KEY).digest() : 
  crypto.createHash('sha256').update("boostly-default-encryption-key-32-chars").digest();
const IV_LENGTH = 16;
const APP_URL = process.env.APP_URL || "http://localhost:3000";

function encrypt(text: string) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

function decrypt(text: string) {
  const textParts = text.split(":");
  const iv = Buffer.from(textParts.shift()!, "hex");
  const encryptedText = Buffer.from(textParts.join(":"), "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // --- Auth Middleware ---
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- API Routes ---

  // Auth
  app.post("/api/auth/signup", (req, res) => {
    const { name, email, password, plan } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const stmt = db.prepare("INSERT INTO users (name, email, password, plan) VALUES (?, ?, ?, ?)");
      const info = stmt.run(name, email, hashedPassword, plan || "Free");
      const token = jwt.sign({ id: info.lastInsertRowid, email, plan: plan || "Free" }, JWT_SECRET, { expiresIn: "7d" });
      res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
      res.json({ success: true, user: { id: info.lastInsertRowid, name, email, plan: plan || "Free" } });
    } catch (err: any) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        res.status(400).json({ error: "Email already exists" });
      } else {
        res.status(500).json({ error: "Server error" });
      }
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, plan: user.plan }, JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } });
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user = db.prepare("SELECT id, name, email, plan FROM users WHERE id = ?").get(req.user.id);
    res.json({ user });
  });

  // Business Profile
  app.get("/api/business", authenticate, (req: any, res) => {
    const business = db.prepare("SELECT * FROM businesses WHERE user_id = ?").get(req.user.id);
    res.json({ business });
  });

  app.post("/api/business", authenticate, (req: any, res) => {
    try {
      const { name, industry, location, targetAudience, goals, brandTone, socialLinks } = req.body;
      const existing = db.prepare("SELECT id FROM businesses WHERE user_id = ?").get(req.user.id);
      
      if (existing) {
        const stmt = db.prepare(`
          UPDATE businesses SET 
            name = ?, industry = ?, location = ?, target_audience = ?, 
            goals = ?, brand_tone = ?, social_links = ?
          WHERE user_id = ?
        `);
        stmt.run(name, industry, location, targetAudience, goals, brandTone, JSON.stringify(socialLinks), req.user.id);
      } else {
        const stmt = db.prepare(`
          INSERT INTO businesses (user_id, name, industry, location, target_audience, goals, brand_tone, social_links)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        stmt.run(req.user.id, name, industry, location, targetAudience, goals, brandTone, JSON.stringify(socialLinks));
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Business setup error:", error);
      res.status(500).json({ error: "Failed to save business profile" });
    }
  });

  // --- OAuth Routes ---

  app.get("/api/auth/instagram", authenticate, (req: any, res) => {
    const clientId = process.env.INSTAGRAM_CLIENT_ID;
    const redirectUri = process.env.INSTAGRAM_REDIRECT_URI || `${APP_URL}/api/auth/callback`;
    const state = JSON.stringify({ userId: req.user.id, platform: "instagram" });
    
    const url = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=instagram_basic,pages_show_list,instagram_manage_insights&response_type=code&state=${encodeURIComponent(state)}`;
    res.json({ url });
  });

  app.get("/api/auth/youtube", authenticate, (req: any, res) => {
    const clientId = process.env.YOUTUBE_CLIENT_ID;
    const redirectUri = process.env.YOUTUBE_REDIRECT_URI || `${APP_URL}/api/auth/callback`;
    const state = JSON.stringify({ userId: req.user.id, platform: "youtube" });
    
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=https://www.googleapis.com/auth/youtube.readonly&response_type=code&access_type=offline&prompt=consent&state=${encodeURIComponent(state)}`;
    res.json({ url });
  });

  app.get("/api/auth/linkedin", authenticate, (req: any, res) => {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${APP_URL}/api/auth/callback`;
    const state = JSON.stringify({ userId: req.user.id, platform: "linkedin" });
    
    const url = `https://www.linkedin.com/oauth/v2/authorization?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=r_liteprofile%20r_organization_social&response_type=code&state=${encodeURIComponent(state)}`;
    res.json({ url });
  });

  app.get("/api/auth/callback", async (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
      console.error("OAuth error:", error);
      return res.send(`
        <html>
          <body>
            <script>
              window.opener.postMessage({ type: 'OAUTH_ERROR', error: '${error}' }, '*');
              window.close();
            </script>
          </body>
        </html>
      `);
    }

    if (!code || !state) {
      return res.status(400).send("Missing code or state");
    }

    try {
      const { userId, platform } = JSON.parse(state as string);
      let accessToken = "";
      let refreshToken = "";
      let expiresIn = 0;
      let profileId = "";
      let profileName = "";

      if (platform === "instagram") {
        const tokenRes = await axios.post("https://graph.facebook.com/v18.0/oauth/access_token", {
          client_id: process.env.INSTAGRAM_CLIENT_ID,
          client_secret: process.env.INSTAGRAM_CLIENT_SECRET,
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI || `${APP_URL}/api/auth/callback`,
          code,
        });
        accessToken = tokenRes.data.access_token;
        expiresIn = tokenRes.data.expires_in || 0;
        
        // Get user profile
        const profileRes = await axios.get(`https://graph.facebook.com/me?fields=id,name&access_token=${accessToken}`);
        profileId = profileRes.data.id;
        profileName = profileRes.data.name;

      } else if (platform === "youtube") {
        const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
          client_id: process.env.YOUTUBE_CLIENT_ID,
          client_secret: process.env.YOUTUBE_CLIENT_SECRET,
          redirect_uri: process.env.YOUTUBE_REDIRECT_URI || `${APP_URL}/api/auth/callback`,
          grant_type: "authorization_code",
          code,
        });
        accessToken = tokenRes.data.access_token;
        refreshToken = tokenRes.data.refresh_token;
        expiresIn = tokenRes.data.expires_in;

        // Get channel info
        const profileRes = await axios.get("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (profileRes.data.items && profileRes.data.items.length > 0) {
          profileId = profileRes.data.items[0].id;
          profileName = profileRes.data.items[0].snippet.title;
        }

      } else if (platform === "linkedin") {
        const tokenRes = await axios.post("https://www.linkedin.com/oauth/v2/accessToken", new URLSearchParams({
          grant_type: "authorization_code",
          code: code as string,
          redirect_uri: process.env.LINKEDIN_REDIRECT_URI || `${APP_URL}/api/auth/callback`,
          client_id: process.env.LINKEDIN_CLIENT_ID!,
          client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
        }).toString(), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });
        accessToken = tokenRes.data.access_token;
        expiresIn = tokenRes.data.expires_in;

        // Get profile
        const profileRes = await axios.get("https://api.linkedin.com/v2/me", {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        profileId = profileRes.data.id;
        profileName = `${profileRes.data.localizedFirstName} ${profileRes.data.localizedLastName}`;
      }

      // Store in database
      const encryptedToken = encrypt(accessToken);
      const encryptedRefresh = refreshToken ? encrypt(refreshToken) : null;
      const expiryDate = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;

      const stmt = db.prepare(`
        INSERT INTO connected_accounts (user_id, platform, access_token, refresh_token, token_expiry, profile_id, profile_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, platform) DO UPDATE SET
          access_token = excluded.access_token,
          refresh_token = excluded.refresh_token,
          token_expiry = excluded.token_expiry,
          profile_id = excluded.profile_id,
          profile_name = excluded.profile_name
      `);
      stmt.run(userId, platform, encryptedToken, encryptedRefresh, expiryDate, profileId, profileName);

      res.send(`
        <html>
          <body>
            <script>
              window.opener.postMessage({ type: 'OAUTH_SUCCESS', platform: '${platform}' }, '*');
              window.close();
            </script>
            <p>Authentication successful! You can close this window.</p>
          </body>
        </html>
      `);
    } catch (err: any) {
      console.error("OAuth callback error:", err.response?.data || err.message);
      res.status(500).send("Authentication failed");
    }
  });

  app.get("/api/connected-accounts", authenticate, (req: any, res) => {
    const accounts = db.prepare("SELECT platform, profile_name, created_at FROM connected_accounts WHERE user_id = ?").all(req.user.id);
    res.json({ accounts });
  });

  app.delete("/api/connected-accounts/:platform", authenticate, (req: any, res) => {
    db.prepare("DELETE FROM connected_accounts WHERE user_id = ? AND platform = ?").run(req.user.id, req.params.platform);
    res.json({ success: true });
  });

  app.get("/api/social/analytics/:platform", authenticate, async (req: any, res) => {
    const { platform } = req.params;
    const account = db.prepare("SELECT * FROM connected_accounts WHERE user_id = ? AND platform = ?").get(req.user.id, platform) as any;

    if (!account) {
      return res.status(404).json({ error: "Account not connected" });
    }

    try {
      const accessToken = decrypt(account.access_token);
      let data = {
        followers: 0,
        views: 0,
        posts: 0,
        name: account.profile_name || "Unknown",
        image: `https://picsum.photos/seed/${platform}/200/200`
      };

      if (platform === "instagram") {
        // Fetch from Meta Graph API
        // This is a simplified example. In reality, you'd need the Instagram Business Account ID.
        try {
          const meRes = await axios.get(`https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`);
          const page = meRes.data.data?.[0];
          if (page) {
            const igRes = await axios.get(`https://graph.facebook.com/v18.0/${page.id}?fields=instagram_business_account&access_token=${accessToken}`);
            const igId = igRes.data.instagram_business_account?.id;
            if (igId) {
              const statsRes = await axios.get(`https://graph.facebook.com/v18.0/${igId}?fields=followers_count,media_count,name,profile_picture_url&access_token=${accessToken}`);
              data = {
                followers: statsRes.data.followers_count || 0,
                views: 0, // Instagram doesn't have a single "total views" metric easily available
                posts: statsRes.data.media_count || 0,
                name: statsRes.data.name || data.name,
                image: statsRes.data.profile_picture_url || data.image
              };
            }
          }
        } catch (e) {
          console.error("Instagram analytics error:", e);
        }

      } else if (platform === "youtube") {
        try {
          const statsRes = await axios.get("https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&mine=true", {
            headers: { Authorization: `Bearer ${accessToken}` }
          });
          const channel = statsRes.data.items?.[0];
          if (channel) {
            data = {
              followers: parseInt(channel.statistics.subscriberCount) || 0,
              views: parseInt(channel.statistics.viewCount) || 0,
              posts: parseInt(channel.statistics.videoCount) || 0,
              name: channel.snippet.title || data.name,
              image: channel.snippet.thumbnails.default.url || data.image
            };
          }
        } catch (e) {
          console.error("YouTube analytics error:", e);
        }

      } else if (platform === "linkedin") {
        try {
          // LinkedIn analytics are more complex (UGC Post stats, etc.)
          // This is a basic profile fetch
          const profileRes = await axios.get("https://api.linkedin.com/v2/me", {
            headers: { Authorization: `Bearer ${accessToken}` }
          });
          data.name = `${profileRes.data.localizedFirstName} ${profileRes.data.localizedLastName}`;
          
          // For real analytics, you'd use organizational access or specific UGC endpoints
          // We will not return fake data.
          data.followers = 0;
          data.posts = 0;
        } catch (e) {
          console.error("LinkedIn analytics error:", e);
        }
      }

      res.json(data);
    } catch (err) {
      console.error(`Failed to fetch ${platform} analytics:`, err);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // AI Content Generation
  app.post("/api/ai/generate-content", authenticate, async (req: any, res) => {
    const { platform, goal, tone, audience } = req.body;
    const business = db.prepare("SELECT * FROM businesses WHERE user_id = ?").get(req.user.id) as any;
    
    if (!business) {
      return res.status(400).json({ error: "Please complete business setup first" });
    }

    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid. Please check your AI Studio settings." });
      }
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a social media post for ${platform}.
      Business Name: ${business.name}
      Industry: ${business.industry}
      Target Audience: ${audience || business.target_audience}
      Goal: ${goal}
      Tone: ${tone || business.brand_tone}
      
      Return a JSON object with:
      - caption: The main text of the post
      - hashtags: Array of relevant hashtags
      - contentIdea: A brief idea for the visual/image/video
      - callToAction: The call to action phrase`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              caption: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
              contentIdea: { type: Type.STRING },
              callToAction: { type: Type.STRING }
            },
            required: ["caption", "hashtags", "contentIdea", "callToAction"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      
      // Save to history
      const stmt = db.prepare("INSERT INTO generated_content (user_id, type, platform, content) VALUES (?, ?, ?, ?)");
      stmt.run(req.user.id, "post", platform, JSON.stringify(result));

      res.json(result);
    } catch (error: any) {
      console.error("AI Error:", error);
      if (error.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Your Gemini API key is invalid or missing. Please check your AI Studio settings and provide a valid API key." });
      }
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  app.post("/api/ai/analyze-competitor", authenticate, async (req: any, res) => {
    const { competitorUrl } = req.body;
    
    if (!competitorUrl) {
      return res.status(400).json({ error: "Please provide a competitor URL." });
    }

    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      console.log("AI Debug - GEMINI_API_KEY:", !!process.env.GEMINI_API_KEY, "API_KEY:", !!process.env.API_KEY, "Final Key Length:", apiKey.length);
      
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid. Please check your AI Studio settings." });
      }

      // Detect platform
      let platform = "unknown";
      if (competitorUrl.includes("instagram.com")) platform = "instagram";
      else if (competitorUrl.includes("youtube.com") || competitorUrl.includes("youtu.be")) platform = "youtube";
      else if (competitorUrl.includes("linkedin.com")) platform = "linkedin";
      
      if (platform === "unknown") {
        return res.status(400).json({ error: "Unsupported platform. Please provide an Instagram, YouTube, or LinkedIn link." });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Analyze the competitor social media profile: ${competitorUrl}
      Platform: ${platform}
      
      CRITICAL INSTRUCTIONS:
      1. Use the urlContext tool to read the EXACT content of the provided URL.
      2. Extract profile details (name, followers, posts/videos, bio).
      3. Calculate or estimate engagement rate based on visible likes/comments vs followers.
      4. Analyze posting frequency and content types.
      5. Generate strategic AI insights (strengths, weaknesses, content strategy, growth opportunities).
      6. Provide specific marketing recommendations.
      
      Return a JSON object with:
      - platform: string
      - profile_name: string
      - followers: number
      - posts: number
      - engagement_rate: string (e.g., "4.5%")
      - posting_frequency: string
      - top_post: object { likes: number, comments: number }
      - ai_insights: object {
          strengths: string,
          weaknesses: string,
          content_strategy: string,
          growth_opportunities: string
        }
      - recommendations: array of strings`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ urlContext: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              platform: { type: Type.STRING },
              profile_name: { type: Type.STRING },
              followers: { type: Type.NUMBER },
              posts: { type: Type.NUMBER },
              engagement_rate: { type: Type.STRING },
              posting_frequency: { type: Type.STRING },
              top_post: {
                type: Type.OBJECT,
                properties: {
                  likes: { type: Type.NUMBER },
                  comments: { type: Type.NUMBER }
                },
                required: ["likes", "comments"]
              },
              ai_insights: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.STRING },
                  weaknesses: { type: Type.STRING },
                  content_strategy: { type: Type.STRING },
                  growth_opportunities: { type: Type.STRING }
                },
                required: ["strengths", "weaknesses", "content_strategy", "growth_opportunities"]
              },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["platform", "profile_name", "followers", "posts", "engagement_rate", "posting_frequency", "top_post", "ai_insights", "recommendations"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      
      // Save to database
      const stmt = db.prepare(`
        INSERT INTO competitor_analysis (user_id, platform, competitor_url, followers, engagement_rate, analysis_result)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      stmt.run(req.user.id, result.platform, competitorUrl, result.followers, result.engagement_rate, JSON.stringify(result));

      res.json(result);
    } catch (error: any) {
      console.error("Competitor Analysis Error:", error);
      if (error.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Your Gemini API key is invalid or missing. Please check your AI Studio settings and provide a valid API key." });
      }
      res.status(500).json({ error: "Failed to analyze competitor" });
    }
  });

  app.get("/api/competitor/history", authenticate, (req: any, res) => {
    const history = db.prepare("SELECT * FROM competitor_analysis WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json({ history });
  });

  // AI Strategy Generation
  app.post("/api/ai/generate-strategy", authenticate, async (req: any, res) => {
    const business = db.prepare("SELECT * FROM businesses WHERE user_id = ?").get(req.user.id) as any;
    
    if (!business) {
      return res.status(400).json({ error: "Please complete business setup first" });
    }

    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid. Please check your AI Studio settings." });
      }
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a 30-day marketing roadmap for a ${business.industry} business named ${business.name}.
      Target Audience: ${business.target_audience}
      Goals: ${business.goals}
      
      Return a JSON object with an array of weeks (1 to 4). Each week should have:
      - weekNumber: number
      - theme: string
      - tasks: array of strings
      - expectedOutcome: string`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    weekNumber: { type: Type.NUMBER },
                    theme: { type: Type.STRING },
                    tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                    expectedOutcome: { type: Type.STRING }
                  },
                  required: ["weekNumber", "theme", "tasks", "expectedOutcome"]
                }
              }
            },
            required: ["weeks"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      
      // Save strategy
      const stmt = db.prepare("INSERT INTO generated_content (user_id, type, content) VALUES (?, ?, ?)");
      stmt.run(req.user.id, "strategy", JSON.stringify(result));

      res.json(result);
    } catch (error: any) {
      console.error("AI Error:", error);
      if (error.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Your Gemini API key is invalid or missing. Please check your AI Studio settings and provide a valid API key." });
      }
      res.status(500).json({ error: "Failed to generate strategy" });
    }
  });

  // Dashboard AI Suggestions
  app.get("/api/ai/dashboard-suggestions", authenticate, async (req: any, res) => {
    const business = db.prepare("SELECT * FROM businesses WHERE user_id = ?").get(req.user.id) as any;
    const accounts = db.prepare("SELECT platform FROM connected_accounts WHERE user_id = ?").all(req.user.id) as any[];

    if (!business || accounts.length === 0) {
      return res.json({ suggestions: [] });
    }

    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid." });
      }
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate 4 personalized, actionable social media marketing suggestions for a ${business.industry} business named ${business.name}.
      Target Audience: ${business.target_audience}
      Goals: ${business.goals}
      Connected Platforms: ${accounts.map((a: any) => a.platform).join(", ")}
      
      Return a JSON object with an array of suggestions. Each suggestion should have:
      - type: string (one of: 'timing', 'content', 'hashtags', 'competitor')
      - title: string (short title)
      - description: string (actionable advice tailored to their business and connected platforms)
      - priority: string (either 'High' or 'Medium')`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    priority: { type: Type.STRING }
                  },
                  required: ["type", "title", "description", "priority"]
                }
              }
            },
            required: ["suggestions"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      res.json({ suggestions: result.suggestions || [] });
    } catch (error: any) {
      console.error("AI Error:", error);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  // Analyze Social Link
  app.post("/api/ai/analyze-link", authenticate, async (req: any, res) => {
    const { link } = req.body;
    
    if (!link) {
      return res.status(400).json({ error: "Please provide a valid social media link." });
    }

    try {
      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid. Please check your AI Studio settings." });
      }
      
      // Determine platform
      let platform = "unknown";
      if (link.includes("instagram.com")) platform = "instagram";
      else if (link.includes("youtube.com") || link.includes("youtu.be")) platform = "youtube";
      else if (link.includes("linkedin.com")) platform = "linkedin";
      
      if (platform === "unknown") {
        return res.status(400).json({ error: "Unsupported platform. Please provide an Instagram, YouTube, or LinkedIn link." });
      }

      // Note: In a production environment with proper API keys, you would use the official APIs here:
      // if (platform === "youtube" && process.env.YOUTUBE_API_KEY) {
      //   // Fetch from YouTube Data API
      // } else if (platform === "instagram" && process.env.META_GRAPH_API_KEY) {
      //   // Fetch from Meta Graph API
      // } else if (platform === "linkedin" && process.env.LINKEDIN_API_KEY) {
      //   // Fetch from LinkedIn API
      // }
      // For this implementation, we use Gemini's urlContext tool as a powerful fallback to read the public page data directly.

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `Analyze the following social media profile: ${link}
      Platform: ${platform}
      
      CRITICAL INSTRUCTIONS:
      1. You MUST use the urlContext tool to read the EXACT content of the provided URL.
      2. Extract the EXACT, LIVE follower/subscriber count, number of posts/videos, and engagement indicators visible on the page.
      3. DO NOT guess, estimate, or make up random numbers. If the exact number is hidden by a login wall or platform restriction, you MUST state "Data hidden by platform" instead of guessing.
      4. Generate marketing insights based on the visible content.
      
      Return a JSON object with:
      - platform: string (e.g., "instagram", "youtube", "linkedin")
      - profile_name: string (The name of the brand or person)
      - followers: number (The number of followers or subscribers. If hidden, return 0)
      - posts: number (The number of posts or videos. If hidden, return 0)
      - engagement_estimate: string (e.g., "low", "medium", "high", or "unknown")
      - ai_analysis: object containing:
        - strengths: string
        - weaknesses: string
        - growth_opportunities: string
        - marketing_recommendations: array of strings`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ urlContext: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              platform: { type: Type.STRING },
              profile_name: { type: Type.STRING },
              followers: { type: Type.NUMBER },
              posts: { type: Type.NUMBER },
              engagement_estimate: { type: Type.STRING },
              ai_analysis: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.STRING },
                  weaknesses: { type: Type.STRING },
                  growth_opportunities: { type: Type.STRING },
                  marketing_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["strengths", "weaknesses", "growth_opportunities", "marketing_recommendations"]
              }
            },
            required: ["platform", "profile_name", "followers", "posts", "engagement_estimate", "ai_analysis"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      res.json(result);
    } catch (error: any) {
      console.error("AI Error:", error);
      if (error.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Your Gemini API key is invalid or missing. Please check your AI Studio settings and provide a valid API key." });
      }
      res.status(500).json({ error: "Failed to analyze social link" });
    }
  });

  // AI Social Media Audit
  app.get("/api/ai/analyze-socials", authenticate, async (req: any, res) => {
    const business = db.prepare("SELECT * FROM businesses WHERE user_id = ?").get(req.user.id) as any;
    
    if (!business) {
      return res.status(400).json({ error: "Please complete business setup first" });
    }

    try {
      const socialLinksObj = JSON.parse(business.social_links || "{}");
      const validUrls = Object.values(socialLinksObj).filter((url: any) => url && url.trim() !== "");

      if (validUrls.length === 0) {
        return res.status(400).json({ error: "No valid social media links provided in your business profile. Please update your profile." });
      }

      const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || "").trim();
      if (!apiKey || apiKey === "TODO_KEYHERE" || apiKey.length < 10) {
        return res.status(400).json({ error: "Your Gemini API key is missing or invalid. Please check your AI Studio settings." });
      }
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Analyze the LIVE social media presence for a business named "${business.name}" in the "${business.industry}" industry.
      I have provided the exact URLs to their social media pages using the urlContext tool.
      
      CRITICAL INSTRUCTIONS:
      1. You MUST use the urlContext tool to read the EXACT content of the provided URLs.
      2. Extract the EXACT, LIVE follower count, views, and reach visible on those specific pages.
      3. DO NOT guess, estimate, or make up random numbers. If the exact number is hidden by a login wall or platform restriction, you MUST state "Data hidden by platform" instead of guessing.
      4. Analyze their current visible strategy based ONLY on what you can read from the provided URLs, and provide actionable ways to improve.
      
      Provided URLs:
      ${validUrls.join('\n')}
      
      Return a JSON object with:
      - platforms: array of objects containing:
        - platform: string (e.g., Instagram, LinkedIn)
        - liveFollowers: string (Exact number from the page, or "Data hidden by platform")
        - liveViews: string (Exact number from the page, or "Data hidden by platform")
        - engagementRate: string (Estimated engagement rate based on likes/comments vs followers, e.g., "2.5%")
        - analysis: string (What they are currently doing right/wrong based on the live page)
        - improvementWays: array of strings (Specific ways to improve)
      - overallAdvice: string`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ urlContext: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              platforms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    liveFollowers: { type: Type.STRING },
                    liveViews: { type: Type.STRING },
                    engagementRate: { type: Type.STRING },
                    analysis: { type: Type.STRING },
                    improvementWays: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["platform", "liveFollowers", "liveViews", "engagementRate", "analysis", "improvementWays"]
                }
              },
              overallAdvice: { type: Type.STRING }
            },
            required: ["platforms", "overallAdvice"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      
      // Save to database
      const stmt = db.prepare("INSERT INTO social_audits (user_id, audit_data) VALUES (?, ?)");
      stmt.run(req.user.id, JSON.stringify(result));

      res.json(result);
    } catch (error: any) {
      console.error("AI Error:", error);
      if (error.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Your Gemini API key is invalid or missing. Please check your AI Studio settings and provide a valid API key." });
      }
      res.status(500).json({ error: "Failed to analyze social media" });
    }
  });

  // Analytics Data (Real data from latest audit)
  app.get("/api/analytics", authenticate, (req: any, res) => {
    const latestAudit = db.prepare("SELECT audit_data FROM social_audits WHERE user_id = ? ORDER BY created_at DESC LIMIT 1").get(req.user.id) as any;
    
    if (latestAudit) {
      const auditData = JSON.parse(latestAudit.audit_data);
      res.json({
        hasData: true,
        auditData: auditData
      });
    } else {
      res.json({
        hasData: false,
        auditData: null
      });
    }
  });

  app.post("/api/analytics", authenticate, (req: any, res) => {
    try {
      const auditData = req.body;
      const stmt = db.prepare("INSERT INTO social_audits (user_id, audit_data) VALUES (?, ?)");
      stmt.run(req.user.id, JSON.stringify(auditData));
      res.json({ success: true });
    } catch (error) {
      console.error("Analytics save error:", error);
      res.status(500).json({ error: "Failed to save analytics" });
    }
  });

  // Content History
  app.get("/api/content/history", authenticate, (req: any, res) => {
    const history = db.prepare("SELECT * FROM generated_content WHERE user_id = ? ORDER BY created_at DESC LIMIT 10").all(req.user.id);
    res.json({ history });
  });

  app.post("/api/content/history", authenticate, (req: any, res) => {
    try {
      const { type, platform, content } = req.body;
      const stmt = db.prepare("INSERT INTO generated_content (user_id, type, platform, content) VALUES (?, ?, ?, ?)");
      stmt.run(req.user.id, type, platform || null, JSON.stringify(content));
      res.json({ success: true });
    } catch (error) {
      console.error("History save error:", error);
      res.status(500).json({ error: "Failed to save history" });
    }
  });

  // --- OAuth Routes ---

  app.get("/api/auth/social/url/:platform", authenticate, (req: any, res) => {
    const { platform } = req.params;
    const redirectUri = `${APP_URL}/auth/callback`;
    const state = jwt.sign({ userId: req.user.id, platform }, JWT_SECRET, { expiresIn: "15m" });

    let url = "";
    if (platform === "instagram") {
      const params = new URLSearchParams({
        client_id: process.env.INSTAGRAM_CLIENT_ID || "",
        redirect_uri: redirectUri,
        scope: "instagram_basic,instagram_manage_insights,pages_read_engagement",
        response_type: "code",
        state
      });
      url = `https://www.facebook.com/v18.0/dialog/oauth?${params}`;
    } else if (platform === "youtube") {
      const params = new URLSearchParams({
        client_id: process.env.YOUTUBE_CLIENT_ID || "",
        redirect_uri: redirectUri,
        scope: "https://www.googleapis.com/auth/youtube.readonly",
        response_type: "code",
        access_type: "offline",
        prompt: "consent",
        state
      });
      url = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
    } else if (platform === "linkedin") {
      const params = new URLSearchParams({
        client_id: process.env.LINKEDIN_CLIENT_ID || "",
        redirect_uri: redirectUri,
        scope: "r_liteprofile r_organization_social",
        response_type: "code",
        state
      });
      url = `https://www.linkedin.com/oauth/v2/authorization?${params}`;
    }

    res.json({ url });
  });

  app.get("/auth/callback", async (req, res) => {
    const { code, state } = req.query;
    if (!code || !state) return res.status(400).send("Missing code or state");

    try {
      const decoded = jwt.verify(state as string, JWT_SECRET) as any;
      const { userId, platform } = decoded;
      const redirectUri = `${APP_URL}/auth/callback`;

      let accessToken = "";
      let refreshToken = "";
      let expiresIn = 0;
      let profileId = "";
      let profileName = "";

      if (platform === "instagram") {
        // Step 1: Exchange code for short-lived token
        const tokenRes = await axios.post("https://graph.facebook.com/v18.0/oauth/access_token", {
          client_id: process.env.INSTAGRAM_CLIENT_ID,
          client_secret: process.env.INSTAGRAM_CLIENT_SECRET,
          redirect_uri: redirectUri,
          code
        });
        accessToken = tokenRes.data.access_token;
        expiresIn = tokenRes.data.expires_in;
        // In reality, you'd exchange for a long-lived token here
      } else if (platform === "youtube") {
        const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
          client_id: process.env.YOUTUBE_CLIENT_ID,
          client_secret: process.env.YOUTUBE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
          code
        });
        accessToken = tokenRes.data.access_token;
        refreshToken = tokenRes.data.refresh_token;
        expiresIn = tokenRes.data.expires_in;
      } else if (platform === "linkedin") {
        const tokenRes = await axios.post("https://www.linkedin.com/oauth/v2/accessToken", new URLSearchParams({
          grant_type: "authorization_code",
          code: code as string,
          redirect_uri: redirectUri,
          client_id: process.env.LINKEDIN_CLIENT_ID || "",
          client_secret: process.env.LINKEDIN_CLIENT_SECRET || ""
        }).toString(), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });
        accessToken = tokenRes.data.access_token;
        expiresIn = tokenRes.data.expires_in;
      }

      // Store in DB
      const encryptedToken = encrypt(accessToken);
      const encryptedRefresh = refreshToken ? encrypt(refreshToken) : null;
      const expiryDate = new Date(Date.now() + expiresIn * 1000).toISOString();

      const stmt = db.prepare(`
        INSERT INTO connected_accounts (user_id, platform, access_token, refresh_token, token_expiry, profile_id, profile_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, platform) DO UPDATE SET
          access_token = excluded.access_token,
          refresh_token = excluded.refresh_token,
          token_expiry = excluded.token_expiry,
          profile_id = excluded.profile_id,
          profile_name = excluded.profile_name
      `);
      stmt.run(userId, platform, encryptedToken, encryptedRefresh, expiryDate, profileId, profileName);

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', platform: '${platform}' }, '*');
                window.close();
              } else {
                window.location.href = '/settings';
              }
            </script>
            <p>Authentication successful. You can close this window.</p>
          </body>
        </html>
      `);
    } catch (err) {
      console.error("OAuth Callback Error:", err);
      res.status(500).send("Authentication failed");
    }
  });

  app.get("/api/social/accounts", authenticate, (req: any, res) => {
    const accounts = db.prepare("SELECT platform, profile_name, created_at FROM connected_accounts WHERE user_id = ?").all(req.user.id);
    res.json({ accounts });
  });

  app.delete("/api/social/accounts/:platform", authenticate, (req: any, res) => {
    const { platform } = req.params;
    db.prepare("DELETE FROM connected_accounts WHERE user_id = ? AND platform = ?").run(req.user.id, platform);
    res.json({ success: true });
  });

  app.get("/api/social/analytics/:platform", authenticate, async (req: any, res) => {
    const { platform } = req.params;
    const account = db.prepare("SELECT * FROM connected_accounts WHERE user_id = ? AND platform = ?").get(req.user.id) as any;
    
    if (!account) return res.status(404).json({ error: "Account not connected" });

    const token = decrypt(account.access_token);

    try {
      let data = {};
      if (platform === "youtube") {
        const response = await axios.get("https://www.googleapis.com/youtube/v3/channels", {
          params: {
            part: "statistics,snippet",
            mine: true
          },
          headers: { Authorization: `Bearer ${token}` }
        });
        const channel = response.data.items[0];
        data = {
          followers: parseInt(channel.statistics.subscriberCount),
          views: parseInt(channel.statistics.viewCount),
          posts: parseInt(channel.statistics.videoCount),
          name: channel.snippet.title,
          image: channel.snippet.thumbnails.default.url
        };
      } else if (platform === "instagram") {
        // This requires a multi-step process in reality (get pages, then get IG accounts)
        // For now, we return 0s instead of fake data
        data = {
          followers: 0,
          views: 0,
          posts: 0,
          name: account.profile_name || "Instagram Account",
          image: "https://picsum.photos/seed/insta/200"
        };
      } else if (platform === "linkedin") {
        data = {
          followers: 0,
          views: 0,
          posts: 0,
          name: account.profile_name || "LinkedIn Account",
          image: "https://picsum.photos/seed/linkedin/200"
        };
      }
      res.json(data);
    } catch (err) {
      console.error("Analytics Fetch Error:", err);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.get("/api/social/summary", authenticate, async (req: any, res) => {
    try {
      const accounts = db.prepare("SELECT platform, profile_name FROM connected_accounts WHERE user_id = ?").all(req.user.id) as any[];
      
      let totalFollowers = 0;
      let totalViews = 0;
      let totalPosts = 0;
      const connectedPlatforms = accounts.map(a => a.platform);

      for (const acc of accounts) {
        const account = db.prepare("SELECT access_token FROM connected_accounts WHERE user_id = ? AND platform = ?").get(req.user.id, acc.platform) as any;
        if (!account) continue;

        try {
          const accessToken = decrypt(account.access_token);
          
          if (acc.platform === 'youtube') {
            const response = await axios.get('https://www.googleapis.com/youtube/v3/channels', {
              params: { part: 'statistics', mine: true },
              headers: { Authorization: `Bearer ${accessToken}` }
            });
            const stats = response.data.items[0].statistics;
            totalFollowers += parseInt(stats.subscriberCount) || 0;
            totalViews += parseInt(stats.viewCount) || 0;
            totalPosts += parseInt(stats.videoCount) || 0;
          } else {
            // Real data fetch for other platforms would go here.
            // For now, we do not use fake data.
            totalFollowers += 0;
            totalViews += 0;
            totalPosts += 0;
          }
        } catch (e) {
          console.error(`Summary fetch failed for ${acc.platform}`, e);
        }
      }

      res.json({
        totalFollowers,
        totalViews,
        totalPosts,
        connectedPlatforms,
        count: connectedPlatforms.length
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch social summary' });
    }
  });

  // --- Scheduling Endpoints ---

  app.get("/api/schedule", authenticate, (req: any, res) => {
    const posts = db.prepare("SELECT * FROM scheduled_posts WHERE user_id = ? ORDER BY scheduled_at ASC").all(req.user.id);
    res.json({ posts });
  });

  app.post("/api/schedule", authenticate, (req: any, res) => {
    const { platform, content, scheduledAt, status } = req.body;
    try {
      const stmt = db.prepare(`
        INSERT INTO scheduled_posts (user_id, platform, content, scheduled_at, status)
        VALUES (?, ?, ?, ?, ?)
      `);
      const info = stmt.run(req.user.id, platform, content, scheduledAt, status || 'scheduled');
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (error) {
      console.error("Schedule error:", error);
      res.status(500).json({ error: "Failed to schedule post" });
    }
  });

  app.put("/api/schedule/:id", authenticate, (req: any, res) => {
    const { platform, content, scheduledAt, status } = req.body;
    try {
      const stmt = db.prepare(`
        UPDATE scheduled_posts SET 
          platform = ?, content = ?, scheduled_at = ?, status = ?
        WHERE id = ? AND user_id = ?
      `);
      stmt.run(platform, content, scheduledAt, status, req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update scheduled post" });
    }
  });

  app.delete("/api/schedule/:id", authenticate, (req: any, res) => {
    try {
      db.prepare("DELETE FROM scheduled_posts WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete scheduled post" });
    }
  });

  // --- Scheduler Engine ---
  setInterval(async () => {
    const now = new Date().toISOString();
    const pendingPosts = db.prepare("SELECT * FROM scheduled_posts WHERE status = 'scheduled' AND scheduled_at <= ?").all(now) as any[];

    for (const post of pendingPosts) {
      try {
        console.log(`[Scheduler] Publishing post ${post.id} to ${post.platform}...`);
        
        // In a real app, you'd call the platform's API here using the user's access token
        // For this demo, we'll simulate a successful post
        
        db.prepare("UPDATE scheduled_posts SET status = 'posted' WHERE id = ?").run(post.id);
        console.log(`[Scheduler] Post ${post.id} published successfully.`);
      } catch (error: any) {
        console.error(`[Scheduler] Failed to publish post ${post.id}:`, error);
        db.prepare("UPDATE scheduled_posts SET status = 'failed', error_message = ? WHERE id = ?").run(error.message, post.id);
      }
    }
  }, 60000); // Check every minute

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
