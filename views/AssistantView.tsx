import React, { useState } from 'react';
import { GlobalState } from '../types';
import { analyzeBusinessData } from '../services/geminiService';
import { Bot, Send, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AssistantViewProps {
  data: GlobalState;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export const AssistantView: React.FC<AssistantViewProps> = ({ data }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Hola, soy tu asistente de negocios inteligente. ¿En qué puedo ayudarte hoy? Puedo analizar tus ventas, redactar correos o revisar tu inventario.' }
  ]);

  const handleSend = async () => {
    if (!prompt.trim()) return;

    const userMsg = prompt;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setPrompt('');
    setLoading(true);

    const response = await analyzeBusinessData(userMsg, data);
    
    setMessages(prev => [...prev, { role: 'ai', content: response }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white">
          <Bot size={24} />
        </div>
        <div>
          <h3 className="font-bold text-slate-800">Gemini Business Assistant</h3>
          <p className="text-xs text-slate-500">Impulsado por Google AI</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : 'bg-slate-100 text-slate-800 rounded-bl-none'
              }`}
            >
              {msg.role === 'ai' ? (
                <div className="prose prose-sm prose-slate max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-2xl rounded-bl-none px-6 py-4 flex items-center gap-2">
              <Loader2 className="animate-spin text-indigo-600" size={20} />
              <span className="text-sm text-slate-500">Analizando datos...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 bg-white">
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pregunta sobre tus ventas, stock o pide redactar un email..."
            className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !prompt.trim()}
            className="absolute right-2 top-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          <button onClick={() => setPrompt("Resume las ventas de esta semana")} className="whitespace-nowrap px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs rounded-full hover:bg-indigo-100 flex items-center gap-1 transition-colors">
            <Sparkles size={12} /> Resumen Semanal
          </button>
          <button onClick={() => setPrompt("¿Qué productos tienen stock bajo?")} className="whitespace-nowrap px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs rounded-full hover:bg-indigo-100 flex items-center gap-1 transition-colors">
            <Sparkles size={12} /> Alerta Stock
          </button>
          <button onClick={() => setPrompt("Redacta un correo de cobro para TechSolutions")} className="whitespace-nowrap px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs rounded-full hover:bg-indigo-100 flex items-center gap-1 transition-colors">
            <Sparkles size={12} /> Email Cobranza
          </button>
        </div>
      </div>
    </div>
  );
};