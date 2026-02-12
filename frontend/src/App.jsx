import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Home from './pages/Home';
import Results from './pages/Results';
import { analyzeStatement, calculateHealthScore } from './services/api';

function App() {
  const [view, setView] = useState('home'); // 'home' or 'results'
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [healthScore, setHealthScore] = useState(null);
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await analyzeStatement(file);
      console.log('Analysis Response:', data);

      // Use backend health score if available, otherwise calculate
      const score = calculateHealthScore(
        data.financial_summary, 
        data.transactions,
        data.health_score  // New v2 backend score
      );
      console.log('Health Score:', score);

      setAnalysisData(data);
      setHealthScore(score);
      setView('results');
    } catch (err) {
      console.error('Analysis failed:', err);
      setError(err.response?.data?.detail || err.message || 'Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setView('home');
    setAnalysisData(null);
    setHealthScore(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-dark-900">
      <AnimatePresence mode="wait">
        {view === 'home' ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Home onUpload={handleUpload} isLoading={isLoading} />
            
            {/* Error Toast */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 50, x: '-50%' }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                  className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
                >
                  <div className="glass-card px-6 py-4 rounded-2xl border border-red-500/30 bg-red-500/10 flex items-center gap-4 max-w-md">
                    <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-red-400 font-medium text-sm">Analysis Failed</p>
                      <p className="text-white/60 text-xs mt-0.5">{error}</p>
                    </div>
                    <button
                      onClick={() => setError(null)}
                      className="text-white/40 hover:text-white transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Results data={analysisData} healthScore={healthScore} onBack={handleBack} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
