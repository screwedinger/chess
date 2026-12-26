import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {writeFileSync} from 'node:fs';
import {sample} from './src/sample.js';
import {parse,parseInfo} from './src/chesslib.js';
import {Chess} from 'chess.js';
const g=parse(sample), proc=spawn(process.execPath,['node_modules/stockfish/bin/stockfish-19-lite-single.js'],{stdio:['pipe','pipe','inherit']});
let cb;createInterface({input:proc.stdout}).on('line',l=>cb?.(l));
function wait(command,token){return new Promise(r=>{cb=l=>{if(l.includes(token))r()};proc.stdin.write(command+'\n');});}
await wait('uci','uciok');proc.stdin.write('setoption name Hash value 16\n');await wait('isready','readyok');
const data={};for(let i=0;i<g.positions.length;i++){let f=g.positions[i],c=new Chess(f);if(c.isCheckmate()){data[i]={depth:0,cp:null,mate:c.turn()==='w'?-1:1,san:[],coords:[]};continue;}let last;await new Promise(r=>{cb=l=>{last=parseInfo(l,f)||last;if(l.startsWith('bestmove'))r()};proc.stdin.write('position fen '+f+'\ngo movetime 100\n')});if(last)data[i]=last;}
writeFileSync('src/precomputed.json',JSON.stringify(data));proc.stdin.write('quit\n');console.log('Analyzed',Object.keys(data).length,'positions');
