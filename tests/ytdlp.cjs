const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  findFatalYoutubeAccessError,
  isYoutubeAccessError,
  throwIfYoutubeAccessError,
} = require('../dist/music/ytdlp.js');

test('signature-solving WARNINGS do not stop a playable yt-dlp stream', () => {
  const log = [
    '[youtube] Extracting URL: https://music.youtube.com/watch?v=4REuyY89tfw',
    'WARNING: [youtube] 4REuyY89tfw: Signature solving failed: Some formats may be missing.',
    'WARNING: [youtube] 4REuyY89tfw: n challenge solving failed: Some formats may be missing.',
    '[info] 4REuyY89tfw: Downloading 1 format(s): 251',
    '[download] Download completed',
  ].join('\n');

  assert.equal(isYoutubeAccessError(log), true); // Diagnostic logging still recognizes it.
  assert.equal(findFatalYoutubeAccessError(log), null); // No early abort.
});

test('explicit YouTube access ERROR still aborts with an actionable error', () => {
  const log = [
    'WARNING: [youtube] Signature solving failed: Some formats may be missing.',
    'ERROR: [youtube] Sign in to confirm you are not a bot',
  ].join('\n');
  const fatal = findFatalYoutubeAccessError(log);

  assert.match(fatal, /^ERROR:.*Sign in to confirm/i);
  assert.throws(() => throwIfYoutubeAccessError(fatal), /Cookie/);
});

test('non-access diagnostics and YouTube metadata never trigger fatal abort', () => {
  assert.equal(findFatalYoutubeAccessError('[download] Download completed'), null);
  assert.equal(findFatalYoutubeAccessError('WARNING: [youtube] requested format is not available'), null);
  assert.equal(findFatalYoutubeAccessError('ERROR: a local unrelated issue'), null);
  assert.match(
    findFatalYoutubeAccessError('ERROR: [youtube] Requested format is not available'),
    /^ERROR:/,
  );
});
