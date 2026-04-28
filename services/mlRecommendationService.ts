export type MLRecommendationResult = {
  actionId: number;
  recommendation: string;
  confidence: number;
  physiologicalIssues: string[];
  behavioralIssues: string[];
};

const getBackendUrl = (): string | undefined => {
  const env = import.meta.env as Record<string, string | undefined>;
  return env.VITE_ML_BACKEND_URL;
};

const getRecommendationEndpoint = (): string => {
  const backendUrl = getBackendUrl()?.trim();
  if (backendUrl) {
    return `${backendUrl.replace(/\/$/, '')}/api/ml/recommendation`;
  }

  // Default to same-origin path for Vite proxy in development.
  return '/api/ml/recommendation';
};

export const analyzeCsvWithModel = async (file: File): Promise<MLRecommendationResult> => {
  const formData = new FormData();
  formData.append('file', file);

  let response: Response;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 60000);

  try {
    response = await fetch(getRecommendationEndpoint(), {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Analysis timed out after 60 seconds. Please try with a smaller CSV file.');
    }
    throw new Error('Cannot reach ML backend. Start the backend server on port 8000 and try again.');
  } finally {
    window.clearTimeout(timeoutId);
  }

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof json?.detail === 'string' ? json.detail : 'Failed to analyze CSV with ML models.';
    throw new Error(detail);
  }

  return json as MLRecommendationResult;
};
