import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload as UploadIcon, 
  FileText, 
  FileSpreadsheet, 
  X, 
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles
} from 'lucide-react';

const Upload = ({ onUpload, isLoading }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      setError('Please upload a CSV or PDF file only');
      return;
    }

    if (acceptedFiles.length > 0) {
      const uploadedFile = acceptedFiles[0];
      setFile(uploadedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = () => {
    if (file) {
      onUpload(file);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
  };

  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.csv')) {
      return <FileSpreadsheet className="w-8 h-8 text-emerald-400" />;
    }
    return <FileText className="w-8 h-8 text-red-400" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <div
          {...getRootProps()}
          className={`
            relative overflow-hidden rounded-3xl border-2 border-dashed p-12
            transition-all duration-300 cursor-pointer group
            ${isDragActive ? 'border-indigo-400 bg-indigo-500/10' : 'border-white/20 hover:border-indigo-400/50'}
            ${isDragAccept ? 'border-emerald-400 bg-emerald-500/10' : ''}
            ${isDragReject ? 'border-red-400 bg-red-500/10' : ''}
            ${file ? 'border-solid border-emerald-400/50 bg-emerald-500/5' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {/* Background gradient effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative z-10 text-center">
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center"
                >
                  {/* Animated icon */}
                  <motion.div
                    animate={{ 
                      y: isDragActive ? -10 : 0,
                      scale: isDragActive ? 1.1 : 1 
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className={`
                      w-20 h-20 rounded-2xl flex items-center justify-center mb-6
                      ${isDragActive ? 'bg-indigo-500/30' : 'bg-white/5'}
                      transition-colors duration-300
                    `}
                  >
                    <UploadIcon className={`w-10 h-10 ${isDragActive ? 'text-indigo-400' : 'text-white/60'}`} />
                  </motion.div>

                  <h3 className="font-display text-xl font-semibold text-white mb-2">
                    {isDragActive ? 'Drop your file here' : 'Upload Bank Statement'}
                  </h3>
                  <p className="text-white/50 text-sm mb-4">
                    Drag & drop your CSV or PDF file, or click to browse
                  </p>
                  
                  {/* Supported formats */}
                  <div className="flex gap-4 items-center">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-white/60">CSV</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5">
                      <FileText className="w-4 h-4 text-red-400" />
                      <span className="text-xs text-white/60">PDF</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="file"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center"
                >
                  <div className="relative">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
                      className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4"
                    >
                      {getFileIcon(file.name)}
                    </motion.div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                      className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center"
                    >
                      <CheckCircle className="w-4 h-4 text-white" />
                    </motion.div>
                  </div>
                  
                  <h3 className="font-display text-lg font-semibold text-white mb-1">
                    {file.name}
                  </h3>
                  <p className="text-white/50 text-sm">
                    {formatFileSize(file.size)}
                  </p>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile();
                    }}
                    className="mt-4 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-sm transition-all duration-200 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Remove file
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analyze button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-8 flex justify-center"
      >
        <button
          onClick={handleUpload}
          disabled={!file || isLoading}
          className={`
            relative px-8 py-4 rounded-2xl font-display font-semibold text-lg
            transition-all duration-300 flex items-center gap-3
            ${file && !isLoading
              ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-glow hover:shadow-glow-lg hover:scale-105 active:scale-95'
              : 'bg-white/5 text-white/30 cursor-not-allowed'
            }
          `}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing with AI...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Analyze Statement
            </>
          )}
          
          {/* Button glow effect */}
          {file && !isLoading && (
            <motion.div
              className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-50 blur-xl -z-10"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
        </button>
      </motion.div>

      {/* Helper text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-white/30 text-xs mt-6"
      >
        Your data is processed securely and never stored permanently
      </motion.p>
    </div>
  );
};

export default Upload;
