

export interface ImageResult {
  id: string;
  type: 'cover' | 'illustration' | 'diagram' | 'diagram_detailed';
  base64: string;
  mimeType: string;
  prompt: string;
  descriptionEn: string;
  descriptionJp: string;
}

export interface PromptInstruction {
  type: 'cover' | 'illustration' | 'diagram' | 'diagram_detailed';
  prompt: string;
  descriptionEn: string;
  descriptionJp: string;
}

export interface GeneratedImageData {
  base64: string;
  mimeType: string;
}