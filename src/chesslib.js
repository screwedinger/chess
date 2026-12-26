import {Chess} from 'chess.js';
import {annotations} from './pgn-annotations.js';
export function parse(pgn) {
 const c=new Chess(); c.loadPgn(pgn,{strict:false});
 const moves=c.history({verbose:true}), headers=c.getHeaders();
 if(!moves.length) throw Error('No legal moves found in PGN.');
 if(!['1-0','0-1','1/2-1/2'].includes(headers.Result||'') && !c.isGameOver()) throw Error('Please import a completed game (with a final result).');
 const positions=[moves[0].before,...moves.map(m=>m.after)];
 return {headers,moves,positions,pgn,annotations:annotations(pgn,positions)};
}
export function validatedLine(fen,uci) {
 const c=new Chess(fen), san=[], coords=[];
 for(const token of uci.split(/\s+/).filter(Boolean)){
  if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(token)) break;
  try{const m=c.move({from:token.slice(0,2),to:token.slice(2,4),promotion:token[4]});san.push(m.san);coords.push(token);}catch{break;}
 }
 return {san,coords};
}
export function parseInfo(line,fen){
 const depth=Number(line.match(/\bdepth (\d+)/)?.[1]); const s=line.match(/\bscore (cp|mate) (-?\d+)/), pv=line.match(/\bpv (.+)$/);
 if(!depth||!s||!pv||/\b(lowerbound|upperbound)\b/.test(line))return null;
 const sign=fen.split(' ')[1]==='w'?1:-1, value=Number(s[2])*sign;
 const v=validatedLine(fen,pv[1]); if(!v.coords.length)return null;
 const num=k=>Number(line.match(new RegExp('\\b'+k+' (\\d+)'))?.[1])||0;
 return {depth,multipv:num('multipv')||1,nodes:num('nodes'),nps:num('nps'),time:num('time'),hashfull:num('hashfull'),seldepth:num('seldepth'),cp:s[1]==='cp'?value:null,mate:s[1]==='mate'?value:null,san:v.san,coords:v.coords};
}
export function score(a){return !a?null:a.mate!==null?(a.mate>0?10000:-10000):a.cp;}
export function loss(game,results,i){if(!i||!results[i-1]||!results[i])return null;const capped=a=>Math.max(-1000,Math.min(1000,score(a)));return Math.max(0,(capped(results[i-1])-capped(results[i]))*(game.moves[i-1].color==='w'?1:-1));}
export function classification(n){return n===null?'Unreviewed':n>=250?'Blunder':n>=100?'Mistake':n>=50?'Inaccuracy':'Good';}
export function evalText(a){return !a?'—':a.mate!==null? (a.mate>0?'+':'−')+'M'+Math.abs(a.mate):(a.cp>=0?'+':'')+(a.cp/100).toFixed(2);}
export function annotated(game,results){const c=new Chess(game.positions[0]);for(const [k,v] of Object.entries(game.headers))c.setHeader(k,v);const fmt=a=>a.mate!==null?'#'+a.mate:(a.cp/100).toFixed(2);if(results[0])c.setComment('[%eval '+fmt(results[0])+']');game.moves.forEach((m,i)=>{c.move(m);const a=results[i+1];if(a)c.setComment('[%eval '+fmt(a)+'] '+classification(loss(game,results,i+1)));});return c.pgn();}
