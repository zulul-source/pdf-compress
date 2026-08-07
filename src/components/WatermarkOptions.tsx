import React, { useRef } from 'react';
import { Type, Image as ImageIcon, Upload, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type WatermarkType = 'text' | 'image';

export interface WatermarkConfig {
  type: WatermarkType;
  text: string;
  imageFile: File | null;
}

interface WatermarkOptionsProps {
  config: WatermarkConfig;
  onChange: (config: WatermarkConfig) => void;
}

export default function WatermarkOptions({ config, onChange }: WatermarkOptionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTypeChange = (type: WatermarkType) => {
    onChange({ ...config, type });
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...config, text: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Basic validation for image type
      if (file.type === 'image/jpeg' || file.type === 'image/png') {
        onChange({ ...config, imageFile: file });
      } else {
        alert('Please upload a valid PNG or JPEG image.');
      }
    }
  };

  const clearImage = () => {
    onChange({ ...config, imageFile: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-2xl bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 p-6 rounded-3xl shadow-xl mt-6">
      <h3 className="text-xl font-semibold mb-4 text-center">Watermark Options</h3>
      
      {/* Type Toggle */}
      <div className="flex bg-foreground/5 p-1 rounded-2xl mb-6 relative">
        <button
          onClick={() => handleTypeChange('text')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all z-10 ${
            config.type === 'text' ? 'text-white' : 'text-foreground/70 hover:text-foreground'
          }`}
        >
          <Type className="w-5 h-5" />
          Text Watermark
        </button>
        <button
          onClick={() => handleTypeChange('image')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all z-10 ${
            config.type === 'image' ? 'text-white' : 'text-foreground/70 hover:text-foreground'
          }`}
        >
          <ImageIcon className="w-5 h-5" />
          Image Watermark
        </button>

        {/* Animated Background Indicator */}
        <motion.div
          className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-primary rounded-xl z-0"
          animate={{
            left: config.type === 'text' ? '4px' : 'calc(50% + 0px)',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        />
      </div>

      <AnimatePresence mode="wait">
        {config.type === 'text' ? (
          <motion.div
            key="text-options"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2"
          >
            <label htmlFor="watermarkText" className="text-sm font-medium text-foreground/80 ml-1">
              Watermark Text
            </label>
            <input
              id="watermarkText"
              type="text"
              value={config.text}
              onChange={handleTextChange}
              placeholder="e.g., CONFIDENTIAL"
              className="w-full bg-background border border-foreground/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-lg"
            />
          </motion.div>
        ) : (
          <motion.div
            key="image-options"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2"
          >
            <span className="text-sm font-medium text-foreground/80 ml-1">
              Watermark Image (PNG/JPEG)
            </span>
            
            {!config.imageFile ? (
              <label className="w-full border-2 border-dashed border-foreground/20 hover:border-primary/50 bg-background/50 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all group">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-medium">Click to upload image</p>
                  <p className="text-sm text-foreground/50 mt-1">PNG or JPEG up to 5MB</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            ) : (
              <div className="w-full border border-foreground/10 bg-background rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded bg-primary/10 flex flex-shrink-0 items-center justify-center text-primary">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <p className="font-medium truncate">{config.imageFile.name}</p>
                    <p className="text-xs text-foreground/50">{(config.imageFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  onClick={clearImage}
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors flex-shrink-0"
                  title="Remove image"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
