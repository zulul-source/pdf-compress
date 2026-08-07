'use client';

import React from 'react';
import { Settings, ShieldCheck, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type CompressionLevel = 'extreme' | 'recommended' | 'less';

interface CompressionOptionsProps {
  selectedLevel: CompressionLevel;
  onSelectLevel: (level: CompressionLevel) => void;
}

const options = [
  {
    id: 'extreme',
    title: 'Extreme Compression',
    description: 'Less quality, high compression',
    icon: Zap,
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500',
  },
  {
    id: 'recommended',
    title: 'Recommended Compression',
    description: 'Good quality, good compression',
    icon: ShieldCheck,
    color: 'text-green-500',
    bg: 'bg-green-500/10',
    border: 'border-green-500',
  },
  {
    id: 'less',
    title: 'Less Compression',
    description: 'High quality, less compression',
    icon: Settings,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500',
  },
];

export default function CompressionOptions({ selectedLevel, onSelectLevel }: CompressionOptionsProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 w-full max-w-4xl mx-auto my-8">
      {options.map((option) => {
        const isSelected = selectedLevel === option.id;
        const Icon = option.icon;
        
        return (
          <button
            key={option.id}
            onClick={() => onSelectLevel(option.id as CompressionLevel)}
            className={twMerge(
              'flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden group',
              isSelected 
                ? clsx('border-primary shadow-lg shadow-primary/20 glass', option.bg)
                : 'border-transparent glass hover:border-foreground/10 hover:shadow-md'
            )}
          >
            {isSelected && (
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary to-transparent opacity-20 rounded-bl-full" />
            )}
            
            <div className={twMerge(
              'p-4 rounded-full mb-4 transition-transform duration-300',
              isSelected ? option.bg : 'bg-foreground/5 group-hover:scale-110'
            )}>
              <Icon className={twMerge('w-8 h-8', isSelected ? option.color : 'text-foreground/60')} />
            </div>
            
            <h3 className={twMerge(
              'text-lg font-bold mb-2',
              isSelected ? 'text-primary' : 'text-foreground/80'
            )}>
              {option.title}
            </h3>
            
            <p className="text-sm text-foreground/50 text-center">
              {option.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
