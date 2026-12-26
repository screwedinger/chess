import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {Chess} from 'chess.js';import {sample} from './sample.js';import {parse,validatedLine,parseInfo,annotated,loss} from './chesslib.js';
const g=parse(sample),r=JSON.parse(readFileSync(new URL('./precomputed.json',import.meta.url)));
test('provided game reconstructs 4 half moves and final mate',()=>{assert.equal(g.moves.length,4);assert.equal(g.headers.Black,'Demo Black');assert.ok(new Chess(g.positions.at(-1)).isCheckmate());});
test('all cached engine lines replay legally',()=>{for(const [i,a] of Object.entries(r)){assert.equal(validatedLine(g.positions[i],a.coords.join(' ')).coords.length,a.coords.length);}});
test('reject unfinished and invalid games',()=>{assert.throws(()=>parse('1. e4 e5 *'));assert.throws(()=>parse('1. e9 1-0'));});
test('score normalized to white perspective',()=>{const f=g.positions[1];assert.equal(parseInfo('info depth 10 score cp 30 pv e7e5',f).cp,-30)});
test('annotation roundtrip',()=>{assert.equal(parse(annotated(g,r)).moves.length,4);assert.equal(loss(g,r,3),null)});
