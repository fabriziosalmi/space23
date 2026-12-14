// Every wave type named in waves.json must have a case in
// WaveDirector._spawn_pattern. The match there has no default case, so a typo
// in the JSON raises no error: that wave simply spawns nothing.
//
// Run with: node --test scripts/waves.test.mjs (Node.js standard library only).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const DIRECTOR = 'systems/WaveDirector.gd';
const WAVES = 'waves.json';
// WaveDirector reads w_data.get("type", "v_shape"): a wave without a type is a v_shape.
const DEFAULT_TYPE = 'v_shape';

/** The quoted case labels of the `match type:` block inside `func _spawn_pattern`. */
export function handledTypes(source) {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => /^func _spawn_pattern\(/.test(line));
  assert.notEqual(start, -1, `${DIRECTOR}: func _spawn_pattern not found`);
  const at = lines.findIndex((line, i) => i > start && /^\s*match type\s*:/.test(line));
  assert.notEqual(at, -1, `${DIRECTOR}: "match type:" not found in _spawn_pattern`);

  const indent = (line) => line.match(/^\t*/)[0].length;
  const depth = indent(lines[at]);
  const types = new Set();
  for (const line of lines.slice(at + 1)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (indent(line) <= depth) break; // the match block ended
    if (indent(line) !== depth + 1) continue; // a statement inside a case
    const label = line.match(/^\t*"([^"]+)"\s*:/);
    if (label) types.add(label[1]);
  }
  return types;
}

/** Every wave in waves.json as { where, type }, in both formats WaveDirector reads. */
export function waveTypes(data) {
  const lists = Array.isArray(data)
    ? { waves: data } // legacy format: a plain list of waves, no fillers
    : { waves: data.waves ?? [], fillers: data.fillers ?? [] };
  return Object.entries(lists).flatMap(([list, waves]) =>
    waves.map((wave, i) => ({ where: `${list}[${i}]`, type: wave.type ?? DEFAULT_TYPE })),
  );
}

/** The waves whose type has no case in the director. */
export function unknownWaves(data, handled) {
  return waveTypes(data).filter(({ type }) => !handled.has(type));
}

const handled = handledTypes(readFileSync(DIRECTOR, 'utf8'));
const data = JSON.parse(readFileSync(WAVES, 'utf8'));

test('every wave type in waves.json has a case in WaveDirector._spawn_pattern', () => {
  const unknown = unknownWaves(data, handled);
  assert.deepEqual(
    unknown,
    [],
    `${WAVES} names wave types that ${DIRECTOR} does not spawn (these waves would spawn nothing):\n` +
      unknown.map(({ where, type }) => `  ${where}: "${type}"`).join('\n') +
      `\nKnown types: ${[...handled].sort().join(', ')}`,
  );
});

test('the match block is read: it has the default type and no statement lines', () => {
  assert.ok(handled.has(DEFAULT_TYPE), `"${DEFAULT_TYPE}" not found among ${[...handled]}`);
  assert.ok(handled.size >= 5, `only ${handled.size} cases found: ${[...handled]}`);
  for (const type of handled) assert.match(type, /^[a-z_]+$/);
});

test('a typo is reported with its place and spelling', () => {
  const typo = structuredClone(data);
  typo.waves[1].type = 'invaderz';
  typo.fillers.push({ type: 'v_shap', count: 3, delay: 2 });
  assert.deepEqual(unknownWaves(typo, handled), [
    { where: 'waves[1]', type: 'invaderz' },
    { where: `fillers[${typo.fillers.length - 1}]`, type: 'v_shap' },
  ]);
});

test('a wave without a type is a v_shape, and the legacy list format is read', () => {
  assert.deepEqual(waveTypes([{ count: 2 }, { type: 'spinner' }]), [
    { where: 'waves[0]', type: 'v_shape' },
    { where: 'waves[1]', type: 'spinner' },
  ]);
});

test('a case nested deeper than the match is not counted', () => {
  const source = [
    'func _spawn_pattern(w_data: Dictionary) -> void:',
    '\tmatch type:',
    '\t\t"one":',
    '\t\t\tmatch other:',
    '\t\t\t\t"inner":',
    '\t\t\t\t\tpass',
    '\t\t# "commented":',
    '\t\t"two":',
    '\t\t\tpass',
    '',
    'func _parse_color(v) -> Color:',
    '\tmatch v:',
    '\t\t"after":',
    '\t\t\tpass',
  ].join('\n');
  assert.deepEqual([...handledTypes(source)], ['one', 'two']);
});
