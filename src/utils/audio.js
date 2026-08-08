// src/utils/audio.js
// ─────────────────────────────────────────────────────────────────────────────
// Audio engine:
//  PRIMARY → Static pre-generated .mp3 files from public/assets/audio/ (audioMap[text])
//  FALLBACK → Web Speech API (window.speechSynthesis) for 100% voice coverage across all questions & hints
// ─────────────────────────────────────────────────────────────────────────────

import { audioMap } from './audioMap.js';

// ── Segment helpers ────────────────────────────────────────────────────────────
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });
export const encourage = (text) => ({ text, style: 'encouragement' });

// ── Internal state ─────────────────────────────────────────────────────────────
let _muted        = false;
let _queueId      = Symbol();
let _activeAudio  = null;      // currently playing HTMLAudioElement

// ── Sync mute state from React ─────────────────────────────────────────────────
export function setMuted(muted) {
  _muted = muted;
  if (muted) _halt();
}

// ── Halt all audio immediately ─────────────────────────────────────────────────
function _halt() {
  _queueId = Symbol(); // invalidates any running loop
  if (_activeAudio) {
    _activeAudio.pause();
    _activeAudio.currentTime = 0;
    _activeAudio.muted = true;
    _activeAudio.src = '';
    _activeAudio.removeAttribute('src');
    _activeAudio = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

// ── Play static MP3 file ───────────────────────────────────────────────────────
function _playMp3(path) {
  const myQueueId = _queueId;
  return new Promise((resolve) => {
    const audio = new Audio(path);
    audio.volume = 1;
    audio.muted = _muted;

    const done = () => {
      if (_activeAudio === audio) {
        _activeAudio = null;
      }
      resolve();
    };

    const start = () => {
      if (_queueId !== myQueueId || _muted) {
        return done();
      }

      if (_activeAudio && _activeAudio !== audio) {
        _activeAudio.pause();
        _activeAudio.currentTime = 0;
        _activeAudio.src = '';
      }

      _activeAudio = audio;
      audio.addEventListener('ended', done, { once: true });
      audio.addEventListener('error', done, { once: true });
      audio.play().catch(done);
    };

    Promise.resolve().then(start);
  });
}

// ── Fallback Web Speech API synthesis ─────────────────────────────────────────
function _speakText(text) {
  const myQueueId = _queueId;
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || _muted) {
      return resolve();
    }

    // Clean markdown bold syntax if present
    const cleanText = text.replace(/\*\*/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    // Pick a friendly English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')));
    if (preferred) utterance.voice = preferred;

    let finished = false;
    const done = () => {
      if (!finished) {
        finished = true;
        resolve();
      }
    };

    utterance.onend = done;
    utterance.onerror = done;

    if (_queueId !== myQueueId || _muted) return done();

    window.speechSynthesis.speak(utterance);

    // Timeout safety net in case SpeechSynthesis hangs
    setTimeout(done, Math.max(3000, cleanText.length * 100));
  });
}

// ── Public: narrate a list of segments sequentially ───────────────────────────
export async function narrate(segments, audioEnabled) {
  if (!segments?.length || _muted || !audioEnabled) return;

  _halt();

  const myId  = Symbol();
  _queueId    = myId;

  for (let i = 0; i < segments.length; i++) {
    if (_queueId !== myId || _muted || !audioEnabled) return;

    const { text } = segments[i];
    if (!text) continue;

    const mp3Path = audioMap[text];
    if (mp3Path) {
      await _playMp3(mp3Path);
    } else {
      await _speakText(text);
    }
  }
}

// ── Public: stop all audio instantly ──────────────────────────────────────────
export function stopNarration() {
  _halt();
}
