import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAppFlow } from './Layout';

export function Analysis() {
  const navigate = useNavigate();
  const { selectedImage, analysisResult, isAnalyzing, setSelectedImage, setSelectedFile, setAnalysisResult } = useAppFlow();

  const handleReset = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setAnalysisResult(null);
    navigate('/');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'normal': return 'text-green-700 bg-green-100 border-green-200';
      case 'mild': return 'text-blue-700 bg-blue-100 border-blue-200';
      case 'moderate': return 'text-amber-700 bg-amber-100 border-amber-200';
      case 'severe': return 'text-red-700 bg-red-100 border-red-200';
      case 'unknown': return 'text-slate-700 bg-slate-100 border-slate-200';
      default: return 'text-sky-800 bg-sky-100 border-sky-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'normal') {
      return <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />;
    }
    return <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />;
  };

  const prettySeverity = (analysisResult?.className || analysisResult?.severity || 'Unknown').trim();
  const imageToShow = analysisResult?.annotatedImage || selectedImage || '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-full flex flex-col"
    >
      <header className="bg-white border-b border-sky-100 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-sky-900 font-bold text-2xl font-[ADLaM_Display]">Analysis Results</h1>
          <p className="text-sky-700 mt-1 font-[ABeeZee]">AI-generated spinal alignment assessment</p>
        </div>
      </header>

      <main className="flex-1 px-6 py-12 bg-sky-50">
        <div className="max-w-4xl mx-auto">
          {isAnalyzing ? (
            <div className="bg-white rounded-lg shadow-sm border border-teal-100 p-16 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 border-4 border-sky-200 border-t-teal-500 rounded-full mx-auto mb-6"
              />
              <h2 className="text-sky-900 font-semibold mb-2 text-xl">Analyzing Image</h2>
              <p className="text-sky-700">Processing with Scoliosis_Export_M...</p>
            </div>
          ) : analysisResult ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-lg shadow-sm border border-teal-100 p-8">
                <div className="grid md:grid-cols-2 gap-8 mb-8 items-start">
                  {imageToShow && (
                    <div>
                      <h3 className="text-sky-900 mb-3 font-semibold font-[ADLaM_Display]">Analyzed Image</h3>
                      <div className="rounded-lg border border-sky-100 shadow-sm bg-slate-50 overflow-hidden">
                        <img
                          src={imageToShow}
                          alt="Analyzed back with model bounding box"
                          className="w-full max-h-[520px] object-contain block"
                        />
                      </div>
                      <p className="text-xs text-sky-600 mt-2 font-[ABeeZee]">
                        The displayed image is the backend annotated output. If the model detects a region, the bounding box and label are drawn on this image.
                      </p>
                    </div>
                  )}

                  <div className="space-y-6 min-w-0">
                    <div>
                      <h3 className="text-sky-900 mb-3 font-semibold font-[ADLaM_Display]">Severity Assessment</h3>
                      <div className={`p-4 rounded-lg border flex items-center gap-3 font-medium ${getSeverityColor(analysisResult.severity)}`}>
                        {getSeverityIcon(analysisResult.severity)}
                        <span className="capitalize font-[ABeeZee] break-words">{prettySeverity}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sky-900 mb-3 font-semibold font-[ADLaM_Display]">Model Confidence</h3>
                      <div className="bg-sky-50 rounded-lg p-6 text-center border border-sky-100 min-h-[135px] flex flex-col justify-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <div className="text-5xl font-bold text-sky-900 mb-2 font-[ADLaM_Display]">
                            {Number.isFinite(analysisResult.confidencePercent) ? analysisResult.confidencePercent.toFixed(1) : '0.0'}%
                          </div>
                          <p className="text-sky-700 font-[ABeeZee] break-words">Raw label: {analysisResult.rawLabel || analysisResult.className}</p>
                        </motion.div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sky-900 mb-3 font-semibold font-[ADLaM_Display]">Estimated Degree Range</h3>
                      <div className="bg-sky-50 rounded-lg px-5 py-4 min-h-[52px] border border-sky-100 flex items-center">
                        <p className="text-sky-900 font-semibold font-[ABeeZee] leading-relaxed break-words whitespace-normal">
                          {analysisResult.estimatedDegreeRange || analysisResult.criteriaRange || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-sky-100 pt-6">
                  <h3 className="text-sky-900 mb-3 font-semibold font-[ADLaM_Display]">Recommendation</h3>
                  {analysisResult.message && <p className="text-sky-700 leading-relaxed font-[ABeeZee] mb-2">{analysisResult.message}</p>}
                  <p className="text-sky-800 leading-relaxed font-[ABeeZee]">{analysisResult.recommendation}</p>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-900 text-sm font-[ABeeZee]">
                    <strong>Important:</strong> {analysisResult.note || 'This API returns the class predicted by the provided Model M. It does not calculate a new Cobb angle or modify the model.'}
                  </p>
                </div>

                <div className="mt-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                  <p className="text-teal-900 text-sm font-[ABeeZee]">
                    <strong>Next Steps:</strong> Please consult with a licensed healthcare provider or orthopedic specialist for a comprehensive evaluation and treatment plan. This AI screening is not a substitute for professional medical diagnosis.
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleReset}
                className="w-full bg-teal-500 text-white py-4 rounded-lg hover:bg-teal-600 transition-colors font-semibold shadow-md font-[ABeeZee] text-[18px]"
              >
                Return to Home Screen
              </motion.button>
            </motion.div>
          ) : (
             <div className="text-center py-12">
               <p className="text-sky-600 mb-4">No analysis data available.</p>
               <button onClick={handleReset} className="text-teal-600 hover:text-teal-700 font-medium hover:underline">Go back to home</button>
             </div>
          )}
        </div>
      </main>
    </motion.div>
  );
}
