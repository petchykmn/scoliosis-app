import type { ChangeEvent } from 'react';
import { motion } from 'motion/react';
import { Camera, Upload as UploadIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAppFlow } from './Layout';
import { analyzeScoliosisImage } from '../api';

export function Upload() {
  const navigate = useNavigate();
  const { selectedImage, setSelectedImage, selectedFile, setSelectedFile, setAnalysisResult, setIsAnalyzing } = useAppFlow();

  const handleImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setAnalysisResult(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    navigate('/analysis');

    try {
      const result = await analyzeScoliosisImage(selectedFile);
      const className = result.className || result.class_name || 'Unknown';
      const confidencePercent = result.confidencePercent ?? result.confidence_percent ?? 0;
      const criteriaRange = result.criteriaRange || result.criteria_range || result.estimatedDegreeRange || result.estimated_degree_range || 'N/A';
      const annotatedImage = result.annotatedImage || result.annotated_image || selectedImage || '';
      const modelName = result.modelName || result.model || 'Scoliosis_Export_M';

      setAnalysisResult({
        className,
        rawLabel: result.rawLabel || result.raw_label || className,
        severity: result.severity || 'unknown',
        confidencePercent,
        criteriaRange,
        estimatedDegreeRange: criteriaRange,
        recommendation: result.recommendation,
        annotatedImage,
        modelName,
        message: result.message,
        note: result.note,
      });
    } catch (error) {
      setAnalysisResult({
        className: 'Backend error',
        rawLabel: 'Backend error',
        severity: 'unknown',
        confidencePercent: 0,
        criteriaRange: 'N/A',
        estimatedDegreeRange: 'N/A',
        recommendation: error instanceof Error ? error.message : 'Unable to connect to backend API.',
        annotatedImage: selectedImage || '',
        modelName: 'Scoliosis_Export_M',
        message: 'Analysis failed',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-full flex flex-col"
    >
      <header className="bg-white border-b border-sky-100 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => navigate('/instructions')} className="text-sky-600 hover:text-teal-600 mb-2 font-[ABeeZee]">
            ← Back to Instructions
          </button>
          <h1 className="text-sky-900 font-bold text-2xl font-[ADLaM_Display]">Upload Photo</h1>
          <p className="text-sky-700 mt-1 font-[ABeeZee]">Select an image of the patient's back</p>
        </div>
      </header>

      <main className="flex-1 px-6 py-12 bg-sky-50">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-teal-100 p-8">
            {!selectedImage ? (
              <label className="block">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="border-2 border-dashed border-sky-300 rounded-lg p-16 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/50 transition-colors"
                >
                  <UploadIcon className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                  <h3 className="text-sky-900 font-semibold mb-2">Select Photo</h3>
                  <p className="text-sky-700">Click to browse or drag and drop an image</p>
                  <p className="text-sky-500 mt-2 text-sm">JPG or PNG recommended</p>
                </motion.div>
              </label>
            ) : (
              <div className="space-y-6">
                <div className="relative">
                  <img
                    src={selectedImage}
                    alt="Selected back photo"
                    className="w-full h-auto rounded-lg shadow-md"
                  />
                  <label className="absolute top-4 right-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="cursor-pointer bg-white px-4 py-2 rounded-lg shadow-lg border border-teal-100 text-sky-700 hover:bg-teal-50 inline-block font-medium font-[ABeeZee]"
                    >
                      Change Photo
                    </motion.div>
                  </label>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleAnalyze}
                  disabled={!selectedFile}
                  className="w-full bg-teal-500 text-white py-4 rounded-lg flex items-center justify-center gap-2 hover:bg-teal-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors font-semibold shadow-md font-[ABeeZee]"
                >
                  <Camera className="w-5 h-5" />
                  Analyze Spinal Alignment
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </main>
    </motion.div>
  );
}
