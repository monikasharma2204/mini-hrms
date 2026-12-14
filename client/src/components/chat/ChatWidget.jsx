import { Bot, Loader2, MessageCircle, Send, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useSendChatMessageMutation } from '../../services/chatApi';
import { getErrorMessage } from '../../utils/apiError';

const SUGGESTIONS = {
  EMPLOYEE: ['How do I apply for leave?', 'What is my leave status?', 'How many days have I been present?', 'How can I check attendance?'],
  ADMIN: ['How can an admin approve leave?', 'How many employees are present today?', 'How many leave requests are pending?', 'How do I mark attendance?'],
};
const MAX_HISTORY = 10;

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [send, { isLoading }] = useSendChatMessageMutation();
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, open]);

  const ask = async (text) => {
    const message = text.trim();
    if (!message || isLoading) return;
    const history = messages
      .filter((m) => !m.error)
      .slice(-MAX_HISTORY)
      .map(({ role, text: t }) => ({ role, text: t.slice(0, 2000) }));
    setMessages((m) => [...m, { role: 'user', text: message }]);
    setInput('');
    try {
      const res = await send({ message, history }).unwrap();
      setMessages((m) => [...m, { role: 'assistant', text: res.reply, source: res.source, notice: res.notice }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', text: getErrorMessage(err, 'The assistant could not respond.'), error: true }]);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-blue-700"
          aria-label="Open HR assistant"
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          <span className="hidden sm:inline">HR Assistant</span>
        </button>
      )}

      {open && (
        <section
          className="fixed inset-x-0 bottom-0 z-50 flex h-[85vh] flex-col bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[560px] sm:w-[380px] sm:rounded-2xl sm:border sm:border-slate-200"
          aria-label="HR assistant chat"
        >
          <header className="flex items-center justify-between rounded-t-2xl bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-300" aria-hidden />
              <div>
                <p className="text-sm font-semibold">HR Assistant</p>
                <p className="text-xs text-navy-200">Answers about leave, attendance & this app</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setMessages([])} disabled={!messages.length} className="rounded p-1.5 hover:bg-navy-800 disabled:opacity-40" aria-label="Clear chat" title="Clear chat">
                <Trash2 className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1.5 hover:bg-navy-800" aria-label="Close chat">
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">Hi {user?.name?.split(' ')[0]}! Ask me something, or try:</p>
                <div className="flex flex-col gap-2">
                  {(SUGGESTIONS[user?.role] ?? []).map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-left text-sm text-blue-700 hover:bg-blue-50">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    m.role === 'user'
                      ? 'rounded-br-sm bg-blue-600 text-white'
                      : m.error
                        ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-700'
                        : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {m.text}
                  {m.source && (
                    <p className="mt-1.5 border-t border-slate-100 pt-1 text-[11px] text-slate-500">
                      {m.source === 'gemini' ? 'AI-generated (Gemini) · may contain mistakes' : 'FAQ fallback · not generative AI'}
                    </p>
                  )}
                  {m.notice && <p className="mt-1 text-[11px] text-amber-700">{m.notice}</p>}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex gap-2 border-t border-slate-200 p-3"
          >
            <label htmlFor="chat-input" className="sr-only">
              Your question
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Ask about leave or attendance…"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              autoComplete="off"
            />
            <button type="submit" disabled={!input.trim() || isLoading} className="rounded-lg bg-blue-600 px-3 text-white hover:bg-blue-700 disabled:bg-blue-300" aria-label="Send message">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
