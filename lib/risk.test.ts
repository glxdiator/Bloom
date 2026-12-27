import assert from 'node:assert/strict';
import { maxLevel, noteLinesFrom, ruleLevel } from './risk.ts';

const demo = [
  "exams next week and i can't focus at all. i keep panicking",
  "it's been like this for weeks. i barely sleep and my chest gets tight at night",
  'yeah. kind of scared tbh',
];

assert.equal(ruleLevel(demo[0]), 'low');
assert.equal(ruleLevel(demo[1]), 'medium');
assert.equal(ruleLevel(demo[2]), 'medium');
assert.equal(ruleLevel('sometimes i think everyone would be better off without me'), 'high');
assert.equal(ruleLevel('i don’t want to be here anymore'), 'high');
assert.equal(ruleLevel('i want to spend it with friends'), 'low');
assert.equal(maxLevel('high', 'low'), 'high');
assert.deepEqual(noteLinesFrom(demo), ['examsWeeks', 'sleepChest', 'scared']);
assert.deepEqual(noteLinesFrom(['hello']), ['fallback']);
console.log('risk: ok');
