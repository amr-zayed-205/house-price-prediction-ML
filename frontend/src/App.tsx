import React, { useState } from 'react';
import  type { PropertyInput, ValuationResult, UserMode } from './types/prediction';
import { predictPropertyPrice } from './api/predictionClient';
import { PredictionForm } from './components/PredictionForm';
import { ComparisonModal } from './components/ComparisonModal';
import { 
  Building2, 
  TrendingUp, 
  Scale, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  MessageSquare,
  Sparkles,
  Layers,
  X,
  Send,
  Star
} from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState<UserMode>('seller');
  const [formData, setFormData] = useState<PropertyInput>({
    location: 'Bangalore',
    carpet_area: 1000,
    floor_num: 2,
    bathrooms: 2,
    balconies: 1,
    furnishing: 'Semi-Furnished',
    transaction: 'Resale',
    ownership: 'Freehold',
    facing: 'East',
    seller_asking_price: 6800000,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const data = await predictPropertyPrice(formData);
    setResult(data);
    setIsLoading(false);
  };
  // Feedback States
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Rating descriptions
  const ratingLabels: Record<number, string> = {
    1: 'Needs Improvement',
    2: 'Fair Estimate',
    3: 'Accurate Enough',
    4: 'Very Good',
    5: 'Extremely Accurate'
  };

  // Send Feedback directly to Gmail via Web3Forms
  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackStatus('loading');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: 'db29678f-d7ac-4ad0-9947-03115bc888e7', 
          from_name: 'SmartDeal AI Feedback',
          subject: `SmartDeal AI: New Feedback (${feedbackRating} Stars)`,
          user_email: userEmail || 'Not Provided',
          rating: `${feedbackRating} / 5 (${ratingLabels[feedbackRating]})`,
          message: feedbackMsg,
          mode_used: mode,
          property_location: formData.location,
          carpet_area_sqft: formData.carpet_area,
          asking_price_tested: formData.seller_asking_price || 'N/A',
        }),
      });

      if (response.ok) {
        setFeedbackStatus('success');
        setTimeout(() => {
          setIsFeedbackOpen(false);
          setFeedbackStatus('idle');
          setFeedbackMsg('');
          setUserEmail('');
        }, 2200);
      } else {
        setFeedbackStatus('error');
      }
    } catch {
      setFeedbackStatus('error');
    }
  };

  const formatPrice = (val: number) => `₹${(val / 100000).toFixed(2)} Lac`;

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 flex flex-col justify-between font-sans selection:bg-[#d8f3dc] selection:text-[#1b4332]">
      
      {/* 1. Header */}
      <header className="pt-8 pb-3 px-4 sm:px-8 max-w-6xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#1b4332] text-white flex items-center justify-center shadow-md shadow-[#1b4332]/10 transition-transform hover:scale-105">
            <Building2 className="w-6 h-6 stroke-[1.8]" />
          </div>
          <div>
            <span className="font-serif text-2xl font-bold tracking-tight text-[#1b4332] block leading-none">
              SmartDeal AI
            </span>
            <p className="text-[11px] text-stone-500 font-medium tracking-wide mt-1">
              Indian Real Estate Pricing & Strategy Intelligence
            </p>
          </div>
        </div>
      </header>

      {/* 2. Switch Toggle */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 w-full flex justify-center my-4">
        <div className="bg-stone-200/60 p-1.5 rounded-full flex gap-1.5 shadow-inner border border-stone-200/80 w-full sm:w-auto max-w-md">
          <button
            onClick={() => setMode('seller')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold transition-all duration-300 ${
              mode === 'seller' 
                ? 'bg-[#1b4332] text-white shadow-sm' 
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> 
            <span>Seller Strategy</span>
          </button>
          <button
            onClick={() => setMode('buyer')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold transition-all duration-300 ${
              mode === 'buyer' 
                ? 'bg-[#1b4332] text-white shadow-sm' 
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> 
            <span>Buyer Deal Analysis</span>
          </button>
        </div>
      </div>

      {/* 3. Main Dashboard */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-4 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-6 w-full">
            <PredictionForm
              mode={mode}
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>

          <div className="lg:col-span-6 w-full space-y-5">
            {result ? (
              <>
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm transition-all">
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-widest block">
                    FAIR MARKET VALUE
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1.5">
                    <h3 className="text-3xl sm:text-4xl font-serif font-bold text-[#1b4332] tracking-tight">
                      {formatPrice(result.basePrice)}
                    </h3>
                    <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-lg">
                      ₹{result.pricePerSqft.toLocaleString('en-IN')} / sqft
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-400 mt-2">
                    Estimated using active micro-market inventory and localized index transactions.
                  </p>
                </div>

                {mode === 'seller' && (
                  <div className="space-y-4">
                    <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                      Pricing Strategy Models
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="bg-white p-4 rounded-2xl border border-stone-200/90 text-center transition-all hover:border-stone-300">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Quick Sale</span>
                        <div className="text-base font-bold text-stone-900 mt-1">
                          {formatPrice(result.sellerStrategies.quickSale)}
                        </div>
                        <p className="text-[10px] text-stone-400 mt-1">Target: 15-30 days</p>
                      </div>

                      <div className="bg-[#1b4332] p-4 rounded-2xl text-white text-center shadow-md relative">
                        <div className="absolute -top-2.5 right-3 bg-emerald-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Recommended
                        </div>
                        <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Balanced</span>
                        <div className="text-base font-bold text-white mt-1">
                          {formatPrice(result.sellerStrategies.balanced)}
                        </div>
                        <p className="text-[10px] text-emerald-100/75 mt-1">Target: 45-60 days</p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-stone-200/90 text-center transition-all hover:border-stone-300">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Max Profit</span>
                        <div className="text-base font-bold text-stone-900 mt-1">
                          {formatPrice(result.sellerStrategies.maxProfit)}
                        </div>
                        <p className="text-[10px] text-stone-400 mt-1">Target: 90+ days</p>
                      </div>
                    </div>
                  </div>
                )}

                {mode === 'buyer' && result.buyerAnalysis && (
                  <div className="space-y-4">
                    <div 
                      onClick={() => setIsModalOpen(true)}
                      className={`p-6 rounded-3xl border cursor-pointer transition-all duration-200 hover:shadow-md ${
                        result.buyerAnalysis.verdict === 'OVERPRICED'
                          ? 'bg-rose-50/70 border-rose-200 text-rose-950 hover:bg-rose-50'
                          : 'bg-emerald-50/70 border-emerald-200 text-emerald-950 hover:bg-emerald-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {result.buyerAnalysis.verdict === 'OVERPRICED' ? (
                            <AlertTriangle className="w-5 h-5 text-rose-600" />
                          ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          )}
                          <span className="text-sm font-bold">
                            {result.buyerAnalysis.diffPct > 0 
                              ? `Overpriced by +${result.buyerAnalysis.diffPct}%` 
                              : 'Fair Deal Opportunity'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#1b4332] bg-white/80 px-3 py-1.5 rounded-full border border-stone-200/60 shadow-xs">
                          <span>View Report</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <p className="text-xs mt-2.5 opacity-80 leading-relaxed">
                        Asking price of {formatPrice(result.buyerAnalysis.askingPrice)} is {result.buyerAnalysis.diffPct > 0 ? 'above' : 'aligned with'} estimated value. Click to inspect full breakdown and counter-offer.
                      </p>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-3">
                      <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#1b4332]" />
                        AI Negotiation Playbook
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                        <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                          <span className="text-xs font-bold text-stone-800 block">Recent Local Averages</span>
                          <span className="text-[11px] text-stone-500 leading-snug block mt-1">
                            Similar listings nearby benchmark around {formatPrice(result.basePrice)}.
                          </span>
                        </div>
                        <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/60">
                          <span className="text-xs font-bold text-stone-800 block">High Inventory Days</span>
                          <span className="text-[11px] text-stone-500 leading-snug block mt-1">
                            Market turnaround averages ~{result.buyerAnalysis.inventoryDays} days. Room for negotiation.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-3xl p-12 border border-stone-200/90 text-center flex flex-col items-center justify-center min-h-[360px]">
                <div className="w-12 h-12 bg-stone-100 rounded-2xl flex items-center justify-center mb-3 text-stone-400">
                  <Layers className="w-6 h-6 stroke-[1.5]" />
                </div>
                <h3 className="font-bold text-sm text-stone-800 mb-1">Awaiting Property Data</h3>
                <p className="text-xs text-stone-400 max-w-xs leading-relaxed">
                  Enter spatial specifications on the left to calculate custom strategic pricing models.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating Feedback Button */}
      <button 
        onClick={() => setIsFeedbackOpen(true)}
        className="fixed bottom-6 right-6 bg-[#1b4332] hover:bg-[#2d6a4f] text-white px-4 py-2.5 rounded-full shadow-lg text-xs font-semibold flex items-center gap-2 transition-all hover:scale-105 z-30"
      >
        <MessageSquare className="w-4 h-4" /> 
        <span>Feedback</span>
      </button>

      {/* Feedback Modal */}
      {isFeedbackOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-stone-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button 
              onClick={() => setIsFeedbackOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif font-bold text-xl text-stone-900 mb-1">Share Your Feedback</h3>
            <p className="text-xs text-stone-500 mb-6">Your feedback directly helps calibrate micro-market valuations.</p>

            {feedbackStatus === 'success' ? (
              <div className="text-center py-8 text-emerald-800 space-y-2">
                <CheckCircle2 className="w-12 h-12 mx-auto text-[#1b4332]" />
                <p className="text-base font-bold">Feedback Sent Successfully!</p>
                <p className="text-xs text-stone-500">Thank you for helping us refine our real estate models.</p>
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-4">
                
                {/* 5-Star Interactive Rating */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/70 text-center">
                  <span className="block text-xs font-semibold text-stone-600 mb-2">How accurate was the pricing benchmark?</span>
                  
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (hoverRating !== null ? hoverRating : feedbackRating) >= star;
                      return (
                        <button
                          type="button"
                          key={star}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setFeedbackRating(star)}
                          className="p-1 transition-transform hover:scale-125 focus:outline-none"
                        >
                          <Star 
                            className={`w-7 h-7 transition-colors ${
                              active 
                                ? 'text-amber-400 fill-amber-400' 
                                : 'text-stone-300 stroke-[1.5]'
                            }`} 
                          />
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[11px] font-bold text-stone-500 mt-2 block">
                    {ratingLabels[hoverRating !== null ? hoverRating : feedbackRating]}
                  </span>
                </div>

                {/* Optional Email */}
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Your Email (Optional)</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[#faf9f6] border border-stone-200 rounded-xl px-3.5 py-2 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                </div>

                {/* Suggestions / Message */}
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Your Thoughts / Notes</label>
                  <textarea
                    required
                    rows={3}
                    value={feedbackMsg}
                    onChange={(e) => setFeedbackMsg(e.target.value)}
                    placeholder="e.g. In Bangalore North, high-rise societies have an extra 10% premium..."
                    className="w-full bg-[#faf9f6] border border-stone-200 rounded-xl p-3 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1b4332]"
                  />
                </div>

                {feedbackStatus === 'error' && (
                  <p className="text-xs text-rose-600 font-medium">Failed to send feedback. Please check your connection or key.</p>
                )}

                <button
                  type="submit"
                  disabled={feedbackStatus === 'loading'}
                  className="w-full py-3 bg-[#1b4332] hover:bg-[#2d6a4f] text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {feedbackStatus === 'loading' ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Submit to Our Team
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {result && (
        <ComparisonModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          result={result}
          formData={formData}
        />
      )}

      {/* Footer */}
      <footer className="py-5 text-center text-[11px] text-stone-400">
        © 2026 SmartDeal AI — Strategic Indian Real Estate Intelligence
      </footer>
    </div>
  );
}