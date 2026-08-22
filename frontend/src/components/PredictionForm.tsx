import React from 'react';
import type { PropertyInput, UserMode } from '../types/prediction';
import locations from '../locations.json';
import { Sparkles, SlidersHorizontal } from 'lucide-react';

interface Props {
  mode: UserMode;
  formData: PropertyInput;
  setFormData: React.Dispatch<React.SetStateAction<PropertyInput>>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export const PredictionForm: React.FC<Props> = ({
  mode,
  formData,
  setFormData,
  onSubmit,
  isLoading,
}) => {
  // Format Number to Indian Locale String
  const formatIndianNumber = (num?: number) => {
    if (!num) return '';
    return Number(num).toLocaleString('en-IN');
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, '');
    if (!isNaN(Number(rawValue))) {
      setFormData({
        ...formData,
        seller_asking_price: rawValue ? Number(rawValue) : undefined,
      });
    }
  };

  return (
    <div className="bg-white rounded-3xl p-7 border border-stone-200/80 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <SlidersHorizontal className="w-4 h-4 text-[#1b4332]" />
        <h2 className="text-lg font-bold text-stone-900">Property Details</h2>
      </div>
      <p className="text-xs text-stone-500 mb-6">
        {mode === 'seller' 
          ? 'Enter your home specs to evaluate optimal sale points.' 
          : 'Enter property specifications and asking price to inspect fairness.'}
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Location */}
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Location</label>
          <select
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full bg-[#faf9f6] border border-stone-200 rounded-xl px-3.5 py-2 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        {/* Carpet Area Slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-stone-600">Carpet Area</label>
            <span className="text-xs font-bold text-[#1b4332] bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
              {formData.carpet_area} sqft
            </span>
          </div>
          <input
            type="range"
            min="300"
            max="3500"
            step="25"
            value={formData.carpet_area}
            onChange={(e) => setFormData({ ...formData, carpet_area: Number(e.target.value) })}
            className="w-full accent-[#1b4332] cursor-pointer"
          />
        </div>

        {/* Floor, Bathrooms, Balconies */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Floor Number</label>
            <input
              type="number"
              min="-1"
              max="50"
              value={formData.floor_num}
              onChange={(e) => setFormData({ ...formData, floor_num: Number(e.target.value) })}
              className="w-full bg-[#faf9f6] border border-stone-200 rounded-xl px-3 py-1.5 text-sm text-stone-800 focus:ring-2 focus:ring-[#1b4332] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Bathrooms</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setFormData({ ...formData, bathrooms: num })}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                    formData.bathrooms === num
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-[#faf9f6] border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {num}{num === 4 ? '+' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Balconies</label>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setFormData({ ...formData, balconies: num })}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                    formData.balconies === num
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-[#faf9f6] border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {num}{num === 3 ? '+' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Furnishing Status */}
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Furnishing</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['Unfurnished', 'Semi-Furnished', 'Fully Furnished'] as const).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setFormData({ ...formData, furnishing: item })}
                className={`py-1.5 px-2 text-xs font-medium rounded-xl border transition-all ${
                  formData.furnishing === item
                    ? 'bg-[#1b4332] text-white border-[#1b4332]'
                    : 'bg-[#faf9f6] border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction & Ownership */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Transaction</label>
            <div className="flex gap-1">
              {(['Resale', 'New Property'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setFormData({ ...formData, transaction: t })}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                    formData.transaction === t
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-[#faf9f6] border-stone-200 text-stone-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">Ownership</label>
            <select
              value={formData.ownership}
              onChange={(e) => setFormData({ ...formData, ownership: e.target.value as any })}
              className="w-full bg-[#faf9f6] border border-stone-200 rounded-xl px-2 py-1.5 text-xs text-stone-800 outline-none focus:ring-2 focus:ring-[#1b4332]"
            >
              <option value="Freehold">Freehold</option>
              <option value="Leasehold">Leasehold</option>
              <option value="Co-op Society">Co-op Society</option>
            </select>
          </div>
        </div>

        {/* Facing Direction */}
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Facing</label>
          <div className="grid grid-cols-4 gap-1.5">
            {(['East', 'North', 'West', 'South'] as const).map((dir) => (
              <button
                type="button"
                key={dir}
                onClick={() => setFormData({ ...formData, facing: dir })}
                className={`py-1.5 text-xs font-medium rounded-xl border transition-all ${
                  formData.facing === dir
                    ? 'bg-[#1b4332] text-white border-[#1b4332]'
                    : 'bg-[#faf9f6] border-stone-200 text-stone-600'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>
        </div>

        {/* Buyer Asking Price Input مع الفواصل التلقائية */}
        {mode === 'buyer' && (
          <div className="pt-2">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-[#1b4332]">
                Seller's Asking Price (₹ INR)
              </label>
              {formData.seller_asking_price && formData.seller_asking_price >= 100000 && (
                <span className="text-[11px] font-semibold text-emerald-800">
                  ≈ ₹{(formData.seller_asking_price / 100000).toFixed(2)} Lac
                </span>
              )}
            </div>
            <input
              type="text"
              value={formatIndianNumber(formData.seller_asking_price)}
              onChange={handlePriceChange}
              placeholder="e.g. 68,00,000"
              className="w-full bg-emerald-50/40 border border-emerald-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-[#1b4332] hover:bg-[#2d6a4f] text-white rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2 mt-4"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {mode === 'seller' ? 'Calculate Valuation Strategy' : 'Analyze Deal Fairness'}
            </>
          )}
        </button>
      </form>
    </div>
  );
};