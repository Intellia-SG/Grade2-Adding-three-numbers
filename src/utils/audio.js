// src/utils/audio.js
// ─────────────────────────────────────────────────────────────────────────────
// Audio engine:
//
//  PRIMARY → Static pre-generated .mp3 files from public/assets/audio/
//            Looked up instantly via audioMap[text] — zero latency, no API key at runtime
//
// If an mp3 is not found in the audioMap the segment is silently skipped.
// Web Speech API fallback has been intentionally removed.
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
    _activeAudio.currentTime = 0;
    _activeAudio.muted = true;
    _activeAudio.src = '';
    _activeAudio.removeAttribute('src');
    _activeAudio = null;
  }
}

// ── Play a single .mp3 by path ─────────────────────────────────────────────────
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
      audio.addEventListener('error', done, { once: true }); // file missing → resolve so queue continues
      audio.play().catch(done);                                // autoplay blocked → resolve silently
    };

    Promise.resolve().then(start);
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

    // Play pre-generated static mp3; silently skip if not in audioMap
    const mp3Path = audioMap[text];
    if (mp3Path) {
      await _playMp3(mp3Path);
    }
    // No fallback — segments without a mapped mp3 are intentionally skipped
  }
}

// ── Public: stop all audio instantly ──────────────────────────────────────────
export function stopNarration() {
  _halt();
}
