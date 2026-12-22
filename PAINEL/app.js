import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,signInWithEmailAndPassword,sendPasswordResetEmail,signOut}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{initializeFirestore,persistentLocalCache,doc,setDoc,deleteDoc,collection,onSnapshot,writeBatch}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{firebaseConfig}from"./firebase-config.js";
let db,auth,parar=[];
const $=id=>document.getElementById(id);
const CAT={P:"Programas e gestão",L:"Laudos e avaliações",C:"CIPA",B:"Brigada e incêndio",T:"Treinamentos",S:"Saúde ocupacional",I:"Inspeções e serviços",M:"Meio ambiente",V:"Vigilância sanitária"};
const AREAS=["Todas","Segurança","Meio ambiente","Vigilância sanitária"];
const areaDe=c=>c===CAT.M?AREAS[2]:c===CAT.V?AREAS[3]:AREAS[1];
let area=AREAS[0];
// id|cat|nome|referência|meses
const BASE=`pgr|P|PGR: inventário de riscos e plano de ação|NR-1 (revisão da avaliação em até 2 anos, ou antes se houver mudança)|24
psi|P|Riscos psicossociais no GRO/PGR|NR-1|24
os|P|Ordens de Serviço de SST|NR-1|
ae|P|Análise Ergonômica (AEP / AET)|NR-17|
pae|P|Plano de Atendimento a Emergências|NR-1 / NBR 15219|12
ppr|P|Programa de Proteção Respiratória|Se houver uso de respiradores|12
pca|P|Programa de Conservação Auditiva|Se houver ruído acima do nível de ação|12
ltcat|L|LTCAT|Previdência; rever quando houver mudança|
ins|L|Laudo de Insalubridade|NR-15|
per|L|Laudo de Periculosidade|NR-16|
ruido|L|Avaliações ambientais quantitativas|NR-9|12
spda|L|Laudo de SPDA e aterramento|NBR 5419|12
ele|L|Laudo das instalações elétricas e prontuário|NR-10|
vaso|L|Inspeção de vasos de pressão / caldeiras|NR-13 (prazo pela categoria)|
maq|L|Apreciação de risco de máquinas|NR-12|
man|C|Mandato da CIPA|NR-5|12
ele5|C|Processo eleitoral da próxima gestão|NR-5 (convocar 60 dias antes do fim do mandato)|12
tcipa|C|Treinamento dos cipeiros|NR-5|12
reu|C|Reunião ordinária da CIPA|NR-5|1
sipat|C|SIPAT|NR-5|12
map|C|Mapa de riscos|NR-5|12
avcb|B|Licença do Corpo de Bombeiros|CBMPA: informe a validade do documento|
brig|B|Treinamento da Brigada de Incêndio|NBR 14276 / norma do CBM|12
sim|B|Simulado de abandono|NR-23 / NBR 15219|12
ext|B|Extintores: manutenção anual|NBR 12962|12
exti|B|Extintores: inspeção visual|Rotina interna|1
hid|B|Mangueiras de hidrante: teste|NBR 12779|12
alm|B|Alarme e iluminação de emergência|Teste periódico|1
int|T|Integração de segurança (colaboradores e terceiros)|Regra interna|6
nr6|T|Uso, guarda e conservação de EPI|NR-6|
nr10|T|NR-10: reciclagem|NR-10|24
nr11|T|Operador de empilhadeira|NR-11|12
nr12|T|Operação segura de máquinas|NR-12|
nr20|T|Inflamáveis e combustíveis|NR-20 (prazo pelo nível)|
nr33|T|Espaço confinado|NR-33|12
nr35|T|Trabalho em altura|NR-35|24
ps|T|Primeiros socorros|NR-7 / regra interna|12
pcm|S|PCMSO: relatório analítico|NR-7|12
aso|S|Exames periódicos (ASO)|NR-7: conforme PCMSO|12
epi|I|Fichas de entrega de EPI e validade dos CAs|NR-6|1
insp|I|Inspeção de rotina de segurança|Regra interna|1
cx|V|Limpeza e higienização de reservatórios|RDC 173/2006: frequência definida no POP e no monitoramento|6
prag|V|Controle integrado de vetores e pragas|RDC 173/2006 / RDC 275/2002|1
lsan|V|Licença sanitária|Vigilância Sanitária: informe a validade do documento|12
rt|V|Responsável técnico (ART / certidão do conselho)|Conselho profissional: informe a validade|12
mbp|V|Manual de Boas Práticas de Fabricação|RDC 173/2006 (revisão anual sugerida)|12
pop|V|POPs sanitários e registros|RDC 173/2006 (revisão anual sugerida)|12
cap|V|Capacitação dos manipuladores em boas práticas|RDC 173/2006 (prazo sugerido)|12
asom|V|Controle de saúde dos manipuladores (ASO)|PCMSO / boas práticas|12
asem|V|Análises semanais: microbiológicas e físico-químicas|Portaria DNPM 374/2009 (conferir alterações da ANM)|7d
acomp|V|Análise completa da água em laboratório oficial|LAMIN / exigência da ANM: informe o prazo|
poco|V|Manutenção preventiva anual do poço/captação|Portaria DNPM 374/2009|12
vas|V|Validade dos garrafões retornáveis|Descartar vencidos ou sem certificação|1
calib|V|Calibração de instrumentos (pH, condutividade etc.)|Plano interno|12
rec|V|Plano de recolhimento (recall) e rastreabilidade: teste|Anvisa (prazo sugerido)|12
rot|V|Rótulos aprovados e atualizados|ANM / Anvisa|
ral|M|Relatório Anual de Lavra (RAL)|ANM: conferir a data limite do ano|12
lo|M|Licença de Operação|SEMAS-PA ou órgão municipal: informe a validade|
cond|M|Condicionantes da licença ambiental|Acompanhamento mensal|1
outg|M|Outorga de uso de água (poços que não são de água mineral)|SEMAS-PA: informe a validade|
pgrs|M|Plano de Gerenciamento de Resíduos (PGRS)|Lei 12.305/2010|12
mtr|M|Manifestos de resíduos (MTR) e certificados de destinação|SINIR / órgão estadual|1
inv|M|Inventário anual de resíduos|SINIR: até 31/03|12
ctf|M|Cadastro Técnico Federal e certificado de regularidade|IBAMA: informe a validade|3
rapp|M|RAPP|IBAMA: de 01/02 a 31/03|12
tcfa|M|TCFA|IBAMA: taxa trimestral|3
efl|M|Análise de efluentes|Conforme condicionantes da licença|6
lrev|M|Logística reversa de embalagens|Lei 12.305/2010: comprovação anual|12`.split("\n").map(l=>{const[id,c,n,r,m]=l.split("|");return{id,c:CAT[c],n,r,m:m&&!m.endsWith("d")?+m:null,dd:m.endsWith("d")?parseInt(m):null}});

