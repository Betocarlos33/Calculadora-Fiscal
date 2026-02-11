
import React from 'react';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  icon?: React.ReactNode;
  placeholder?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({ label, value, onChange, icon, placeholder }) => {
  return (
    <div className="mb-4 md:mb-6">
      <label className="block text-[10px] md:text-sm font-black text-slate-950 mb-1.5 md:mb-2 uppercase tracking-tight">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 md:pl-4 flex items-center pointer-events-none text-indigo-900 group-focus-within:text-indigo-600 transition-colors z-10">
            {icon}
          </div>
        )}
        <input
          type="number"
          step="0.01"
          inputMode="decimal"
          className={`block w-full rounded-xl border-2 border-slate-400 bg-white text-slate-950 font-black focus:border-indigo-600 focus:ring-4 md:focus:ring-8 focus:ring-indigo-100 text-base md:text-lg p-3 md:p-4 outline-none transition-all ${icon ? 'pl-10 md:pl-12' : 'pl-4 md:pl-5'} shadow-inner hover:border-slate-600 placeholder:text-slate-300 tabular-nums min-h-[48px] md:min-h-auto`}
          placeholder={placeholder || '0.00'}
          value={value === 0 ? '' : value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
      </div>
    </div>
  );
};
