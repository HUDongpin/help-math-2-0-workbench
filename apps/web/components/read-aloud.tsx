'use client';

import {Square, Volume2} from 'lucide-react';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';

import {spokenMath} from '@/lib/spoken-math';

const noChange = () => () => {};
/** The text being read now. All Listen buttons share the browser's one voice. */
const playing: {message: SpeechSynthesisUtterance | null} = {message: null};

/** Reads one short text with a voice already on this device. Hidden where the browser has none. */
export function ReadAloud({className, label, language, name, text}: {
  className?: string;
  /** Words on the button. */
  label: string;
  /** Language of the text. */
  language: 'en' | 'es';
  /** Full name for screen readers when the label is short. It must start with the label. */
  name?: string;
  text: string;
}) {
  const supported = useSyncExternalStore(noChange, () => 'speechSynthesis' in window, () => false);
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const own = useRef<SpeechSynthesisUtterance | null>(null);
  // Leaving the page or changing the text stops only this button's reading.
  useEffect(() => () => {
    if (!own.current || own.current !== playing.message) return;
    playing.message = null;
    window.speechSynthesis.cancel();
  }, [text]);
  if (!supported) return null;

  function read() {
    const speech = window.speechSynthesis;
    speech.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const voices = speech.getVoices();
    const matches = voices.filter(voice => voice.lang.toLowerCase().startsWith(language));
    // An English voice would mispronounce Spanish, so say that there is no voice instead.
    if (voices.length > 0 && matches.length === 0) {
      setNoVoice(true);
      return;
    }
    const message = new SpeechSynthesisUtterance(spokenMath(text, language === 'es'));
    message.lang = language === 'es' ? 'es-US' : 'en-US';
    message.rate = .9;
    const voice = matches.find(item => item.localService && item.lang.replace('_', '-') === message.lang)
      ?? matches.find(item => item.localService) ?? matches[0];
    if (voice) message.voice = voice;
    own.current = playing.message = message;
    message.onend = message.onerror = () => {
      if (playing.message === message) playing.message = null;
      if (own.current === message) setSpeaking(false);
    };
    setSpeaking(true);
    speech.speak(message);
  }

  return <button aria-label={name} aria-pressed={speaking} className={className} data-read-aloud={language}
    disabled={noVoice} onClick={read} type="button"
    title={noVoice ? (language === 'es' ? 'No hay una voz en español en este dispositivo' : 'This device has no English voice') : undefined}>
    {speaking ? <Square aria-hidden="true" fill="currentColor" size={15} /> : <Volume2 aria-hidden="true" size={18} />}{label}
  </button>;
}