const ST={v:["Vencido","--bad"],a:["A vencer","--warn"],e:["Em dia","--ok"],s:["Sem data","--none"],f:["Feito, sem prazo","--ok"],n:["Não se aplica","--none"]};
function baixar(filename,data){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"text/plain;charset=utf-8"}));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const dl={save:async({filename,data})=>baixar(filename,data)};
let saved={},filtro="",cur=null,baixa=false,ready=false;
const items=()=>{const m=new Map(BASE.map(i=>[i.id,{...i}]));for(const[k,v]of Object.entries(saved)){const x={...(m.get(k)||{id:k}),...v};if((k==="cx"||k==="prag")&&x.c===CAT.I)x.c=CAT.V;m.set(k,x)}return[...m.values()].filter(i=>!i.del&&i.n)};
const hoje=()=>{const t=new Date;return new Date(t.getTime()-t.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function venc(i){if(i.v)return i.v;if(!i.d)return"";if(!i.m){if(!i.dd)return"";return new Date(Date.parse(i.d)+i.dd*864e5).toISOString().slice(0,10)}const[y,mo,d]=i.d.split("-").map(Number);const last=new Date(Date.UTC(y,mo-1+ +i.m+1,0)).getUTCDate();return new Date(Date.UTC(y,mo-1+ +i.m,Math.min(d,last))).toISOString().slice(0,10)}
const dias=s=>Math.round((Date.parse(s)-Date.parse(hoje()))/864e5);
function status(i){if(i.na)return"n";const v=venc(i);if(!v)return i.d?"f":"s";const n=dias(v);return n<0?"v":n<=janela(i)?"a":"e"}
function janela(i){const p=i.m?i.m*30:i.dd;return !i.v&&p?Math.min(60,Math.round(p/4)):60}
const br=s=>s?s.split("-").reverse().join("/"):"";
function el(t,txt,cls){const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function render(){
 const todos=items(),all=todos.filter(i=>area===AREAS[0]||areaDe(i.c)===area),ct={};
 abas();$("areas").replaceChildren(...AREAS.map(a=>{const b=el("button",a,a===area?"p":"");b.setAttribute("aria-pressed",a===area);b.onclick=()=>{area=a;filtro="";$("cat").value="";render()};return b}));all.forEach(i=>{const s=status(i);ct[s]=(ct[s]||0)+1});
 $("tiles").replaceChildren(...["v","a","e","s"].map(k=>{const b=el("button","","tile");b.style.setProperty("--c",`var(${ST[k][1]})`);b.setAttribute("aria-pressed",filtro===k);b.append(el("b",String(ct[k]||0)),ST[k][0]);b.onclick=()=>{filtro=filtro===k?"":k;render()};return b}));
 const cats=[...new Set(all.map(i=>i.c))],sel=$("cat").value;
 $("cat").replaceChildren(new Option("Todas as categorias",""),...cats.map(c=>new Option(c)));$("cat").value=cats.includes(sel)?sel:"";
 $("cats").replaceChildren(...[...new Set(todos.map(i=>i.c))].map(c=>new Option(c)));
 const q=$("q").value.toLowerCase(),ord={v:0,a:1,s:2,e:3,f:4,n:5},out=[];
 for(const c of cats){if($("cat").value&&c!==$("cat").value)continue;
  const l=all.filter(i=>i.c===c&&(!filtro||status(i)===filtro)&&(i.n+" "+(i.r||"")).toLowerCase().includes(q)).sort((a,b)=>ord[status(a)]-ord[status(b)]||venc(a).localeCompare(venc(b)));
  if(!l.length)continue;out.push(el("h2",c));
  for(const i of l){const s=status(i),v=venc(i),row=el("div","","item"),t=el("div"),p=el("span",ST[s][0],"st");
   t.append(el("b",i.n),el("small",[i.r,i.m?`a cada ${i.m} ${i.m==1?"mês":"meses"}`:i.dd?`a cada ${i.dd} dias`:""].filter(Boolean).join(" · ")));
   const info=[i.d&&"Feito em "+br(i.d),v&&`vence ${br(v)} (${dias(v)<0?"há "+-dias(v):"em "+dias(v)} dias)`,i.resp&&"Resp.: "+i.resp,i.o].filter(Boolean).join(" · ");if(info)t.append(el("small",info));
   p.style.setProperty("--c",`var(${ST[s][1]})`);
   const a=el("button","Dar baixa","p"),e=el("button","Editar");a.onclick=()=>abrir(i,true);e.onclick=()=>abrir(i,false);a.disabled=e.disabled=!ready;
   row.append(t,p,a,e);out.push(row)}}
 if(!out.length)out.push(el("p","Nenhum item neste filtro."));
 $("list").replaceChildren(...out);$("novo").disabled=!ready;
}
function abrir(i,b){cur=i;baixa=b;$("dt").textContent=!i?"Novo item":b?"Dar baixa: "+i.n:"Editar item";$("full").hidden=b;$("del").hidden=b||!i;$("del").textContent="Excluir";
 const x=i||{c:area===AREAS[2]?CAT.M:area===AREAS[3]?CAT.V:""};for(const k of["n","c","r","m","resp","o"])$(k).value=x[k]??"";$("na").value=x.na?"1":"";
 $("d").value=b?hoje():x.d||"";$("v").value=b?"":x.v||"";$("d").required=b;
 $("hist").textContent=x.h?.length?"Baixas anteriores:\n"+x.h.map(h=>br(h.d)+(h.o?" · "+h.o:"")).join("\n"):"";$("dlg").showModal()}
function aviso(t){$("msg").textContent=t;$("msg").hidden=!t}
function falhou(){aviso("O Firebase recusou a gravação. Confira as regras e o seu login.")}
function gravar(id,data){saved[id]=data;render();setDoc(doc(db,"itens",id),data).catch(falhou)}
$("f").onsubmit=ev=>{ev.preventDefault();const i=cur||{id:"u"+Date.now().toString(36)};const{id,...old}=i;let n;
 if(baixa){n={...old,d:$("d").value,v:$("v").value,o:$("o").value,na:false,h:(old.d?[{d:old.d,o:old.o||""},...(old.h||[])]:old.h||[]).slice(0,20)}}
 else n={...old,n:$("n").value,c:$("c").value,r:$("r").value,m:$("m").value?+$("m").value:null,resp:$("resp").value,na:!!$("na").value,d:$("d").value,v:$("v").value,o:$("o").value};
 $("dlg").close();gravar(id,n)};
$("x").onclick=()=>$("dlg").close();
$("del").onclick=()=>{if($("del").textContent==="Excluir"){$("del").textContent="Confirmar exclusão";return}$("dlg").close();gravar(cur.id,{del:true})};
$("novo").onclick=()=>abrir(null,false);
$("q").oninput=$("cat").onchange=render;
$("emp").onchange=()=>{setDoc(doc(db,"config","empresa"),{nome:$("emp").value}).catch(falhou)};
$("csv").onclick=async()=>{const q=s=>{s=String(s??"");if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[["Área","Categoria","Item","Referência","Status","Realizado","Vencimento","Responsável","Observação"],...items().map(i=>[areaDe(i.c),i.c,i.n,i.r,ST[status(i)][0],br(i.d),br(venc(i)),i.resp,i.o])];
 try{await dl.save({filename:"controle-sst.csv",data:"\ufeff"+rows.map(r=>r.map(q).join(";")).join("\r\n")})}catch(e){}};
let epis={},aba="docs",efiltro="",ecur=null,entrada=true,eready=false;
const minimo=e=>Math.ceil((e.ped||0)/10),maximo=e=>e.max??((e.ped||0)+minimo(e));
function sit(e){const o=[];for(const[dt,n]of[[e.vca,"CA"],[e.vp,"Produto"]]){if(!dt)continue;const d=dias(dt);if(d<0)o.push(["venc",n+" vencido","--bad"]);else if(d<=60)o.push(["av",n+" a vencer","--warn"])}
 if(e.q<=minimo(e))o.push(["rep","Repor estoque","--bad"]);else if(e.q>maximo(e))o.push(["acima","Acima do máximo","--warn"]);
 if(!e.ca||!e.vca)o.push(["inc","CA incompleto","--none"]);return o.length?o:[["ok","Em dia","--ok"]]}
function abas(){const seg=area===AREAS[1];$("sub").hidden=!seg;const ep=seg&&aba==="epi";$("docs").style.display=ep?"none":"flex";$("epi").style.display=ep?"flex":"none";$("epi").hidden=!ep;
 $("sub").replaceChildren(...[["docs","Documentos e rotinas"],["epi","EPI"]].map(([k,t])=>{const b=el("button",t,aba===k?"p":"");b.setAttribute("aria-pressed",aba===k);b.onclick=()=>{aba=k;render()};return b}));erender()}
function erender(){const all=Object.entries(epis).map(([id,e])=>({id,...e}));
 $("etiles").replaceChildren(...[["venc","Vencido (CA/produto)","--bad"],["av","A vencer (60 dias)","--warn"],["rep","Repor estoque","--bad"],["ok","Em dia","--ok"]].map(([k,t,c])=>{const b=el("button","","tile");b.style.setProperty("--c",`var(${c})`);b.setAttribute("aria-pressed",efiltro===k);b.append(el("b",String(all.filter(e=>sit(e).some(x=>x[0]===k)).length)),t);b.onclick=()=>{efiltro=efiltro===k?"":k;erender()};return b}));
 const q=$("eq").value.toLowerCase();
 const l=all.filter(e=>(!efiltro||sit(e).some(x=>x[0]===efiltro))&&(e.n+" "+e.ca+" "+e.t).toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n));
 $("elist").replaceChildren(...l.map(e=>{const row=el("div","","item"),t=el("div");
  t.append(el("b",e.n+(e.tam?" · "+e.tam:"")),el("small",[e.t,e.fab,e.ca&&"CA "+e.ca,e.vca&&"CA até "+br(e.vca),e.vp&&"produto até "+br(e.vp)].filter(Boolean).join(" · ")),el("small",`Estoque ${e.q} · mín. ${minimo(e)} · máx. ${maximo(e)}`+(e.q<=minimo(e)?` · comprar ${Math.max(maximo(e)-e.q,0)}`:"")));
  row.append(t,...sit(e).map(x=>{const p=el("span",x[1],"st");p.style.setProperty("--c",`var(${x[2]})`);return p}));
  for(const[txt,fn,cls]of[["Entrada",()=>mover(e,true),"p"],["Saída",()=>mover(e,false),""],["Editar",()=>eabrir(e),""]]){const b=el("button",txt,cls);b.onclick=fn;b.disabled=!eready;row.append(b)}return row}));
 if(!l.length)$("elist").append(el("p",all.length?"Nenhum EPI neste filtro.":"Nenhum EPI cadastrado. Toque em + Novo EPI para incluir o primeiro."));$("enovo").disabled=!eready}
const EK=["n","t","tam","fab","ca","vca","vp"];
function eabrir(e){ecur=e;$("et").textContent=e?"Editar EPI":"Novo EPI";for(const k of EK)$("e_"+k).value=e?.[k]||"";for(const k of["q","ped","max"])$("e_"+k).value=e?.[k]??"";$("edel").hidden=!e;$("edel").textContent="Excluir";$("edlg").showModal()}
function mover(e,en){ecur=e;entrada=en;$("mt").textContent=(en?"Entrada: ":"Saída: ")+e.n;$("m_q").value="";$("m_q").max=en?"":e.q;$("m_d").value=hoje();$("m_o").value="";$("m_c").value="1";$("m_cl").hidden=!en;
 $("mh").textContent=e.h?.length?"Últimos movimentos:\n"+e.h.slice(0,8).map(h=>`${br(h.d)} · ${h.q>0?"+":""}${h.q}${h.o?" · "+h.o:""}`).join("\n"):"";$("mdlg").showModal()}
function egravar(id,data){if(data)epis[id]=data;else delete epis[id];erender();
 (data?setDoc(doc(db,"epi",id),data):deleteDoc(doc(db,"epi",id))).catch(falhou)}
$("ef").onsubmit=ev=>{ev.preventDefault();const{id,...old}=ecur||{id:"e"+Date.now().toString(36)},n={...old};for(const k of EK)n[k]=$("e_"+k).value.trim();n.q=+$("e_q").value;n.ped=+$("e_ped").value;n.max=$("e_max").value===""?null:+$("e_max").value;$("edlg").close();egravar(id,n)};
$("mf").onsubmit=ev=>{ev.preventDefault();const{id,...n}=ecur,q=+$("m_q").value;n.q+=entrada?q:-q;if(entrada&&$("m_c").value)n.ped=q;n.h=[{d:$("m_d").value,q:entrada?q:-q,o:$("m_o").value},...(n.h||[])].slice(0,50);$("mdlg").close();egravar(id,n)};
$("ex").onclick=()=>$("edlg").close();$("mx").onclick=()=>$("mdlg").close();
$("edel").onclick=()=>{if($("edel").textContent==="Excluir"){$("edel").textContent="Confirmar exclusão";return}$("edlg").close();egravar(ecur.id,null)};
$("enovo").onclick=()=>eabrir(null);$("eq").oninput=erender;
$("ecsv").onclick=async()=>{const q=s=>{s=String(s??"");if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[["EPI","Proteção","Tamanho","Fabricante","CA","Validade CA","Validade produto","Estoque","Mínimo","Máximo","Último pedido","Situação"],...Object.values(epis).map(e=>[e.n,e.t,e.tam,e.fab,e.ca,br(e.vca),br(e.vp),e.q,minimo(e),maximo(e),e.ped,sit(e).map(x=>x[1]).join(", ")])];
 try{await dl.save({filename:"controle-epi.csv",data:"\ufeff"+rows.map(r=>r.map(q).join(";")).join("\r\n")})}catch(x){}};
render();

/* ---------- backup e restauração ---------- */
$("bkp").onclick=()=>baixar(`backup-painel-${hoje()}.json`,JSON.stringify({versao:1,data:new Date().toISOString(),itens:saved,epi:epis,config:{empresa:{nome:$("emp").value}}},null,1));
$("rest").onclick=()=>$("arq").click();
$("arq").onchange=async()=>{const f=$("arq").files[0];$("arq").value="";if(!f)return;
 try{const b=JSON.parse(await f.text());if(b.versao!==1||!b.itens||!b.epi)throw 0;
  const l=[...Object.entries(b.itens).map(x=>["itens",...x]),...Object.entries(b.epi).map(x=>["epi",...x])];
  if(b.config?.empresa?.nome)l.push(["config","empresa",b.config.empresa]);
  $("rtxt").textContent=`Backup de ${br(String(b.data).slice(0,10))}: ${l.length} registros. Os registros com o mesmo código serão substituídos; os demais continuam.`;
  $("rok").onclick=async()=>{$("rdlg").close();try{for(let i=0;i<l.length;i+=400){const w=writeBatch(db);l.slice(i,i+400).forEach(([c,id,d])=>w.set(doc(db,c,id),d));await w.commit()}aviso("Backup restaurado.")}catch(e){falhou()}};
  $("rdlg").showModal()}catch(e){aviso("Este arquivo não é um backup válido do painel.")}};
$("rx").onclick=()=>$("rdlg").close();

/* ---------- login ---------- */
function tela(logado){$("login").hidden=logado;$("app").hidden=!logado}
if(firebaseConfig.apiKey.startsWith("COLE")){$("lmsg").textContent="Falta preencher o arquivo firebase-config.js. Veja o LEIA-ME.";$("entrar").disabled=$("esqueci").disabled=true}
else{
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=initializeFirestore(app,{localCache:persistentLocalCache()});
 $("lf").onsubmit=async e=>{e.preventDefault();$("lmsg").textContent="Entrando...";try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("senha").value);$("senha").value="";$("lmsg").textContent=""}catch(x){$("lmsg").textContent=x.code==="auth/network-request-failed"?"Sem internet para entrar.":"E-mail ou senha incorretos."}};
 $("esqueci").onclick=async()=>{const m=$("email").value.trim();if(!m){$("lmsg").textContent="Digite o e-mail primeiro.";return}try{await sendPasswordResetEmail(auth,m);$("lmsg").textContent="Se o e-mail estiver cadastrado, o link de redefinição chegará em instantes."}catch(x){$("lmsg").textContent="Não foi possível enviar o link."}};
 $("sair").onclick=()=>signOut(auth);
 onAuthStateChanged(auth,u=>{parar.forEach(f=>f());parar=[];saved={};epis={};ready=eready=false;$("emp").value="";aviso("");
  document.querySelectorAll("dialog[open]").forEach(d=>d.close());tela(!!u);render();if(!u)return;
  const erro=()=>aviso("Sem permissão para ler os dados. Confira se as regras têm o mesmo e-mail do seu login.");
  const ler=(c,fn)=>parar.push(onSnapshot(collection(db,c),{includeMetadataChanges:true},s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());fn(o,!s.metadata.fromCache||!s.empty||!navigator.onLine)},erro));
  ler("itens",(o,ok)=>{saved=o;ready=ok;render()});
  ler("epi",(o,ok)=>{epis=o;eready=ok;erender()});
  ler("config",o=>{if(document.activeElement!==$("emp"))$("emp").value=o.empresa?.nome||""});
 });
}
if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js");
