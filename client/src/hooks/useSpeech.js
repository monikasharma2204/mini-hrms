import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Voice input/output using the browser's built-in Web Speech API: free, no API key, and no audio is
 * sent to our server. Speech-to-text works in Chrome/Edge; text-to-speech works in all modern browsers.
 * The recognised text simply goes through the normal (authenticated, CSRF-protected) chat endpoint.
 */
const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

const LANG = 'en-IN';

const ERROR_MESSAGES = {
  'not-allowed': 'Microphone access was blocked. Allow it in your browser settings to use voice.',
  'service-not-allowed': 'Microphone access was blocked. Allow it in your browser settings to use voice.',
  'audio-capture': 'No microphone was found.',
  network: 'Voice recognition needs an internet connection.',
};

/** Remove markdown symbols so they are not read aloud ("asterisk asterisk…"). */
const toSpeakable = (text) =>
  text
    .replace(/[*_#`>]+/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

function pickVoice() {
  const voices = synth?.getVoices() ?? [];
  return voices.find((v) => v.lang === LANG) ?? voices.find((v) => v.lang?.startsWith('en')) ?? null;
}

export function useSpeech({ onResult, onInterim, onError } = {}) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  // Keep the latest callbacks without restarting recognition when they change.
  const handlers = useRef({ onResult, onInterim, onError });
  useEffect(() => {
    handlers.current = { onResult, onInterim, onError };
  });

  const stopListening = useCallback(() => recognitionRef.current?.stop(), []);

  const startListening = useCallback(() => {
    if (!Recognition || recognitionRef.current) return;
    synth?.cancel(); // don't let the assistant's voice be picked up by the mic
    const rec = new Recognition();
    rec.lang = LANG;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let finalText = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const r = event.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (interim) handlers.current.onInterim?.(interim);
      if (finalText.trim()) handlers.current.onResult?.(finalText.trim());
    };
    rec.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      handlers.current.onError?.(ERROR_MESSAGES[event.error] ?? 'Voice input failed. Please try again or type your question.');
    };
    rec.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }, []);

  const stopSpeaking = useCallback(() => {
    synth?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text) => {
    if (!synth || !text) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(toSpeakable(text));
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? LANG;
    utterance.rate = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
  }, []);

  // Stop everything when the component using the hook unmounts.
  useEffect(
    () => () => {
      recognitionRef.current?.abort();
      synth?.cancel();
    },
    [],
  );

  return {
    canListen: Boolean(Recognition),
    canSpeak: Boolean(synth),
    listening,
    speaking,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
