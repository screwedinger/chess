import {Chess} from 'chess.js';
// Replay the main line and the first legal variation attached to each played move.
// Keep scores in White perspective, as exported by Lichess.
export function annotations(pgn,positions){
 const movetext=pgn.replace(/^\s*\[[^\r\n]*\]\s*$/gm,'');
 const tokens=movetext.match(/\{[^}]*\}|;[^\r\n]*|[()]|[^\s(){};]+/g)||[];
 const results={},details={};let ply=0,level=0,branch=null;const main=new Chess(positions[0]);
 const normalize=t=>t.replace(/^\d+\.(?:\.\.)?/,'').replace(/[!?]+$/,'');
 for(const t of tokens){
  if(t==='('){if(level===0&&ply>0)branch={ply,chess:new Chess(positions[ply-1]),san:[],coords:[],valid:true};level++;continue}
  if(t===')'){if(level===1&&branch?.valid&&branch.san.length){const d=details[branch.ply]||={};if(!d.alternative)d.alternative={san:branch.san,coords:branch.coords};branch=null}level=Math.max(0,level-1);continue}
  if(t.startsWith('{')||t.startsWith(';')){
   if(level!==0)continue;
   const d=details[ply]||={};
   const e=t.match(/\[%eval\s+([#+-]?[+-]?\d+(?:\.\d+)?)(?:,(\d+))?\]/);
   if(e){const mate=e[1].startsWith('#');const value=Number(mate?e[1].slice(1):e[1]);if(Number.isFinite(value))results[ply]={cp:mate?null:Math.round(value*100),mate:mate?value:null,depth:e[2]?Number(e[2]):null,san:[],coords:[],source:'Imported PGN'};}
   const clock=t.match(/\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/);
   if(clock)d.clock=Number(clock[1])*3600+Number(clock[2])*60+Number(clock[3]);
   const comment=t.replace(/^\{|\}$/g,'').replace(/\[%[^\]]*\]/g,'').trim();if(comment)d.comment=[d.comment,comment].filter(Boolean).join(' ');
   continue;
  }
  const san=normalize(t);if(!san||/^\$\d+$/.test(san)||/^(1-0|0-1|1\/2-1\/2|\*|\.{1,3})$/.test(san))continue;
  if(level===1&&branch?.valid){try{const m=branch.chess.move(san);branch.san.push(m.san);branch.coords.push(m.from+m.to+(m.promotion||''));}catch{branch.valid=false}continue}
  if(level!==0)continue;
  try{main.move(san);if(main.fen()!==positions[ply+1])break;ply++;const suffix=t.match(/([?!]+)$/)?.[1];if(suffix){const d=details[ply]||={};d.classification=suffix==='??'?'Blunder':suffix==='?'?'Mistake':suffix==='?!'?'Inaccuracy':suffix==='!'||suffix==='!!'?'Good':undefined;}}catch{break}
 }
 // Attach variations to the position BEFORE their associated actual move.
 for(const [i,d] of Object.entries(details)){if(d.alternative&&results[Number(i)-1])Object.assign(results[Number(i)-1],d.alternative)}
 return {results,details};
}
