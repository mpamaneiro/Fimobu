import React, { useState } from 'react';
import { parseStatementText } from '../services/geminiService';
import { CATEGORIES, INITIAL_ACCOUNTS } from '../constants';
import { AccountType } from '../types';

interface ImportWizardProps {
  onComplete: (transactions: any[]) => void;
  onCancel: () => void;
}

export const ImportWizard: React.FC<ImportWizardProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [fileText, setFileText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedData, setParsedData] = useState<any[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFileText(e.target.value);
  };

  const processFile = async () => {
    setIsProcessing(true);
    const results = await parseStatementText(fileText);
    // Initialize each row with the first available asset account
    const defaultAccId = INITIAL_ACCOUNTS.find(a => a.type === AccountType.ASSET)?.id || INITIAL_ACCOUNTS[0].id;
    const dataWithAccount = results.map((tx: any) => ({
      ...tx,
      accountId: defaultAccId
    }));
    setParsedData(dataWithAccount);
    setStep(2);
    setIsProcessing(false);
  };

  const updateCategory = (index: number, cat: string) => {
    const newData = [...parsedData];
    newData[index].category = cat;
    setParsedData(newData);
  };

  const updateAccount = (index: number, accId: string) => {
    const newData = [...parsedData];
    newData[index].accountId = accId;
    setParsedData(newData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Importar Extracto Bancario</h3>
            <p className="text-sm text-slate-500">Paso {step} de 2: {step === 1 ? 'Cargar Datos' : 'Validar con Fimobu AI'}</p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Pega aquí el contenido de tu CSV, Excel o PDF (texto copiado) para que nuestra IA lo procese automáticamente.</p>
              <textarea
                value={fileText}
                onChange={handleFileUpload}
                placeholder="Fecha,Descripción,Monto..."
                className="w-full h-64 p-4 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 focus:border-indigo-500 outline-none font-mono text-sm"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 font-medium bg-indigo-50 p-3 rounded-xl border border-indigo-100">✨ La IA ha detectado {parsedData.length} transacciones. Por favor valida las categorías y cuentas antes de confirmar.</p>
              <div className="border border-slate-100 rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Fecha</th>
                      <th className="px-4 py-3 text-left">Descripción</th>
                      <th className="px-4 py-3 text-right">Monto</th>
                      <th className="px-4 py-3 text-left">Categoría AI</th>
                      <th className="px-4 py-3 text-left">Cuenta Destino</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {parsedData.map((tx, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-xs whitespace-nowrap">{tx.date}</td>
                        <td className="px-4 py-3 font-medium truncate max-w-[200px]">{tx.description}</td>
                        <td className={`px-4 py-3 text-right font-bold ${tx.category === 'Ingresos' ? 'text-emerald-600' : 'text-slate-900'}`}>${tx.amount}</td>
                        <td className="px-4 py-3">
                          <select 
                            value={tx.category} 
                            onChange={(e) => updateCategory(i, e.target.value)}
                            className="bg-white border rounded-lg p-1 text-xs w-full outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <select 
                            value={tx.accountId} 
                            onChange={(e) => updateAccount(i, e.target.value)}
                            className="bg-white border rounded-lg p-1 text-xs w-full outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            {INITIAL_ACCOUNTS.filter(a => a.type === AccountType.ASSET || a.type === AccountType.LIABILITY).map(acc => (
                              <option key={acc.id} value={acc.id}>{acc.name}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
          {step === 1 ? (
            <button 
              onClick={processFile}
              disabled={!fileText || isProcessing}
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50"
            >
              {isProcessing ? 'Procesando con AI...' : 'Analizar con AI'}
            </button>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="px-6 py-3 text-slate-600 font-bold">Volver</button>
              <button 
                onClick={() => onComplete(parsedData)}
                className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold"
              >
                Confirmar y Guardar {parsedData.length} Movimientos
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
