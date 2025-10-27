import { GoogleGenAI, Modality, Type } from '@google/genai';
import type { GeneratedImageData, PromptInstruction } from '../types';

const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateImagePrompts(
  blogContent: string,
  style: string,
): Promise<PromptInstruction[]> {
  const ai = getAi();
  const model = 'gemini-2.5-pro';

  const styleInstruction = {
    'default': 'プロンプトは、スタイル、構図、色使い、雰囲気などを詳細に記述してください。特に指定がない限り、リアルで高品質な写真のようなスタイルを目指してください。',
    'line-art': 'プロンプトは、**ミニマリストな線画スタイル**で画像を生成するように指示してください。シンプルでクリーンな線を強調し、色は限定的に使用するか、モノクロにしてください。',
    'watercolor': 'プロンプトは、**鮮やかで流れるような水彩画スタイル**で画像を生成するように指示してください。色の重なりやにじみの効果を表現し、軽やかで芸術的な雰囲気を出してください。',
    'abstract': 'プロンプトは、**抽象的なアートスタイル**で画像を生成するように指示してください。具体的な形ではなく、色、形、テクスチャを使って記事のテーマや感情を表現するようにしてください。',
  }[style] || 'プロンプトは、スタイル、構図、色使い、雰囲気などを詳細に記述してください。';


  const userPrompt = `
    以下のブログ記事を分析し、記事の内容を視覚的に表現するための4種類の画像を提案してください。
    1. **カバーアート**: 記事全体のテーマを象徴する、魅力的で高品質な画像。
    2. **イラスト**: 記事内の特定の概念やセクションを説明するための、親しみやすいイラスト。
    3. **図解 (通常版)**: 記事内の複雑な情報やプロセスを分かりやすく示すための、シンプルな図解やインフォグラフィック。
    4. **図解 (詳細版)**: 記事の核心的な概念を**システム思考**の観点から分析し、要素間の相互関係やフィードバックループを視覚化した、より詳細で洞察に富んだ図解。

    それぞれの画像について、以下の情報をJSON形式で提供してください。
    - type: 'cover' | 'illustration' | 'diagram' | 'diagram_detailed'
    - prompt: DALL-E 3やMidjourneyのような画像生成AIに入力するための、詳細で具体的な英語のプロンプト。${styleInstruction}
    - descriptionEn: 画像の内容を簡潔に説明する英語の文章。
    - descriptionJp: 画像の内容を簡潔に説明する日本語の文章。

    記事の文脈に沿った、創造的で具体的な提案をお願いします。

    ブログ記事:
    ---
    ${blogContent}
    ---
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: [{ parts: [{ text: userPrompt }] }],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              enum: ['cover', 'illustration', 'diagram', 'diagram_detailed'],
            },
            prompt: {
              type: Type.STRING,
            },
            descriptionEn: {
              type: Type.STRING,
            },
            descriptionJp: {
              type: Type.STRING,
            },
          },
          required: ['type', 'prompt', 'descriptionEn', 'descriptionJp'],
        },
      },
    },
  });

  const jsonText = response.text.trim();
  const result = JSON.parse(jsonText);
  return result as PromptInstruction[];
}

export async function generateImage(prompt: string): Promise<GeneratedImageData> {
  const ai = getAi();
  const model = 'imagen-4.0-generate-001';

  const response = await ai.models.generateImages({
    model: model,
    prompt: prompt,
    config: {
      numberOfImages: 1,
      aspectRatio: '16:9',
      outputMimeType: 'image/png',
    },
  });

  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error('Image generation failed, no images returned.');
  }

  const imageData = response.generatedImages[0];
  return {
    base64: imageData.image.imageBytes,
    mimeType: imageData.image.mimeType || 'image/png',
  };
}

export async function editImage(
  base64: string,
  mimeType: string,
  prompt: string,
): Promise<GeneratedImageData> {
  const ai = getAi();
  const model = 'gemini-2.5-flash-image';

  const imagePart = {
    inlineData: {
      data: base64,
      mimeType: mimeType,
    },
  };
  const textPart = { text: prompt };

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts: [imagePart, textPart] },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const imagePartFromResponse = response.candidates?.[0]?.content?.parts?.find(
    (part) => part.inlineData,
  );
  if (!imagePartFromResponse || !imagePartFromResponse.inlineData) {
    throw new Error('Image editing failed, no image data in response.');
  }

  return {
    base64: imagePartFromResponse.inlineData.data,
    mimeType: imagePartFromResponse.inlineData.mimeType,
  };
}