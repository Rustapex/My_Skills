/**
 * Merge Whisper transcription segments with pyannote diarization segments.
 *
 * Strategy: For each Whisper segment, find the diarization segment with the
 * most temporal overlap to assign the speaker label.
 */

/**
 * Merge Whisper segments with diarization data.
 *
 * @param {Array<{start: number, end: number, text: string}>} whisperSegments
 * @param {Array<{start: number, end: number, speaker: string}>} diarization
 * @returns {Array<{start: number, end: number, text: string, speaker: string}>}
 */
function mergeSegments(whisperSegments, diarization) {
  return whisperSegments.map(wseg => {
    const speaker = findBestSpeaker(wseg, diarization);
    return {
      start: wseg.start,
      end: wseg.end,
      text: wseg.text,
      speaker: speaker || 'UNKNOWN',
    };
  });
}

/**
 * Find the diarization speaker with the most overlap for a given Whisper segment.
 *
 * @param {{start: number, end: number}} segment
 * @param {Array<{start: number, end: number, speaker: string}>} diarization
 * @returns {string|null}
 */
function findBestSpeaker(segment, diarization) {
  let bestSpeaker = null;
  let bestOverlap = 0;

  for (const dseg of diarization) {
    const overlap = computeOverlap(segment, dseg);
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      bestSpeaker = dseg.speaker;
    }
  }

  return bestSpeaker;
}

/**
 * Compute temporal overlap in seconds between two intervals.
 *
 * @param {{start: number, end: number}} a
 * @param {{start: number, end: number}} b
 * @returns {number} Overlap duration in seconds (>= 0)
 */
function computeOverlap(a, b) {
  const start = Math.max(a.start, b.start);
  const end = Math.min(a.end, b.end);
  return Math.max(0, end - start);
}

/**
 * Consolidate consecutive segments from the same speaker into single entries.
 * This reduces repetitive speaker labels in the output.
 *
 * @param {Array<{start: number, end: number, text: string, speaker: string}>} merged
 * @returns {Array<{start: number, end: number, text: string, speaker: string}>}
 */
function consolidateSpeakers(merged) {
  if (merged.length === 0) return [];

  const result = [{ ...merged[0] }];

  for (let i = 1; i < merged.length; i++) {
    const prev = result[result.length - 1];
    const curr = merged[i];

    if (curr.speaker === prev.speaker) {
      // Same speaker: merge text and extend time range
      prev.end = curr.end;
      prev.text = prev.text + ' ' + curr.text;
    } else {
      result.push({ ...curr });
    }
  }

  return result;
}

/**
 * Extract unique speakers and their sample utterances.
 *
 * @param {Array<{start: number, end: number, text: string, speaker: string}>} merged
 * @param {number} [maxSamples=3] - Max sample utterances per speaker
 * @returns {Map<string, string[]>} Speaker ID -> sample texts
 */
function extractSpeakerSamples(merged, maxSamples = 3) {
  const samples = new Map();

  for (const seg of merged) {
    if (!samples.has(seg.speaker)) {
      samples.set(seg.speaker, []);
    }
    const arr = samples.get(seg.speaker);
    if (arr.length < maxSamples && seg.text.length > 5) {
      arr.push(seg.text);
    }
  }

  return samples;
}

module.exports = { mergeSegments, consolidateSpeakers, extractSpeakerSamples };
