
import React, { useState, useRef } from 'react';
import { analyzeReceiptImage } from '../services/geminiService';
import { CATEGORIES } from '../constants';

interface ReceiptScannerProps {
  onComplete: (transaction: any) => void;
  onCancel: () => void;
}

export const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ onComplete, onCancel }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        processImage(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string, mimeType: string) => {
    setIsAnalyzing(true);
    const data = await analyzeReceiptImage(base64, mimeType);
    if (data) {
      setResult(data);
    }
    setIsAnalyzing(false);
  };

  const handleConfirm = () => {
    if (result) {
      onComplete(result);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4">
      <div className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-900">Escanear Recibo</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button>
        </div>

        <div className="p-8">
          {!image ? (
            <div className="space-y-6">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-4 border-dashed border-slate-100 rounded-[24px] p-12 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-100 hover:bg-indigo-50/30 transition-all group"
              >
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📸</div>
                <p className="font-bold text-slate-600">Toma una foto o sube un recibo</p>
                <p className="text-sm text-slate-400 mt-2">Fimobu AI extraerá los datos por ti</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  capture="environment" 
                  className="hidden" 
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img src={image} alt="Receipt" className="w-full h-full object-contain" />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-indigo-600/20 backdrop-blur-[2px] flex flex-col items-center justify-center">
                    <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-white font-bold drop-shadow-md">Fimobu AI analizando...</p>
                  </div>
                )}
              </div>

              {result && !isAnalyzing && (
                <div className="space-y-4 p-5 bg-indigo-50 rounded-2xl border border-indigo-100 animate-in slide-in-from-bottom duration-500">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Comercio</p>
                      <p className="font-bold text-slate-900">{result.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Monto</p>
                      <p className="font-black text-slate-900 text-lg">${result.amount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Fecha</p>
                      <p className="text-sm text-slate-700">{result.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Categoría</p>
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                        {result.category}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-end space-x-3">
          <button 
            onClick={() => { setImage(null); setResult(null); }} 
            className="px-6 py-3 text-slate-500 font-bold text-sm hover:text-slate-700"
          >
            {image ? 'Reintentar' : 'Cancelar'}
          </button>
          {result && !isAnalyzing && (
            <button 
              onClick={handleConfirm}
              className="px-10 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              Confirmar Gasto
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
