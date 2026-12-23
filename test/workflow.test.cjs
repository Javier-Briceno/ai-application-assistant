const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');

const files = readdirSync('workflows').filter(name => name.endsWith('.json'));
const workflows = Object.fromEntries(files.map(name =>
  [name, JSON.parse(readFileSync('workflows/' + name, 'utf8'))]));

test('seven workflows contain only generic credential references and no account links or emails', () => {
  assert.equal(files.length, 7);
  const names = {
    anthropicApi: 'Anthropic account',
    googleSheetsOAuth2Api: 'Google Sheets account',
    postgres: 'Postgres account',
    serpApi: 'SerpAPI account',
  };
  for (const [file, workflow] of Object.entries(workflows)) {
    assert.ok(workflow.nodes.length, file);
    const data = JSON.stringify(workflow);
    assert.doesNotMatch(data, /(?:docs\.google\.com\/spreadsheets|sheets\.google\.com)|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i, file);
    for (const node of workflow.nodes) {
      for (const [type, ref] of Object.entries(node.credentials ?? {})) {
        assert.deepEqual(ref, { id: 'REPLACE_ME', name: names[type] }, file);
      }
    }
  }
});

function run(name, inputs) {
  const node = workflows['analysis-scoring.json'].nodes.find(n => n.name === name);
  const execute = new Function('$', node.parameters.jsCode);
  return execute(key => ({ first: () => ({ json: inputs[key] }) }))[0].json;
}

test('weighted thresholds at 0.48 and 0.62', () => {
  for (const [role_fit, location, expected] of [
    [8, 3, 'fail'], [8, 4, 'caution'], [8, 5, 'caution'],
    [16, 7, 'caution'], [16, 8, 'pass'], [16, 9, 'pass'],
  ]) {
    const dimensions = { technical: 16, requirements: 15, role_fit, location, strategic: 4 };
    const result = run('Calculate Threshold', { Start: {}, 'Calculate Dimensions': { dimensions } });
    assert.equal(result.threshold, expected, 'weighted score ' + result.score_weighted);
  }
});

test('README example matches both scoring nodes', () => {
  const inputs = require('./example.json');
  inputs['Calculate Dimensions'] = run('Calculate Dimensions', inputs);
  const { score, score_weighted, threshold } = run('Calculate Threshold', inputs);
  const line = JSON.stringify({ score, score_weighted, threshold });
  assert.ok(readFileSync('README.md', 'utf8').split(/\r?\n/).includes(line), line);
});
