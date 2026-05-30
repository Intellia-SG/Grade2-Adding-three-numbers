// scripts/clean_audio.js
// Removes orphaned .mp3 files not referenced in audioMap.js
// Run: node scripts/clean_audio.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { audioMap } from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.join(__dirname, '../public/assets/audio');

const validFiles = new Set(
  Object.values(audioMap).map(p => path.basename(p))
);

const allFiles = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3'));

let removed = 0;
for (const file of allFiles) {
  if (!validFiles.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    console.log(`🗑  Removed: ${file}`);
    removed++;
  }
}

console.log(`\n✅ Cleanup complete. Removed ${removed} orphaned file(s).`);
