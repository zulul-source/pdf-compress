'use client';

import React, { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import WatermarkOptions, { WatermarkConfig } from '@/components/WatermarkOptions';
import { FileDown, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export default function WatermarkPage() {
  const [file, setFile] = useState<File | null>(null);
  const [config, setConfig] = useState<WatermarkConfig>({
    type: 'text',
    text: '',
    imageFile: null,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleWatermark = async () => {
    if (!file) return;
    if (config.type === 'text' && !config.text.trim()) {
      setError('Please enter watermark text.');
      return;
    }
    if (config.type === 'image' && !config.imageFile) {
      setError('Please upload a watermark image.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', config.type);
    
    if (config.type === 'text') {
      formData.append('text', config.text);
    } else if (config.type === 'image' && config.imageFile) {
      formData.append('image', config.imageFile);
    }

    try {
      const response = await axios.post('/api/watermark', formData, {
        responseType: 'blob',
      });

      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      
      setResultUrl(url);
      setIsProcessing(false);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to add watermark. Please try again.');
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResultUrl(null);
    setError(null);
    setConfig({ type: 'text', text: '', imageFile: null });
  };

  const isFormValid = () => {
    if (config.type === 'text') return config.text.trim().length > 0;
    return config.imageFile !== null;
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10 z-10 mt-8"
      >
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
          Add <span className="text-primary">Watermark</span> to PDF
        </h1>
        <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
          Stamp an image or text over your PDF in seconds.
        </p>
      </motion.div>

      <div className="w-full z-10 relative pb-16">
        <AnimatePresence mode="wait">
          {!resultUrl ? (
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
                    <WatermarkOptions config={config} onChange={setConfig} />

                    {error && (
                      <div className="text-red-500 mt-6 max-w-2xl text-center px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                        {error}
                      </div>
                    )}

                    <button
                      onClick={handleWatermark}
                      disabled={isProcessing || !isFormValid()}
                      className="group flex items-center justify-center gap-2 mt-8 px-12 py-5 bg-primary text-white text-xl font-bold rounded-full shadow-lg shadow-primary/30 hover:bg-primary-dark hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Add Watermark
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
                Watermark Added Successfully!
              </h2>
              <p className="text-foreground/60 mb-8 text-center text-lg">
                Your document is ready for download.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <a
                  href={resultUrl}
                  download={`watermarked_${file?.name}`}
                  className="flex-1 flex items-center justify-center py-4 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-colors shadow-lg shadow-primary/30"
                >
                  <FileDown className="w-5 h-5 mr-2" />
                  Download PDF
                </a>
                <button
                  onClick={reset}
                  className="px-8 py-4 bg-foreground/5 font-semibold rounded-full hover:bg-foreground/10 transition-colors"
                >
                  Process another
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
