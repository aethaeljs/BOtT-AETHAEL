import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomInt } from "node:crypto";
import { PREFIX, OWNER_LID } from "../config.js";
import { isGroup } from "../utils/index.js";
import { getProfileImageData } from "./baileys.js";

const groups = new Map();
const file = fileURLToPath(new URL("../../database/aethael-chaos-v2.json", import.meta.url));
let saved = {};
try { saved = JSON.parse(readFileSync(file, "utf8")); } catch (error) { if (error.code !== "ENOENT") throw error; }
function persist() {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file + ".tmp", JSON.stringify(saved, null, 2));
  renameSync(file + ".tmp", file);
}
function account(group, id) {
  return group.wallets[id] ??= { balance: 1000, daily: 0, work: 0, jail: 0, items: [] };
}
const shop = { meme: 100, trofeu: 500, coroa: 1000 };

const pick = (items) => items[randomInt(items.length)];
const tag = (id) => `@${id.split("@")[0]}`;
const titles = ["Novato da Resenha", "CEO do Deboche", "Ministro do Caos", "Entidade da Resenha"];
const data = {
  "exposed": [
    "EXPOSED FICTÍCIO",
    "Pediu conselho e fez exatamente o contrário",
    "Disse que superou e abriu a playlist de sofrência",
    "Prometeu sumir e voltou antes do intervalo"
  ],
  "gado": [
    "GADÔMETRO",
    "Um bom-dia e já planeja o casamento",
    "O coração trabalha em escala 6x1",
    "Amor-próprio em manutenção programada"
  ],
  "corno": [
    "ORÁCULO DOS CHIFRES",
    "O horóscopo recomenda um capacete imaginário",
    "A antena captou apenas interferência",
    "O oráculo está de férias; nenhuma previsão confiável"
  ],
  "advogado": [
    "DEFESA IMPROVÁVEL",
    "Meu cliente agiu sob efeito de uma playlist triste",
    "A culpa é do Mercúrio retrógrado e do Wi-Fi",
    "Solicito absolvição por excesso de criatividade"
  ],
  "ficha": [
    "FICHA CRIMINAL FICTÍCIA",
    "Tráfico de indiretas",
    "Porte ilegal de autoestima",
    "Contrabando de memes vencidos"
  ],
  "redflag": [
    "RADAR DE RED FLAGS",
    "Diz tanto faz e rejeita todas as opções",
    "Marca às oito e começa a se arrumar às nove",
    "Responde textão com figurinha"
  ],
  "toxicidade": [
    "TOXICÔMETRO FICTÍCIO",
    "Discute com o GPS quando erra o caminho",
    "Briga com o despertador e perde",
    "O drama chegou antes da mensagem"
  ],
  "humilhar": [
    "ROAST CONSENTIDO",
    "Sua estratégia tem mais furos que uma peneira",
    "Seu plano B pediu demissão",
    "Até o corretor desistiu de argumentar"
  ],
  "indireta": [
    "INDIRETA",
    "Tem gente que confunde mistério com falta de assunto",
    "O silêncio também é resposta, mas nem todo mundo lê",
    "A maturidade chegou; alguns perderam a entrega"
  ],
  "sinceridade": [
    "SINCERIDADE",
    "O problema do plano perfeito é que ninguém leu o manual",
    "A expectativa era premium; a execução foi versão de teste",
    "O roteiro é ótimo, falta combinar com a realidade"
  ],
  "iludido": [
    "ILUSIÔMETRO",
    "Um emoji e já imaginou a lua de mel",
    "Confundiu educação com declaração",
    "O trailer virou casamento na imaginação"
  ],
  "emocionado": [
    "EMOCIONÔMETRO",
    "Já escolheu a música do casal antes do encontro",
    "Mandou bom-dia com trilha sonora",
    "O coração pulou três temporadas"
  ],
  "fofoca": [
    "FOFOCA INVENTADA",
    "Uma capivara abriu uma consultoria amorosa",
    "O grupo foi indicado ao Oscar de áudios longos",
    "Um pombo pediu demissão do correio sentimental"
  ],
  "karma": [
    "KARMA VIRTUAL",
    "Ganhou um cupom de paciência vencido",
    "Recebeu imunidade contra indiretas por cinco minutos",
    "Foi promovido a fiscal de memes"
  ],
  "ego": [
    "EGÔMETRO",
    "O espelho solicitou férias",
    "A autoestima chegou de limousine imaginária",
    "O ego precisou de uma cadeira extra"
  ],
  "delulu": [
    "DELULU",
    "O universo paralelo confirmou o romance",
    "O roteiro da novela já tem sete temporadas",
    "A imaginação pediu aumento de orçamento"
  ]
};
const events = {
  "cancelado": "Cancelamento fictício",
  "processar": "Processo fictício",
  "tribunal": "Tribunal do caos",
  "casalcaos": "Casal do caos",
  "divorcio": "Divórcio fictício",
  "leilaohumano": "Leilão de personagens",
  "treta": "Debate absurdo",
  "presidio": "Prisão virtual",
  "suborno": "Negociação virtual"
};
const cmd = (name) => `${PREFIX}caos ${name}`;
function state(id) {
  if (!groups.has(id)) {
    const record = saved[id] ??= { members: [], points: {}, wallets: {} };
    groups.set(id, { members: new Set(record.members), points: new Map(Object.entries(record.points)), wallets: record.wallets, record, guests: new Set(), blocked: new Set(record.blocked || []), last: new Map(), event: null });
  }
  return groups.get(id);
}
function award(group, id) { group.points.set(id, (group.points.get(id) || 0) + 1); group.record.points = Object.fromEntries(group.points); persist(); }
function rank(points) { return titles[Math.min(3, Math.floor(points / 5))]; }
function expire(group) { /* O temporizador conclui o evento, inclusive no limite do prazo. */ }
function frame(title, body) { return `╭━━「 ${title} 」━━╮\n\n${body}\n\n╰━━━━━━━━━━━━━━━━╯\n_AETHAEL・CHAOS SYSTEM メ | Ficção e resenha_`; }

