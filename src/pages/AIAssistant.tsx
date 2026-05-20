import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Sparkles, User, Bot, Trash2, Command, Mic, Loader2, Brain, Cpu, Shield, Zap } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import ReactMarkdown from 'react-markdown';

const quickPrompts = [
  "Career guidance for CS students",
  "How to find hackathon teammates?",
  "Study planning tips for finals",
  "Summarize common campus events"
];

export type ProcessingStage = 'idle' | 'initializing' | 'analyzing' | 'structuring' | 'streaming' | 'completed';

interface AIThinkingIndicatorProps {
  stage: ProcessingStage;
}

function AIThinkingIndicator({ stage }: AIThinkingIndicatorProps) {
  const steps = [
    { key: 'initializing', Icon: Shield, label: 'Warming up Gemini connection...', checked: ['analyzing', 'structuring', 'streaming', 'completed'].includes(stage), active: stage === 'initializing' },
    { key: 'analyzing', Icon: Brain, label: 'Retrieving campus directory & schedule context...', checked: ['structuring', 'streaming', 'completed'].includes(stage), active: stage === 'analyzing' },
    { key: 'structuring', Icon: Cpu, label: 'Formulating student success pointers...', checked: ['streaming', 'completed'].includes(stage), active: stage === 'structuring' },
    { key: 'streaming', Icon: Zap, label: 'Broadcasting model knowledge stream...', checked: stage === 'completed', active: stage === 'streaming' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      className="flex w-full justify-start select-none"
    >
      <div className="flex gap-4 max-w-[85%] items-start">
        <div className="w-10 h-10 rounded-xl bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.15)] relative overflow-hidden">
          <Bot size={20} className="relative z-10 animate-pulse text-brand-cyan" />
          <motion.div
            className="absolute inset-0 bg-brand-cyan/10"
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="flex flex-col items-start gap-2.5">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl max-w-sm backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-cyan opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-cyan"></span>
                </span>
                <span className="text-[10px] font-bold font-mono text-brand-cyan uppercase tracking-wider">
                  {stage === 'initializing' && 'Channel Handshake'}
                  {stage === 'analyzing' && 'Cognitive Scan'}
                  {stage === 'structuring' && 'Reasoning Alignment'}
                  {stage === 'streaming' && 'Broadcast Active'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1 h-1 bg-brand-cyan rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 bg-brand-cyan rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 bg-brand-cyan rounded-full animate-bounce" />
              </div>
            </div>

            <div className="space-y-3">
              {steps.map((step) => (
                <div key={step.key} className="flex items-center gap-3 text-xs leading-none">
                  {step.checked ? (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0"
                    >
                      <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                  ) : step.active ? (
                    <motion.div
                      className="w-4 h-4 rounded-full border border-brand-cyan flex items-center justify-center shrink-0 relative"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan" />
                    </motion.div>
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-white/10 flex items-center justify-center shrink-0">
                      <div className="w-1 h-1 rounded-full bg-white/20" />
                    </div>
                  )}
                  <step.Icon size={14} className={`${step.checked ? 'text-emerald-500/40' : step.active ? 'text-brand-cyan animate-pulse' : 'text-slate-600'} shrink-0`} />
                  <span className={`transition-all duration-300 font-medium ${
                    step.checked ? 'text-slate-500 font-normal line-through decoration-slate-600/50' :
                    step.active ? 'text-brand-cyan' : 'text-slate-650'
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function AIAssistant() {
  const { chats, addChatMessage, clearChats } = useStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle');
  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  const clearPendingTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearPendingTimers();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chats, isTyping, streamingMessage, processingStage]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userText = input.trim();
    setInput('');
    setIsTyping(true);
    setStreamingMessage('');
    clearPendingTimers();
    setProcessingStage('initializing');

    // Progressive visual transitions
    const t1 = setTimeout(() => {
      setProcessingStage(prev => prev === 'initializing' ? 'analyzing' : prev);
    }, 1200);

    const t2 = setTimeout(() => {
      setProcessingStage(prev => prev === 'analyzing' ? 'structuring' : prev);
    }, 2500);

    timersRef.current = [t1, t2];

    try {
      console.log('API request started:', { userText });
      
      // 1. Add user message to Firestore
      await addChatMessage({ content: userText, role: 'user' });

      // 2. Prepare history for Gemini
      const history = chats.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user', // Strict role mapping for Gemini API
        parts: [{ text: msg.content }]
      }));

      // 3. Call server-side Gemini Proxy with streaming support
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userText, history })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'AI service is temporarily unavailable. Please try again.');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6);
              if (dataStr === '[DONE]') break;
              
              try {
                const data = JSON.parse(dataStr);
                if (data.error) {
                  throw new Error(data.error);
                }
                if (data.text) {
                  setProcessingStage('streaming');
                  fullContent += data.text;
                  setStreamingMessage(fullContent);
                }
              } catch (e) {
                console.error('Error parsing stream chunk:', e);
              }
            }
          }
        }
      }

      console.log('API response received');

      // 4. Add AI response to Firestore after full stream
      if (fullContent) {
        await addChatMessage({ content: fullContent, role: 'model' });
      } else {
        throw new Error('AI service is temporarily unavailable. Please try again.');
      }
    } catch (error) {
      console.error('AI Error (Gemini error details):', error);
      const errorMessage = error instanceof Error ? error.message : "AI service is temporarily unavailable. Please try again.";
      await addChatMessage({ content: errorMessage, role: 'model' });
    } finally {
      setIsTyping(false);
      setStreamingMessage('');
      setProcessingStage('idle');
      clearPendingTimers();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-[calc(100vh-120px)] flex flex-col gap-6"
    >
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-cyan to-brand-purple flex items-center justify-center shadow-[0_0_20px_rgba(0,242,255,0.3)]">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Campus AI Assistant</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs text-slate-400 font-mono uppercase">Streaming • Real-Time</span>
            </div>
          </div>
        </div>
        <button 
          onClick={clearChats}
          className="glass flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <Trash2 size={16} />
          Clear History
        </button>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        <div className="flex-1 glass-card flex flex-col p-0 overflow-hidden">
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
          >
            {chats.length === 0 && !isTyping && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-20 h-20 rounded-full bg-brand-cyan/10 flex items-center justify-center mb-4">
                  <Bot className="text-brand-cyan" size={40} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Welcome to CampusConnect AI</h3>
                <p className="text-slate-400 max-w-md text-sm">
                  I'm your intelligent campus companion. Ask me about your courses, events, career advice, or just chat! My responses are powered by Gemini 2.0 Flash.
                </p>
              </div>
            )}
            {chats.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-4 max-w-[85%] items-start ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                    msg.role === 'user' ? 'bg-brand-purple/20 text-brand-purple border border-brand-purple/30' : 'bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30'
                  }`}>
                    {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                  </div>
                  <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`rounded-2xl p-4 border shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-brand-purple/10 text-white rounded-tr-none border-brand-purple/20' 
                        : 'bg-white/5 text-slate-200 rounded-tl-none border-white/10'
                    }`}>
                      <div className="text-sm leading-relaxed markdown-content prose prose-invert max-w-none">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1.5 font-mono">
                      {msg.createdAt && 'seconds' in msg.createdAt ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Streaming Message */}
            {streamingMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-full justify-start"
              >
                <div className="flex gap-4 max-w-[85%] items-start">
                  <div className="w-10 h-10 rounded-xl bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30 flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={20} />
                  </div>
                  <div className="flex flex-col items-start">
                    <div className="bg-white/5 text-slate-200 rounded-2xl rounded-tl-none p-4 border border-white/10 shadow-sm">
                      <div className="text-sm leading-relaxed markdown-content prose prose-invert max-w-none">
                        <ReactMarkdown>{streamingMessage}</ReactMarkdown>
                      </div>
                    </div>
                    <span className="text-[10px] text-brand-cyan mt-2 font-mono uppercase tracking-widest flex items-center gap-2">
                      <div className="flex items-center gap-0.5 h-3">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <motion.span
                            key={i}
                            className="w-0.5 bg-brand-cyan rounded-full"
                            animate={{
                              height: [4, 12, 4]
                            }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              delay: i * 0.15,
                              ease: "easeInOut"
                            }}
                          />
                        ))}
                      </div>
                      Streaming Active...
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {isTyping && !streamingMessage && (
              <AIThinkingIndicator stage={processingStage} />
            )}
          </div>

          <div className="p-6 border-t border-white/10 bg-white/5">
            <div className="flex flex-wrap gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => setInput(prompt)}
                  disabled={isTyping}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-[10px] uppercase tracking-wider font-bold text-slate-400 hover:border-brand-cyan/50 hover:text-white transition-all bg-black/20 whitespace-nowrap disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isTyping ? "AI is responding..." : "Ask me anything..."}
                disabled={isTyping}
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-24 focus:outline-none focus:border-brand-cyan/50 focus:shadow-[0_0_20px_rgba(0,242,255,0.05)] transition-all disabled:opacity-50"
              />
              <Command className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button className="p-2 text-slate-500 hover:text-white transition-colors">
                  <Mic size={20} />
                </button>
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="p-2 bg-brand-cyan rounded-xl text-black hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-[0_0_15px_rgba(0,242,255,0.4)]"
                >
                  {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <section className="glass-card">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="text-brand-cyan" size={18} />
              AI Capabilities
            </h3>
            <div className="space-y-3">
              {[
                { title: 'Resume Review', desc: 'Paste your resume for instant feedback' },
                { title: 'Study Plan', desc: 'Generate a schedule for your exams' },
                { title: 'Cheat Sheets', desc: 'Get summaries of complex topics' },
                { title: 'Email Drafter', desc: 'Draft professional emails to professors' },
              ].map((cap) => (
                <div 
                  key={cap.title} 
                  onClick={() => setInput(cap.title)}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-brand-cyan/20 transition-colors cursor-pointer group"
                >
                  <h4 className="text-sm font-medium text-slate-200 group-hover:text-brand-cyan transition-colors">{cap.title}</h4>
                  <p className="text-[11px] text-slate-500">{cap.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card bg-brand-cyan/5 border-brand-cyan/20">
            <h3 className="font-bold text-white mb-2 text-sm">Real-time Persistence</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Your conversations are securely stored in your personal profile. You can come back anytime to pick up where you left off.
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}

