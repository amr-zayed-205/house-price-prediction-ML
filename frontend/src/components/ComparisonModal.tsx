import React from 'react';
import { X, Scale, Check } from 'lucide-react';
import type { PropertyInput, ValuationResult } from '../types/prediction';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  result: ValuationResult;
  formData: PropertyInput;
}

const formatPrice = (val: number) => `₹${(val / 100000).toFixed(2)} Lac`;

export const ComparisonModal: React.FC<Props> = ({ isOpen, onClose, result, formData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-stone-200 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* Close Icon Button */}
        <button 
          onClick={onClose} 
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-2.5 text-[#1b4332] mb-1">
          <Scale className="w-5 h-5 stroke-[2]" />
          <h3 className="font-serif font-bold text-lg text-stone-900">Deal Comparison Report</h3>
        </div>
        <p className="text-xs text-stone-500 mb-6">
          {formData.carpet_area} sqft • {formData.location} • {formData.furnishing}
        </p>

        {/* 3 Valuation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {/* Asking */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 text-center">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Seller Asking</span>
            <div className="text-base font-bold text-stone-900 mt-1">
              {formatPrice(result.buyerAnalysis?.askingPrice || 0)}
            </div>
            <span className="text-[10px] text-rose-600 font-semibold mt-1 inline-block">
              +{result.buyerAnalysis?.diffPct}% Over
            </span>
          </div>

          {/* Benchmark */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 text-center">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Fair Value</span>
            <div className="text-base font-bold text-[#1b4332] mt-1">
              {formatPrice(result.basePrice)}
            </div>
            <span className="text-[10px] text-stone-500 font-medium mt-1 inline-block">Model Baseline</span>
          </div>

          {/* Target */}
          <div className="bg-[#1b4332] p-4 rounded-2xl text-white text-center shadow-sm">
            <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Target Offer</span>
            <div className="text-base font-bold text-white mt-1">
              {formatPrice(result.buyerAnalysis?.suggestedOffer || 0)}
            </div>
            <span className="text-[10px] text-emerald-200/90 font-medium mt-1 inline-block">Recommended</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button 
            onClick={onClose}
            className="w-full py-3 bg-[#1b4332] hover:bg-[#2d6a4f] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Got It
          </button>
        </div>
      </div>
    </div>
  );
};