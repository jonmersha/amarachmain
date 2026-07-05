import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Loader2, User as UserIcon, Bot } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { ChatMessage, SystemConfig } from '../../types';
import { Button, Card } from '../../components/ui';
import { cn } from '../../lib/utils';
import { doc, onSnapshot } from '../../lib/db';
import { db } from '../../lib/db';

import { useAuth, useLanguage } from '../../App';

export const ChatAssistant = ({ showHeader = true, className }: { showHeader?: boolean, className?: string }) => {
  const { language, t } = useLanguage();
  const { loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: t('welcome_msg') }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{ role: 'model', text: t('welcome_msg') }]);
  }, [language, t]);

  useEffect(() => {
    if (authLoading) return;
    const unsub = onSnapshot(doc(db, 'config', 'settings'), (snap) => {
      if (snap.exists()) setConfig(snap.data() as SystemConfig);
    }, (error) => {
      console.error('Error in ChatAssistant config listener:', error);
    });
    return unsub;
  }, [authLoading]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (overrideInput?: string) => {
    const userMsg = overrideInput || input.trim();
    if (!userMsg || loading) return;
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const loanInfo = config?.loanProducts 
      ? "Our current loan products are: \n" + config.loanProducts.map(lp => 
          `- ${lp.name}: ${lp.description}. Duration: up to ${lp.maxDuration} months. Interest Rate: ${lp.interestRate}. Service Charge: ${lp.surcharge || 'N/A'}. Features/Requirements: ${lp.features || 'N/A'}`
        ).join("\n") 
      : "Loan products are currently being updated.";

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userMsg,
        config: {
          systemInstruction: `You are the official AI assistant for Amarach SACCO. 
          STRICT SCOPE: 
          - ONLY provide information about Amarach SACCO services (loans, savings, membership), processes, requirements, and general financial guidance related to the SACCO.
          - DO NOT provide information about individuals, personal matters, or anything outside of Amarach SACCO's business operations.
          - If a user asks about personal matters or individuals, politely decline and redirect them to SACCO-related topics.
          - Current Language: ${language}. 
          - ALWAYS respond in the language specified: ${language} (en=English, am=Amharic, om=Afan Oromo).
          - Be professional, supportive, and concise.
          - Use Markdown for formatting (e.g., bold for emphasis, lists for requirements).
          
          COMPANY INFORMATION & SERVICES:
          Mission: ${config?.mission || 'N/A'}
          Vision: ${config?.vision || 'N/A'}
          
          LOAN PRODUCTS:
          ${loanInfo}
          `,
        },
      });
      setMessages(prev => [...prev, { role: 'model', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const SUGGESTED_PROMPTS = [
    t('prompt_loan_products'),
    t('prompt_how_to_join'),
    t('prompt_interest_rates')
  ];

  return (
    <div className={cn("max-w-4xl mx-auto flex flex-col h-full", className)}>
      {showHeader && (
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-950">{t('ai_assistant')}</h1>
          <p className="text-slate-600">Get instant answers about our services and your account.</p>
        </header>
      )}

      <Card className="flex-1 flex flex-col overflow-hidden border-blue-100 shadow-xl shadow-blue-900/5">
        <div className="p-4 border-b border-slate-200 bg-blue-50 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-sm">
            <MessageSquare size={20} />
          </div>
          <div>
            <p className="font-bold text-slate-950">Amarach Support Bot</p>
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Online • {language.toUpperCase()}</p>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {messages.map((msg, i) => (
            <div key={i} className={cn(
              "flex gap-4 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}>
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                msg.role === 'user' ? "bg-slate-900 text-white" : "bg-blue-600 text-white"
              )}>
                {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed shadow-sm prose prose-slate prose-sm max-w-none",
                msg.role === 'user' ? "bg-slate-950 text-white rounded-tr-none prose-invert" : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
              )}>
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                <Loader2 size={16} className="animate-spin text-blue-600" />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 space-y-4">
          {!loading && (
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt)}
                  className="px-3 py-1.5 text-[12px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-full transition-colors whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={t('ask_placeholder')}
              className="flex-1 p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <Button onClick={() => handleSend()} disabled={loading} className="px-6 rounded-xl">
              <Send size={18} />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
