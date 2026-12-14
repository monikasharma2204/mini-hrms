import { Bot, Loader2, MessageCircle, Mic, MicOff, Send, Square, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useSpeech } from '../../hooks/useSpeech';
import { useSendChatMessageMutation } from '../../services/chatApi';
import { getErrorMessage } from '../../utils/apiError';

const SUGGESTIONS = {
  EMPLOYEE: ['How do I apply for leave?', 'What is my leave status?', 'How many days have I been present?', 'How can I check attendance?'],
  ADMIN: ['How can an admin approve leave?', 'How many employees are present today?', 'How many leave requests are pending?', 'How do I mark attendance?'],
};
const MAX_HISTORY = 10;
const VOICE_PREF_KEY = 'hrms_voice_replies';

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [send, { isLoading }] = useSendChatMessageMutation();
  const endRef = useRef(null);
  // Questions asked by voice are answered by voice too, unless the user mutes voice replies.
  const [voiceReplies, setVoiceReplies] = useState(() => localStorage.getItem(VOICE_PREF_KEY) !== 'off');
  const askRef = useRef(null);
  const speech = useSpeech({
    onInterim: (text) => setInput(text),
    onResult: (text) => askRef.current?.(text, { byVoice: true }),
    onError: (msg) => toast.error(msg),
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, open]);

  const ask = async (text, { byVoice = false } = {}) => {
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
      if (byVoice && voiceReplies) speech.speak(res.reply);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', text: getErrorMessage(err, 'The assistant could not respond.'), error: true }]);
    }
  };
  askRef.current = ask;

  const toggleVoiceReplies = () => {
    const next = !voiceReplies;
    setVoiceReplies(next);
    localStorage.setItem(VOICE_PREF_KEY, next ? 'on' : 'off');
    if (!next) speech.stopSpeaking();
  };

  const clearChat = () => {
    speech.stopSpeaking();
    setMessages([]);
  };

  const closeChat = () => {
    speech.stopListening();
    speech.stopSpeaking();
    setOpen(false);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/30 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-blue-600/40 active:scale-95"
          aria-label="Open HR assistant"
        >
          <span className="relative flex">
            <MessageCircle className="h-5 w-5" aria-hidden />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-indigo-600 bg-emerald-400" aria-hidden />
          </span>
          <span className="hidden sm:inline">HR Assistant</span>
        </button>
      )}

      {open && (
        <section
          className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] animate-pop flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[580px] sm:max-h-[calc(100dvh-2.5rem)] sm:w-[390px] sm:rounded-2xl sm:border sm:border-slate-200"
          aria-label="HR assistant chat"
        >
          <header className="flex items-center justify-between bg-gradient-to-r from-navy-900 via-blue-800 to-indigo-700 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <Bot className="h-5 w-5 text-white" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold">HR Assistant</p>
                <p className="text-xs text-blue-100/90">Type or speak · leave, attendance &amp; app help</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {speech.canSpeak && (
                <button
                  type="button"
                  onClick={toggleVoiceReplies}
                  className="rounded-lg p-1.5 transition hover:bg-white/15"
                  aria-pressed={voiceReplies}
                  aria-label={voiceReplies ? 'Mute voice replies' : 'Turn on voice replies'}
                  title={voiceReplies ? 'Voice replies on' : 'Voice replies off'}
                >
                  {voiceReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
              )}
              <button type="button" onClick={clearChat} disabled={!messages.length} className="rounded-lg p-1.5 transition hover:bg-white/15 disabled:opacity-40" aria-label="Clear chat" title="Clear chat">
                <Trash2 className="h-4 w-4" />
              </button>
              <button type="button" onClick={closeChat} className="rounded-lg p-1.5 transition hover:bg-white/15" aria-label="Close chat">
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  Hi {user?.name?.split(' ')[0]}! Ask me something{speech.canListen ? ' (type, or tap the mic and speak)' : ''}, or try:
                </p>
                <div className="flex flex-col gap-2">
                  {(SUGGESTIONS[user?.role] ?? []).map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)} className="rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                    m.role === 'user'
                      ? 'rounded-br-sm bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20'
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
                  {m.role === 'assistant' && !m.error && speech.canSpeak && (
                    <button
                      type="button"
                      onClick={() => speech.speak(m.text)}
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
                      aria-label="Read this answer aloud"
                    >
                      <Volume2 className="h-3 w-3" aria-hidden /> Listen
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Thinking…
              </div>
            )}
            {speech.listening && (
              <div className="flex items-center gap-2 text-sm text-red-600" role="status">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
                Listening… speak your question
              </div>
            )}
            {speech.speaking && (
              <button type="button" onClick={speech.stopSpeaking} className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
                <Square className="h-3 w-3 fill-current" aria-hidden /> Stop speaking
              </button>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex gap-2 border-t border-slate-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <label htmlFor="chat-input" className="sr-only">
              Your question
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder={speech.listening ? 'Listening…' : 'Ask about leave or attendance…'}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              autoComplete="off"
            />
            {speech.canListen && (
              <button
                type="button"
                onClick={speech.listening ? speech.stopListening : speech.startListening}
                disabled={isLoading}
                className={`rounded-xl px-3 transition disabled:opacity-40 ${
                  speech.listening ? 'animate-pulse bg-rose-500 text-white shadow-lg shadow-rose-500/30 hover:bg-rose-600' : 'border border-slate-300 text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600'
                }`}
                aria-pressed={speech.listening}
                aria-label={speech.listening ? 'Stop listening' : 'Ask by voice'}
                title={speech.listening ? 'Stop listening' : 'Ask by voice'}
              >
                {speech.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
            <button type="submit" disabled={!input.trim() || isLoading} className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:from-blue-300 disabled:to-indigo-300 disabled:shadow-none" aria-label="Send message">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
