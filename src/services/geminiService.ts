import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  // @ts-ignore
  const apiKey = (typeof process !== 'undefined' && process.env?.API_KEY) || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Your Gemini API key is missing. Please check your AI Studio settings and provide a valid API key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateContent = async (formData: any, business: any) => {
  const ai = getAI();
  const prompt = `Generate a social media post for ${formData.platform}.
  Business Name: ${business.name}
  Industry: ${business.industry}
  Target Audience: ${formData.audience || business.target_audience}
  Goal: ${formData.goal}
  Tone: ${formData.tone || business.brand_tone}
  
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

  return JSON.parse(response.text || "{}");
};

export const generateStrategy = async (business: any) => {
  const ai = getAI();
  const prompt = `Generate a 30-day marketing roadmap for a ${business.industry} business named ${business.name}.
  Target Audience: ${business.target_audience}
  Goals: ${business.goals}
  
  Return a JSON object with an array of weeks (1 to 4). Each week should have:
  - week: number
  - focus: string (the main theme)
  - tasks: array of strings (actionable steps)
  - metrics: array of strings (what to measure)`;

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
                week: { type: Type.NUMBER },
                focus: { type: Type.STRING },
                tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
                metrics: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["week", "focus", "tasks", "metrics"]
            }
          }
        },
        required: ["weeks"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeCompetitor = async (competitorUrl: string) => {
  const ai = getAI();
  const prompt = `Analyze the competitor website: ${competitorUrl}.
  Provide a marketing analysis.
  
  Return a JSON object with:
  - strategy: string (their overall marketing strategy)
  - strengths: array of strings
  - weaknesses: array of strings
  - opportunities: array of strings (how we can beat them)`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ urlContext: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategy: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          opportunities: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["strategy", "strengths", "weaknesses", "opportunities"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeLink = async (link: string, platform: string) => {
  const ai = getAI();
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
  - engagement_rate: string (e.g., "High", "Medium", "Low", or "Data hidden by platform")
  - insights: array of strings (3-5 actionable marketing insights based on their content)`;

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
          insights: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["platform", "profile_name", "followers", "posts", "engagement_rate", "insights"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeSocials = async (business: any) => {
  const ai = getAI();
  const socialLinksObj = JSON.parse(business.social_links || "{}");
  const validUrls = Object.values(socialLinksObj).filter((url: any) => url && url.trim() !== "");

  if (validUrls.length === 0) {
    throw new Error("No valid social media links provided in your business profile. Please update your profile.");
  }

  const prompt = `Analyze the LIVE social media presence for a business named "${business.name}" in the "${business.industry}" industry.
  I have provided the exact URLs to their social media pages using the urlContext tool.
  
  CRITICAL INSTRUCTIONS:
  1. You MUST use the urlContext tool to read the EXACT content of the provided URLs.
  2. Extract the EXACT, LIVE follower count, views, and reach visible on those specific pages.
  3. DO NOT guess, estimate, or make up random numbers. If the exact number is hidden by a login wall or platform restriction, you MUST state "Data hidden by platform" instead of guessing.
  4. Analyze their current visible strategy based ONLY on what you can read from the provided URLs, and provide actionable ways to improve.
  
  Provided URLs:
  ${validUrls.join("\n")}
  
  Return a JSON object with:
  - overview: string (summary of their overall presence)
  - platforms: array of objects, each with:
    - name: string (e.g., "Instagram", "LinkedIn")
    - url: string
    - followers: number (If hidden, return 0)
    - engagement: string (e.g., "High", "Medium", "Low", or "Data hidden by platform")
    - analysis: string (what they are doing well and poorly on this specific platform)
  - recommendations: array of strings (actionable steps to improve)`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ urlContext: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          platforms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                url: { type: Type.STRING },
                followers: { type: Type.NUMBER },
                engagement: { type: Type.STRING },
                analysis: { type: Type.STRING }
              },
              required: ["name", "url", "followers", "engagement", "analysis"]
            }
          },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["overview", "platforms", "recommendations"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const generateFullPost = async (formData: any) => {
  const ai = getAI();
  
  // 1. Generate Text Content
  const textPrompt = `Generate a professional social media post for the following business:
  Business Name: ${formData.businessName}
  Industry: ${formData.industry}
  Product/Service: ${formData.product}
  Target Audience: ${formData.audience}
  Platform: ${formData.platform}
  Post Type: ${formData.postType}
  Tone: ${formData.tone}
  Message: ${formData.message}
  ${formData.offer ? `Offer: ${formData.offer}` : ''}
  
  Return a JSON object with:
  - caption: A well-written marketing caption optimized for ${formData.platform}.
  - hashtags: Array of 10-20 relevant hashtags.
  - call_to_action: A strong call to action.
  - image_prompt: A detailed prompt for an AI image generator to create a marketing graphic for this post. Include brand colors: ${formData.colors || 'modern marketing colors'}. The graphic should be a professional ${formData.platform} post.`;

  const textResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: textPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          caption: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          call_to_action: { type: Type.STRING },
          image_prompt: { type: Type.STRING }
        },
        required: ["caption", "hashtags", "call_to_action", "image_prompt"]
      }
    }
  });

  const textData = JSON.parse(textResponse.text || "{}");

  // 2. Generate Image
  const imageResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Create a professional marketing graphic for a social media post. 
          Style: Modern, clean, high-end marketing design.
          Platform: ${formData.platform}
          Content: ${textData.image_prompt}
          Include text: "${formData.businessName}" and "${formData.offer || formData.product}"
          Colors: ${formData.colors || 'Professional marketing palette'}
          Aspect Ratio: ${formData.platform === 'Instagram' ? '1:1' : '16:9'}`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: formData.platform === 'Instagram' ? "1:1" : "16:9",
      },
    },
  });

  let imageUrl = "";
  for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  return {
    ...textData,
    image_url: imageUrl
  };
};
