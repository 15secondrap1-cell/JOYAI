
import React from 'react';
import { AspectRatio } from '../types';

interface AspectRatioSelectorProps {
  value: AspectRatio;
  onChange: (value: AspectRatio) => void;
  disabled: boolean;
}

const ratios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ value, onChange, disabled }) => {
  return (
    <div className={`grid grid-cols-5 gap-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
      {ratios.map(ratio => {
        const isSelected = value === ratio;
        return (
          <button
            key={ratio}
            onClick={() => !disabled && onChange(ratio)}
            disabled={disabled}
            className={`py-2 px-1 text-xs font-semibold rounded-md transition-colors
              ${isSelected ? 'bg-[#EA8FB6] text-white' : 'bg-gray-200 hover:bg-gray-300'}
              ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {ratio}
          </button>
        );
      })}
    </div>
  );
};

export default AspectRatioSelector;
