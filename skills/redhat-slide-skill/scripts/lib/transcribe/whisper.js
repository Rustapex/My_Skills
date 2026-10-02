/**
 * Local Whisper transcription via openai-whisper Python package.
 *
 * Requires: pip install openai-whisper torch
 * No API key needed - runs entirely on local hardware (MPS/CUDA/CPU).
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const WHISPER_PY = path.join(__dirname, 'whisper-local.py');

/**
 * @param {string} audioPath - Path to audio file (wav, mp3, m4a, etc.)
 * @param {string} [language='ko'] - Language code
 * @param {string} [model='medium'] - Model size: tiny, base, small, medium, large
 * @returns {Promise<{segments: Array<{start: number, end: number, text: string}>, text: string, duration: number}>}
 */
async function transcribe(audioPath, language = 'ko', model = 'medium') {
  const fileName = path.basename(audioPath);
  const tmpJson = audioPath + '.whisper-tmp.json';

  console.log(`🎤 Whisper (local, model=${model}): Transcribing ${fileName}...`);

  try {
    execSync(
      `python3 "${WHISPER_PY}" "${audioPath}" "${tmpJson}" --language ${language} --model ${model}`,
      { stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 50 * 1024 * 1024 }
    );
  } catch (err) {
    throw new Error(
      'Local Whisper transcription failed.\n' +
      'Check that openai-whisper is installed: pip install openai-whisper torch'
    );
  }

  const result = JSON.parse(fs.readFileSync(tmpJson, 'utf-8'));

  try { fs.unlinkSync(tmpJson); } catch {}

  const segments = (result.segments || []).map(seg => ({
    start: round2(seg.start),
    end: round2(seg.end),
    text: seg.text.trim(),
  }));

  const duration = segments.length > 0
    ? segments[segments.length - 1].end
    : 0;

  console.log(`✅ Whisper: ${segments.length} segments, ${formatTime(duration)}`);

  return {
    segments,
    text: result.text || '',
    duration,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

module.exports = { transcribe, formatTime };
