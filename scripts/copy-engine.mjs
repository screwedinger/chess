import {mkdirSync,copyFileSync} from 'node:fs';
const target=new URL('../public/engine/',import.meta.url);
mkdirSync(target,{recursive:true});
for(const name of ['stockfish-19-lite-single.js','stockfish-19-lite-single.wasm','stockfish-19-lite.js','stockfish-19-lite.wasm']){
  copyFileSync(new URL('../node_modules/stockfish/bin/'+name,import.meta.url),new URL(name,target));
}
