'use client';

import React, { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import CompressionOptions, { CompressionLevel } from '@/components/CompressionOptions';
import { FileDown, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('recommended');
  const [isCompressing, setIsCompressing] = useState(false);
  const [resultFile, setResultFile] = useState<{ url: string; originalSize: number; newSize: number; savedPercentage: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompress = async () => {
    if (!file) return;

    setIsCompressing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('level', compressionLevel);

    try {
      // In a real scenario, this would be an API endpoint
      const response = await axios.post('/api/compress', formData, {
        responseType: 'blob', // Important for receiving binary data
      });

      const newSize = response.data.size;
      const originalSize = file.size;
      const savedPercentage = Math.max(0, Math.round(((originalSize - newSize) / originalSize) * 100));
      
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      
      setResultFile({
        url,
        originalSize,
        newSize,
        savedPercentage
      });
      setIsCompressing(false);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to compress the PDF. Please try again.');
      setIsCompressing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResultFile(null);
    setError(null);
  };

  const formatSize = (bytes: number) => {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 z-10"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
          Compress <span className="text-primary">PDF</span> file
        </h1>
        <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
          Reduce file size while optimizing for maximal PDF quality.
        </p>
      </motion.div>

      <div className="w-full z-10 relative">
        <AnimatePresence mode="wait">
          {!resultFile ? (
            <motion.div
              key="editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex flex-col items-center w-full"
            >
              <FileUpload file={file} onFileSelect={setFile} />

              <AnimatePresence>
                {file && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="w-full flex flex-col items-center"
                  >
                    <CompressionOptions 
                      selectedLevel={compressionLevel} 
                      onSelectLevel={setCompressionLevel} 
                    />

                    {error && (
                      <div className="text-red-500 max-w-2xl text-center mb-6 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                        {error}
                      </div>
                    )}

                    <button
                      onClick={handleCompress}
                      disabled={isCompressing}
                      className="group flex items-center justify-center gap-2 mt-4 px-12 py-5 bg-primary text-white text-xl font-bold rounded-full shadow-lg shadow-primary/30 hover:bg-primary-dark hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
                    >
                      {isCompressing ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          Compressing...
                        </>
                      ) : (
                        <>
                          Compress PDF
                          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col items-center w-full max-w-2xl mx-auto mt-8 glass p-10 rounded-3xl"
            >
              <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-6">
                <FileDown className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold mb-2 text-center">
                PDF Compressed Successfully!
              </h2>
              <p className="text-foreground/60 mb-8 text-center text-lg">
                Your PDF is now {resultFile.savedPercentage}% smaller.
              </p>

              <div className="flex gap-8 mb-10 text-center items-center justify-center">
                <div>
                  <p className="text-sm text-foreground/50 mb-1">Original Size</p>
                  <p className="text-xl font-semibold line-through text-foreground/40">{formatSize(resultFile.originalSize)}</p>
                </div>
                <ArrowRight className="text-foreground/30" />
                <div>
                  <p className="text-sm text-primary font-bold mb-1">New Size</p>
                  <p className="text-2xl font-bold text-primary">{formatSize(resultFile.newSize)}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <a
                  href={resultFile.url}
                  download={`compressed_${file?.name}`}
                  className="flex-1 flex items-center justify-center py-4 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-colors shadow-lg shadow-primary/30"
                >
                  <FileDown className="w-5 h-5 mr-2" />
                  Download Compressed PDF
                </a>
                <button
                  onClick={reset}
                  className="px-8 py-4 bg-foreground/5 font-semibold rounded-full hover:bg-foreground/10 transition-colors"
                >
                  Compress another
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
