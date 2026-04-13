// Patches expo-notifications to guard isRunningInExpoGo() call at module load time.
// This fixes a crash in expo SDK 54 where the function isn't available during
// module evaluation due to loading order.
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'node_modules', 'expo-notifications', 'build', 'index.js');

if (!fs.existsSync(file)) {
  console.log('[patch-notifications] expo-notifications not found, skipping.');
  process.exit(0);
}

let content = fs.readFileSync(file, 'utf8');
const original = 'if (isRunningInExpoGo() && !areWeTestingWithJest())';
const patched = 'if (typeof isRunningInExpoGo === \'function\' && isRunningInExpoGo() && !areWeTestingWithJest())';

if (content.includes(patched)) {
  console.log('[patch-notifications] Already patched, skipping.');
  process.exit(0);
}

if (!content.includes(original)) {
  console.log('[patch-notifications] Pattern not found, skipping (may have been fixed upstream).');
  process.exit(0);
}

content = content.replace(original, patched);
fs.writeFileSync(file, content, 'utf8');
console.log('[patch-notifications] Patched expo-notifications/build/index.js successfully.');
