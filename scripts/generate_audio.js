// scripts/generate_audio.js
// ─────────────────────────────────────────────────────────────────────────────
// Run ONCE offline to pre-generate all narration mp3s using ElevenLabs.
// After this runs, the app plays audio with ZERO API calls — just static files.
//
// Usage:
//   node scripts/generate_audio.js
//
// Requirements:
//   Create .env.local in project root with:
//   VITE_ELEVENLABS_API_KEY=your_key_here
// ─────────────────────────────────────────────────────────────────────────────

import fs   from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local manually (no dotenv dependency needed)
const envPath = path.join(__dirname, '../.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const [k, ...v] = line.split('=');
    if (k && v.length) process.env[k.trim()] = v.join('=').trim();
  });
}

const API_KEY  = process.env.VITE_ELEVENLABS_API_KEY;
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice — Clear Engaging Educator
const MODEL_ID = 'eleven_multilingual_v2';
const OUT_DIR  = path.join(__dirname, '../public/assets/audio');
const MAP_FILE = path.join(__dirname, '../src/utils/audioMap.js');

// Voice settings per style — copied exactly from numberbound pipeline doc
const SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ── ALL phrases that need audio — must exactly match strings in narration.js ──
const PHRASES = [
  // Intro
  { text: "Jake has three red balloons, four blue ones, and two yellow ones. How many balloons in all?", style: 'question' },
  { text: "Can you count them all? Let's find out together!", style: 'encouragement' },
  // Story
  { text: "Maya loves helping at her uncle's fruit stall. Today there are three big trays of fruit. One tray has twelve apples, one has twenty-five oranges, and one has eight mangoes. Uncle asks: How many fruits are there altogether?", style: 'statement' },
  { text: "Maya starts by counting every single fruit. She groups them all together into one big pile and counts from the beginning. It works — but it takes a long time!", style: 'thinking' },
  { text: "Then her uncle whispers a secret! Look for two numbers that make ten! Twelve and eight make twenty! Then add twenty-five. That is so much faster!", style: 'emphasis' },
  { text: "You can also start with the biggest number. Start with twenty-five, then add twelve, then add eight. Hop along the number line. Twenty-five... thirty-seven... forty-five!", style: 'encouragement' },
  { text: "Maya chose Make a Ten because it was the fastest. The answer is forty-five fruits! Uncle is so proud of Maya. Now you try!", style: 'celebration' },
  // Simulate
  { text: "Welcome to the Counter Collector! Drag the objects from each basket into the big tray. Watch your number bond fill up!", style: 'instruction' },
  { text: "Time for the Ten-Frame Builder! Find two numbers that make ten. Then add the third number. Make-a-Ten is your superpower!", style: 'instruction' },
  { text: "Now try the Number Race! Complete the number sentence. Use a strategy if you need a hint!", style: 'instruction' },
  // Feedback
  { text: "Amazing! You added all three!", style: 'celebration' },
  { text: "Well done! You found the answer!", style: 'celebration' },
  { text: "Brilliant! You are an addition ace!", style: 'celebration' },
  { text: "Let's try again! Remember the Make-a-Ten trick!", style: 'encouragement' },
  { text: "Look at the number bond. Which two numbers make ten?", style: 'question' },
  { text: "Now you know! Let's keep going!", style: 'encouragement' },
  // Reflect
  { text: "Which adding strategy did you like best today? Why?", style: 'question' },
  { text: "Can you think of a time when adding three things would be useful?", style: 'question' },
  { text: "Teach LearnFlow! Explain how to use Make-a-Ten in your own words.", style: 'question' },
];

function slugify(text, idx) {
  return 'audio_' + text.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 45) + '_' + idx + '.mp3';
}

function callElevenLabs(text, style) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: SETTINGS[style] ?? SETTINGS.statement,
    });
    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
    };
    const req = https.request(options, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        if (res.statusCode === 200) resolve(Buffer.concat(chunks));
        else reject(new Error(`ElevenLabs ${res.statusCode}: ${Buffer.concat(chunks).toString()}`));
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  if (!API_KEY) {
    console.error('\n❌  VITE_ELEVENLABS_API_KEY not found.');
    console.error('    Create .env.local in the project root:\n');
    console.error('    VITE_ELEVENLABS_API_KEY=your_key_here\n');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const map = {};
  let generated = 0, skipped = 0, failed = 0;

  console.log(`\n🎙  Generating ${PHRASES.length} audio files...\n`);

  for (let i = 0; i < PHRASES.length; i++) {
    const { text, style } = PHRASES[i];
    const filename   = slugify(text, i);
    const filepath   = path.join(OUT_DIR, filename);
    const publicPath = `/assets/audio/${filename}`;

    if (fs.existsSync(filepath)) {
      console.log(`  ⏭  [${i+1}/${PHRASES.length}] Skipping (exists): ${filename}`);
      map[text] = publicPath;
      skipped++;
      continue;
    }

    console.log(`  🎙  [${i+1}/${PHRASES.length}] "${text.slice(0, 60)}..."`);
    try {
      const buf = await callElevenLabs(text, style);
      fs.writeFileSync(filepath, buf);
      map[text] = publicPath;
      generated++;
      console.log(`       ✅ Saved ${filename} (${(buf.length/1024).toFixed(1)} KB)`);
    } catch (err) {
      console.error(`       ❌ Failed: ${err.message}`);
      failed++;
    }
    await sleep(500); // rate limit: 500ms between calls
  }

  // Write audioMap.js
  const entries = Object.entries(map)
    .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(',\n');

  fs.writeFileSync(MAP_FILE, `// src/utils/audioMap.js
// AUTO-GENERATED — do not edit. Run: node scripts/generate_audio.js

export const audioMap = {
${entries},
};
`);

  console.log(`\n✅  Done!`);
  console.log(`    Generated : ${generated}`);
  console.log(`    Skipped   : ${skipped}`);
  console.log(`    Failed    : ${failed}`);
  console.log(`    audioMap  : ${Object.keys(map).length} entries written to src/utils/audioMap.js\n`);
}

main().catch(console.error);
