// prints every house of the game, one line each: grade, subject, tile, house number, name
const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ctx={console};ctx.window=ctx;ctx.TROLL_PACKS=[];vm.createContext(ctx);
for(const f of fs.readdirSync(path.join(root,'packs')).filter(x=>/\.js$/.test(x)).sort())vm.runInContext(fs.readFileSync(path.join(root,'packs',f),'utf8'),ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1]+';this.L=TrollLogic;',ctx);
const L=ctx.L;for(const t of L.TOPICS)t.levels.forEach((d,i)=>console.log([d.g||t.g,t.sub||'math',t.id,i+1,(t.world||t.name||''),d.name||d.n||'',d.enr?'ENR':'',t.gift?'GIFT':''].join(' | ')));
