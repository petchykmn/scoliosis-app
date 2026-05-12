export type Severity = 'normal' | 'mild' | 'moderate' | 'severe' | 'unknown';

export interface BackendAnalysisResponse {
  success: boolean;
  model?: string;
  modelName?: string;
  class_name?: string;
  className?: string;
  raw_label?: string;
  rawLabel?: string;
  severity: Severity;
  confidence?: number;
  confidence_percent?: number;
  confidencePercent?: number;
  criteria_range?: string;
  criteriaRange?: string;
  estimated_degree_range?: string;
  estimatedDegreeRange?: string;
  recommendation: string;
  bbox?: number[] | null;
  annotated_image?: string;
  annotatedImage?: string;
  message?: string;
  note?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export async function analyzeScoliosisImage(file: File): Promise<BackendAnalysisResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    body: formData,
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail = typeof payload === 'object' && payload && 'detail' in payload
      ? String((payload as { detail: unknown }).detail)
      : `Backend error (${response.status})`;
    throw new Error(detail);
  }

  return payload as BackendAnalysisResponse;
}
