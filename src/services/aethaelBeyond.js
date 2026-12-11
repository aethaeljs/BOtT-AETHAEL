import { randomInt, createHash } from 'node:crypto';
import { decryptPollVote, jidNormalizedUser, normalizeMessageContent } from 'baileys';
import { PREFIX, OWNER_LID } from '../config.js';
import { rewardBeyond } from './aethaelChaos.js';
const sessions = new WeakMap();
const tag = id => '@'+id.split('@')[0];
const norm = id => jidNormalizedUser(id || '');
const hash = s => createHash('sha256').update(s).digest('hex');
function attach(socket) {
  if (sessions.has(socket)) return sessions.get(socket);
  const games = new Map(); sessions.set(socket,games);
  const edit = (g,text) => socket.sendMessage(g.jid,{text,edit:g.key});
  async function finish(g,text) {
    if(games.get(g.jid)!==g) return;
    games.delete(g.jid); clearTimeout(g.timer); clearInterval(g.interval);
    await socket.sendMessage(g.jid,{text});
  }
  function tally(g) { return g.options.map((o,i)=>`${o}: ${[...g.votes.values()].filter(v=>v===i).length}`).join('\n'); }
  async function identity(jid,id) { try { const m=await socket.groupMetadata(jid); const p=m.participants.find(p=>[p.id,p.lid,p.phoneNumber].some(x=>x&&norm(x)===norm(id))); return norm(p?.lid||p?.id||id); } catch { return norm(id); } }
  async function react(key,reaction) {
    const g=games.get(key.remoteJid); if(!g||g.type!=='boss'||reaction.key?.id!==g.key.id||key.fromMe||g.busy||Date.now()>=g.until) return;
    const id=await identity(g.jid,key.participantAlt||key.participant); if(!id||games.get(g.jid)!==g||g.busy) return;
    const emoji=reaction.text?.replace(/\uFE0F/g,''); if(!['⚔','🛡','❤','🏃'].includes(emoji)) return;
    if(emoji==='🏃'){g.players.delete(id);return;}
    const now=Date.now(); if(now-(g.last.get(id)||0)<5000)return;
    g.last.set(id,now); g.players.add(id); g.busy=true;
    try { if(emoji==='⚔')g.hp=Math.max(0,g.hp-randomInt(300,901)); if(emoji==='❤')g.team=Math.min(100,g.team+15); if(emoji==='🛡')g.shield=true;
      if(g.hp===0){const winners=[...g.players].filter(p=>rewardBeyond(g.jid,p,500)); await finish(g,'🏆 Dragão derrotado! '+winners.length+' jogadores receberam 500 moedas.');} else await edit(g,bossText(g));
    } finally {g.busy=false;}
  }
  async function poll(m,content){
    const g=games.get(m.key.remoteJid); if(!g||g.type!=='poll'||content.pollCreationMessageKey?.id!==g.key.id||Date.now()>=g.until)return;
    const voters=[m.key.participant,m.key.participantAlt].filter(Boolean).map(norm); const creators=[socket.user?.id,socket.user?.lid,g.key.participant,g.key.participantAlt].filter(Boolean).map(norm);
    let vote; for(const voterJid of voters){for(const pollCreatorJid of creators){try{vote=decryptPollVote(content.vote,{pollCreatorJid,voterJid,pollMsgId:g.key.id,pollEncKey:g.secret});break;}catch{}}if(vote)break;}
    if(!vote)return; const id=await identity(g.jid,voters[0]); if(games.get(g.jid)!==g||Date.now()>=g.until)return;
    const selected=vote.selectedOptions?.[0]; const i=selected?g.options.findIndex(o=>hash(o)===Buffer.from(selected).toString('hex')):-1;
    if(i<0)g.votes.delete(id);else g.votes.set(id,i);
  }
  socket.ev.on('messages.upsert',({messages})=>{for(const m of messages||[]){const c=normalizeMessageContent(m.message); if(c?.reactionMessage)react(m.key,c.reactionMessage).catch(console.error); if(c?.pollUpdateMessage)poll(m,c.pollUpdateMessage).catch(console.error);}});
  games.finish=finish;games.tally=tally;games.edit=edit;return games;
}
function bossText(g){return `🐉 WORLD BOSS — Dragão do Abismo\nHP: ${g.hp}/10000\n${'█'.repeat(Math.ceil(g.hp/1000))}${'░'.repeat(10-Math.ceil(g.hp/1000))}\nEquipe: ${g.team}/100\nReaja: ⚔️ atacar | 🛡️ defender | ❤️ curar | 🏃 sair\nTroque a reação para agir novamente (5s). Prêmio: 500 moedas por participante vencedor.`;}
export async function runBeyond(mode,{socket,remoteJid:jid,userLid,fullArgs,args=[],sendReply}){
  if(!jid?.endsWith('@g.us'))return sendReply('Use em grupo.');
  const games=attach(socket), active=games.get(jid), owner=userLid===OWNER_LID;
  const text=String(fullArgs??args.join(' ')).trim();
  if(mode==='beyond')return sendReply(`AETHAEL・BEYOND\n${PREFIX}worldboss — batalha por reações\n${PREFIX}corridaviva — corrida animada\n${PREFIX}enquete Pergunta | Opção A | Opção B\n${PREFIX}beyondresultado — placar\n${PREFIX}beyondcancelar — cancelar`);
  if(mode==='beyondresultado')return sendReply(active?.type==='poll'?games.tally(active):active?.type==='boss'?bossText(active):'Sem enquete ou batalha ativa.');
  if(mode==='beyondcancelar'){if(!active||(!owner&&active.creator!==userLid))return sendReply('Sem permissão ou evento.');return games.finish(active,'Evento cancelado.');}
  if(active)return sendReply('Já existe evento Beyond ativo.');
  const g={jid,creator:userLid,type:mode,until:Date.now()+120000};games.set(jid,g);
  try{
    if(mode==='enquete'){
      const [question,...options]=text.split('|').map(x=>x.trim()); if(!question||options.length<2||options.length>12||options.some(x=>!x||x.length>100)||new Set(options).size!==options.length){games.delete(jid);return sendReply('Use: +enquete Pergunta | A | B (2–12 opções distintas).');}
      g.type='poll';g.options=options;g.votes=new Map();const msg=await socket.sendMessage(jid,{poll:{name:question,values:options,selectableCount:1}});g.key=msg.key;g.secret=msg.message?.messageContextInfo?.messageSecret;
      if(!g.secret){games.delete(jid);return sendReply('Enquete enviada, mas a chave de votação não foi retornada. Consulte os votos no WhatsApp.');}
      g.timer=setTimeout(()=>games.finish(g,'🗳️ RESULTADO FINAL\n'+games.tally(g)).catch(console.error),120000);
    }else if(mode==='worldboss'){
      Object.assign(g,{type:'boss',hp:10000,team:100,players:new Set(),last:new Map()});g.key=(await socket.sendMessage(jid,{text:bossText(g)})).key;
      g.interval=setInterval(async()=>{if(g.busy||games.get(jid)!==g)return;g.busy=true;try{if(g.players.size)g.team=Math.max(0,g.team-(g.shield?0:10));g.shield=false;if(!g.team)await games.finish(g,'O dragão venceu!');else await games.edit(g,bossText(g));}catch(e){console.error(e);}finally{g.busy=false;}},10000);
      g.timer=setTimeout(()=>games.finish(g,'Tempo esgotado. O dragão escapou.').catch(console.error),120000);
    }else if(mode==='corridaviva'){
      g.type='race';const positions=[0,0,0,0];const render=()=> '🏁 CORRIDA DO CAOS\n'+positions.map((p,i)=>`${i+1} | ${'─'.repeat(p)}🏎️${'─'.repeat(20-p)} |`).join('\n');g.key=(await socket.sendMessage(jid,{text:render()})).key;
      g.interval=setInterval(async()=>{if(g.busy||games.get(jid)!==g)return;g.busy=true;try{positions.forEach((p,i)=>positions[i]=Math.min(20,p+randomInt(1,5)));await games.edit(g,render());if(positions.includes(20))await games.finish(g,'🏆 Vencedor(es): '+positions.map((p,i)=>p===20?i+1:null).filter(Boolean).join(', '));}catch(e){console.error(e);await games.finish(g,'Corrida interrompida.').catch(console.error);}finally{g.busy=false;}},3000);g.timer=setTimeout(()=>games.finish(g,'Corrida encerrada.').catch(console.error),60000);
    }
    g.timer?.unref?.();g.interval?.unref?.();
  }catch(e){games.delete(jid);clearTimeout(g.timer);clearInterval(g.interval);console.error(e);return sendReply('Não foi possível iniciar o evento.');}
}
