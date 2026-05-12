import { useState } from 'react';
import { Outlet, useOutletContext } from 'react-router';

export interface AnalysisResult {
  className: string;
  rawLabel: string;
  severity: 'normal' | 'mild' | 'moderate' | 'severe' | 'unknown';
  confidencePercent: number;
  criteriaRange: string;
  estimatedDegreeRange: string;
  recommendation: string;
  annotatedImage: string;
  modelName: string;
  message?: string;
  note?: string;
}

export interface AppContext {
  selectedImage: string | null;
  setSelectedImage: (img: string | null) => void;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  analysisResult: AnalysisResult | null;
  setAnalysisResult: (res: AnalysisResult | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
}

export function Layout() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  return (
    <div className="w-full h-full bg-sky-50 overflow-auto">
      <Outlet context={{
        selectedImage, setSelectedImage,
        selectedFile, setSelectedFile,
        analysisResult, setAnalysisResult,
        isAnalyzing, setIsAnalyzing
      } satisfies AppContext} />
    </div>
  );
}

export function useAppFlow() {
  return useOutletContext<AppContext>();
}
