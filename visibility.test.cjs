const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(__dirname + '/content.js', 'utf8');
const start = source.indexOf('    const confirmed = () =>');
const block = source.slice(start, source.indexOf('    await sleep(800);', start));
assert.match(source, /visibility: 'PRIVATE'/);
assert.match(block, /clickElement\(doneBtn\)/);
const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
const run = new AsyncFunction('visRadio','waitFor','clickElement','isElementVisible',block);
async function test(checked, connected, changed, expected) {
  const radio = {isConnected: connected, getAttribute: () => String(checked)};
  const save = {};
  let saved = false;
  let calls = 0;
  const result = run(radio, fn => {
    if (++calls === 1) return fn();
    if (changed) checked = false;
    return save;
  }, button => { if (button === save) saved = true; }, () => true);
  if (expected) await result;
  else await assert.rejects(result, /confirm|changed/);
  assert.equal(saved, expected);
}
(async () => {
  await test(true,true,false,true);
  await test(false,true,false,false);
  await test(true,false,false,false);
  await test(true,true,true,false);
})();