export async function runChaos(mode, props) {
  const { remoteJid, userLid, socket, sendReply, fullArgs, args = [], webMessage } = props;
  if (!isGroup(remoteJid) || !userLid) return sendReply("Use este comando em um grupo.");
  const group = state(remoteJid);
  const isOwner = userLid === OWNER_LID;
  const eligible = id => group.members.has(id) || group.guests.has(id) || (group.wallets[id]?.jail || 0) > Date.now();
  const instant = Object.hasOwn(data, mode);
  expire(group);
  
  const words = String(fullArgs ?? args.join(" ")).trim().split(/\s+/).filter(Boolean);
  const send = (text, mentions = []) => mentions.length ? socket.sendMessage(remoteJid, { text, mentions }) : sendReply(text);
  const notify = (text) => socket.sendMessage(remoteJid, { text });
  const action = (words[0] || "").toLowerCase();
  const contextInfo = webMessage?.message?.extendedTextMessage?.contextInfo;
  let other = contextInfo?.mentionedJid?.[0] || [...group.members].find(id => id.split("@")[0] === words[1]?.replace(/^@/, ""));
  if (other && contextInfo?.mentionedJid?.length) { const meta = await socket.groupMetadata(remoteJid); const participant = meta.participants.find(p => [p.id,p.lid,p.phoneNumber].includes(other)); if (!participant) return send("Marque um membro do grupo."); other = participant.lid || participant.id; }
  const economy = ["carteira", "daily", "trabalhar", "transferir", "loja", "comprar", "inventario", "ricos", "fianca", "lance", "defesa", "acordo", "fugir"];

  // SOCIAL RPG: ações adicionais, sem alterar os comandos antigos.
  if (mode === "caos") {
    const extra = ["black", "banco", "depositar", "sacar", "emprestimo", "quitar", "investir", "empresa", "imoveis", "caixa", "imunidade", "missao", "resgatar", "procurados", "capturar", "facção", "faccao", "duelo", "aceitar", "casar", "perfilrpg", "owner", "evento"];
    if (extra.includes(action)) {
      if (action === "black") return send(isOwner ? frame("AETHAEL BLACK", "💳 Saldo: ∞ ILIMITADO\nExclusivo do proprietário.") : "Cartão exclusivo do proprietário.");
      if (!isOwner && !group.members.has(userLid)) return send(`Entre com ${cmd("entrar")}.`);
      const a = account(group,userLid);
      const n = Number(words[1]);
      const valid = x => Number.isSafeInteger(x) && x > 0 && x <= 1000000;
      const available = () => a.balance - (group.event?.bidder === userLid ? group.event.bid : 0);
      const pay = x => { if (!valid(x) || (!isOwner && available() < x)) return false; if (!isOwner) a.balance -= x; return true; };
      const done = text => { persist(); return send(text); };
      const now = Date.now();
      const rpg = group.record.rpg ??= {};
      if (action === "perfilrpg") return send(frame("SOCIAL RPG", `Saldo: ${isOwner ? "∞ BLACK" : a.balance}\nBanco: ${a.bank || 0}\nDívida: ${a.debt || 0}\nNível: ${1+Math.floor((group.points.get(userLid)||0)/5)}\nEmpresa: ${a.company || "Nenhuma"}\nFacção: ${a.faction || "Nenhuma"}\nItens: ${a.items.join(", ") || "Nenhum"}`));
      if (action === "banco") return send(frame("BANCO", `Saldo guardado: ${a.bank||0}\n${cmd("depositar 100")}\n${cmd("sacar 100")}`));
      if (action === "depositar") { if (!pay(n)) return send("Valor inválido ou saldo insuficiente."); a.bank=(a.bank||0)+n; return done("Depósito realizado."); }
      if (action === "sacar") { if (!valid(n)||n>(a.bank||0)) return send("Saldo bancário insuficiente."); a.bank-=n; a.balance+=n; return done("Saque realizado."); }
      if (action === "emprestimo") { if (!valid(n)||n>2000||a.debt) return send("Limite: 2.000 moedas e um empréstimo por vez."); a.debt=Math.ceil(n*1.1); a.balance+=n; return done(`Empréstimo aprovado. Dívida: ${a.debt}. Use ${cmd("quitar")}.`); }
      if (action === "quitar") { if (!a.debt||!pay(a.debt)) return send("Sem dívida ou saldo insuficiente."); a.debt=0; return done("Dívida quitada. O banco perdeu um cliente favorito."); }
      if (action === "investir") { if (!pay(n)) return send("Valor inválido ou saldo insuficiente."); const result=pick([0,0.5,1.2,1.5]); const gain=Math.floor(n*result); if(!isOwner) a.balance+=gain; return done(`Investimento fictício retornou ${gain} moedas.`); }
      if (action === "empresa" || action === "imoveis") { const item=action==="empresa"?"Fábrica de desculpas":"Mansão do deboche"; const price=action==="empresa"?1500:3000; if(a.items.includes(item)||!pay(price)) return send(`Custa ${price} moedas; verifique saldo ou propriedade existente.`); a.items.push(item); if(action==="empresa") a.company=item; return done(`Adquirido: ${item}.`); }
      if (action === "caixa") { if(!pay(200)) return send("Caixa custa 200 moedas."); const item=pick(["Chave da prisão","Coroa do caos","Certificado de azar","Escudo de imunidade"]); a.items.push(item); award(group,userLid); return done(`📦 Você encontrou: ${item}!`); }
      if (action === "imunidade") { if(!pay(300)) return send("Imunidade custa 300 moedas."); a.immune=now+600000; return done("🛡️ Imunidade virtual por 10 minutos."); }
      if (action === "missao") { if(now-(a.mission||0)<3600000) return send("Nova missão em até uma hora."); a.mission=now; a.balance+=150; award(group,userLid); return done("Missão: fiscalizar memes. Recompensa: 150 moedas."); }
      if (action === "faccao" || action === "facção") { const name=words.slice(1).join(" ").slice(0,40); if(!name) return send(`Use ${cmd("faccao Nome")} para escolher uma facção fictícia.`); a.faction=name; return done(`Facção: ${name}.`); }
      if (action === "procurados") return send(frame("PROCURADOS",Object.entries(group.wallets).filter(([id,w])=>w.wanted>now&&!group.blocked.has(id)).map(([id])=>tag(id)).join("\n")||"Nenhum fugitivo."));
      if (action === "capturar") { const w=group.wallets[other]; if(!other||other===userLid||!w||w.wanted<=now||group.blocked.has(other)||w.immune>now) return send(`Marque um fugitivo: ${cmd("capturar @usuario")}.`); w.wanted=0; w.jail=now+300000; a.balance+=250; return done("🚨 Captura virtual concluída. +250 moedas."); }
      if (action === "evento" || action === "owner") { if(!isOwner) return send("Exclusivo do proprietário."); const sub=action==="evento"?"evento":words[1]; if(sub==="evento"||sub==="chuva") { rpg.treasure={until:now+180000,amount:500}; return done(`📦 Tesouro apareceu! Primeiro a usar ${cmd("resgatar")} ganha 500 moedas.`); } if(sub==="anistia") { for(const w of Object.values(group.wallets)){w.jail=0;w.wanted=0;} return done("Anistia virtual concedida."); } if(sub==="moedas") { const value=Number(words[3]); if(!other||!valid(value)||group.blocked.has(other)) return send(`Use ${cmd("owner moedas @usuario 1000")}.`); account(group,other).balance+=value; return done("Moedas concedidas pelo BLACK CARD."); } return send(`OWNER: ${cmd("owner evento")} | ${cmd("owner anistia")} | ${cmd("owner moedas @usuario 1000")}`); }
      if (action === "resgatar") { if(!rpg.treasure||rpg.treasure.until<=now) return send("Nenhum tesouro disponível."); a.balance+=rpg.treasure.amount; delete rpg.treasure; return done("Tesouro resgatado!"); }
      if (action === "duelo" || action === "casar") { if(!other||other===userLid||group.blocked.has(other)) return send("Marque outro participante disponível."); if(rpg.invite?.until>now) return send("Já existe um convite ativo."); rpg.invite={type:action,from:userLid,to:other,until:now+120000}; return done(`${tag(other)}, convite para ${action}! Aceite com ${cmd("aceitar")} em 2 minutos.`); }
      if (action === "aceitar") { const i=rpg.invite; if(!i||i.to!==userLid||i.until<=now||group.blocked.has(i.from)) return send("Nenhum convite válido."); delete rpg.invite; if(i.type==="casar") { const b=account(group,i.from); if(a.partner||b.partner) return done("Um dos jogadores já tem casamento virtual."); a.partner=i.from;b.partner=userLid;return done("💍 Casamento fictício celebrado!"); } const winner=pick([i.from,userLid]); account(group,winner).balance+=200; award(group,winner); return done(`⚔️ ${tag(winner)} venceu o duelo e ganhou 200 moedas.`); }
    }
  }

  if (mode === "caos" && action === "soltar") {
    if (!isOwner) return send("Comando exclusivo do proprietário do bot.");
    if (!other || !group.wallets[other]) return send(`Use ${cmd("soltar @usuario")}.`);
    account(group, other).jail = 0;
    persist();
    return send(`🔓 ${tag(other)} foi liberado da prisão virtual.`, [other]);
  }
  if (mode === "caos" && economy.includes(action)) {
    if (!isOwner && !group.members.has(userLid)) {
      if (["fianca", "fugir", "defesa", "acordo"].includes(action) && eligible(userLid)) {
        if (action === "fianca") { group.members.add(userLid); group.record.members = [...group.members]; persist(); }
      } else return send(`Entre primeiro: ${cmd("entrar")}`);
    }
    const a = ["defesa", "acordo"].includes(action) ? group.wallets[userLid] : account(group, userLid);
    const amount = Number(words[1]);
    const e = group.event;
    if (action === "carteira") return send(frame("CARTEIRA", `💰 ${isOwner ? "∞ ILIMITADO — BLACK CARD" : a.balance} moedas\n⭐ ${group.points.get(userLid) || 0} pontos\n${a.jail > Date.now() ? `🔒 Prisão virtual: ${Math.ceil((a.jail-Date.now())/1000)}s restantes` : "🔓 Livre"}`));
    if (action === "daily" || action === "trabalhar") {
      const key = action === "daily" ? "daily" : "work";
      const delay = key === "daily" ? 86400000 : 3600000;
      if (Date.now() - a[key] < delay) return send(`Volte em ${Math.ceil((delay - Date.now() + a[key])/60000)} minutos.`);
      const reward = key === "daily" ? 500 : randomInt(80, 251);
      a[key] = Date.now(); a.balance += reward; persist();
      return send(`💰 +${reward} moedas. ${pick(["Fiscal de memes promovido!", "Consultoria de indiretas concluída!", "Expediente na fábrica de desculpas encerrado!"])} Saldo: ${isOwner ? "∞" : a.balance}`);
    }
    if (action === "ricos") return send(frame("RICOS", Object.entries(group.wallets).filter(([id]) => group.members.has(id)).sort((a,b)=>b[1].balance-a[1].balance).slice(0,10).map(([id,w],i)=>`${i+1}. ${tag(id)} — ${w.balance}`).join("\n")), [...group.members]);
    if (action === "loja") return send(frame("LOJA", Object.entries(shop).map(([k,v])=>`${k}: ${v} moedas — ${cmd("comprar " + k)}`).join("\n")));
    if (action === "inventario") return send(frame("INVENTÁRIO", a.items.join(", ") || "Vazio"));
    if (action === "comprar") { const item=words[1]; if (!Object.hasOwn(shop,item) || (!isOwner && a.balance - (e?.bidder===userLid ? e.bid : 0) < shop[item])) return send("Item inválido ou saldo insuficiente."); if(!isOwner) a.balance-=shop[item]; a.items.push(item); persist(); return send("Item adquirido!"); }
    if (action === "transferir") { const n=Number(words[2]); if (!other || other===userLid || !group.members.has(other) || !Number.isSafeInteger(n) || n<=0 || (!isOwner && (n>a.balance || (e?.bidder===userLid && a.balance-n<e.bid)))) return send(`Use ${cmd("transferir @usuario 100")} com saldo disponível.`); if(!isOwner) a.balance-=n; account(group,other).balance+=n; persist(); return send("Transferência concluída!"); }
    if (action === "fianca" || action === "fugir") { if (a.jail<=Date.now()) return send("Você está livre."); if(action==="fianca") { if(!isOwner && a.balance-(e?.bidder===userLid?e.bid:0)<100) return send("Fiança: 100 moedas."); if(!isOwner) a.balance-=100; a.jail=0; } else { if(a.escape===a.jail) return send("Você já tentou fugir desta pena."); a.escape=a.jail; if(randomInt(2)) { a.jail=0; a.wanted=Date.now()+180000; }; } persist(); return send(a.jail ? "O fiscal de memes pegou você!" : `🔓 Liberdade conquistada!${action === "fianca" ? ` Fiança paga: 100 moedas. Saldo: ${isOwner ? "∞" : a.balance}.` : ""}`); }
    if (action === "lance") { if(e?.mode!=="leilaohumano" || !Number.isSafeInteger(amount) || amount<e.bid+50 || (!isOwner && amount>a.balance)) return send("Lance inválido: aumente pelo menos 50 moedas e confira seu saldo."); e.bid=amount; e.bidder=userLid; return send(`🔨 ${tag(userLid)} lidera com ${amount} moedas! Próximo lance: ${cmd("lance " + (amount+50))}`, [userLid]); }
    if (action === "defesa") { if(e?.mode!=="tribunal" || !words[1]) return send(`Use ${cmd("defesa seu argumento")} durante um tribunal.`); if(e.defenses.has(userLid)) return send("Você já apresentou seu argumento."); e.defenses.add(userLid); return send(`⚖️ Argumento de ${tag(userLid)}: ${words.slice(1).join(" ").slice(0,400)}`, [userLid]); }
    if (action === "acordo") { if(e?.mode!=="divorcio" || ![e.owner,e.target].includes(userLid)) return send("Somente as partes do divórcio podem aceitar o acordo."); e.accept.add(userLid); if(e.accept.size===2) { group.event=null; group.guests.clear(); clearTimeout(e.timer); return send("🤝 Acordo fechado: cada parte fica com metade da playlist imaginária!"); } return send("Aguardando a outra parte aceitar."); }
  }
  async function conclude(e) {
    if(group.event!==e) return;
    group.event=null; group.guests.clear(); clearTimeout(e.timer);
    if(e.mode==="leilaohumano") {
      if(!e.bidder) return notify("🔨 Leilão encerrado sem lances.");
      const a=account(group,e.bidder);
      if(e.bidder!==OWNER_LID && a.balance<e.bid) return notify("Leilão cancelado: saldo insuficiente.");
      if(e.bidder!==OWNER_LID) a.balance-=e.bid; a.items.push(e.character); persist();
      return notify(`🔨 VENDIDO! ${tag(e.bidder)} ganhou ${e.character} por ${e.bid} moedas.`);
    }
    const counts=[1,2,3].map(v=>[...e.votes.values()].filter(x=>x===v).length);
    const max=Math.max(...counts); const winners=counts.map((n,i)=>n===max?i:-1).filter(i=>i>=0);
    if(!max) return notify("Evento encerrado sem votos.");
    if(e.mode==="presidio" && winners.length===1 && winners[0]===0) { account(group,e.target).jail=Date.now()+300000; persist(); }
    if (group.members.has(e.target)) award(group,e.target);
    return notify(frame("VEREDITO", `${winners.length===1?e.options[winners[0]]:"Empate: o júri entrou em colapso."}\nVotos: ${counts.join(" / ")}`));
  }
  if (mode === "caos") {
    const action = (words[0] || "").toLowerCase();
    if (action === "entrar") { group.blocked.delete(userLid); group.record.blocked = [...group.blocked]; group.members.add(userLid); account(group, userLid); group.record.members = [...group.members]; persist(); return send("Você entrou no caos! Para sair: " + cmd("sair")); }
    if (action === "sair" || action === "bloquear") { group.guests.delete(userLid); group.blocked.add(userLid); group.record.blocked = [...group.blocked]; group.members.delete(userLid); if (group.wallets[userLid]) group.wallets[userLid].jail = 0; group.record.members = [...group.members]; persist(); if (group.event?.target === userLid || group.event?.owner === userLid || group.event?.bidder === userLid) { clearTimeout(group.event.timer); group.event = null; } else group.event?.votes.delete(userLid); return send("Você saiu do caos."); }
    if (action === "votar") {
      const event = group.event;
      if (!event || event.mode === "leilaohumano" || !eligible(userLid) && !isOwner) return send("Não há votação disponível para você.");
      const vote = Number(words[1]);
      if (![1, 2, 3].includes(vote) || event.votes.has(userLid)) return send("Voto inválido ou já registrado.");
      event.votes.set(userLid, vote);
      return send(`🗳️ Voto registrado! Total: ${event.votes.size}`);
    }
    if (action === "resultado") {
      const event = group.event;
      if (!event || (!isOwner && event.owner !== userLid)) return send("Somente o criador pode encerrar a votação ativa.");
      return conclude(event);
    }
    if (action === "cancelar") { if (!group.event || (!isOwner && group.event.owner !== userLid)) return send("Somente o criador pode cancelar."); clearTimeout(group.event.timer); group.event = null; group.guests.clear(); return send("Evento cancelado."); }
    return send(frame("MENU DO CAOS", `🆕 SOCIAL RPG: ${["perfilrpg","black","banco","depositar 100","sacar 100","emprestimo 100","quitar","investir 100","empresa","imoveis","caixa","imunidade","missao","faccao Nome","procurados","capturar @usuario","duelo @usuario","casar @usuario","aceitar","resgatar"].map(cmd).join(" | ")}\n\n🎭 ${cmd("entrar")} — participar\n🚪 ${cmd("sair")} — sair\n\n${Object.keys(data).concat(Object.keys(events), "reputacao").map(k => `${PREFIX}caos${k}`).join("\n")}\n\n${cmd("votar 1")} / 2 / 3\n${cmd("resultado")} — encerrar evento\n\n💰 ECONOMIA\n${economy.map(x=>cmd(x)).join("\n")}${isOwner ? "\n\nOWNER MODE\n" + cmd("soltar @usuario") + " — liberar prisão virtual\n" + PREFIX + "caospresidio @usuario — prisão direta" : ""}`));
  }
  if (!isOwner && !instant && !eligible(userLid)) return send(`Entre primeiro: ${cmd("entrar")}`);
  if (mode === "reputacao") {
    const points = group.points.get(userLid) || 0;
    return send(frame("REPUTAÇÃO", `${tag(userLid)}\n⭐ Pontos: ${points}\n🏅 ${rank(points)}`), [userLid]);
  }
  const context = webMessage?.message?.extendedTextMessage?.contextInfo;
  const mentioned = context?.mentionedJid?.[0];
  const digits = words[0]?.match(/^@?(\d+)$/)?.[1];
  let target = mentioned || (digits ? [...group.members].find(id => id.split("@")[0] === digits) : userLid);
  if (mentioned) {
    const metadata = await socket.groupMetadata(remoteJid);
    const participant = metadata.participants.find(p => [p.id, p.lid, p.phoneNumber].includes(mentioned));
    if (!participant) return send("Marque um participante deste grupo.");
    target = participant.lid || participant.id;
  }
  if (!target || group.blocked.has(target)) return send("Este participante não está disponível para brincadeiras.");
  if (isOwner && mentioned && !instant && !group.members.has(target)) {
    group.guests.add(target);
  }
  if (!instant && !eligible(target) && !(isOwner && target === userLid)) return send("Esse participante precisa entrar com " + cmd("entrar"));
  if (isOwner && mode === "presidio" && mentioned) {
    if ((group.wallets[target]?.immune || 0) > Date.now()) return send("Este jogador possui imunidade virtual.");
    if ((group.wallets[target]?.jail || 0) > Date.now()) return send("Este participante já está preso virtualmente.");
    account(group, target).jail = Date.now() + 300000;
    persist();
    return send(frame("PRISÃO VIRTUAL — OWNER", `${tag(target)} recebeu uma pena fictícia de 5 minutos.\nA participação é temporária. Pagar fiança ativa a carteira permanente com saldo inicial de 1.000 moedas, caso ainda não exista.\nMotivo: contrabando de memes vencidos.\n${cmd("fianca")} — pagar 100 moedas\n${cmd("fugir")} — tentar escapar\n${cmd("sair")} — sair da brincadeira.`), [target]);
  }
  if (Date.now() - (group.last.get(userLid) || 0) < 5000) return send("Aguarde cinco segundos entre brincadeiras.");
  group.last.set(userLid, Date.now());
  if (events[mode]) {
    if (group.event) return send("Já existe uma votação ativa neste grupo.");
    const scenarios = {
      cancelado: ["Mandou figurinha no momento errado", "Cancelar o meme", "Perdoar o meme", "Exigir figurinha nova"],
      processar: ["Atraso na entrega de memes", "Multa de três memes", "Arquivar", "Acordo de paz"],
      tribunal: ["Prometeu dormir cedo e ficou online", "Condenar a um cochilo", "Absolver", "Recurso ao tribunal dos memes"],
      casalcaos: ["Casamento de personagens de novela", "Final feliz", "Final dramático", "Segunda temporada"],
      divorcio: ["Disputa pelo controle remoto imaginário", "Dividir o sofá", "Dividir a playlist", "Reconciliação fictícia"],
      leilaohumano: ["Leilão de um personagem fictício", "100 moedas virtuais", "200 moedas virtuais", "300 moedas virtuais"],
      treta: ["Biscoito ou bolacha?", "Biscoito", "Bolacha", "Comer e não discutir"],
      presidio: ["Contrabando de memes vencidos", "Prisão virtual de 5 minutos", "Liberdade", "Serviço comunitário de figurinhas"],
      suborno: ["Negociação com o fiscal fictício de memes", "Pagar 10 moedas imaginárias", "Recusar", "Oferecer um meme"]
    };
    const [reason, ...options] = scenarios[mode];
    if(mode === "divorcio" && target === userLid) return send("Marque outro participante que aceitou entrar no caos.");
    const e = group.event = { mode, owner: userLid, target, options, votes: new Map(), defenses: new Set(), accept: new Set(), bid: 0, until: Date.now() + 120000 };
    e.timer = setTimeout(() => conclude(e).catch(console.error), 120000); e.timer.unref?.();
    if(mode === "leilaohumano") { e.character=pick(["Imperador da Sofrência", "Fiscal de Memes", "CEO das Desculpas"]); return send(frame("LEILÃO COMPETITIVO", `Personagem: ${e.character}\nObjetivo: vencer com o maior lance.\n${cmd("lance 100")} — oferecer 100 moedas\nAumente pelo menos 50 a cada lance.\nO vencedor paga e recebe o personagem no inventário.\nTermina automaticamente em 2 minutos.`)); }
    if(mode === "tribunal") options[0] += " (sentença fictícia)";
    return send(frame(events[mode].toUpperCase(), `${tag(target)}\n📜 ${reason}\n\n${options.map((o,i) => `${i+1}. ${o} — ${cmd("votar " + (i+1))}`).join("\n")}\n\n${cmd("resultado")} para encerrar. Resultado automático em 2 minutos.${mode === "tribunal" ? "\n"+cmd("defesa seu argumento") : mode === "divorcio" ? "\n"+cmd("acordo") : mode === "presidio" ? "\nSe condenado: "+cmd("fianca")+" ou "+cmd("fugir") : ""}`), [target]);
  }
  const [title, ...lines] = data[mode];
  if (group.members.has(target)) award(group, target);
  const percent = randomInt(101);
  const text = frame(title, `👤 ${tag(target)}\n📊 Índice fictício: ${percent}%\n${"█".repeat(Math.round(percent/10))}${"░".repeat(10-Math.round(percent/10))}\n\n${pick(lines)}\n\n🏅 ${rank(group.points.get(target) || 0)}`);
  if (["exposed", "ficha", "gado", "redflag"].includes(mode)) {
    try {
      const { profileImage } = await getProfileImageData(socket, target);
      if (profileImage) return await socket.sendMessage(remoteJid, { image: { url: profileImage }, caption: text, mentions: [target] });
    } catch { /* fallback de texto */ }
  }
  return send(text, [target]);
}

// Integração de recompensas para eventos Beyond.
export function rewardBeyond(jid, id, amount) {
  const group = state(jid);
  if (group.blocked.has(id) || !Number.isSafeInteger(amount) || amount <= 0 || amount > 50000) return false;
  group.members.add(id); group.record.members = [...group.members];
  account(group,id).balance += amount; award(group,id); return true;
}
