#!/usr/bin/env node

/**
 * /rh-sl-transcribe - Audio transcription with speaker diarization.
 *
 * Usage:
 *   npm run transcribe -- <project> [version]
 *
 * Workflow:
 *   1. Scan projects/<project>/resources/recordings/ for audio files
 *   2. Transcribe with local Whisper (openai-whisper, MPS/CUDA/CPU)
 *   3. Diarize with pyannote-audio (speaker separation)
 *   4. Merge segments by timestamp overlap
 *   5. Prompt user to name each speaker (text samples shown)
 *   6. Generate transcript.md
 *
 * Environment:
 *   HF_TOKEN        - Required for pyannote speaker diarization
 *
 * Dependencies:
 *   pip install openai-whisper torch pyannote.audio
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Load .env from scripts/ directory
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const match = line.match(/^(\w+)=["']?(.+?)["']?$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

const { transcribe } = require('./lib/transcribe/whisper');
const { mergeSegments, consolidateSpeakers, extractSpeakerSamples } = require('./lib/transcribe/merge');
const { promptSpeakerNames, loadSpeakerMapping, saveSpeakerMapping } = require('./lib/transcribe/prompt');
const { formatTime } = require('./lib/transcribe/whisper');

// ─── Constants ───────────────────────────────────────────

const SUPPORTED_AUDIO = ['.wav', '.mp3', '.m4a', '.flac', '.ogg', '.webm'];
const RECORDINGS_DIR = 'resources/recordings';

// ─── Helpers ─────────────────────────────────────────────

function resolveProjectDir(projectName, version) {
  const projectDir = path.join(__dirname, '..', 'projects', projectName);

  if (!fs.existsSync(projectDir)) {
    console.error(`❌ Project "${projectName}" not found.`);
    process.exit(1);
  }

  // Course project
  const courseJsonPath = path.join(projectDir, 'course.json');
  if (fs.existsSync(courseJsonPath)) {
    return projectDir;
  }

  // Standard project - resolve version
  if (version && version !== 'latest') {
    const versionDir = path.join(projectDir, version);
    if (!fs.existsSync(versionDir)) {
      console.error(`❌ Version "${version}" not found in project "${projectName}".`);
      process.exit(1);
    }
    return versionDir;
  }

  // Find latest version
  const versions = fs.readdirSync(projectDir)
    .filter(f => f.startsWith('v') && fs.statSync(path.join(projectDir, f)).isDirectory())
    .sort();

  if (versions.length === 0) {
    console.error(`❌ No versions found in project "${projectName}".`);
    process.exit(1);
  }

  return path.join(projectDir, versions[versions.length - 1]);
}

function findRecordings(baseDir) {
  // recordings can be at project level or version level
  const paths = [
    path.join(baseDir, RECORDINGS_DIR),
    path.join(baseDir, '..', RECORDINGS_DIR),
  ];

  for (const dir of paths) {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir)
        .filter(f => SUPPORTED_AUDIO.includes(path.extname(f).toLowerCase()))
        .map(f => path.join(dir, f))
        .sort();

      if (files.length > 0) {
        return { dir, files };
      }
    }
  }

  return { dir: paths[0], files: [] };
}

function runDiarization(audioPath, outputJsonPath) {
  const diarizePy = path.join(__dirname, 'lib', 'transcribe', 'diarize.py');

  console.log('👥 pyannote: Running speaker diarization...');

  try {
    execSync(
      `python3 "${diarizePy}" "${audioPath}" "${outputJsonPath}"`,
      { stdio: ['pipe', 'pipe', 'inherit'] }
    );
  } catch (err) {
    console.error('❌ Diarization failed. Check that pyannote.audio is installed and HF_TOKEN is set.');
    console.error('   pip install pyannote.audio torch');
    console.error('   export HF_TOKEN=hf_...');
    process.exit(1);
  }

  return JSON.parse(fs.readFileSync(outputJsonPath, 'utf-8'));
}

function generateTranscriptMd(fileName, consolidated, speakerNames, duration) {
  const now = new Date().toISOString().split('T')[0];
  const speakersYaml = Array.from(speakerNames.entries())
    .map(([id, name]) => `  ${id}: ${name}`)
    .join('\n');

  const durationStr = formatTime(duration);

  let md = '';
  md += '---\n';
  md += `source: ${fileName}\n`;
  md += `created: ${now}\n`;
  md += `speakers:\n${speakersYaml}\n`;
  md += `duration: ${durationStr}\n`;
  md += '---\n\n';
  md += `# 녹취록: ${fileName}\n\n`;

  // Speaker list
  md += '## 화자 목록\n';
  for (const [id, name] of speakerNames) {
    md += `- **${name}** (${id})\n`;
  }
  md += '\n---\n\n';

  // Transcript body
  for (const seg of consolidated) {
    const name = speakerNames.get(seg.speaker) || seg.speaker;
    const time = formatTime(seg.start);
    md += `**${name}** [${time}]: ${seg.text}\n\n`;
  }

  return md;
}

// ─── Main ────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log('Usage: npm run transcribe -- <project> [version]');
    console.log('');
    console.log('Transcribes audio recordings with speaker diarization.');
    console.log('Audio files should be in: projects/<project>/resources/recordings/');
    console.log('');
    console.log('Environment:');
    console.log('  HF_TOKEN        - Required (pyannote speaker diarization)');
    console.log('');
    console.log('Dependencies:');
    console.log('  pip install openai-whisper torch pyannote.audio');
    process.exit(1);
  }

  const projectName = args[0];
  const version = args[1];

  // ─── Step 1: Find recordings ───
  console.log(`\n🔍 Scanning recordings for project: ${projectName}`);
  const projectDir = resolveProjectDir(projectName, version);
  const { dir: recordingsDir, files: audioFiles } = findRecordings(projectDir);

  if (audioFiles.length === 0) {
    console.error(`❌ No audio files found in: ${recordingsDir}`);
    console.error(`   Supported formats: ${SUPPORTED_AUDIO.join(', ')}`);
    console.error('');
    console.error('   Create the directory and add recordings:');
    console.error(`   mkdir -p "${recordingsDir}"`);
    console.error(`   cp your-recording.wav "${recordingsDir}/"`);
    process.exit(1);
  }

  console.log(`📁 Found ${audioFiles.length} recording(s):`);
  audioFiles.forEach(f => console.log(`   - ${path.basename(f)}`));

  // Process each audio file
  for (const audioPath of audioFiles) {
    const fileName = path.basename(audioPath);
    const baseName = path.basename(audioPath, path.extname(audioPath));
    const tmpDir = path.join(projectDir, '.tmp-transcribe');
    const diarizeJsonPath = path.join(tmpDir, `${baseName}-diarize.json`);
    const speakersMappingPath = path.join(recordingsDir, `${baseName}-speakers.json`);
    const outputPath = path.join(projectDir, `transcript-${baseName}.md`);

    console.log(`\n${'═'.repeat(50)}`);
    console.log(`📄 Processing: ${fileName}`);
    console.log(`${'═'.repeat(50)}`);

    // Ensure temp directory
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    // ─── Step 2: Whisper transcription ───
    const whisperResult = await transcribe(audioPath);

    if (whisperResult.segments.length === 0) {
      console.error(`⚠️ No speech detected in ${fileName}. Skipping.`);
      continue;
    }

    // ─── Step 3: Speaker diarization ───
    const diarization = runDiarization(audioPath, diarizeJsonPath);

    // ─── Step 4: Merge ───
    console.log('🔗 Merging transcription with diarization...');
    const merged = mergeSegments(whisperResult.segments, diarization);
    const consolidated = consolidateSpeakers(merged);

    console.log(`✅ Merged: ${consolidated.length} segments`);

    // ─── Step 5: Speaker name mapping ───
    const speakerSamples = extractSpeakerSamples(consolidated);

    // Check for existing mapping
    let speakerNames = loadSpeakerMapping(speakersMappingPath);
    if (speakerNames) {
      console.log(`\n📋 Loaded existing speaker mapping from: ${path.basename(speakersMappingPath)}`);
      for (const [id, name] of speakerNames) {
        console.log(`   ${id} → ${name}`);
      }

      // Check for new speakers not in mapping
      const newSpeakers = new Map();
      for (const [id, samples] of speakerSamples) {
        if (!speakerNames.has(id)) {
          newSpeakers.set(id, samples);
        }
      }

      if (newSpeakers.size > 0) {
        console.log(`\n⚠️ ${newSpeakers.size} new speaker(s) detected.`);
        const additionalNames = await promptSpeakerNames(newSpeakers);
        for (const [id, name] of additionalNames) {
          speakerNames.set(id, name);
        }
      }
    } else {
      speakerNames = await promptSpeakerNames(speakerSamples);
    }

    // Save mapping for reuse
    saveSpeakerMapping(speakersMappingPath, speakerNames);
    console.log(`💾 Speaker mapping saved: ${path.basename(speakersMappingPath)}`);

    // ─── Step 6: Generate transcript ───
    const transcriptMd = generateTranscriptMd(
      fileName, consolidated, speakerNames, whisperResult.duration
    );

    fs.writeFileSync(outputPath, transcriptMd, 'utf-8');
    console.log(`\n✅ Transcript saved: ${outputPath}`);

    // Cleanup temp
    try {
      fs.rmSync(tmpDir, { recursive: true });
    } catch {
      // ignore cleanup errors
    }
  }

  console.log(`\n${'═'.repeat(50)}`);
  console.log('🎉 Transcription complete!');
  console.log(`${'═'.repeat(50)}\n`);
}

main().catch(err => {
  console.error('❌ Transcription failed:', err.message);
  process.exit(1);
});
