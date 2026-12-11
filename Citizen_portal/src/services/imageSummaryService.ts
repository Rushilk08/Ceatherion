import type { ImagePickerAsset } from 'expo-image-picker';

interface ImageAnalysisResponse {
  success?: boolean;
  detail?: string;
  image_analysis?: {
    description?: string;
    limitations?: string[];
    mock?: boolean;
  };
}

const AI_SERVICE_URL = (
  process.env.EXPO_PUBLIC_AI_SERVICE_URL?.trim() || 'http://localhost:5001'
).replace(/\/+$/, '');

export async function summarizeComplaintImage(asset: ImagePickerAsset): Promise<string> {
  const formData = new FormData();
  const mimeType = asset.mimeType || 'image/jpeg';
  const extension = mimeType.split('/')[1] || 'jpg';

  if (asset.file) {
    formData.append('image', asset.file);
  } else {
    const nativeFormData = formData as FormData & {
      append(
        name: string,
        value: { uri: string; name: string; type: string }
      ): void;
    };
    nativeFormData.append('image', {
      uri: asset.uri,
      name: asset.fileName || `complaint-image.${extension}`,
      type: mimeType,
    });
  }

  let response: Response;
  try {
    response = await fetch(`${AI_SERVICE_URL}/api/ai/analyze-image`, {
      method: 'POST',
      body: formData,
    });
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : '';
    throw new Error(
      `Could not connect to the AI service at ${AI_SERVICE_URL}. Ensure it is running.${reason}`
    );
  }
  const result = (await response.json()) as ImageAnalysisResponse;

  if (!response.ok) {
    throw new Error(result.detail || 'The image analysis service could not process this photo.');
  }
  if (!result.success || !result.image_analysis) {
    const limitation = result.image_analysis?.limitations?.join(' ');
    if (limitation?.includes('RESOURCE_EXHAUSTED') || limitation?.includes('429')) {
      throw new Error('Gemini quota is exhausted. Check your API quota or try again later.');
    }
    throw new Error(limitation || 'The AI could not create a summary from this photo.');
  }
  if (result.image_analysis.mock) {
    throw new Error('Live image analysis is unavailable. Please try again later.');
  }

  const summary = result.image_analysis.description?.trim();
  if (!summary || summary === 'No reliable image description is available.') {
    throw new Error('The AI could not identify enough detail to summarize this photo.');
  }

  return summary;
}
