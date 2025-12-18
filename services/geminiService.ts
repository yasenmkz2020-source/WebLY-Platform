
import { GoogleGenAI, Type } from "@google/genai";
import { FunnelData, FunnelTemplate, FunnelPage, FunnelSection } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Simple UUID generator to avoid crypto.randomUUID() compatibility issues
const generateId = () => {
  return 'id-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
};

// Enhanced Schema including Style & Layout
const funnelSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the funnel marketing campaign" },
    brandColor: { type: Type.STRING, description: "Hex color code" },
    template: { type: Type.STRING, enum: ['business', 'fashion', 'tech'] },
    pages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['landing', 'checkout', 'upsell', 'thankyou'] },
          name: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { 
                  type: Type.STRING, 
                  enum: ['hero', 'features', 'testimonials', 'faq', 'cta', 'checkout_form', 'upsell_offer', 'order_summary', 'comparison', 'product_showcase'] 
                },
                style: {
                  type: Type.OBJECT,
                  properties: {
                    backgroundColor: { type: Type.STRING, description: "Hex code" },
                    textColor: { type: Type.STRING, description: "Hex code" },
                    accentColor: { type: Type.STRING, description: "Hex code" },
                    paddingY: { type: Type.STRING, enum: ['sm', 'md', 'lg', 'xl'] },
                    textAlign: { type: Type.STRING, enum: ['left', 'center', 'right'] },
                  }
                },
                animation: {
                   type: Type.OBJECT,
                   properties: {
                      type: { type: Type.STRING, enum: ['fade', 'slide-up', 'slide-in-right', 'zoom', 'none'] }
                   }
                },
                content: {
                  type: Type.OBJECT,
                  properties: {
                    headline: { type: Type.STRING },
                    subheadline: { type: Type.STRING },
                    body: { type: Type.STRING },
                    buttonText: { type: Type.STRING },
                    price: { type: Type.NUMBER },
                    discountPrice: { type: Type.NUMBER },
                    currency: { type: Type.STRING },
                    guaranteeText: { type: Type.STRING },
                    imageUrl: { type: Type.STRING },
                    items: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          icon: { type: Type.STRING }
                        }
                      }
                    },
                    specs: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          value: { type: Type.STRING }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

// Helper to ensure data integrity
const sanitizeFunnelData = (data: any, template: FunnelTemplate): FunnelData => {
  const pages = Array.isArray(data.pages) ? data.pages : [];
  
  const sanitizedPages: FunnelPage[] = pages.map((page: any, pIdx: number) => ({
    id: page.id || generateId(),
    type: page.type || 'landing',
    name: page.name || `Page ${pIdx + 1}`,
    sections: Array.isArray(page.sections) ? page.sections.map((section: any, sIdx: number) => ({
      id: section.id || generateId(),
      type: section.type || 'hero',
      style: {
        backgroundColor: section.style?.backgroundColor || '#ffffff',
        textColor: section.style?.textColor || '#000000',
        accentColor: section.style?.accentColor || '#7c3aed',
        paddingY: section.style?.paddingY || 'md',
        textAlign: section.style?.textAlign || 'center',
        ...section.style
      },
      animation: {
        type: section.animation?.type || 'fade',
        ...section.animation
      },
      content: {
        headline: 'عنوان افتراضي',
        subheadline: 'وصف افتراضي',
        buttonText: 'اضغط هنا',
        price: 0,
        currency: 'LYD',
        items: [],
        ...section.content
      }
    })) : []
  }));

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    productName: data.productName || 'Unknown Product',
    productDescription: data.productDescription || '',
    price: data.price || 0,
    targetAudience: data.targetAudience || '',
    tone: data.tone || 'Professional',
    brandColor: data.brandColor || '#7c3aed',
    template: template,
    pages: sanitizedPages,
    ...data
  };
};

export const generateFunnelContent = async (
  productName: string,
  description: string,
  price: number,
  audience: string,
  tone: string,
  template: FunnelTemplate
): Promise<FunnelData | null> => {
  try {
    const prompt = `
      Act as a world-class conversion copywriter and SaaS architect. Create a high-converting sales funnel in **Arabic Language**.
      
      Inputs:
      - Product: "${productName}"
      - Description: "${description}"
      - Price: ${price}
      - Target Audience: "${audience}"
      - Tone: "${tone}"
      - Template Style: "${template}"

      **Instructions:**
      1. **Structure**: Create a full JSON object for the funnel pages (Landing, Checkout, Upsell, ThankYou).
      2. **Style**: Assign specific Hex colors for 'backgroundColor' and 'textColor' for EACH section based on the brand tone. 
         - "Business": White (#FFFFFF) or Light Gray (#F9FAFB) backgrounds, Dark Text.
         - "Tech": Dark (#0F172A) backgrounds, Light Text.
         - "Fashion": Elegant, Pastel or Monochrome.
      3. **Content**: All text must be in Arabic. Numbers in English.
      4. **Currency**: Always use "LYD" for currency fields.
      5. **Conversion**: Use "slide-up" or "fade" animations for key sections.

      Output JSON matching the schema exactly.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: funnelSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      console.error("JSON Parse Error", e);
      throw new Error("Failed to parse AI response");
    }

    // Sanitize and Hydrate
    const fullFunnel = sanitizeFunnelData({
      productName,
      productDescription: description,
      price,
      targetAudience: audience,
      tone,
      ...parsed
    }, template);

    return fullFunnel;

  } catch (error) {
    console.error("Error generating funnel:", error);
    return null;
  }
};
