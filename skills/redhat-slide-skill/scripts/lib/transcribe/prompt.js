/**
 * Interactive CLI prompts for speaker name mapping.
 * Uses Node.js built-in readline (no external dependencies).
 */

const readline = require('readline');

/**
 * Ask user to map speaker IDs to real names.
 * Shows sample utterances for each speaker.
 *
 * @param {Map<string, string[]>} speakerSamples - Speaker ID -> sample texts
 * @returns {Promise<Map<string, string>>} Speaker ID -> user-provided name
 */
async function promptSpeakerNames(speakerSamples) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (question) => new Promise(resolve => {
    rl.question(question, answer => resolve(answer.trim()));
  });

  const speakerNames = new Map();
  const speakers = Array.from(speakerSamples.keys()).sort();

  console.log('\n' + '─'.repeat(50));
  console.log('🏷️  화자 이름 매핑');
  console.log('─'.repeat(50));
  console.log(`총 ${speakers.length}명의 화자가 감지되었습니다.\n`);

  for (const speakerId of speakers) {
    const samples = speakerSamples.get(speakerId);

    console.log(`\n┌─ ${speakerId} 의 발언 샘플:`);
    for (const sample of samples) {
      const truncated = sample.length > 80 ? sample.slice(0, 80) + '...' : sample;
      console.log(`│  - "${truncated}"`);
    }
    console.log('└─');

    const name = await ask(`  이 화자의 이름을 입력하세요 (Enter로 건너뛰기): `);
    speakerNames.set(speakerId, name || speakerId);

    console.log(`  → ${speakerId} = "${speakerNames.get(speakerId)}"`);
  }

  console.log('\n' + '─'.repeat(50));
  console.log('📋 화자 매핑 결과:');
  for (const [id, name] of speakerNames) {
    console.log(`   ${id} → ${name}`);
  }
  console.log('─'.repeat(50));

  rl.close();
  return speakerNames;
}

/**
 * Load existing speaker mapping from a JSON file if it exists.
 *
 * @param {string} mappingPath - Path to speakers.json
 * @returns {Map<string, string>|null} Speaker mappings or null if not found
 */
function loadSpeakerMapping(mappingPath) {
  const fs = require('fs');
  if (!fs.existsSync(mappingPath)) return null;

  try {
    const data = JSON.parse(fs.readFileSync(mappingPath, 'utf-8'));
    return new Map(Object.entries(data));
  } catch {
    return null;
  }
}

/**
 * Save speaker mapping to a JSON file for reuse.
 *
 * @param {string} mappingPath - Path to speakers.json
 * @param {Map<string, string>} speakerNames - Speaker ID -> name
 */
function saveSpeakerMapping(mappingPath, speakerNames) {
  const fs = require('fs');
  const data = Object.fromEntries(speakerNames);
  fs.writeFileSync(mappingPath, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { promptSpeakerNames, loadSpeakerMapping, saveSpeakerMapping };
