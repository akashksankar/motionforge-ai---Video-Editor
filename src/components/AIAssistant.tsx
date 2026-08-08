import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, RefreshCw, Wand2 } from 'lucide-react';
import { AIEssistantMessage, Timeline } from '../types';

interface AIAssistantProps {
  timeline: Timeline;
  onApplyAITimeline: (newTimeline: Timeline, summary: string) => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  timeline,
  onApplyAITimeline,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<AIEssistantMessage[]>([
    {
      id: 'msg_init',
      sender: 'ai',
      text: 'Hi! I am your AI Video Editor. Tell me how you want to adjust your edit (e.g. "Make it faster", "Use cinematic warm colors", "Add camera shake on beats").',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const quickPrompts = [
    'Make it more cinematic',
    'Faster cuts on beat drops',
    'Soft warm romantic vibe',
    'Add camera shake on beats',
    'Slow camera drift focus',
  ];

  const handleSubmitPrompt = async (textToSubmit?: string) => {
    const query = textToSubmit || prompt;
    if (!query.trim() || isLoading) return;

    const userMsg: AIEssistantMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/edit-timeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTimeline: timeline,
          prompt: query,
        }),
      });

      const data = await res.json();

      if (data.timeline) {
        onApplyAITimeline(data.timeline, data.summary || 'Applied AI timeline changes.');

        const aiMsg: AIEssistantMessage = {
          id: `ai_${Date.now()}`,
          sender: 'ai',
          text: data.summary || 'Updated timeline according to your instructions!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error('AI assistant error:', err);
      const errMsg: AIEssistantMessage = {
        id: `err_${Date.now()}`,
        sender: 'system',
        text: 'Sorry, failed to connect to AI editor endpoint.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#0b0b10] border border-[#1d1d2b] rounded-xl flex flex-col h-72 overflow-hidden shadow-lg">
      {/* Header */}
      <div className="h-9 px-3 bg-[#0e0e16] border-b border-[#1c1c28] flex items-center justify-between text-xs font-bold text-white">
        <span className="flex items-center gap-1.5">
          <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
          AI NATURAL LANGUAGE EDITOR
        </span>
        <span className="text-[10px] text-indigo-300 font-normal bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
          Gemini 3.6 Flash
        </span>
      </div>

      {/* Messages Log */}
      <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-2.5 custom-scrollbar bg-[#08080c]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2 text-xs ${
              m.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white'
                  : m.sender === 'ai'
                  ? 'bg-violet-900/60 text-violet-300 border border-violet-500/30'
                  : 'bg-red-900/60 text-red-300'
              }`}
            >
              {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-[#12121c] text-neutral-200 border border-[#222232] rounded-tl-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium p-2 bg-[#101018] rounded-lg border border-indigo-500/20">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>AI analyzing video timeline & applying changes...</span>
          </div>
        )}
      </div>

      {/* Quick Prompt Pills */}
      <div className="p-2 bg-[#0d0d14] border-t border-[#1a1a26] flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            onClick={() => handleSubmitPrompt(qp)}
            disabled={isLoading}
            className="px-2 py-1 rounded-md bg-[#161622] hover:bg-indigo-600 hover:text-white text-[10px] font-medium text-neutral-300 border border-[#252538] whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmitPrompt();
        }}
        className="p-2 bg-[#09090d] border-t border-[#181824] flex items-center gap-2"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='Ask AI editor... e.g. "Make transitions energetic"'
          className="flex-1 bg-[#12121a] text-xs text-white px-3 py-1.5 rounded-lg border border-[#222232] focus:border-indigo-500 outline-none placeholder:text-neutral-500"
        />
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
