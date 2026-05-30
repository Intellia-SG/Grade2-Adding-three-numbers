// src/utils/audio.js
// ─────────────────────────────────────────────────────────────────────────────
// Audio engine matching numberbound.vercel.app architecture:
//
//  1. PRIMARY  → Static pre-generated .mp3 files from public/assets/audio/
//               (generated offline via scripts/generate_audio.js using ElevenLabs)
//               Looked up instantly via audioMap[text] — zero latency, no API key at runtime
//
//  2. FALLBACK → Browser Web Speech API (SpeechSynthesis)
//               Kicks in automatically when the mp3 doesn't exist yet
//               Works on every browser, completely free, no keys needed
//
// The only time ElevenLabs is called is OFFLINE by generate_audio.js.
// The running app NEVER calls ElevenLabs directly.
// ─────────────────────────────────────────────────────────────────────────────

import { audioMap } from './audioMap.js';

// ── Segment helpers (used by narration.js to build segment arrays) ─────────────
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
let _voiceReady   = false;
let _voice        = null;

// ── Sync mute state from React (App.jsx calls this on every toggle) ────────────
export function setMuted(muted) {
  _muted = muted;
  if (muted) _halt();
}

// ── Halt all audio immediately ─────────────────────────────────────────────────
function _halt() {
  _queueId = Symbol(); // invalidates any running loop
  if (_activeAudio) {
    _activeAudio.pause();
    _activeAudio.src = '';
    _activeAudio = null;
  }
  try { window.speechSynthesis?.cancel(); } catch (_) {}
}

// ── Web Speech voice selection (async on Chrome — must wait for voiceschanged) ─
function _pickVoice() {
  if (!window.speechSynthesis) return;
  const all = window.speechSynthesis.getVoices();
  if (!all.length) return;
  _voiceReady = true;
  // Prefer a clear female EN-US voice, fall back through options
  _voice =
    all.find(v => /en[-_]us/i.test(v.lang) && /samantha|karen|zira|google us english/i.test(v.name)) ||
    all.find(v => /en[-_]us/i.test(v.lang)) ||
    all.find(v => /en/i.test(v.lang)) ||
    all[0];
}
// Initialise immediately and listen for Chrome's async load
_pickVoice();
if (typeof window !== 'undefined') {
  window.speechSynthesis?.addEventListener('voiceschanged', _pickVoice);
}

// ── Play a single .mp3 by path ─────────────────────────────────────────────────
function _playMp3(path) {
  return new Promise((resolve) => {
    if (_activeAudio) {
      _activeAudio.pause();
      _activeAudio.src = '';
    }
    const audio = new Audio(path);
    audio.volume = 1;
    _activeAudio = audio;
    const done = () => { _activeAudio = null; resolve(); };
    audio.addEventListener('ended',  done, { once: true });
    audio.addEventListener('error',  done, { once: true }); // file missing → resolve so queue continues
    audio.play().catch(done);                                // autoplay blocked → resolve silently
  });
}

// ── Speak text via Web Speech API (fallback) ───────────────────────────────────
function _speakText(text) {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) { resolve(); return; }

    // Re-try voice pick in case Chrome loaded voices late
    if (!_voiceReady) _pickVoice();

    window.speechSynthesis.cancel();

    const utt    = new SpeechSynthesisUtterance(text);
    utt.lang     = 'en-US';
    utt.rate     = 0.9;
    utt.pitch    = 1.05;
    utt.volume   = 1;
    if (_voice) utt.voice = _voice;

    // Safety timeout — Chrome's onend sometimes never fires (known bug)
    const maxMs  = Math.min(text.length * 70 + 2000, 15000);
    const timer  = setTimeout(() => { window.speechSynthesis.cancel(); resolve(); }, maxMs);

    const done   = () => { clearTimeout(timer); resolve(); };
    utt.onend    = done;
    utt.onerror  = done;

    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    window.speechSynthesis.speak(utt);
  });
}

// ── Public: narrate a list of segments sequentially ───────────────────────────
// audioEnabled is passed directly from React state — single source of truth.
export async function narrate(segments, audioEnabled) {
  if (!segments?.length || _muted || !audioEnabled) return;

  _halt(); // stop anything currently playing

  const myId  = Symbol();
  _queueId    = myId;

  for (let i = 0; i < segments.length; i++) {
    if (_queueId !== myId || _muted || !audioEnabled) return;

    const { text } = segments[i];

    // ── PRIMARY: play pre-generated static mp3 ──────────────────────────────
    const mp3Path = audioMap[text];
    if (mp3Path) {
      await _playMp3(mp3Path);
    } else {
      // ── FALLBACK: browser speech synthesis ─────────────────────────────────
      await _speakText(text);
    }
  }
}

// ── Public: stop all audio instantly ──────────────────────────────────────────
export function stopNarration() {
  _halt();
}
