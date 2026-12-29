// Centro 5S de teste. Entregas no ambiente de teste.
let nucleo5sCurrentUnit='', access5=null, stamp5=0, owner5='';
const by5=id=>document.getElementById(id);
const unit5=()=>nucleoPersonUnits(getSession()).filter(u=>['matriz','filial'].includes(u));
const nucleo5sUnitLabel=u=>u==='filial'?'Filial':'Matriz';
const month5=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}).slice(0,7);
function valid5(){return !!owner5&&owner5===getSession()?.authToken&&unit5().includes(nucleo5sCurrentUnit)}
async function nucleo5sBackend(acao,params={}){
 if(!valid5())throw Error('Reabra o Centro 5S.');
 const seq=stamp5,unit=nucleo5sCurrentUnit;
 const data=await portalJsonp({...params,acao,unit},90000);
 if(seq!==stamp5||!valid5()||data?.unit!==unit||!data?.sucesso)throw Error(data?.erro||'A consulta não foi confirmada para esta unidade.');
 return data;
}
function nucleo5sSectorOptions(schedule=false){
 return unique268(access5.resultSectors.concat(schedule?access5.auditSectors:[])).map(x=>'<option>'+escapeHtml(x)+'</option>').join('');
}
function showAudit5S(){
 const s=getSession();if(!s?.authToken)return;
 view('audit5sView');setNav('audit5s');
 const units=unit5();
 return nucleoOpen5SUnit(units.includes(explicitPortalUnit(s.unit))?explicitPortalUnit(s.unit):units[0]);
}
async function nucleoOpen5SUnit(unit){
 if(!leave274())return;
 const host=by5('audit5sPanel'),cards=by5('audit5sHubCards'),seq=++stamp5;
 cards.style.display='none';access5=null;owner5=getSession()?.authToken;
 nucleo5sCurrentUnit=unit;
 if(!valid5()){host.textContent='Unidade sem acesso.';return}
 for(const u of ['matriz','filial']){
  const btn=by5(u==='matriz'?'audit5sMatrizBtn':'audit5sFilialBtn');
  btn.hidden=!unit5().includes(u);btn.className=u===unit?'btn primary':'btn secondary';
 }
 host.textContent='Conferindo escala e permissões…';
 try{
  const a=await nucleo5sBackend('nucleo_5s_access',{month:month5()});
  if(seq!==stamp5)return;
  access5=a;
  if(!a.canAudit&&!a.canSeeAllResults&&!a.resultSectors.length){host.textContent='Nenhum setor ou escala disponível nesta unidade.';return}
  cards.style.display='flex';
  for(const b of cards.querySelectorAll('button')){
   const kind=b.getAttribute('onclick').split("'")[1];
   if(kind==='home'){b.style.display='';continue}
   if(kind==='reviews'){b.style.display=a.canSeeAllResults&&a.unit==='matriz'?'':'none';continue}
   if(kind==='trial'){b.style.display=a.trial294?'':'none';continue}
   if(kind==='rules'){b.style.display=a.isAdmin?'':'none';continue}
   b.style.display=(kind==='audit'?!a.canAudit:kind!=='tutorial'&&!(kind==='schedule'&&a.canAudit)&&!a.canSeeAllResults&&!a.resultSectors.length)?'none':'';
  }
  nucleo5sShowPanel('home');
 }catch(e){if(seq===stamp5)host.textContent='Falha ao abrir o Centro 5S. '+e.message}
}
let pending274=null;
function leave274(){
 stopCamera276?.();
 if(pending274?.()&&!confirm('Sair sem salvar as alterações ou publicar a sugestão?'))return false;
 pending274=null;return true;
}
function nucleo5sShowPanel(kind,chosen281){
 if(!leave274())return;
 if(!access5||!valid5())return showAudit5S();
 ++stamp5;
 const h=by5('audit5sPanel'),a=access5;
 h.replaceChildren();
 for(const b of by5('audit5sHubCards').querySelectorAll('button'))b.setAttribute?.('aria-current',b.getAttribute('onclick').split("'")[1]===kind?'page':'false');
 if(kind==='home'){
  return dashboard279(h,a).catch(err=>{if(h.querySelector?.('#dash279'))h.textContent='Não foi possível montar a visão geral. Selecione Visão geral para tentar novamente.'});
 }else if(kind==='reviews'&&a.canSeeAllResults&&a.unit==='matriz'){return queue308(h,a.unit)
 }else if(kind==='rules'&&a.isAdmin){return rules274(h,month5())
 }else if(kind==='tutorial'){
  h.innerHTML='<h3>Como testar a auditoria</h3><p>Escolha o setor da escala deste mês. Avalie cada item de 0 a 3 e anote o que observou. Na entrevista, registre a pergunta e a resposta sem dados pessoais.</p><p>O rascunho fica neste navegador. O envio registra a nota e as fotos no teste. As ações incluídas no ensaio ficam separadas das entregas. Em Testar envio, o resumo por e-mail é exclusivo da conta de teste.</p>';
 }else if(kind==='trial'&&a.trial294){
  if(!a.pdf310){h.textContent='Atualize a implantação do Apps Script de teste para V310 antes de enviar os PDFs.';return}
  if(a.unit==='matriz'&&!a.sectors297?.length){h.textContent='Atualize o Apps Script de teste para a versão 300 e reabra o 5S.';return}
  return check5(h,{...a,trial:true,canSubmit293:true,month:month5(),auditSectors:a.sectors297||['Ensaio SGQ']});
 }else if(kind==='audit'){
  if(a.canAudit&&a.month===month5())return open281(h,a,chosen281);else h.textContent='Confira a escala do mês atual.';
 }else if(a.canSeeAllResults||a.resultSectors.length||(kind==='schedule'&&a.canAudit)){
  const render={schedule:nucleo5sRenderSchedule,actions:nucleo5sRenderActions,history:nucleo5sRenderHistory,cycle:nucleo5sRenderCycle}[kind];
  if(render)render(h);
 }
}
let dbPhotos276,stopCamera276;
function photosDB276(){
 if(!dbPhotos276)dbPhotos276=new Promise((ok,fail)=>{
  const req=indexedDB.open('nucleo-5s-fotos-teste',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('fotos',{keyPath:'id'}).createIndex('draft','draft');
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();dbPhotos276=null};ok(db)};
  req.onerror=()=>fail(req.error);
 }).catch(err=>{dbPhotos276=null;throw err});
 return dbPhotos276;
}
async function photoStore276(method,value){
 const db=await photosDB276();
 return new Promise((ok,fail)=>{
  const tx=db.transaction('fotos',method==='read'?'readonly':'readwrite'),s=tx.objectStore('fotos');
  const req=method==='read'?s.index('draft').getAll(value):s[method](value);
  tx.oncomplete=()=>ok(req.result);tx.onabort=()=>fail(tx.error);
 });
}
function jpeg276(src,w,h){
 if(!w||!h)throw Error('Imagem indisponível');
 const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(w,h));
 canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(src,0,0,canvas.width,canvas.height);
 const data=canvas.toDataURL('image/jpeg',0.84);
 if(!data.startsWith('data:image/jpeg,'))throw Error('Imagem indisponível');
 return data;
}
async function file276(file){
 if(!file||!file.size||!/^image\//.test(file.type)||file.type==='image/svg+xml')throw Error('Formato inválido');
 const image=new Image(),url=URL.createObjectURL(file);
 try{image.src=url;await image.decode();return jpeg276(image,image.naturalWidth,image.naturalHeight)}
 finally{URL.revokeObjectURL(url)}
}
function camera276(fallback,receive,active,note){
 if(!navigator.mediaDevices?.getUserMedia||!window.HTMLDialogElement){fallback.click();return}
 stopCamera276?.();
 const d=document.createElement('dialog');
 d.style.cssText='width:min(92vw,560px);box-sizing:border-box;border:none;border-radius:16px;padding:16px';
 d.innerHTML='<b>Foto da auditoria</b><video playsinline autoplay muted style="display:block;width:100%;max-height:60vh;background:#17202b;margin:12px 0;border-radius:10px"></video><div class="toolbar"><button type="button" class="btn primary" disabled>Capturar</button><button type="button" class="btn secondary">Usar câmera do aparelho</button><button type="button" class="btn secondary">Cancelar</button></div><p role="status">Aguardando a câmera…</p>';
 note.parentElement.appendChild(d);
 const video=d.querySelector('video'),[snap,other,cancel]=d.querySelectorAll('button'),status=d.querySelector('p');
 let stream,closed=false;
 const observer=new MutationObserver(()=>{if(!d.isConnected||!active())close()});
 observer.observe(document.body,{childList:true,subtree:true});
 function close(){
  if(closed)return;closed=true;observer.disconnect();stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;d.remove();
  window.removeEventListener('pagehide',close);document.removeEventListener('visibilitychange',hide);
  if(stopCamera276===close)stopCamera276=null;
 }
 function hide(){if(document.hidden)close()}
 stopCamera276=close;window.addEventListener('pagehide',close);document.addEventListener('visibilitychange',hide);
 d.oncancel=close;cancel.onclick=close;other.onclick=()=>{close();if(active())fallback.click()};
 snap.onclick=()=>{
  try{const data=jpeg276(video,video.videoWidth,video.videoHeight);close();if(active())receive([data])}
  catch{status.textContent='Não foi possível capturar. Tente novamente.'}
 };
 video.onloadeddata=()=>{snap.disabled=false;status.textContent=''};
 d.showModal();
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1600}},audio:false}).then(s=>{
  if(closed||!active()){s.getTracks().forEach(t=>t.stop());close();return}
  stream=s;video.srcObject=s;return video.play();
 }).catch(()=>{status.textContent='Câmera indisponível. Confira a permissão ou use a câmera do aparelho.'});
}
function mountPhotos276(form,draft,active){
 const slots=new Map();
 for(const box of form.querySelectorAll('[data-photo276]')){
  const code=box.dataset.photo276;
  box.innerHTML='<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:8px 0"><button type="button" class="btn secondary">Anexar da galeria</button><button type="button" class="btn secondary">Tirar foto</button><input type="file" accept="image/*" multiple hidden style="display:none"><input type="file" accept="image/*" capture="environment" hidden style="display:none"><small role="status"></small></div><div style="display:flex;flex-wrap:wrap;gap:10px"></div>';
  const [attach,take]=box.querySelectorAll('button'),[files,camera]=box.querySelectorAll('input'),note=box.querySelector('small'),gallery=box.lastElementChild;
  const seen=new Set();
  function show(row){
   if(seen.has(row.id))return;seen.add(row.id);
   const tile=document.createElement('div'),pic=document.createElement('img'),del=document.createElement('button');
   pic.alt='Foto da questão '+code;pic.src=row.data;pic.style.cssText='width:112px;height:86px;object-fit:cover;border-radius:9px;display:block';
   const zoom=document.createElement('button');zoom.type='button';zoom.style.cssText='padding:0;border:none;background:none;cursor:zoom-in';zoom.appendChild(pic);
   zoom.onclick=()=>{
    const d=document.createElement('dialog'),full=pic.cloneNode(),exit=document.createElement('button');
    d.style.cssText='border:none;border-radius:12px;max-width:94vw;padding:12px';full.style.cssText='display:block;max-width:85vw;max-height:75vh';
    exit.type='button';exit.className='btn secondary';exit.textContent='Fechar';exit.onclick=()=>d.close();d.onclose=()=>d.remove();
    d.append(full,exit);box.appendChild(d);d.showModal();
   };
   del.type='button';del.className='btn secondary';del.textContent='Remover';del.style.cssText='display:block;width:100%;font-size:12px';
   del.onclick=async()=>{
    if(!active()||!confirm('Remover esta foto do rascunho?'))return;
    form.busy293=(form.busy293||0)+1;try{await photoStore276('delete',row.id);tile.remove();note.textContent='Foto removida.'}catch{note.textContent='Falha ao remover a foto.'}finally{form.busy293--}
   };
   tile.append(zoom,del);gallery.appendChild(tile);
  }
  slots.set(code,{show,note});
  async function add(list){
   if(!active()||!list.length)return;
   form.busy293=(form.busy293||0)+1;attach.disabled=take.disabled=true;let errors=0;
   note.textContent='Salvando fotos neste navegador…';
   for(const file of list){
    try{
     const data=typeof file==='string'?file:await file276(file);
     if(!active())break;
     const row={id:crypto.randomUUID(),draft,code,data,at:Date.now()};
     await photoStore276('add',row);if(active())show(row);
    }catch{errors++}
   }
   form.busy293--;attach.disabled=take.disabled=false;
   note.textContent=errors?errors+' foto(s) não salvas. Confira o formato e o espaço do navegador.':'Fotos salvas neste navegador.';
  }
  attach.onclick=()=>files.click();take.onclick=()=>camera276(camera,add,active,note);
  for(const input of [files,camera])input.onchange=()=>{const list=Array.from(input.files);input.value='';add(list)};
 }
 photoStore276('read',draft).then(rows=>{
  if(active())for(const r of rows.sort((x,y)=>x.at-y.at))slots.get(r.code)?.show(r);
 }).catch(()=>{if(active())for(const s of slots.values())s.note.textContent='Não foi possível recuperar as fotos locais.'});
}

function key281(u,a,sector){
 return (a.trial?'ensaio294:':'teste-5s-v1:')+JSON.stringify([u.personId||u.email||u.name,u.sector,a.unit,a.month,sector]);
}
async function draft281(key){
 try{if(Object.values(JSON.parse(localStorage.getItem(key)||'{}')).some(v=>String(v??'').trim()))return true}catch{}
 try{return (await photoStore276('read',key)).length>0}catch{return false}
}
async function open281(h,a,chosen){
 const seq=stamp5;
 h.textContent='Conferindo entregas da equipe…';
 try{
  const data=await nucleo5sBackend('nucleo_5s_schedule',{month:a.month,sector:'',track281:'1'});
  if(seq!==stamp5||!valid5())return;
  const mine=data.access?.auditSectors||[],status=s=>data.deliveries281?.find(r=>same268(r.sector,s))?.done;
  const pending=mine.filter(s=>status(s)===false);
  if(!mine.length){h.textContent='Você não está na escala deste mês.';return}
  if(chosen&&!pending.some(s=>same268(s,chosen))||!pending.length){
   const done=chosen?status(chosen)===true:mine.every(s=>status(s)===true);
   h.textContent=done?(chosen?'Auditoria realizada · '+chosen:'Todas as auditorias da sua escala foram realizadas.'):'Não foi possível confirmar a entrega. Atualize a visão geral e confira a versão do Apps Script de teste.';
   return;
  }
  if(chosen)pending.sort((x,y)=>Number(same268(y,chosen))-Number(same268(x,chosen)));
  check5(h,{...a,canSubmit293:data.canSubmit293,auditSectors:pending});
 }catch(err){if(seq===stamp5)h.textContent='Não foi possível conferir as entregas. Tente novamente.'}
}
const interview296=['Quem é responsável pela qualidade?','Como você participa da qualidade no seu setor?','Quais são os valores da SETA?','Explique um indicador do seu setor.'];
function record296(answers){
 if(answers['nota5.2']==='NA'){delete answers.pergunta296;answers['obs5.2']='';return true}
 const question=answers.pergunta296;
 if(!interview296.includes(question))return false;
 const answer=(answers['obs5.2']||'').trim();
 answers['obs5.2']='Pergunta · '+question+(answer?'\nResposta · '+answer:'');
 delete answers.pergunta296;
 return true;
}
function link300(number,details){
 return `<button type="button" data-open300="${escapeHtml(number)}" data-info300="${escapeHtml(details)}" style="cursor:pointer;color:#06538b;background:white;border:1px solid #b8d2e8;padding:7px 10px;border-radius:7px;font-weight:700;text-decoration:underline" title="Consultar R.O.">${escapeHtml(number)}</button>`;
}
function history300(number,unit){
 if(typeof canConsultRoHistory!=='function'||!canConsultRoHistory())return false;
 const key=v=>String(v).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^RO(IN|EX)0+(?=\d)/,'RO$1');
 const rows=buildRoHistoryRows();
 const entry=rows.find(r=>r.unit===unit&&key(r.number)===key(number));
 if(!entry)return false;
 roHistoryRows=rows;
 openRoHistory(entry.number,entry.unit);
 return !!document.getElementById('roHistoryDialog')?.open;
}
function bind300(box,unit){
 for(const btn of box.querySelectorAll('[data-open300]'))btn.onclick=()=>{
  const number=btn.dataset.open300;
  try{if(history300(number,unit))return}catch{}
  const dialog=document.createElement('dialog');
  dialog.style.cssText='max-width:min(420px,90vw);padding:20px;border:1px solid #ccd9e4;border-radius:12px';
  dialog.innerHTML='<h3>'+escapeHtml(number)+'</h3><p>'+escapeHtml(btn.dataset.info300)+'</p><p>Histórico completo indisponível nesta sessão. Confira a permissão de consulta e a sincronização das R.O.s.</p><button type="button" class="btn primary">Fechar</button>';
  document.body.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.querySelector('button').onclick=()=>dialog.close();dialog.showModal();
 };
}
async function write308(params){
 const requestId=crypto.randomUUID(),token=getSession()?.authToken;
 if(!valid5()||!portalPostForm({...params,acao:'nucleo_5s_save266',requestId}))throw Error('Aguarde a sincronização antes de enviar.');
 for(let i=0;i<15;i++){
  await new Promise(r=>setTimeout(r,1500));
  if(!valid5()||getSession()?.authToken!==token)throw Error('Reabra o 5S.');
  const data=await portalJsonp({acao:'nucleo_5s_receipt266',requestId},30000);
  if(!data?.sucesso)throw Error('Não foi possível confirmar o pedido.');
  if(!data.receipt)continue;
  if(!data.receipt.ok)throw Error(data.receipt.message);
  return data.receipt;
 }
 throw Error('Sem confirmação. Repita com a mesma R.O. para conferir o pedido.');
}
function request308(a,sector,ro,current){
 const d=document.createElement('dialog'),numbers=[...new Set(ro.groups.flatMap(g=>g.records.map(x=>x.number)))];
 d.style.cssText='width:min(92vw,480px);padding:20px;border:1px solid #cbdbe6;border-radius:14px;color:#193449';
 d.innerHTML=`<form style="display:grid;gap:12px"><h3 style="margin:0">Pedir revisão · Item 5.5</h3>
 <b>${a.trial?'Ensaio · ':''}${escapeHtml(sector)} · ${a.month.split('-').reverse().join('/')}</b>
 <div>A R.O. já foi respondida e o sistema ainda mostra uma pendência? Selecione ou digite o número para o SGQ conferir.</div>
 <label>R.O. obrigatória<input required list="ros308" maxlength="25" placeholder="RO-IN-00819 ou RO-EX-00402" style="display:block;width:100%;box-sizing:border-box;padding:10px"></label>
 <datalist id="ros308">${numbers.map(n=>'<option value="'+escapeHtml(n)+'"></option>').join('')}</datalist>
 <label>Observação opcional<textarea style="display:block;width:100%;box-sizing:border-box;padding:10px" rows="3" maxlength="1000" placeholder="Quando e como a resposta foi enviada?"></textarea></label>
 <small>O pedido não muda a nota nem envia a auditoria.</small><output role="status"></output>
 <div><button type="submit" class="btn primary">Enviar pedido</button> <button type="button" class="btn secondary">Cancelar</button></div></form>`;
 document.body.appendChild(d);
 const [send,close]=d.querySelectorAll('button'),out=d.querySelector('output'),input=d.querySelector('input'),memo=d.querySelector('textarea');
 close.onclick=()=>d.close();d.onclose=()=>d.remove();d.oncancel=e=>{if(close.disabled)e.preventDefault()};
 d.querySelector('form').onsubmit=async ev=>{
  ev.preventDefault();
  if(!current()||send.disabled)return;
  if(!/^(?:R\.?O\.?[ _-]*)?(IN|EX)[ _-]*0*[1-9]\d*$/i.test(input.value.trim())){out.textContent='Informe o tipo e o número, por exemplo RO-IN-00819.';input.focus();return}
  send.disabled=close.disabled=input.disabled=memo.disabled=true;out.textContent='Confirmando o pedido…';
  try{
   const r=await write308({mode:'review308',unit:a.unit,month:a.month,sector,trial:a.trial?'1':'0',number:input.value.trim(),reason:memo.value.trim()});
   if(!current()){d.close();return}
   out.textContent=r.number+' · '+(r.closed?'Revisão concluída. '+r.reply:r.duplicate?'Já existe um pedido seu em aberto.':'Pedido registrado para o SGQ.');
   send.hidden=true;close.textContent='Voltar à auditoria';
  }catch(err){out.textContent=err.message;send.disabled=input.disabled=memo.disabled=false}
  finally{close.disabled=false}
 };
 d.showModal();
}
async function queue308(host,unit,month=month5()){
 const seq=stamp5;
 host.innerHTML='<h3>Revisões de R.O.s · Item 5.5</h3><label>Mês <input type="month" value="'+escapeHtml(month)+'"></label> <button class="btn secondary" type="button">Consultar</button><p>Confira a R.O. e corrija o cadastro de origem, se necessário. Concluir a revisão não altera notas já enviadas.</p><section>Consultando pedidos…</section>';
 const box=host.querySelector('section'),input=host.querySelector('input');
 host.querySelector('button').onclick=()=>{if(input.value)queue308(host,unit,input.value)};
 const active=()=>valid5()&&seq===stamp5&&box.isConnected;
 try{
  const data=await nucleo5sBackend('nucleo_5s_access',{reviews308:'1',month});
  if(!active())return;
  if(!Array.isArray(data.rows))throw Error('Confira a implantação V308.');
  const esc=x=>escapeHtml(String(x||''));
  box.innerHTML=data.rows.map((x,i)=>`<article style="border:1px solid #cedee9;border-radius:12px;padding:14px;margin:10px 0;overflow-wrap:anywhere">
   <b>${x.trial?'ENSAIO · ':''}${esc(x.sector)} · ${x.closed?'Concluída':'Pendente'}</b> ${link300(x.number,x.sector)}
   <p>${esc(x.author)} · ${new Date(x.created).toLocaleString('pt-BR')}</p>
   <p>${esc(x.reason||'Resposta não reconhecida pelo sistema.')}</p>
   ${x.closed?'<b>Parecer de '+esc(x.reviewer)+'</b><p>'+esc(x.reply)+'</p>':'<form data-close308="'+i+'"><textarea required maxlength="1000" aria-label="Parecer do SGQ" placeholder="Registre o que foi conferido e a conclusão"></textarea><button class="btn primary" type="submit">Concluir revisão</button> <output role="status"></output></form>'}</article>`).join('')||'Nenhum pedido neste mês.';
  bind300(box,unit);
  for(const form of box.querySelectorAll('[data-close308]'))form.onsubmit=async ev=>{
   ev.preventDefault();
   const item=data.rows[+form.dataset.close308],btn=form.querySelector('button'),out=form.querySelector('output');
   if(!active()||btn.disabled)return;
   btn.disabled=true;out.textContent='Salvando…';
   try{
    await write308({mode:'close308',unit,month,id:item.id,reply:form.querySelector('textarea').value.trim()});
    if(active())queue308(host,unit,month);
   }catch(err){out.textContent=err.message;btn.disabled=false}
  };
 }catch(err){if(active())box.textContent=err.message}
}
function report299(ro,sector=''){
 const room=key268(sector).match(/aquario([123])$/);
 const departments=ro.groups.length>1?`<div style="background:#edf6fc;border:1px solid #c8e2f3;border-radius:10px;padding:12px;margin:10px 0 14px;color:#12486c">
 <strong>${room?'Departamentos do Aquário '+room[1]:'Plotter + Departamento Técnico'}</strong>
 <ul style="display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:8px 0 0;padding:0">${ro.groups.map(g=>`<li style="border-radius:16px;background:white;border:1px solid #c8e2f3;padding:5px 10px;font-size:13px;font-weight:600">${escapeHtml(g.name)}</li>`).join('')}</ul></div>`:'';

 const br=d=>d.split('-').reverse().join('/');
 const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
 const missing=ro.groups.filter(g=>g.note===null).reduce((n,g)=>n+g.records.filter(x=>!x.due).length,0);
 const heading=ro.blocked?`<strong style="color:#973319">Nota pendente · ${missing} R.O. com prazo a conferir</strong><p>A data pendente pode alterar a nota. Após a correção no Núcleo, clique em Atualizar R.O.s.</p>`:`<strong style="color:#075698">Nota automática · ${fmt(ro.note)} de 3</strong>`;
 const row=(r,g)=>`<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:10px;margin:5px 0;border-radius:7px;background:${!r.due?'#ffebe5':r.days?'#fff5de':'#eff6fa'}">
 ${link300(r.number,g.name+' · '+(r.responded?'Respondida':'Sem resposta')+' · '+(r.due?'Vencimento '+br(r.due):'Data não confirmada'))}
 <span>${r.responded?'Respondida · falta apresentar':'Sem resposta'}</span>
 <span>${!r.due?escapeHtml(r.basis||'Sem prazo confirmado'):'Vencimento '+br(r.due)+' · '+(r.days?r.days+(r.days===1?' dia de atraso':' dias de atraso'):'No prazo')}</span>
 ${r.due&&r.basis?'<small>'+escapeHtml(r.basis)+'</small>':''}<b style="margin-left:auto">${!r.due?'Conferir data':r.note+' de 3'}</b></div>`;
 const formula=!ro.blocked&&ro.groups.length>1?'<p style="margin:6px 0">Média dos departamentos · ('+ro.groups.map(g=>fmt(g.note)).join(' + ')+') ÷ '+ro.groups.length+' = <b>'+fmt(ro.note)+'</b></p>':'';
 const sectors=ro.groups.map(g=>{
  const pending=g.records.filter(x=>!x.due),issues=g.records.filter(x=>x.due&&x.days>0),ok=g.records.filter(x=>x.due&&!x.days);
  return `<section style="margin:12px 0;padding:10px;border:1px solid #dbe4ec;border-radius:10px"><strong>${escapeHtml(g.name)} · ${g.note===null?'A conferir':fmt(g.note)+' de 3'}</strong> · ${g.count} em atraso
  ${pending.length&&g.note===0?'<p style="color:#785012">O atraso confirmado já determina nota zero. Os prazos a conferir não alteram a nota.</p>':''}
  ${pending.length?'<details '+(pending.length<=3?'open':'')+'><summary>Prazo a conferir ('+pending.length+') · fora da contagem de atrasos</summary>'+pending.map(r=>row(r,g)).join('')+'</details>':''}
  ${issues.length?'<details '+(issues.length<=3?'open':'')+'><summary>Em atraso ('+issues.length+')</summary>'+issues.map(r=>row(r,g)).join('')+'</details>':''}
  ${ok.length?'<details><summary>No prazo ('+ok.length+')</summary>'+ok.map(r=>row(r,g)).join('')+'</details>':''}
  ${g.presented.length?'<details><summary>Apresentadas ('+g.presented.length+') · 3 de 3</summary>'+g.presented.map(n=>link300(n,g.name+' · Apresentada')).join(' · ')+'</details>':''}
  ${!g.records.length&&!g.presented.length?'<p>Nenhuma R.O. aplicável.</p>':''}</section>`;
 }).join('');
 return departments+heading+formula+'<p style="font-size:12px">O Núcleo recalcula a nota ao enviar. O auditor não pode editá-la.</p>'+sectors+'<small>Consulta de '+br(ro.date)+' · Vale a menor nota por setor. Nos grupos, vale a média dos departamentos.</small>';
}
function message298(err){
 const code=String(err?.message||'');
 const labels={
 '5S-DATA':'Há uma R.O. pendente sem data de triagem ou prazo válido neste setor.',
 '5S-SEM-TRIAGENS':'A base de teste não retornou triagens. Confira a sincronização.',
 '5S-UNIDADE':'Nenhuma triagem foi identificada como Matriz.',
 '5S-MES':'Reabra o 5S para carregar o mês atual.',
 '5S-ESCALA':'A escala está indisponível. Atualize o cronograma.',
 '5S-SETOR':'O setor não está disponível nesta escala ou neste ensaio.',
 '5S-VERSAO':'Atualize a implantação do Apps Script de teste para V307 e reabra o 5S.',
 '5S-CALCULO':'O cálculo não foi concluído. Confira o registro de execução do Apps Script.',
 '5S-FORMATO':'A consulta voltou sem uma nota válida.',
 '5S-TELA':'A nota foi recebida, mas houve um erro ao exibi-la.'
 };
 if(labels[code])return labels[code]+' ('+code+')';
 if(/^5S-(TRIAGENS|PDCAS)(-DADOS|-\d{3})?$/.test(code))return 'Falha ao ler '+(code.includes('PDCAS')?'os PDCAs':'as triagens')+' no Supabase de teste ('+code+').';
 if(/sessão|token/i.test(code))return 'Confira sua sessão e entre novamente no Núcleo.';
 if(/tempo limite|timeout/i.test(code))return 'A consulta demorou demais. Tente atualizar as R.O.s. (5S-TEMPO)';
 return 'Sem confirmação do Apps Script de teste. Confira a conexão e a implantação V307. (5S-API)';
}
function check5(h,a){
 const u=getSession(),seq=stamp5;
 h.innerHTML='<h3>Fazer auditoria · '+nucleo5sUnitLabel(a.unit)+'</h3><p>Ambiente de teste. O rascunho não registra uma entrega. Use dados fictícios. Ao enviar, respostas e fotos ficam também no Supabase de teste. Fotos até 3 MB no total.</p><p>Aguarde a confirmação de cada foto antes de sair. Os dois PDFs serão enviados apenas ao endereço configurado para testes. O setor não será avisado.</p><label>Setor da escala <select></select></label><form style="margin-top:14px"></form>';
 if(a.trial)h.innerHTML='<h3>Ensaio de envio · '+nucleo5sUnitLabel(a.unit)+'</h3><p>Use dados e fotos fictícios. O ensaio fica em uma tabela separada no Supabase de teste e não altera a escala, o histórico nem os indicadores. Fotos até 3 MB no total.</p><p>Ao enviar, o sistema tenta mandar dois PDFs (Avaliação 5S e Plano de Ação 5S) apenas para '+(a.address309?escapeHtml(a.address309):'a conta de teste (endereço indisponível)')+'. O setor não será avisado.</p><label>Setor do ensaio<select></select></label><form></form>';
 const sel=h.querySelector('select'),form=h.querySelector('form');
 a.auditSectors.forEach(s=>sel.add(new Option(a.unit==='matriz'&&key268(s)==='plotter'?'Plotter + Departamento Técnico':label268(s),s)));
 let round276=0;
 function draw(){
  stopCamera276?.();const round=++round276;
  const sector=sel.value;
  if(!valid5()||!a.auditSectors.includes(sector)||seq!==stamp5)return;
  const key=key281(u,a,sector);
  const groups=questions5[a.unit],labels=['Ruim','Regular','Bom','Excelente','Não se aplica'];
  form.className='audit295';
  form.innerHTML=`<style>
  .audit295{max-width:960px;margin-inline:auto}
  .audit295 .sense295{border:1px solid #dbe4ed;background:white;border-radius:15px;margin:16px 0;padding:clamp(10px,2vw,20px)}
  .audit295 .top295{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#064d80;font-size:14px}
  .audit295 .top295 span{background:#eaf4fc;border-radius:18px;padding:6px 11px;white-space:nowrap;font-size:12px;font-weight:600}
  .audit295 .item295{border:1px solid #e0e6ec;border-left:3px solid #c2d6e6;border-radius:10px;margin-top:14px;padding:clamp(10px,2vw,16px);background:#fcfdff}
  .audit295 .item295 p{margin:6px 0 12px;color:#506379;line-height:1.45;font-size:13px}
  .audit295 .rates295{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
  .audit295 .rates295 button{display:flex;align-items:center;justify-content:center;gap:7px;padding:9px 2px;min-height:44px;cursor:pointer;border-radius:9px;border:1px solid #d5dfe8;background:white;font:600 14px system-ui;color:#24394c}
  .audit295 .rates295 button span{background:var(--dot);color:white;border-radius:50%;width:21px;line-height:21px;font-size:12px}
  .audit295 .rates295 button[aria-pressed=true]{border-color:var(--dot);box-shadow:inset 0 0 0 1px var(--dot);background:var(--tint);color:var(--dot)}
  .audit295 .rates295 button[aria-pressed=true]:after{content:'✓'}
  .audit295 .rates295 button:focus-visible{outline:3px solid #197dcc;outline-offset:2px}
  .audit295 .item295 textarea{width:100%;box-sizing:border-box;min-height:50px;margin:10px 0 0;padding:10px;resize:vertical}
  .audit295 [data-photo276]>div:first-child button{background:#075485;color:white;border:none;min-height:38px;padding:8px 12px;border-radius:8px}
  @media(max-width:820px){.audit295 .rates295 button[data-grade=NA]{grid-column:1/-1}.audit295 .rates295{grid-template-columns:repeat(2,minmax(0,1fr))}.audit295 .rates295 button{font-size:13px;gap:4px}.audit295 .top295{flex-wrap:wrap}}
  </style>`+groups.map(g=>`<section class="sense295"><div class="top295"><strong>${escapeHtml(g.nome)}</strong><span aria-live="polite"></span></div>`+g.itens.map(it=>{
   const code=it.cod;
   return `<div class="item295"><b id="q295-${code}">${escapeHtml(it.label)}</b> ${code==='5.2'?`<label style="display:block;margin:12px 0;font-weight:600">Pergunta da entrevista<select name="pergunta296" aria-required="true" style="display:block;width:100%;margin-top:6px;min-height:44px;font-weight:400"><option value="">Escolha a pergunta</option>${interview296.map(q=>'<option value="'+escapeHtml(q)+'">'+escapeHtml(q)+'</option>').join('')}</select></label>`:'<p>'+escapeHtml(it.lembrete||'')+'</p>'}`+(code==='5.4'?`<input type="hidden" name="manual314"><input type="hidden" name="status314"><div data-actions314 role="status"></div><button type="button" class="btn secondary" data-refresh314>Atualizar ações</button><div class="rates295" role="group" aria-labelledby="q295-${code}">
   <select hidden style="display:none" name="nota${code}"><option value=""></option>${labels.map((l,i)=>`<option value="${i===4?'NA':i}">${l}</option>`).join('')}</select>
   ${labels.map((l,i)=>`<button type="button" aria-pressed="false" data-grade="${i===4?'NA':i}"  style="--dot:${['#b52c43','#925600','#087352','#075698','#5b468a'][i]};--tint:${['#fff0f3','#fff6d9','#e1f8ee','#e4f2ff','#f3edff'][i]}"><span>${i===4?3:i}</span>${l}</button>`).join('')}</div>
<textarea name="obs5.4" maxlength="1850" placeholder="Observação sobre as ações anteriores"></textarea><input type="hidden" name="new314"><div data-list314></div><button type="button" class="btn primary" data-add314>+ Adicionar ação</button><p>${a.trial?'No ensaio, as alterações ficam apenas no ensaio e no PDF.':'Novas ações e alterações de status serão salvas na aba Ações ao enviar a auditoria.'} A sugestão considera apenas ações anteriores.</p>`:code==='5.5'?'<div data-ro297 role="status"></div><button type="button" class="btn secondary" data-refresh297>Atualizar R.O.s</button>':
   `<div class="rates295" role="group" aria-labelledby="q295-${code}">
   <select hidden style="display:none" name="nota${code}"><option value=""></option>${labels.map((l,i)=>`<option value="${i===4?'NA':i}">${l}</option>`).join('')}</select>
   ${labels.map((l,i)=>`<button type="button" aria-pressed="false" data-grade="${i===4?'NA':i}"  style="--dot:${['#b52c43','#925600','#087352','#075698','#5b468a'][i]};--tint:${['#fff0f3','#fff6d9','#e1f8ee','#e4f2ff','#f3edff'][i]}"><span>${i===4?3:i}</span>${l}</button>`).join('')}</div>
   <textarea rows="2" maxlength="2000" name="obs${code}" aria-label="${code==='5.2'?'Resposta da entrevista':'Observação '+code}" placeholder="${code==='5.2'?'Resposta da pessoa entrevistada':'Observação e ação sugerida'}"></textarea>`)+(code==='5.5'?'':`<div data-photo276="${code}"></div>`)+'</div>';
  }).join('')+'</section>').join('')+
'<button type="submit" class="btn primary">Salvar rascunho local</button><p data-score293></p><button type="button" class="btn primary" data-send293>Enviar auditoria de teste</button> <output role="status"></output>';
  const out=form.querySelector('output');
  try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const el of form.elements)if(el.name)el.value=saved[el.name]??''}
  catch(e){out.textContent='Não foi possível recuperar o rascunho.';return}
  function save(e){
   e.preventDefault();
   if(!valid5()||seq!==stamp5||a.month!==month5())return;
   try{const data=Object.fromEntries(new FormData(form));localStorage.setItem(key,JSON.stringify(data));out.textContent='Salvo neste navegador às '+new Date().toLocaleTimeString('pt-BR')+'.'}
   catch(e){out.textContent='Falha ao salvar. Mantenha a tela aberta.'}
  }
  form.oninput=ev=>{if(ev.target?.type!=='file')save(ev)};form.onsubmit=save;
  const submit=form.querySelector('[data-send293]');
  const current=()=>valid5()&&seq===stamp5&&round===round276&&form.isConnected&&a.month===month5();
  let ro=null;
  const status297=a.unit==='matriz'?form.querySelector('[data-ro297]'):null;
  const preview=()=>{
   for(const section of form.querySelectorAll('.sense295')){
    const fields=Array.from(section.querySelectorAll('select[name^=nota]'));
    const done=fields.filter(x=>x.value!=='');
    const extra=ro&&section.querySelector('[data-ro297]')?1:0;
    const percent=done.length+extra?Math.round(100*(done.reduce((n,x)=>n+(x.value==='NA'?3:Number(x.value)),0)+(extra?ro.note:0))/(3*(done.length+extra)))+'%':'—';
    section.querySelector('.top295 span').textContent=(done.length+extra)+'/'+(fields.length+extra)+' · '+percent;
    for(const x of fields)for(const b of x.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(x.value===b.dataset.grade));
   }
   const interview=form.querySelector('[name="nota5.2"]');
   if(interview?.name==='nota5.2'){
    const skip=interview.value==='NA';
    form.querySelector('[name=pergunta296]').closest('label').hidden=skip;
    form.querySelector('[name=pergunta296]').closest('label').style.display=skip?'none':'block';
    form.querySelector('[name="obs5.2"]').hidden=skip;
   }
   const notes=Array.from(form.querySelectorAll('select[name^=nota]')).filter(x=>x.value!=='');
   const sum=notes.reduce((n,x)=>n+(x.value==='NA'?3:Number(x.value)),0);
   const ratio=ro?(sum+ro.note)/48:sum/45;
   form.querySelector('[data-score293]').textContent=notes.length!==15?notes.length+' de 15 itens avaliados':status297&&!ro?'Aguardando o item 5.5':(45*ratio).toFixed(2).replace('.',',')+' de 45 pontos · '+(100*ratio).toFixed(2).replace('.',',')+'%';
  };
  if(submit&&form.querySelectorAll){
   for(const b of form.querySelectorAll('[data-grade]'))b.onclick=()=>{
    if(!current())return;
    const x=b.parentElement.querySelector('select');
    x.value=x.value===b.dataset.grade?'':b.dataset.grade;
    if(x.name==='nota5.4')form.querySelector('[name=manual314]').value=x.value?'1':'';
    save({preventDefault(){}});
    preview();
   };
   preview();form.onchange=preview;
   if(a.trial)submit.textContent='Enviar ensaio';
   submit.disabled=!a.canSubmit293;
   if(!a.canSubmit293)out.textContent='Atualize o Apps Script de teste para enviar.';
   const box314=form.querySelector('[data-actions314]');
   let ready314=!box314;
   if(box314){
    const manual314=form.querySelector('[name=manual314]'),note=form.querySelector('[name="nota5.4"]'),list=form.querySelector('[data-list314]'),field=form.querySelector('[name=new314]'),refresh=form.querySelector('[data-refresh314]'),add=form.querySelector('[data-add314]');
    const drafts=()=>Array.from(list.children).map(row=>Object.fromEntries(Array.from(row.querySelectorAll('[data-field]')).map(x=>[x.dataset.field,x.value])));
    const sync=()=>{field.value=JSON.stringify(drafts());save({preventDefault(){}})};
    let today314='';
    function append314(data={}){
     if(list.children.length>=30){out.textContent='Limite de 30 novas ações por auditoria.';return}
     const line=document.createElement('div');
     line.style.cssText='background:#edf6fc;padding:12px;margin:10px 0;border-radius:8px';
     line.innerHTML='<label>Descrição da ação<textarea required maxlength="1000" data-field="description"></textarea></label><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:end"><label style="flex:1">Responsável<input required maxlength="120" data-field="responsible" style="width:100%"></label><label>Prazo<input type="date" required data-field="dueDate"></label><button type="button" class="btn secondary">Remover</button></div>';
     for(const input of line.querySelectorAll('[data-field]'))input.value=data[input.dataset.field]||'';
     line.querySelector('[type=date]').min=today314;
     line.querySelector('button').onclick=()=>{line.remove();sync()};
     line.oninput=()=>{field.value=JSON.stringify(drafts())};
     line.onchange=sync;list.appendChild(line);return line;
    }
    for(const entry of JSON.parse(field.value||'[]'))append314(entry);
    add.onclick=()=>{const row=append314();sync();row?.querySelector('textarea').focus()};
    refresh.onclick=async()=>{
     ready314=false;if(!manual314.value)note.value='';refresh.disabled=true;submit.disabled=true;preview();
     box314.textContent='Consultando ações do setor…';
     try{
      const res=await nucleo5sBackend('nucleo_5s_access',{month:a.month,check314:'1',sector,trial:a.trial?'1':'0'});
      if(!current())return;
      const data=res.check314;
      if(!data||!Array.isArray(data.pending))throw Error();
      const esc=escapeHtml;
      const order={late:0,missing:1,open:2};
      const rows=data.pending.sort((a,b)=>order[a.state]-order[b.state]);
      const statuses=['Pendente','Em andamento','Impedida','Concluída','Cancelada'];
      today314=data.date;for(const d of list.querySelectorAll('[type=date]'))d.min=today314;
      const changes=form.querySelector('[name=status314]'),prior=JSON.parse(changes.value||'[]');
      box314.innerHTML='<b data-suggest314 style="color:#075485"></b><p data-count314></p>'+rows.map((x,i)=>'<div style="padding:10px;border:1px solid #dae3ec;border-radius:8px;margin:5px 0"><strong>'+esc([x.item,x.description].filter(Boolean).join(' · '))+'</strong><br>'+esc(x.responsible||'Sem responsável')+' · '+esc(x.dueDate?x.dueDate.split('-').reverse().join('/'):'Sem prazo')+' · <b data-state314></b><label style="display:block;margin-top:8px">Situação <select data-status314="'+i+'">'+[x.status,...statuses.filter(t=>t.toLowerCase()!==x.status.toLowerCase())].map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label></div>').join('')+'<p>3 sem pendências · 2 com todas no prazo · 0 com alguma vencida. Impedidas continuam pendentes. Concluídas e canceladas saem da contagem.</p><button type="button" class="btn secondary" data-reset314>Usar nota sugerida</button>';
      const selects=Array.from(box314.querySelectorAll('[data-status314]'));
      function recompute(){
       const edits=[],open=[];
       selects.forEach((el,i)=>{
        const x=rows[i],status=el.value;
        if(status!==x.status)edits.push({key:x.key,before:x.status,status});
        const closed=['concluída','cancelada'].includes(status.toLowerCase());
        if(!closed)open.push(x);
        const card=el.closest('div');
        card.style.background=closed?'#ebfaf2':x.state==='late'?'#fff0ed':x.state==='missing'?'#fff8da':'white';
        card.querySelector('[data-state314]').textContent=closed?status:({late:'Em atraso',open:'No prazo',missing:'Conferir prazo'}[x.state]);
       });
       changes.value=JSON.stringify(edits);
       const late=open.filter(x=>x.state==='late').length;
       const value=late?'0':open.some(x=>x.state==='missing')?'':open.length?'2':'3';
       box314.querySelector('[data-suggest314]').textContent=value?'Nota sugerida · '+value+' de 3 · você pode alterar':'Prazo a conferir · escolha a nota abaixo';
       box314.querySelector('[data-count314]').textContent=open.length+' pendente(s) · '+late+' em atraso · '+(data.counts.done+edits.filter(x=>x.status==='Concluída').length)+' concluída(s)';
       if(!manual314.value)note.value=value;
       preview();
      }
      const persist=()=>{recompute();save({preventDefault(){}})};
      selects.forEach((el,i)=>{
       const x=rows[i],old=prior.find(t=>t.key===x.key&&t.before===x.status);
       if(old&&statuses.includes(old.status))el.value=old.status;
       el.onchange=persist;
      });
      box314.querySelector('[data-reset314]').onclick=()=>{manual314.value='';persist()};
      ready314=true;recompute();
     }catch(e){if(current())box314.textContent='Não foi possível consultar as ações. Confira a implantação V314 e tente atualizar.'}
     finally{if(current()){refresh.disabled=false;submit.disabled=!ready314||!a.canSubmit293||!!(status297&&!ro)}}
    };
    refresh.onclick();
   }
   if(status297){
    const refresh=form.querySelector('[data-refresh297]');
    refresh.onclick=async()=>{
     refresh.disabled=true;submit.disabled=true;ro=null;preview();
     status297.textContent='Conferindo as R.O.s de '+sector+'…';
     try{
      const r=await nucleo5sBackend('nucleo_5s_access',{month:a.month,ro297:'1',trial:a.trial?'1':'0',sector});
      if(!current())return;
      if(r.version307!==307)throw Error('5S-VERSAO');
      if(!r.ro?.groups?.length||(!r.ro.blocked&&!Number.isFinite(r.ro.note)))throw Error('5S-FORMATO');
      status297.innerHTML=report299(r.ro,sector);bind300(status297,a.unit);
      const ask=document.createElement('button');
      ask.type='button';ask.className='btn secondary';ask.style.margin='8px 0';ask.textContent='Pedir revisão';
      ask.onclick=()=>request308(a,sector,r.ro,current);
      if(!r.review308){ask.disabled=true;ask.textContent='Para pedir revisão, atualize o Apps Script para V308'}
      status297.append(document.createElement('br'),ask);
      if(r.ro.blocked)return;
      ro=r.ro;
      submit.disabled=!a.canSubmit293||!ready314;preview();
     }catch(err){if(current()){status297.textContent=message298(ro?Error('5S-TELA'):err);ro=null;submit.disabled=true}}
     finally{refresh.disabled=false}
    };
    refresh.onclick();
   }
   submit.onclick=async()=>{
    if(!current()||submit.disabled)return;
    if(!ready314)return;
    if(box314&& !form.reportValidity())return;
    if(box314&&Array.from(form.querySelectorAll('[data-field]')).some(x=>!x.value.trim())){out.textContent='Preencha os campos das novas ações.';return}
    if(form.busy293){out.textContent='Aguarde o processamento das fotos.';return}
    const missing=Array.from(form.querySelectorAll('select[name^=nota]')).find(x=>!x.value);
    if(missing){out.textContent='Escolha uma nota em '+missing.name.slice(4)+'.';missing.parentElement.querySelector("button").focus();return}
    const answers=Object.fromEntries(new FormData(form));
    if(!record296(answers)){
     out.textContent='Escolha a pergunta da entrevista no item 5.2.';
     form.querySelector('[name=pergunta296]').focus();return;
    }
    if(answers['obs5.2'].length>2000){
     out.textContent='Encurte a resposta da entrevista em '+(answers['obs5.2'].length-2000)+' caracteres.';
     form.querySelector('[name="obs5.2"]').focus();return;
    }
    const controls=[sel,...form.elements].filter(x=>!x.disabled);
    controls.forEach(x=>x.disabled=true);
    let sent=false;
    try{
     const photos=(await photoStore276('read',key)).map(({code,data})=>({code,data}));
     if(!current())return;
     if(JSON.stringify(photos).length>4000000)throw Error('As fotos ultrapassam 3 MB. Reduza o tamanho antes de enviar.');
     if(!confirm(a.trial?'Gravar ensaio separado com '+photos.length+' foto(s) e testar o envio dos dois PDFs para '+(a.address309||'sua conta, se disponível')+'?':'Enviar a auditoria de '+sector+' com '+photos.length+' foto(s) para o teste? A entrega vale para toda a equipe. O e-mail com os dois PDFs vai somente ao endereço de teste.'))return;
     out.textContent='Confirmando entrega…';
     const requestId=crypto.randomUUID();
     if(!portalPostForm({acao:'nucleo_5s_save266',mode:a.trial?'trial294':'deliver293',unit:a.unit,month:a.month,sector,requestId,roNote297:ro?String(ro.note):'',data:JSON.stringify({answers,photos})}))throw Error('Aguarde a sincronização do Núcleo.');
     for(let i=0;i<45;i++){
      await new Promise(resolve=>setTimeout(resolve,2000));
      if(!current())return;
      const reply=await portalJsonp({acao:'nucleo_5s_receipt266',requestId},30000);
      if(!current())return;
      if(!reply?.sucesso)break;
      if(!reply.receipt)continue;
      if(!reply.receipt.ok)throw Error(reply.receipt.message);
      const r=reply.receipt;
      if(!!r.trial!==!!a.trial)throw Error('Confira a confirmação da auditoria.');
      sent=true;
      const info={
       sent:'E-mail com os dois PDFs enviado ao endereço de teste. O setor não foi avisado.',
       blocked:'E-mail bloqueado. Confira NUCLEO_TEST_EMAIL_RECIPIENT'+(a.trial?' e o e-mail do seu login.':'.'),
       unknown:'Envio de e-mail sem confirmação. Confira a caixa de entrada antes de repetir.',
       unverified:'Gravação aceita, mas a conferência dos dados falhou. Nenhum e-mail enviado. Confira o registro antes de repetir.',
       pdf_error:'Falha ao preparar o relatório e os anexos. Nenhum e-mail enviado.'
      };
      const status=info[r.email309]||'Envio de e-mail não confirmado. Confira a implantação V317.';
      const title=a.trial?'Ensaio registrado no teste':'Auditoria entregue no teste';
      h.innerHTML='<h3>'+title+'</h3><p>'+escapeHtml(sector)+' · '+Number(r.points).toLocaleString('pt-BR')+' de 45 pontos · '+Number(r.score).toFixed(2).replace('.',',')+'% · '+photos.length+' foto(s)</p><p><strong>'+escapeHtml(status)+'</strong></p>'+(a.trial?'<p>Escala e resultados preservados. O rascunho local continua disponível.</p>':'')+'<button class="btn primary" type="button">'+(a.trial?'Repetir ensaio':'Ver minha escala')+'</button>';
      h.querySelector('button').onclick=()=>nucleo5sShowPanel(a.trial?'trial':'home');
      return;
     }
     throw Error('Sem confirmação. Consulte Minha escala antes de tentar novamente.');
    }catch(err){out.textContent=err.message+' O rascunho foi mantido.'}
    finally{if(!sent)controls.forEach(x=>x.disabled=false)}
   };
  }
  if(form.querySelectorAll)mountPhotos276(form,key,()=>valid5()&&seq===stamp5&&round===round276&&form.isConnected&&a.month===month5());
 }
 sel.onchange=draw;draw();
}

const questions5={matriz:[
                { id: 'utilizacao', nome: '1. SEIRI - SENSO DE UTILIZAÇÃO', itens: [
                    { cod: '1.1', label: '1.1. Existem objetos ou materiais desnecessários no setor?', lembrete: 'Ferramentas, peças, materiais de expediente, objetos pessoais...' },
                    { cod: '1.2', label: '1.2. Os avisos e informações expostos estão atualizados?', lembrete: 'Quadros, placas, ordens de produção, procedimentos...' },
                    { cod: '1.3', label: '1.3. Existe desperdício de água, energia etc?', lembrete: 'Vazamentos, lâmpadas acesas sem necessidade, torneiras...' }
                ]},
                { id: 'ordenacao', nome: '2. SEITON - SENSO DE ORDENAÇÃO', itens: [
                    { cod: '2.1', label: '2.1. Existem Identificações e Sinalizações adequada no setor?', lembrete: 'Áreas de circulação, extintores, painéis, máquinas...' },
                    { cod: '2.2', label: '2.2. Os corredores e áreas de circulação estão desobstruídos?', lembrete: 'Livre acesso a extintores, painéis e rotas de fuga...' },
                    { cod: '2.3', label: '2.3. Estão Definidos e são Adequados os locais para a guarda de recursos?', lembrete: 'Armários, bancadas, prateleiras, quadro sombra...' },
                    { cod: '2.4', label: '2.4. Os objetos e ferramentas estão localizados em local apropriado?', lembrete: 'Pastas, ferramentas, EPIs, material de limpeza...' }
                ]},
                { id: 'limpeza', nome: '3. SEISO - SENSO DE LIMPEZA', itens: [
                    { cod: '3.1', label: '3.1. Qual o nível de limpeza no local de trabalho?', lembrete: 'Sujeira do processo, bancadas, frestas, sob equipamentos...' },
                    { cod: '3.2', label: '3.2. Qual o estado de conservação das Máquinas, instalações e Recursos?', lembrete: 'Vazamentos de óleo, paredes sujas, vidros, cortinas...' }
                ]},
                { id: 'padronizacao', nome: '4. SEIKETSU - SENSO DE PADRONIZAÇÃO', itens: [
                    { cod: '4.1', label: '4.1. Qual o nível de organização e asseio dos funcionários?', lembrete: 'Uniforme, crachá, EPIs, cabelos presos, barba...' },
                    { cod: '4.2', label: '4.2. As condições de Higiene e Segurança são mantidas?', lembrete: 'Banheiros, bebedouros, refeitório e áreas comuns...' }
                ]},
                { id: 'auto', nome: '5. SHITSUKE - SENSO DE AUTO DISCIPLINA', itens: [
                    { cod: '5.1', label: '5.1. O lixo é descartado de forma correta?', lembrete: 'Lixeiros conforme identificação (orgânico, reciclável)...' },
                    {cod:'5.2',label:'5.2. Conhecimento sobre Qualidade e Valores (Entrevista)',lembrete:'Quem é responsável pela qualidade? Como você participa? Quais são os valores da SETA? Explique um indicador.'},
 { cod: '5.3', label: '5.3. Informações e indicadores atualizados?', lembrete: 'Quadros de metas, OTIF, qualidade, auditoria 5S...' },
                    { cod: '5.4', label: '5.4. Tratativa de problemas anteriores?', lembrete: 'Ações do plano anterior executadas ou em andamento...' },
                    { cod: '5.5', label: '5.5. As ROs do setor são apresentadas dentro do prazo?', lembrete: 'Verificação automática das ROs que estavam em atraso na data da auditoria.' }
                ]}
            ],filial:[
                { id: 'utilizacao', nome: '1. SEIRI - SENSO DE UTILIZAÇÃO', itens: [
                    { cod: '1.1', label: '1.1. Existem objetos ou materiais desnecessários no setor?', lembrete: 'Ferramentas, peças, materiais de expediente, objetos pessoais...' },
                    { cod: '1.2', label: '1.2. Os avisos e informações expostos estão atualizados?', lembrete: 'Quadros, placas, ordens de produção, procedimentos...' },
                    { cod: '1.3', label: '1.3. Existe desperdício de água, energia etc?', lembrete: 'Vazamentos, lâmpadas acesas sem necessidade, torneiras...' }
                ]},
                { id: 'ordenacao', nome: '2. SEITON - SENSO DE ORDENAÇÃO', itens: [
                    { cod: '2.1', label: '2.1. Existem Identificações e Sinalizações adequada no setor?', lembrete: 'Áreas de circulação, extintores, painéis, máquinas...' },
                    { cod: '2.2', label: '2.2. Os corredores e áreas de circulação estão desobstruídos?', lembrete: 'Livre acesso a extintores, painéis e rotas de fuga...' },
                    { cod: '2.3', label: '2.3. Estão Definidos e são Adequados os locais para a guarda de recursos?', lembrete: 'Armários, bancadas, prateleiras, quadro sombra...' },
                    { cod: '2.4', label: '2.4. Os objetos e ferramentas estão localizados em local apropriado?', lembrete: 'Pastas, ferramentas, EPIs, material de limpeza...' }
                ]},
                { id: 'limpeza', nome: '3. SEISO - SENSO DE LIMPEZA', itens: [
                    { cod: '3.1', label: '3.1. Qual o nível de limpeza no local de trabalho?', lembrete: 'Sujeira do processo, bancadas, frestas, sob equipamentos...' },
                    { cod: '3.2', label: '3.2. Qual o estado de conservação das Máquinas, instalações e Recursos?', lembrete: 'Vazamentos de óleo, paredes sujas, vidros, cortinas...' }
                ]},
                { id: 'padronizacao', nome: '4. SEIKETSU - SENSO DE PADRONIZAÇÃO', itens: [
                    { cod: '4.1', label: '4.1. Qual o nível de organização e asseio dos funcionários?', lembrete: 'Uniforme, crachá, EPIs, cabelos presos, barba...' },
                    { cod: '4.2', label: '4.2. As condições de Higiene e Segurança são mantidas?', lembrete: 'Banheiros, bebedouros, refeitório e áreas comuns...' }
                ]},
                { id: 'auto', nome: '5. SHITSUKE - SENSO DE AUTO DISCIPLINA', itens: [
                    { cod: '5.1', label: '5.1. O lixo é descartado de forma correta?', lembrete: 'Lixeiros conforme identificação (orgânico, reciclável)...' },
                    {cod:'5.2',label:'5.2. Conhecimento sobre Qualidade e Valores (Entrevista)',lembrete:'Quem é responsável pela qualidade? Como você participa? Quais são os valores da SETA? Explique um indicador.'},
 { cod: '5.3', label: '5.3. Informações e indicadores atualizados?', lembrete: 'Quadros de metas, OTIF, qualidade, auditoria 5S...' },
                    { cod: '5.4', label: '5.4. Tratativa de problemas anteriores?', lembrete: 'Ações do plano anterior executadas ou em andamento...' }
                ]}
            ]};
async function rules274(host,month,quick="",editor=null){
 const unit=nucleo5sCurrentUnit,ticket=++stamp5;
 host.innerHTML=`<div class="card" style="padding:18px">
 <div class="toolbar"><h3 style="margin-right:auto">${quick?'Escala do mês':'Auditores e regras'} · ${nucleo5sUnitLabel(unit)}</h3>
 <label>Mês da escala <input type="month" id="period274" value="${month}"></label>
 <button type="button" class="btn secondary" onclick="nucleo5sShowPanel('home')">Voltar</button></div>
 <div id="rules274" aria-live="polite">Carregando setores e permissões…</div></div>`;
 const input=by5('period274'),box=by5('rules274');
 input.onchange=()=>{
  if(!/^20[0-9]{2}-(0[1-9]|1[012])$/.test(input.value)||!leave274()){input.value=month;return}
  rules274(host,input.value,quick?'exceptions':'',editor);
 };
 try{
  if(quick&&editor)return await planner267(editor,month,unit,quick);
  const data=await nucleo5sBackend('nucleo_5s_schedule',{month,sector:''});
  if(ticket!==stamp5)return;
  if(!data.editor){box.textContent='Somente o SGQ autorizado pode gerenciar as regras desta unidade.';return}
  await planner267(data.editor,month,unit);
 }catch(err){if(box===by5('rules274'))box.textContent='Não foi possível abrir o planejamento. '+err.message}
}
function nucleo5sRenderSchedule(host,selected=month5(),message=''){
 host.innerHTML=`<style>
 #agenda278{padding:18px;min-width:0;container-type:inline-size}
 #agenda278 .head278,#agenda278 .actions278{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
 #agenda278 .head278{justify-content:space-between;margin-bottom:14px}
 #agenda278 h3{margin:0;line-height:1.3}
 #agenda278 .filters278{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) auto;align-items:end;gap:12px;max-width:890px}
 #agenda278 .filters278 label{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;font-size:13px;line-height:18px;font-weight:600;color:#34465b;min-width:0;margin:0}
 #agenda278 .filters278 :is(input,select),#agenda278 .btn{box-sizing:border-box;height:40px;min-height:40px;margin:0;border-radius:9px;line-height:normal;font-size:14px}
 #agenda278 .filters278 :is(input,select){display:block;width:100%;min-width:0;padding:0 11px;border:1px solid #cbd5df;background-color:white;font-weight:400;color:#172b40}
 #agenda278 .btn{display:inline-flex;justify-content:center;align-items:center;padding:0 16px;font-size:13px;font-weight:600;white-space:nowrap;width:auto}
 #agenda278 #schedule266{margin-top:16px}
 #agenda278 .summary278{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;padding:12px 0;border-top:1px solid #e1e6eb;color:#526477;font-size:13px}
 #agenda278 .summary278 b{color:#253b53}
 #agenda278 .actions278{margin:0 0 12px}
 #agenda278 .actions278 .small{font-size:12px;line-height:1.5;overflow-wrap:anywhere}
 #agenda278 table th,#agenda278 table td{padding:10px 12px;vertical-align:middle;text-align:left}
 #agenda278 table th{background:#f4f7fa;color:#44596f}
 #agenda278 .buttons280{display:flex;gap:10px}
 #agenda278 .buttons280 button:disabled{opacity:.58;cursor:wait}
 #agenda278 .buttons280 button[hidden]{display:none!important}
 @container(max-width:760px){
 #agenda278 .filters278{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
 #agenda278 .buttons280{grid-column:1/-1;flex-wrap:wrap} #agenda278 .buttons280 button{flex:1}
 #agenda278 .actions278 .small{flex-basis:100%}
 #agenda278 .actions278 .btn{flex:1}
 }
 @container(max-width:430px){#agenda278 .filters278{grid-template-columns:minmax(0,1fr)}}
 </style><div class="card" id="agenda278">
 <div class="head278"><h3>Cronograma · ${nucleo5sUnitLabel(nucleo5sCurrentUnit)}</h3><button type="button" class="btn secondary" onclick="nucleo5sShowPanel('home')">Voltar</button></div>
 <div class="filters278"><label for="month266">Mês<input type="month" id="month266" value="${selected}"></label>
 <label for="filter266">Setor<select id="filter266"><option value="">Todos os autorizados</option>${nucleo5sSectorOptions(true)}</select></label>
 <div class="buttons280"><button type="button" class="btn secondary" id="load266">Consultar</button>
 ${access5.isAdmin?'<button type="button" class="btn primary" id="generate280" disabled>Gerar escala</button>':''}</div></div>
 <div id="schedule266" aria-live="polite"></div></div>`;
 by5('load266').onclick=()=>nucleo5sLoadSchedule();
 by5('month266').onchange=by5('filter266').onchange=()=>nucleo5sLoadSchedule();
 return nucleo5sLoadSchedule(message);
}
async function nucleo5sLoadSchedule(message=''){
 const box=by5('schedule266'),month=by5('month266').value,sector=by5('filter266').value,unit=nucleo5sCurrentUnit;
 const ticket=++stamp5,generate=by5('generate280');
 if(generate){generate.disabled=true;generate.onclick=null}
 if(!month){box.textContent='Escolha o mês.';return}
 box.textContent='Consultando escala…';
 try{
 const data=await nucleo5sBackend('nucleo_5s_schedule',{month,sector});
 if(ticket!==stamp5)return;
 if(month===month5()&&data.access)access5=data.access;
 const ed=data.editor,rows=ed?ed.rows:data.rows,esc=v=>escapeHtml(String(v||''));
 if(!Array.isArray(rows))throw Error('Resposta sem escala.');
 box.innerHTML=`<div class="summary278"><b>${rows.length} ${rows.length===1?'setor':'setores'}</b><span>${esc(month.split('-').reverse().join('/'))}</span>${message?'<span>'+esc(message)+'</span>':''}</div>
 ${ed?`<div class="actions278"><button type="button" class="btn secondary" id="add266">+ Escalar setor</button><span class="small">${ed.revision?'Versão '+ed.revision+' · '+esc(ed.by)+' · '+new Date(ed.at).toLocaleString('pt-BR'):month.startsWith('2026-')?'Escala original de 2026':'Novo mês'}</span></div><div id="edit266"></div>`:''}
 ${rows.length?`<div style="overflow:auto"><table><thead><tr><th>Setor</th><th>Data prevista</th><th>Auditor 1</th><th>Auditor 2</th>${ed&&!ed.governed?'<th>Escala</th>':''}</tr></thead><tbody>
 ${rows.map((r,i)=>`<tr><td>${esc(r.sector)}</td><td>${r.date?esc(r.date.split('-').reverse().join('/')):'A definir'}</td><td>${esc(r.auditor1)||'A definir'}</td><td>${esc(r.auditor2)||'—'}</td>${ed&&!ed.governed?'<td><button type="button" class="btn secondary" data-change="'+i+'">Editar</button></td>':''}</tr>`).join('')}</tbody></table></div>`:'<p>Nenhuma escala para este filtro.</p>'}`;
 if(generate){
  generate.hidden=!ed;
  if(ed){
   generate.disabled=false;
   generate.title='Gerar uma sugestão para toda a unidade sem publicar';
   generate.onclick=()=>{
    if(ticket!==stamp5||!valid5()||by5('month266').value!==month)return;
    if(sector&&!confirm('O filtro de setor vale para a consulta. Gerar a sugestão para toda a unidade?'))return;
    return rules274(by5('audit5sPanel'),month,'generate',ed);
   };
  }
 }
 if(!ed)return;
 const filter=by5('filter266');
 for(const s of unique268(ed.options))if(!Array.from(filter.options).some(o=>same268(o.value,s)))filter.add(new Option(label268(s),s));

 if(ed.governed){
  const add=by5('add266');
  add.textContent='Ajustar escala';if(!ed.revision&&!rows.length)add.style.display='none';
  add.onclick=()=>rules274(by5('audit5sPanel'),month,'edit',ed);
  const ex=document.createElement('button');ex.type='button';ex.className='btn secondary';ex.textContent='Exceções do mês';add.after(ex);
  ex.onclick=()=>rules274(by5('audit5sPanel'),month,'exceptions',ed);

  return;
 }
 by5('add266').onclick=()=>edit();
 box.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>edit(rows[Number(b.dataset.change)]));
 function edit(old){
 const panel=by5('edit266');
 panel.innerHTML=`<div style="padding:14px;border-radius:12px;background:#f1f6fc;color:#163552;margin:10px 0"><h4>${old?'Editar escala':'Escalar setor'} · ${esc(month)}</h4>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px">
 <label>Setor<input id="sector266" maxlength="100" list="sectors266" ${old?'readonly':''}></label>
 <datalist id="sectors266"></datalist>
 <label>Data prevista (opcional)<input id="date266" type="date"></label>
 <label>Auditor 1<select id="first266"></select></label><label>Auditor 2 (opcional)<select id="second266"></select></label></div>
 <p class="small">Selecione os auditores pelo cadastro. A escala vale somente para o mês escolhido.</p>
 <div class="toolbar"><button type="button" id="save266" class="btn primary">Salvar escala</button><button type="button" id="cancel266" class="btn secondary">Cancelar</button>${old?'<button type="button" class="btn secondary" id="remove266">Retirar deste mês</button>':''}</div><p id="status266" role="status"></p></div>`;
 const name=by5('sector266'),date=by5('date266'),status=by5('status266');
 name.value=old?.sector||sector;
 for(const s of unique268(ed.options))by5('sectors266').appendChild(new Option(label268(s),s));
 date.min=month+'-01';date.max=month+'-'+new Date(...month.split('-').map(Number),0).getDate();date.value=old?.date||'';
 for(const [k,field] of [['first','auditor1'],['second','auditor2']]){
  const sel=by5(k+'266');sel.add(new Option('Selecionar…',''));
  for(const p of ed.people)sel.add(new Option(p.name+' · '+p.sector,p.id));
  const found=ed.people.filter(p=>old?.[k]?p.id===old[k]:old?.[field]&&p.name===old[field]);
  if(found.length===1)sel.value=found[0].id;
  else if(old?.[field])status.textContent='Confira os auditores da escala anterior antes de salvar.';
 }
 by5('cancel266').onclick=()=>panel.replaceChildren();
 by5('save266').onclick=()=>send('save');
 if(old)by5('remove266').onclick=()=>send('remove');
 async function send(mode){
  const first=by5('first266').value,second=by5('second266').value,target=name.value.trim();
  if(mode==='save'&&(!target||!first||first===second||!date.checkValidity())){status.textContent='Confira o setor, a data e os auditores. Selecione pessoas diferentes.';return}
  if(!old&&rows.some(x=>same268(x.sector,target))){status.textContent='Este setor já consta na escala. Use Editar.';return}
  if(mode==='remove'&&!confirm('Retirar '+target+' da escala de '+month+'?'))return;
  if(!valid5()||ticket!==stamp5)return;
  const controls=Array.from(box.parentElement.querySelectorAll('button,input,select')).filter(b=>!b.disabled);
  controls.forEach(b=>b.disabled=true);status.textContent='Salvando e confirmando no Supabase…';
  try{
   const requestId=crypto.randomUUID();
   if(!portalPostForm({acao:'nucleo_5s_save266',unit,month,sector:target,first,second,date:date.value,mode,revision:String(ed.revision),requestId,creating:old?'0':'1'}))throw Error('Aguarde a sincronização antes de salvar.');
   for(let i=0;i<9;i++){
    await new Promise(r=>setTimeout(r,i?2500:1800));
    if(!valid5()||ticket!==stamp5)return;
    const reply=await portalJsonp({acao:'nucleo_5s_receipt266',requestId},30000);
    if(!valid5()||ticket!==stamp5)return;
    if(!reply?.sucesso)throw Error(reply?.erro||'Não foi possível confirmar.');
    if(!reply.receipt)continue;
    if(!reply.receipt.ok)throw Error(reply.receipt.message);
    if(ticket!==stamp5||!valid5())return;

    if(!old)filter.value='';
    return await nucleo5sLoadSchedule('Alteração confirmada');
   }
   throw Error('Sem confirmação. Consulte a escala antes de repetir.');
  }catch(e){status.textContent=e.message}
  finally{controls.forEach(b=>b.disabled=false)}
 }
 panel.scrollIntoView({block:'nearest'});
 }
 }catch(e){if(ticket===stamp5)box.textContent='Não foi possível consultar a escala. '+e.message}
}
function nucleo5sRenderActions(host){
  host.innerHTML=`
    <div class="card" style="padding:18px">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <div><h3 style="margin:0">Ações do 5S</h3><div class="small">${escapeHtml(nucleo5sUnitLabel(nucleo5sCurrentUnit))}</div></div>
        <button class="btn secondary" type="button" onclick="nucleo5sShowPanel('home')">Voltar</button>
      </div>
      <div class="toolbar" style="margin-top:14px">
        <select id="nucleo5sActionsSector"><option value="">Todos os setores autorizados</option>${nucleo5sSectorOptions()}</select>
        <select id="nucleo5sActionsStatus">
          <option value="open">Pendentes / em andamento</option>
          <option value="all">Todas</option>
          <option value="done">Concluídas</option>
        </select>
        <button class="btn primary" type="button" onclick="nucleo5sLoadActions()">Consultar</button>
      </div>
      <div id="nucleo5sActionsResult" style="margin-top:14px"><div class="small">As ações agora são consultadas no Supabase.</div></div>
    </div>`;
}

async function nucleo5sLoadActions(){
  const box=document.getElementById('nucleo5sActionsResult');
  const sector=document.getElementById('nucleo5sActionsSector')?.value||'';
  const status=document.getElementById('nucleo5sActionsStatus')?.value||'open';
  if(box)box.innerHTML='<div class="small">Consultando registros...</div>';
  try{
    const ticket=box.dataset.query=String(Number(box.dataset.query||0)+1);
    const data=await nucleo5sBackend('nucleo_5s_actions',{sector,status});
    if(box.dataset.query!==ticket)return;
    if(!data?.sucesso)throw new Error(data?.erro||'Falha ao consultar ações.');
    const list=Array.isArray(data.rows)?data.rows:[];
    if(!list.length){
      box.innerHTML='<div class="notice success">Nenhuma ação encontrada para os filtros selecionados.</div>';
      return;
    }
    box.innerHTML='<div style="overflow:auto"><table><thead><tr><th>Ação</th><th>Setor</th><th>Responsável</th><th>Prazo</th><th>Status</th></tr></thead><tbody>'+
      list.map(a=>`<tr><td>${escapeHtml(a.description||'-')}</td><td>${escapeHtml(a.sector||'-')}</td><td>${escapeHtml(a.responsible||'-')}</td><td>${escapeHtml(a.dueDate||'-')}</td><td>${escapeHtml(a.status||'-')}</td></tr>`).join('')+
      '</tbody></table></div>';
  }catch(e){
    if(box)box.innerHTML='<div class="notice danger">Não foi possível consultar as ações: '+escapeHtml(e.message||String(e))+'</div>';
  }
}

function nucleo5sRenderHistory(host){
  const now=new Date();
  host.innerHTML=`
    <div class="card" style="padding:18px">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <div><h3 style="margin:0">Histórico de pontuações</h3><div class="small">${escapeHtml(nucleo5sUnitLabel(nucleo5sCurrentUnit))}</div></div>
        <button class="btn secondary" type="button" onclick="nucleo5sShowPanel('home')">Voltar</button>
      </div>
      <div class="toolbar" style="margin-top:14px">
        <select id="nucleo5sHistorySector"><option value="">Todos os setores autorizados</option>${nucleo5sSectorOptions()}</select>
        <input id="nucleo5sHistoryYear" type="number" min="2020" max="2100" value="2026" style="max-width:130px">
        <button class="btn primary" type="button" onclick="nucleo5sLoadHistory()">Consultar</button>
      </div>
      <div id="nucleo5sHistoryResult" style="margin-top:14px"><div class="small">Escolha o setor ou consulte todos os setores autorizados.</div></div>
    </div>`;
  setTimeout(()=>nucleo5sLoadHistory(),0);
}

async function nucleo5sLoadHistory(){
  const box=document.getElementById('nucleo5sHistoryResult');
  const sector=document.getElementById('nucleo5sHistorySector')?.value||'';
  const year=document.getElementById('nucleo5sHistoryYear')?.value||'';
  if(box)box.innerHTML='<div class="small">Consultando registros...</div>';
  try{
    const ticket=box.dataset.query=String(Number(box.dataset.query||0)+1);
    const data=await nucleo5sBackend('nucleo_5s_history',{sector,year});
    if(box.dataset.query!==ticket)return;
    if(!data?.sucesso)throw new Error(data?.erro||'Falha ao consultar histórico.');
    const rows=Array.isArray(data.rows)?data.rows:[];
    const summary=data.summary||{};
    const enc=v=>escapeHtml(String(v??'—'));
    const pct=v=>typeof v==='number'?v.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%':'—';
    const br=v=>v?v.split('-').reverse().join('/'):'—';
    const legacy=(data.legacy||[]).map(r=>`<details style="margin:10px 0"><summary>${enc(r.sector)} · ${r.values.length} médias</summary><table><thead><tr><th>Período original</th><th>Coluna</th><th>Média</th></tr></thead><tbody>${r.values.map(x=>'<tr><td>'+enc(x[0])+'</td><td>'+enc(x[2])+'</td><td>'+pct(x[1])+'</td></tr>').join('')}</tbody></table></details>`).join('');
    const old=legacy?'<hr><h3>Médias antigas da Matriz</h3><p class="small">Série sem ano confirmado, exibida com o acervo de 2026. Os meses repetidos mantêm a ordem e a coluna de origem. Estas médias não entram no total de auditorias nem na pontuação do ciclo.</p>'+legacy:'';
    const cards=rows.length?`<div class="ro-summary" style="margin:14px 0"><div class="ro-summary-card"><b>${rows.length}</b><span>Auditorias</span></div><div class="ro-summary-card"><b>${pct(summary.average)}</b><span>Média</span></div><div class="ro-summary-card"><b>${pct(summary.best)}</b><span>Melhor resultado</span></div></div>`:'<p>Nenhuma auditoria encontrada para estes filtros.</p>';
    const senses=['Utilização','Ordenação','Limpeza','Padronização','Autodisciplina'];
    const list=rows.map(r=>{
      const rates=(r.senses||[]).map((v,i)=>'<div>'+senses[i]+' <b>'+pct(v)+'</b></div>').join('');
      const items=(r.items||[]).map(x=>'<tr><td>'+enc(x[0])+'</td><td>'+enc(x[1])+'</td><td>'+enc(x[3]==='NA'?'Não se aplica · 3':x[2])+'</td></tr>').join('');
      return `<details style="margin:9px 0;border:1px solid #cfdae4;border-radius:12px;padding:14px"><summary style="cursor:pointer"><b>${enc(r.sector)} · ${pct(r.score)}</b> &nbsp; ${enc(br(r.date))} · ${enc(r.status)} · ${enc(r.id)}</summary>
      <p>Auditores · ${enc([r.auditor1,r.auditor2].filter(Boolean).join(' e ')||'Não informado')}</p>
      ${r.actual?'<p>Realizada em '+enc(br(r.actual))+'. A data de referência define o ciclo.</p>':''}
      <div style="display:flex;gap:14px;flex-wrap:wrap">${rates}</div>
      ${data.access?.canSeeAllResults?(r.photoCodes||[]).map((code,i)=>'<button type="button" class="btn secondary" data-photo293="'+enc(r.id)+'" data-i="'+i+'">Ver foto · '+enc(code)+'</button>').join(' '):''}
      ${items?'<table style="margin-top:12px"><thead><tr><th>Item</th><th>Avaliação</th><th>Pontos</th></tr></thead><tbody>'+items+'</tbody></table>':'<p class="small">Sem respostas individuais confirmadas para esta auditoria.</p>'}</details>`;
    }).join('');
    box.innerHTML='<div class="small">'+enc(data.origin||'Supabase')+(data.origin?' · Acervo de 2026 e entregas de teste':'')+'</div>'+cards+list+old;
    for(const btn of box.querySelectorAll('[data-photo293]'))btn.onclick=async()=>{
     btn.disabled=true;
     try{
      const res=await nucleo5sBackend('nucleo_5s_history',{year,sector,photo293:btn.dataset.photo293,index293:btn.dataset.i});
      if(!res.image?.startsWith('data:image/jpeg;base64,'))throw Error();
      const img=document.createElement('img');img.src=res.image;img.alt=btn.textContent;img.style.cssText='display:block;max-width:100%;max-height:60vh';
      btn.replaceWith(img);
     }catch{btn.textContent='Tentar abrir foto novamente';btn.disabled=false}
    }

  }catch(e){
    if(box)box.innerHTML='<div class="notice danger">Não foi possível consultar o histórico: '+escapeHtml(e.message||String(e))+'</div>';
  }
}

function nucleo5sRenderCycle(host){
  const now=new Date();
  const month=String(now.getMonth()+1).padStart(2,'0');
  host.innerHTML=`
    <div class="card" style="padding:18px">
      <div style="display:flex;justify-content:space-between;gap:10px">
        <div><h3 style="margin:0">Resultado do ciclo</h3><div class="small">${escapeHtml(nucleo5sUnitLabel(nucleo5sCurrentUnit))}</div></div>
        <button class="btn secondary" type="button" onclick="nucleo5sShowPanel('home')">Voltar</button>
      </div>
      <div class="toolbar" style="margin-top:14px">
        <input id="nucleo5sCycleMonth" type="month" value="${now.getFullYear()}-${month}">
        <select id="nucleo5sCycleSector"><option value="">Todos os setores autorizados</option>${nucleo5sSectorOptions()}</select>
        <button class="btn primary" type="button" onclick="nucleo5sLoadCycle()">Consultar</button>
        <button class="btn secondary" type="button" onclick="nucleo5sPrintCycle()">Imprimir</button>
      </div>
      <div id="nucleo5sCycleResult" style="margin-top:14px"><div class="small">Resultado consolidado pelo Supabase.</div></div>
    </div>`;
  setTimeout(()=>nucleo5sLoadCycle(),0);
}

async function nucleo5sLoadCycle(){
  const box=document.getElementById('nucleo5sCycleResult');
  const month=document.getElementById('nucleo5sCycleMonth')?.value||'';
  const sector=document.getElementById('nucleo5sCycleSector')?.value||'';
  if(box)box.innerHTML='<div class="small">Calculando ciclo...</div>';
  try{
    const ticket=box.dataset.query=String(Number(box.dataset.query||0)+1);
    const data=await nucleo5sBackend('nucleo_5s_cycle',{month,sector});
    if(box.dataset.query!==ticket)return;
    if(!data?.sucesso)throw new Error(data?.erro||'Falha ao calcular ciclo.');
    const rows=Array.isArray(data.rows)?data.rows:[];
    if(!rows.length){
      box.innerHTML='<div class="notice">Nenhum resultado encontrado neste ciclo.</div>';
      return;
    }
    box.dataset.printTitle='Resultado 5S - '+(data.monthLabel||month||'ciclo');
    box.innerHTML=`
      <div id="nucleo5sCyclePrintable">
        <div style="margin-bottom:12px"><b>${escapeHtml(data.monthLabel||month||'Ciclo')}</b> · ${escapeHtml(nucleo5sUnitLabel(nucleo5sCurrentUnit))}</div>
        <div style="overflow:auto"><table><thead><tr><th>Setor</th><th>Auditorias</th><th>Média</th><th>Melhor</th><th>Última auditoria</th></tr></thead><tbody>
          ${rows.map(r=>`<tr><td>${escapeHtml(r.sector||'-')}</td><td>${escapeHtml(String(r.count||0))}</td><td>${r.average!=null?escapeHtml(String(r.average))+'%':'-'}</td><td>${r.best!=null?escapeHtml(String(r.best))+'%':'-'}</td><td>${escapeHtml(r.lastDate||'-')}</td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
  }catch(e){
    if(box)box.innerHTML='<div class="notice danger">Não foi possível calcular o ciclo: '+escapeHtml(e.message||String(e))+'</div>';
  }
}

function nucleo5sPrintCycle(){
  const printable=document.getElementById('nucleo5sCyclePrintable');
  if(!printable){alert('Consulte um ciclo antes de imprimir.');return;}
  const win=window.open('','_blank','width=1000,height=760');
  if(!win){alert('O navegador bloqueou a janela de impressão.');return;}
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Resultado 5S</title><style>
    body{font-family:Arial,sans-serif;color:#111;padding:28px}h1{font-size:22px;margin:0 0 18px}
    table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:8px;text-align:left}
    th{background:#f2f2f2}@media print{button{display:none}}
  </style></head><body><h1>Resultado do ciclo 5S</h1>${printable.innerHTML}<script>window.onload=()=>window.print();<\/script></body></html>`);
  win.document.close();
}


function key268(value) {
  var n = String(value == null ? '' : value)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[º°ª]/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim();

  var aliases = {
    'mecanica': 'manutencao',
    'manutencao': 'manutencao',
    'mecanicamanutencao': 'manutencao',
    'manutencaomecanica': 'manutencao',

    'clicheria': 'clicheria',
    'clicheriasaladetintas': 'clicheria',

    'recebimento': 'recebimentoalmoxarifado',
    'almoxarifado': 'recebimentoalmoxarifado',
    'recebimentoalmoxarifado': 'recebimentoalmoxarifado',

    'servicosgerais': 'servicosgerais',
    'servicosgeraiscozinhaelimpeza': 'servicosgerais',

    'administrativorh': 'administrativorh',
    'rh': 'administrativorh',

    'administrativoaquario1': 'administrativoaquario1',
    'administrativosalaaquario1': 'administrativoaquario1',
    'administrativoaquario2': 'administrativoaquario2',
    'administrativosalaaquario2': 'administrativoaquario2',
    'administrativoaquario3': 'administrativoaquario3',
    'administrativosalaaquario3': 'administrativoaquario3'
  };

  return aliases[n] || n;
}

function same268(a, b) {
  var ka = key268(a);
  var kb = key268(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;

  // Aceitar apenas os aliases declarados. Máquinas 2 não equivale a Máquinas 20.
  return false;
}


function unique268(names){
 const map=new Map();
 for(const name of names){const k=key268(name);if(k&&!map.has(k))map.set(k,name)}
 return [...map.values()]
}
function label268(name){
 const k=key268(name);
 const labels={'2turno':'2º Turno',acabamento:'Acabamento',acessorios:'Acessórios',administrativorh:'Administrativo (RH)',maquinas1:'Máquinas 1',maquinas2:'Máquinas 2'};
 if(/^administrativoaquario[123]$/.test(k))return 'Administrativo Aquário '+k.slice(-1);
 return Object.hasOwn(labels,k)?labels[k]:name.trim().replace(/\s+/g,' ');
}
function norm267(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function possible267(a,t,r,m){
 if(!a||a.inactive5||!a.on||a.limit<1||a.off.includes(m)||a.ban.some(x=>same268(x,t.sector)))return false;
 if(r.own&&a.origins.some(x=>same268(x,t.sector)))return false;
 return !t.shift||t.shift===a.shift;
}
function repeated288(rows){
 const pairs=new Map();
 for(const row of rows){
  if(!row.first||!row.second||row.first===row.second)continue;
  const key=JSON.stringify([row.first,row.second].sort());
  if(pairs.has(key))return 'A mesma dupla aparece em '+pairs.get(key)+' e '+row.sector+'. Troque um dos auditores.';
  pairs.set(key,row.sector);
 }
 return '';
}
function issue267(r,m,rows){
 const duplicate=repeated288(rows);
 if(duplicate)return duplicate;
 const used=new Map();
 for(const t of r.targets){
  const row=rows.find(x=>x.sector===t.sector);
  if(!row||!row.first||!!row.second!==(t.count===2))return t.sector+' precisa de '+t.count+' auditor(es).';
  if(row.first===row.second)return 'Dupla repetindo a mesma pessoa em '+t.sector+'.';
  const team=[row.first,row.second].filter(Boolean).map(id=>r.people.find(a=>a.id===id));
  if(team.some(a=>!possible267(a,t,r,m)))return 'Auditor indisponível ou impedido em '+t.sector+'.';
  if(r.mentor&&team.some(a=>a.level==='novo')&&!team.some(a=>a.level==='experiente'))return 'Falta um experiente em '+t.sector+'.';
  for(const a of team){
   used.set(a.id,(used.get(a.id)||0)+1);
   if(used.get(a.id)>a.limit)return a.name+' excede o limite mensal.';
  }
 }
 return '';
}

function rotation285(cfg,previous,older){
 const names=new Map(),byId=new Map();
 for(const p of cfg.people){
  byId.set(p.id,p.id);
  for(const label of [p.name,p.alias275,p.seed272?.name285]){
   const key=norm267(label);
   if(!key)continue;
   names.set(key,names.has(key)&&names.get(key)!==p.id?null:p.id);
  }
 }
 const index=rows=>{
  const map=new Map();
  for(const r of rows||[]){
   const k=key268(r.sector),ids=map.get(k)||new Set();
   for(const [id,name] of [[r.first,r.auditor1],[r.second,r.auditor2]]){
    const label=norm267(name);
    if(!id&&(!label||['adefinir','semauditor','na'].includes(label)))continue;
    const alias=id?.startsWith('ext:')?id.split(':').pop():label;
    const resolved=byId.get(id)||(!id||id.startsWith('ext:')?names.get(alias):null);
    ids.add(resolved||id||'legacy:'+label);
   }
   map.set(k,ids);
  }
  return map;
 };
 const last=index(previous),prior=index(older);
 return t=>{
  const k=key268(t.sector),prev=last.get(k)||new Set(),old=prior.get(k)||new Set();
  const keep=t.count===2&&prev.size>0;
  const blocked=id=>prev.has(id)&&old.has(id);
  const valid=ids=>!ids.some(blocked)&&(!keep||ids.filter(id=>prev.has(id)).length===1);
  return {prev,blocked,keep,valid};
 };
}
function checkRotation285(cfg,rows,rule){
 for(const t of cfg.targets){
  const x=rows.find(r=>r.sector===t.sector),r=rule(t);
  const ids=[x?.first,x?.second].filter(Boolean);
  if(ids.some(r.blocked))return t.sector+' · Um auditor não pode ficar três meses seguidos no setor.';
  if(r.keep&&!r.valid(ids))return t.sector+' · Mantenha exatamente um auditor do mês anterior e troque o outro.';
 }
 return '';
}
function repair286(pools,plan){
 const used=new Map(),pick=new Map(),waiting=new Set(pools.map((_,i)=>i));
 const paired288=new Set();
 const feasible=c=>(!c.key||!paired288.has(c.key))&&c.team.every(a=>(used.get(a.id)||0)<a.limit);
 const prior=plan.map(r=>new Set([r.first,r.second].filter(Boolean)));
 let budget=1500000;
 function visit(){
  if(!waiting.size)return true;
  let index=-1,options=null;
  for(const i of waiting){
   budget-=pools[i].choices.length+1;
   if(budget<0)return false;
   const candidates=pools[i].choices.filter(feasible);
   if(!candidates.length)return false;
   if(!options||candidates.length<options.length){options=candidates;index=i}
  }
  const weight=c=>c.penalty+c.team.reduce((n,a)=>n+(prior[index].has(a.id)?0:5)+(used.get(a.id)||0),0);
  options.sort((a,b)=>weight(a)-weight(b));
  waiting.delete(index);
  for(const c of options){
   pick.set(index,c.team);if(c.key)paired288.add(c.key);
   for(const a of c.team)used.set(a.id,(used.get(a.id)||0)+1);
   if(visit())return true;
   for(const a of c.team)used.set(a.id,used.get(a.id)-1);
   pick.delete(index);if(c.key)paired288.delete(c.key);
   if(budget<0)break;
  }
  waiting.add(index);
  return false;
 }
 if(!visit())return null;
 return plan.map((x,i)=>({...x,first:pick.get(i)[0].id,second:pick.get(i)[1]?.id||''}));
}
function missing286(t,rot,cfg,month,plan,previous){
 const last=previous.find(x=>same268(x.sector,t.sector));
 const names=[last?.auditor1,last?.auditor2].filter(Boolean).join(' e ');
 const pool=cfg.people.filter(a=>rot.prev.has(a.id));
 const reasons=pool.map(a=>{
  const other=plan.filter(x=>x.sector!==t.sector&&[x.first,x.second].includes(a.id));
  const why=rot.blocked(a.id)?'já ficou dois meses':a.inactive5||!a.on?'inativo no 5S':a.off.includes(month)?'indisponível neste mês':!a.limit?'limite zero':a.ban.some(s=>same268(s,t.sector))?'setor impedido':cfg.own&&a.origins.some(s=>same268(s,t.sector))?'próprio setor':t.shift&&t.shift!==a.shift?'turno incompatível':other.length>=a.limit?'limite atingido em '+other.map(x=>x.sector).join(' e '):'pode permanecer';
  return a.name+' · '+why;
 });
 if(pool.length<rot.prev.size)reasons.push('Confira o vínculo dos nomes da escala anterior'+(names?' ('+names+')':''));
 return rot.keep?reasons.join('. ')+'. Confira a dupla, os limites e as exceções.':'Confira quem está disponível, os turnos, os impedimentos e os limites.';
}
function generate267(r,month,previous,existing,older=[]){
 const rule=rotation285(r,previous,older),pairs=new Set(),pair=(a,b)=>JSON.stringify([a,b].sort());
 for(const t of r.targets){const ids=[...rule(t).prev];if(ids.length===2)pairs.add(pair(...ids))}
 const pools=r.targets.map(t=>{
  const rotation=rule(t);
  const valid=r.people.filter(a=>possible267(a,t,r,month)),choices=[];
  function add(team){
   if(r.mentor&&team.some(p=>p.level==='novo')&&!team.some(p=>p.level==='experiente'))return;
   const ids=team.map(x=>x.id),key=ids.length===2?pair(...ids):'';
   if(!rotation.valid(ids))return;
   if(rotation.keep&&rotation.prev.has(ids[1]))team.reverse();
   const penalty=(r.pairs&&pairs.has(key)?10:0)+(t.count===1&&rotation.prev.has(ids[0])?8:0);
   choices.push({team,key,penalty});
  }
  valid.forEach((a,i)=>{if(t.count===1)add([a]);else for(let j=i+1;j<valid.length;j++)add([a,valid[j]])});
  return {t,choices};
 });
 let best=Infinity,plan=[];
 for(let round=0;round<48;round++){
  const used=new Map(),duos=new Set(),placed=new Map();let cost=0;
  const required=new Map();
  for(const pool of pools){
   pool.must=(pool.choices[0]?.team||[]).filter(a=>pool.choices.every(c=>c.team.includes(a)));
   for(const a of pool.must)required.set(a.id,(required.get(a.id)||0)+1);
  }
  const order=pools.map(v=>({...v,w:v.choices.length*(1+Math.random()*.45)})).sort((a,b)=>a.w-b.w);
  for(const {t,choices,must} of order){
   for(const a of must)required.set(a.id,required.get(a.id)-1);
   let min=Infinity,pick=null,fee=0;
   for(const c of choices){
    if(c.team.some(a=>(used.get(a.id)||0)+(required.get(a.id)||0)>=a.limit))continue;
    if(c.key&&duos.has(c.key))continue;
    const amount=c.penalty+(r.balance?c.team.reduce((v,a)=>v+2*(used.get(a.id)||0),0):0);
    const value=amount+Math.random()*(1+round%9);
    if(value<min){min=value;pick=c;fee=amount}
   }
   if(!pick){cost+=100000;continue}
   cost+=fee;duos.add(pick.key);
   pick.team.forEach(a=>used.set(a.id,(used.get(a.id)||0)+1));placed.set(t.sector,pick.team);
  }
  if(cost<best){
   best=cost;
   plan=r.targets.map(t=>{const team=placed.get(t.sector)||[];return {sector:t.sector,first:team[0]?.id||'',second:team[1]?.id||'',date:existing.find(x=>same268(x.sector,t.sector))?.date||''}});
  }
  if(best===0)break;
 }
 if(plan.some(x=>!x.first)){
  const repaired=repair286(pools,plan);
  if(repaired)return repaired;
  const used=new Map();
  for(const x of plan)for(const id of [x.first,x.second].filter(Boolean))used.set(id,(used.get(id)||0)+1);
  for(const [i,x] of plan.entries()){
   const t=r.targets[i],rot=rule(t);
   if(x.first||!rot.keep)continue;
   const stay=r.people.find(a=>rot.prev.has(a.id)&&!rot.blocked(a.id)&&possible267(a,t,r,month)&&(used.get(a.id)||0)<a.limit);
   if(stay){x.first=stay.id;used.set(stay.id,(used.get(stay.id)||0)+1)}
  }
 }
 return plan;
}

function apply277(base,month){
 const x=base.months277?.[month]||{},skip=x.skip||[];
 return {...base,targets:base.targets.filter(t=>!skip.some(s=>key268(s)===key268(t.sector))),people:base.people.map(a=>{
  const limit=x.limits?.find(v=>v.id===a.id)?.limit;
  return {...a,limit:limit??a.limit};
 })};
}
function stay287(row,i,id,get){
 for(const slot of ['first','second']){
  const el=get(slot+i+'p267');
  if(!el)continue;
  const stays=!!id&&row[slot]===id;
  el.classList.toggle('stay287',stays);
  if(stays){
   el.title=('Permanece neste setor desde o mês anterior. '+el.title).trim();
   el.setAttribute('aria-label','Auditor '+(slot==='first'?1:2)+' · '+row.sector+' · '+el.title);
  }
 }
}
function counts289(plan,people){
 const totals=new Map(people.filter(a=>a.on&&!a.inactive5).map(a=>[a.id,{id:a.id,name:a.name,limit:a.limit,sectors:[]}]));
 for(const row of plan){
  for(const id of new Set([row.first,row.second]))if(id&&totals.has(id))totals.get(id).sectors.push(row.sector);
 }
 return [...totals.values()].sort((a,b)=>b.sectors.length-a.sectors.length||a.name.localeCompare(b.name,'pt-BR'));
}
function summary289(el,plan,cfg,month,esc){
 const rows=counts289(plan,cfg.people);
 const opened=new Set(Array.from(el.querySelectorAll('details[open]'),d=>d.dataset.auditor));
 el.innerHTML=`<div class="head289"><h4>Auditorias por auditor · ${esc(month.split('-').reverse().join('/'))}</h4><small>${rows.filter(a=>a.sectors.length).length} de ${rows.length} auditores ativos escalados</small></div>
 <div class="grid289">${rows.map(a=>{
  const n=a.sectors.length;
  return `<details data-auditor="${esc(a.id)}" ${opened.has(a.id)?'open':''}><summary><span>${esc(a.name)}</span><b class="${n>a.limit?'excess289':n?'':'zero289'}">${n} ${n===1?'auditoria':'auditorias'}</b></summary>
  <div>${n?a.sectors.map(s=>esc(label268(s))).join(' · '):'Sem setor neste mês'}</div></details>`;
 }).join('')}</div>`;
}
function highlight284(plan,get){
 const prior=new Map();
 let repeated=false;
 plan.forEach((row,i)=>{
  for(const key of ['first','second']){
   const el=get(key+i+'p267');
   if(!el)continue;
   const id=row[key],seen=prior.get(id)||[];
   const again=!!id&&seen.length>0;
   el.classList.toggle('again284',again);
   el.title=again?(seen.length+1)+'ª participação nesta escala. Já aparece em '+seen.join(', ')+'.':'';
   el.setAttribute('aria-label','Auditor '+(key==='first'?1:2)+' · '+row.sector+(again?' · '+el.title:''));
   if(again)repeated=true;
   if(id)prior.set(id,[...seen,row.sector]);
  }
 });
 get('legend284').hidden=!repeated;
}
function dates283(rows,month){
 const original=rows.map(x=>x.date||''),different=new Set(original).size>1;
 const end=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).toISOString().slice(0,10);
 return {different,end,value:different?'':original[0]||'',apply(value){
  if(value&&(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<month+'-01'||value>end))return false;
  rows.forEach((r,i)=>r.date=value||original[i]);return true;
 }};
}
async function planner267(ed,month,unit,quick=''){
 const box=by5('rules274'),ticket=++stamp5;
 const active=()=>ticket===stamp5&&valid5()&&box===by5('rules274');
 box.textContent='Carregando regras e escala anterior…';
 let d;
 try{d=await nucleo5sBackend('nucleo_5s_rules267',{month})}
 catch(e){if(active())box.textContent='Não foi possível abrir as regras. Confira a tabela V267 e a API de teste. '+e.message;return}
 if(!active())return;
 const esc=x=>escapeHtml(String(x??'')),e=by5;
 if(!Array.isArray(d.older285)){box.textContent='Atualize a implantação do Apps Script de teste para a V285.';return}
 const cfg=d.rules||{targets:[],people:[],balance:true,pairs:true,rotate:true,mentor:false,own:true};
 const people=d.people.map(p=>{
  const saved=cfg.people.find(a=>a.id===p.id);
  const seed=p.seed272;
  return {on:!p.inactiveCore&&(!seed||(!seed.status&&!seed.check)),limit:seed?.limit??2,shift:seed?.shift||'',level:'',off:[],ban:seed?.sectors||[],...saved,...p,inactiveCore:!!p.inactiveCore};
 });
 const targets=cfg.targets.map(x=>({...x}));
 const all=unique268([...targets.map(x=>x.sector),...d.rows.map(x=>x.sector),...d.before.map(x=>x.sector),...ed.options,...people.flatMap(a=>a.ban)]).sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const shift=['','1','2','Comercial'];
 const opts=(values,sel,labels=values)=>values.map((v,i)=>`<option value="${esc(v)}" ${sel===v?'selected':''}>${esc(labels[i])}</option>`).join('');
 const check=(id,text,v)=>`<label><input type="checkbox" id="${id}" ${v?'checked':''}> ${text}</label>`;
 const badge=d.rules?'Revisão '+d.version:'Sugestões iniciais · confirme antes de gerar';
 box.innerHTML=`<style>
 #people267 .row269{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #edf0f3}
 #people267 .row269 label{flex-wrap:nowrap;font-weight:600;min-width:0;overflow-wrap:anywhere}
 #people267 .row269 input{flex:none}
 #people267 .row269 button{background:#f8eff2;border:0;border-radius:8px;padding:8px 12px;color:var(--wine);font-weight:600;font-size:13px;cursor:pointer}
 #people267 button[aria-expanded=true]{background:var(--wine);color:white}
 #people267 .edit269{background:#faf8f9;padding:14px;border-radius:10px;margin:3px 0 8px}
 #people267 .fields269{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:12px;margin:12px 0}
 #people267 .fields269 label{display:grid;grid-template-columns:100%}
 #people267 .fields269 select{width:100%}
 #people267 .bans269{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:10px;margin-top:10px}
 #people267 .bans269 label{flex-wrap:nowrap}
 #people267 .bans269 input{flex:none}
 #plan267{--wine:#80294a;line-height:1.5;color:#233852}
 #plan267 details,#plan267 .sheet267{border:1px solid #d9e1ea;background:white;border-radius:14px;padding:14px;margin:12px 0}
 #plan267 summary{cursor:pointer;font-weight:700;color:#273d57}
 #plan267 label{display:flex;gap:7px;align-items:center;flex-wrap:wrap;font-size:13px}
 #plan267 input[type=checkbox]{width:17px;height:17px;accent-color:var(--wine);margin:0}
 #plan267 select,#plan267 input:not([type=checkbox]){min-width:0;max-width:100%;padding:8px;border:1px solid #ccd6df;border-radius:8px}
 #plan267 .grid267{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:10px;margin:12px 0}
 #plan267 .line267{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #edf0f4}
 #plan267 .line267>label:first-child,#plan267 .line267>b{flex:1 0 160px}
 #plan267 .line267 select{max-width:min(260px,100%)}
 #plan267 .info267{padding:12px;background:#f9eff3;border-radius:10px;color:#732540;margin:12px 0}
 #plan267 small{color:#53667c}
 </style><div id="plan267"><div class="line267"><b>Planejar · ${nucleo5sUnitLabel(unit)} · ${month.split('-').reverse().join('/')}</b><button type="button" class="btn secondary" id="back267">Ver cronograma</button></div>
 <p>Configure uma vez por unidade. O cronograma usa este padrão nos próximos meses. Para mudanças temporárias, use Exceções do mês no cronograma.</p>
 <small>${badge}</small>
 <div id="setup267">
 <details open><summary>1 · Regras de distribuição</summary>
 <h4>Impedimentos</h4><div class="grid267">${check('own267','Bloquear o próprio setor',cfg.own)}${check('mentor267','Iniciante exige dupla com experiente',cfg.mentor)}</div>
 <h4>Preferências</h4><div class="grid267">${check('balance267','Equilibrar a quantidade por pessoa',cfg.balance)}${check('pairs267','Evitar duplas do mês anterior em outros setores',cfg.pairs)}</div>
 <small>Cada dupla só pode aparecer uma vez por mês na unidade. Um auditor permanece e o outro muda. Ninguém fica três meses seguidos no mesmo setor.</small></details>
 <details><summary>2 · Setores e quantidade de auditores</summary>
 <p>Os setores do cronograma entram automaticamente. Para dispensar um setor por um mês, use Exceções do mês. Para exigir um turno específico, escolha o turno na linha do setor.</p>
 <div class="line267"><input id="new267" placeholder="Nome de outro setor" maxlength="100"><button type="button" class="btn secondary" id="plus267">Adicionar setor</button></div><div id="targets267"></div></details>
 <details><summary>3 · Auditores e disponibilidade</summary>
 <p>Todos os auditores ativos do 5S participam, inclusive os sem conta. Use Configurar para alterar a situação ou os impedimentos.</p>
 <details><summary>+ Incluir auditor</summary><div class="toolbar"><input id="lookup270" placeholder="Digite parte do nome"><button type="button" class="btn secondary" id="search270">Buscar no Núcleo</button></div><div id="hits270" role="status"></div>
 <h4>Sem conta no Núcleo</h4><p>Inclua a pessoa apenas na escala 5S. O cadastro não concede acesso ao sistema.</p>
 <div class="fields269" style="display:flex;flex-wrap:wrap;align-items:end;gap:10px">
 <label>Nome<input id="name271" maxlength="90" placeholder="Nome completo"></label>
 <label>Setor de origem<input id="sector271" list="sectors271" maxlength="100" placeholder="Digite ou selecione"></label>
 <datalist id="sectors271">${all.map(x=>'<option value="'+esc(label268(x))+'"></option>').join('')}</datalist>
 <button type="button" class="btn secondary" id="add271">Incluir sem conta</button></div><div id="note271" role="status"></div></details>
 <p id="empty270" ${people.length?'hidden':''}>Nenhum auditor vinculado nesta unidade. Use Incluir auditor.</p>
 <p>A situação no Núcleo é independente do 5S. Em Configurar, altere a situação no 5S e salve as regras. A inativação mantém o histórico.</p>
 <select id="view273" aria-label="Filtrar auditores"><option value="">Todos</option><option value="active">Ativos no 5S</option><option value="off">Inativos no 5S</option><option value="core">Inativos no Núcleo</option></select>
 <input type="search" placeholder="Buscar pessoa ou setor" id="find267"><div id="people267"></div></details>
 </div><div id="stats267" class="info267"></div>
 <div class="toolbar"><button id="saveRules267" type="button" class="btn secondary">Salvar regras permanentes</button><button id="generate267" type="button" class="btn primary">Gerar sugestão</button><button type="button" class="btn secondary" id="existing267">Ajustar escala atual</button></div>
 <div id="feedback267" role="status"></div><div id="draft267"></div></div>`;

 const msg=text=>{e('feedback267').textContent=text};
 let dirty=d.stale||!d.rules||d.rules.people.some(x=>!people.some(y=>y.id===x.id)),plan=null;
 if(quick){dirty=false;monthly277();return}
 function target(name,i){
  const t=targets.find(x=>x.sector===name);
  e('targets267').insertAdjacentHTML('beforeend',`<div class="line267"><b>${esc(label268(name))}</b><select aria-label="Quantidade" id="count267_${i}">${opts([1,2],t?.count||2,['1 auditor','2 auditores'])}</select><select aria-label="Turno" id="shift267_${i}">${opts(shift,t?.shift||'',['Qualquer turno','1º turno','2º turno','Comercial'])}</select></div>`);
 }
 function ban(a,i,s,j){return check('ban267_'+i+'_'+j,esc(label268(s)),a.ban.some(x=>same268(x,s)))}
 all.forEach((s,i)=>{if(targets.some(t=>same268(s,t.sector)))target(s,i)});
 function render270(a,i){
  const div=document.createElement('div');div.dataset.search=norm267(a.name+' '+a.sector);
  div.innerHTML=`<div class="row269"><b>${esc(a.name)}</b>${a.external?'<small>Sem vínculo</small>':''}
   <span style="display:flex;flex-wrap:wrap;gap:8px;margin-left:auto;align-items:center">
   ${a.inactiveCore?'<small style="color:#943d10">Inativo no Núcleo</small>':''}
   <small id="badge273_${i}" style="color:#80294a"></small>
   ${a.seed272?.status?'<small>'+esc(a.seed272.status)+' na lista de 2026</small>':''}</span>
   <button type="button" aria-expanded="false" aria-controls="person269_${i}" aria-label="Configurar ${esc(a.name)}">Configurar</button></div>
   <div class="edit269" id="person269_${i}" hidden>
   <div class="toolbar"><button type="button" class="btn secondary" id="status273_${i}"></button><small>Altera somente as próximas escalas desta unidade. Ao reativar, a pessoa volta a participar automaticamente.</small></div>
   ${a.external?'<label>Setor de origem<input id="origin272_'+i+'" list="sectors271" maxlength="100" value="'+esc(a.sector)+'"></label>':'<small>'+esc(a.sector||'Setor não informado')+'</small>'}
   ${a.external||a.alias275?`<div style="margin:12px 0">
   <div class="toolbar"><input id="query275_${i}" aria-label="Nome no Núcleo" value="${esc(a.alias275||a.name)}" maxlength="90">
   <button type="button" class="btn secondary" id="link275_${i}">${a.external?'Vincular ao Núcleo':'Trocar vínculo'}</button></div>
   <div id="result275_${i}" role="status"></div><strong id="chosen275_${i}">${a.alias275?'Nome no 5S · '+esc(a.alias275):''}</strong></div>`:''}
   ${a.seed272?.duplicate?'<small>Existe conta com esse nome. Confira em Buscar no Núcleo antes de selecionar.</small>':''}
   <div class="fields269"><label>Turno<select id="turn267_${i}">${opts(shift,a.shift,['Sem turno definido','1º turno','2º turno','Comercial'])}</select></label>
   <label>Classificação<select id="level267_${i}">${opts(['','novo','experiente'],a.level,['Sem classificação','Iniciante','Experiente'])}</select></label>
   <label>Limite mensal<input type="number" min="0" max="120" id="limit267_${i}" value="${a.limit}"></label>
   <input type="hidden" id="off267_${i}" ${a.off.includes(month)?'checked':''}></div>
   <b>Não pode auditar</b><div class="bans269" id="banlist267_${i}">${all.map((s,j)=>ban(a,i,s,j)).join('')}</div></div>`;
  const btn=div.querySelector('button'),panel=div.querySelector('.edit269');
  btn.onclick=()=>{
   const open=panel.hidden;
   if(open)e('people267').querySelector('button[aria-expanded=true]')?.click();
   panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));
   btn.textContent=open?'Fechar':'Configurar';btn.setAttribute('aria-label',btn.textContent+' '+a.name);
  };
  e('people267').appendChild(div);
  if(a.external||a.alias275){
   const query=e('query275_'+i),result=e('result275_'+i),chosen=e('chosen275_'+i);
   query.oninput=()=>result.replaceChildren();
   e('link275_'+i).onclick=async()=>{
    const q=query.value.trim();
    if(norm267(q).length<2){result.textContent='Digite pelo menos duas letras.';return}
    result.textContent='Buscando contas da unidade…';
    try{
     const data=await nucleo5sBackend('nucleo_5s_rules267',{month,lookup270:q});
     if(!active()||q!==query.value.trim())return;
     result.textContent=data.candidates.length?'Escolha a conta pelo nome e setor. ':'Nenhuma conta ativa encontrada nesta unidade.';
     for(const c of data.candidates){
      const b=document.createElement('button');b.type='button';b.className='btn secondary';
      const label=c.name+' · '+(c.sector||'Setor não informado');
      b.textContent=label;
      b.onclick=()=>{
       const target=people.find(x=>x!==a&&(x.link275?.id||x.id)===c.id);
       if(target&&(target.alias275||target.link275||!a.external)){result.textContent='Conta já vinculada. Confira a outra linha.';return}
       if(!confirm(target?'Esta conta já está na lista. Unir '+a.name+' a '+label+' mantendo as configurações da conta existente e os impedimentos das duas linhas?':'Vincular '+(a.alias275||a.name)+' a '+label+' nesta unidade?'))return;
       a.link275=c;result.replaceChildren();chosen.textContent='Vínculo pendente · '+label+' — clique em Salvar regras.';
       const undo=document.createElement('button');undo.type='button';undo.className='btn secondary';undo.textContent='Desfazer';
       undo.onclick=()=>{delete a.link275;chosen.textContent=a.alias275||'';change()};chosen.appendChild(undo);change();
      };
      result.appendChild(b);
     }
    }catch(err){result.textContent=err.message}
   };
  }
  const status=e('status273_'+i);
  function sync273(){

   e('badge273_'+i).textContent=a.inactive5?'Inativo no 5S':'';
   status.textContent=a.inactive5?'Reativar no 5S':'Inativar no 5S';
  }
  sync273();
  status.onclick=()=>{a.inactive5=!a.inactive5;sync273();change();filter273()};

 }
 people.forEach(render270);
 e('add271').onclick=()=>{
  const name=e('name271').value.trim().replace(/\s+/g,' '),sector=e('sector271').value.trim(),note=e('note271');
  if(norm267(name).length<2||!/[a-z]/.test(norm267(name))||!norm267(sector)||/[<>]/.test(name+sector)){note.textContent='Preencha o nome e o setor de origem.';return}
  if(people.some(a=>norm267(a.name)===norm267(name))){note.textContent='Essa pessoa já está na lista. Confira o cadastro.';return}
  const member={id:'ext:'+unit+':'+norm267(name),name,sector,origins:[sector],external:true,on:true,limit:2,shift:'',level:'',off:[],ban:[]};
  render270(member,people.length);people.push(member);
  e('empty270').hidden=true;e('view273').value='';e('find267').value='';e('find267').oninput({target:e('find267')});
  e('name271').value='';e('sector271').value='';
  note.textContent=name+' incluído na lista. Clique em Salvar regras para confirmar.';change();
 };
 e('search270').onclick=async()=>{
  const q=e('lookup270').value.trim(),hits=e('hits270');
  if(norm267(q).length<2){hits.textContent='Digite pelo menos duas letras.';return}
  hits.textContent='Buscando…';
  try{
   const {candidates}=await nucleo5sBackend('nucleo_5s_rules267',{month,lookup270:q});
   if(!active()||e('lookup270').value.trim()!==q)return;
   hits.textContent='Nenhuma nova conta encontrada. Refine a busca.';
   for(const a of candidates.filter(x=>!people.some(y=>y.id===x.id))){
    if(!hits.childElementCount)hits.textContent='';
    const b=document.createElement('button');b.type='button';b.className='btn secondary';
    b.textContent='+ '+a.name+' · '+a.sector;
    b.onclick=()=>{
     if(people.some(x=>(x.link275?.id||x.id)===a.id))return;
     const member={...a,on:true,limit:2,shift:'',level:'',off:[],ban:[]};
     render270(member,people.length);people.push(member);
     e('empty270').hidden=true;e('view273').value='';e('find267').value='';e('find267').oninput({target:e('find267')});
     hits.textContent='Auditor incluído. Salve as regras para confirmar.';change();
    };
    hits.appendChild(b);
   }
  }catch(err){hits.textContent=err.message}
 };
 e('lookup270').oninput=()=>e('hits270').replaceChildren();
 function filter273(){
  const v=e('view273').value,q=norm267(e('find267').value);
  Array.from(e('people267').children).forEach((el,i)=>{
   const a=people[i];
   el.hidden=!el.dataset.search.includes(q)||(v==='off'&&!a.inactive5)||(v==='active'&&!!a.inactive5)||(v==='core'&&!a.inactiveCore);
  });
 }
 e('find267').oninput=filter273;e('view273').onchange=filter273;
 function read(){
  const r={links275:true,status273:true,manual271:true,targets:[],people:[]};
  for(const k of ['own','mentor','balance','pairs'])r[k]=e(k+'267').checked;
  all.forEach((sector,i)=>{if(e('count267_'+i))r.targets.push({sector,count:+e('count267_'+i).value,shift:e('shift267_'+i).value})});
  people.forEach((a,i)=>{
   const off=a.off.filter(x=>x!==month);if(a.off.includes(month))off.push(month);
   const alias275=a.alias275||(a.link275?a.name:'');
   r.people.push({id:a.link275?.id||a.id,alias275,origin275:a.origin275||(a.external&&a.link275?e('origin272_'+i).value.trim():''),inactive5:!!a.inactive5,...(a.external&&!a.link275?{name:a.name,sector:e('origin272_'+i).value.trim()}:{}),on:!a.inactive5,limit:Number(e('limit267_'+i).value),off,ban:all.filter((s,j)=>e('ban267_'+i+'_'+j).checked),shift:e('turn267_'+i).value,level:e('level267_'+i).value});
  });
  for(const [i,a] of people.entries()){
   if(!a.link275)continue;
   const from=r.people[i],to=r.people.find(x=>x!==from&&x.id===from.id);
   if(!to)continue;
   to.alias275=from.alias275;to.origin275=from.origin275;
   to.ban=[...new Set([...to.ban,...from.ban])];to.off=[...new Set([...to.off,...from.off])];
   to.inactive5=to.inactive5||from.inactive5;if(to.inactive5)to.on=false;
   from.merged275=true;
  }
  r.people=r.people.filter(x=>!x.merged275);return r;
 }
 function stats(){
  const r=read(),active=r.people.filter(a=>a.on&&!a.off.includes(month)&&a.limit>0);
  e('stats267').textContent=r.targets.length+' setores · '+r.targets.reduce((n,t)=>n+t.count,0)+' vagas · '+active.length+' participantes disponíveis · capacidade de '+active.reduce((n,a)=>n+a.limit,0)+' auditorias individuais';
  e('generate267').disabled=dirty;e('existing267').disabled=dirty||!d.rows.length;
 }
 function change(){edited274=true;dirty=true;plan=null;e('draft267').replaceChildren();stats();msg('Salve as mudanças no padrão antes de gerar a sugestão.')}
 e('setup267').oninput=ev=>{if(!ev.target.id.startsWith('query275_')&&!['view273','find267','new267','lookup270','name271','sector271'].includes(ev.target.id))change()};
 e('plus267').onclick=()=>{
  const s=e('new267').value.trim();if(!key268(s))return;
  const idx=all.findIndex(x=>same268(x,s));
  if(idx>=0){if(!e('count267_'+idx)){target(all[idx],idx);change()}e('count267_'+idx).focus();return;}
  const j=all.push(s)-1;target(s,j);
  people.forEach((a,i)=>e('banlist267_'+i).insertAdjacentHTML('beforeend',ban(a,i,s,j)));e('new267').value='';change();
 };
 stats();
 if(dirty)msg('Revise os participantes e salve as regras antes de gerar.');
 let edited274=false;
 pending274=()=>edited274||!!plan;
 e('back267').onclick=()=>{if(leave274())nucleo5sRenderSchedule(by5('audit5sPanel'),month)};
 async function send(mode,data,next290=null,saved290=false){
  if(!active())return;
  const buttons=Array.from(box.parentElement.querySelectorAll('input,select,button')).filter(x=>!x.disabled);
  buttons.forEach(x=>x.disabled=true);
  const out=e('feedback267');out.textContent='Confirmando gravação…';
  try{
   const requestId=crypto.randomUUID();
   if(!portalPostForm({acao:'nucleo_5s_save266',unit,month,requestId,mode,version:String(d.version),revision:String(d.revision),data:JSON.stringify(data)}))throw Error('Aguarde a sincronização do Núcleo.');
   for(let i=0;i<10;i++){
    await new Promise(resolve=>setTimeout(resolve,2000));if(!active())return;
    const reply=await portalJsonp({acao:'nucleo_5s_receipt266',requestId},30000);
    if(!active())return;
    if(!reply?.sucesso)throw Error(reply?.erro||'Falha na confirmação.');
    if(!reply.receipt)continue;
    if(!reply.receipt.ok)throw Error(reply.receipt.message);
    pending274=null;
    if(next290){
     d.version=Number(d.version)+1;
     const months=d.rules.months277??={};
     months[month]={...months[month],skip:data.skip,limits:data.limits};
     return await send('publish267',next290,null,true);
    }
    if(mode==='exceptions277'){await planner267(ed,month,unit,'generate')}else if(mode==='rules267'){await planner267(ed,month,unit);if(e('feedback267'))msg('Regras salvas. Você já pode gerar a sugestão.')}
    else{await nucleo5sRenderSchedule(by5('audit5sPanel'),month,'Escala aprovada e publicada')}
    return;
   }
   throw Error('Sem confirmação. Consulte novamente antes de repetir.');
  }catch(err){out.textContent=(saved290?'Exceções salvas. Publicação sem confirmação. ':'')+err.message;out.scrollIntoView({block:'nearest'})}
  finally{buttons.forEach(x=>x.disabled=false)}
 }
 e('saveRules267').onclick=()=>{
  const r=read();
  send('rules267',r);
 };
 e('generate267').onclick=()=>preview(false);
 e('existing267').onclick=()=>preview(true);
 function monthly277(){
  const base=d.rules;
  if(!base?.targets.length||!base.people.some(a=>a.on)||d.stale){
   box.innerHTML='<p>Para gerar a escala, confira os setores e auditores e salve as regras permanentes da unidade.</p><button type="button" class="btn primary" id="setup280">Abrir Auditores e regras</button>';
   e('setup280').onclick=()=>rules274(e('audit5sPanel'),month);return;
  }
  const x=base.months277?.[month]||{},members=base.people.filter(a=>a.on&&!a.inactive5);
  let changed=false;
  const skip=base.targets.filter(t=>!apply277(base,month).targets.includes(t));
  const notes=[...members.filter(a=>a.off.includes(month)).map(a=>a.name+' indisponível'),...members.filter(a=>x.limits?.some(l=>l.id===a.id)).map(a=>a.name+' · limite '+x.limits.find(l=>l.id===a.id).limit),...skip.map(t=>t.sector+' sem auditoria')];
  const panel=e('plan267');
  panel.innerHTML=`<p>Usando o padrão salvo de ${nucleo5sUnitLabel(unit)} para ${month.split('-').reverse().join('/')}. A escala inclui toda a unidade.</p>
   <div class="info267">Exceções salvas · ${notes.length?esc(notes.join(' • ')):'Nenhuma neste mês.'}</div>
   <div class="toolbar"><button type="button" class="btn primary" id="run277">Gerar sugestão</button>
   <button type="button" class="btn secondary" id="edit277">Ajustar escala atual</button>
   <button type="button" class="btn secondary" id="return277">Ver cronograma</button></div>
   <details id="special277"><summary>Exceções do mês</summary>
   <p>Altere só o que mudou. Deixe o limite em branco para usar o padrão. As exceções ficam restritas a este mês.</p>
   <h4>Auditores</h4>${members.map((a,i)=>`<div class="line267"><b>${esc(a.name)}</b>${check('abs277_'+i,'Indisponível',a.off.includes(month))}<label>Limite neste mês <input type="number" min="0" max="120" style="width:95px" id="lim277_${i}" placeholder="${a.limit}" value="${x.limits?.find(l=>l.id===a.id)?.limit??''}"></label></div>`).join('')}
   <h4>Setores sem auditoria neste mês</h4><div class="grid267">${base.targets.map((t,i)=>check('skip277_'+i,esc(t.sector),skip.includes(t))).join('')}</div>
   <p>Salvar exceções preserva a escala publicada até você aprovar uma nova versão.</p>
   <button type="button" class="btn primary" id="save277">Salvar exceções e gerar sugestão</button></details>
   <div id="feedback267" role="status"></div><div id="draft267"></div>`;
  pending274=()=>changed||!!plan;
  e('special277').oninput=()=>{changed=true;plan=null;e('draft267').replaceChildren();e('run277').disabled=e('edit277').disabled=true;msg('Salve as exceções para aplicar as alterações.')};
  e('save277').onclick=()=>{
   const limits=[],off=[],omitted=base.targets.filter((t,i)=>e('skip277_'+i).checked).map(t=>t.sector);
   if(omitted.length===base.targets.length){msg('Mantenha ao menos um setor para gerar a escala.');return}
   for(const [i,a] of members.entries()){
    const el=e('lim277_'+i);
    if(!el.checkValidity()){el.reportValidity();return}
    if(e('abs277_'+i).checked)off.push(a.id);
    if(el.value!==''&&+el.value!==a.limit)limits.push({id:a.id,limit:+el.value});
   }
   send('exceptions277',{off,limits,skip:omitted});
  };
  e('return277').onclick=()=>{if(leave274())nucleo5sRenderSchedule(by5('audit5sPanel'),month)};
  e('run277').onclick=()=>preview(false);
  e('edit277').disabled=!d.rows.length;e('edit277').onclick=()=>preview(true);
  if(quick==='exceptions')e('special277').open=true;
  else preview(quick==='edit');
 }
 function preview(existing){
  if(dirty||!d.rules)return;
  const effective=apply277(d.rules,month),cfg={...effective,targets:d.rules.targets};
  const skipped=cfg.targets.filter((t,i)=>e('omit290_'+i)?.checked??!effective.targets.includes(t));
  const generating={...cfg,targets:cfg.targets.filter(t=>!skipped.includes(t))};
  if(dirty)return;
  if(!cfg.targets.length||!cfg.people.some(a=>a.on)){msg('Nenhum auditor ativo disponível. Confira as situações em Auditores e regras.');return}
  const excluded=d.rows.filter(x=>!skipped.some(t=>same268(t.sector,x.sector))&&!cfg.targets.some(t=>key268(t.sector)===key268(x.sector)));
  function match(id,name){
    if(id)return id;
    const found=cfg.people.filter(a=>norm267(name)===norm267(a.name));
    return found.length===1?found[0].id:'';
  }
  const rule=rotation285(cfg,d.before,d.older285);
  plan=existing?cfg.targets.map(t=>{
    const row=d.rows.find(r=>key268(r.sector)===key268(t.sector))||{};
    return {sector:t.sector,first:match(row.first,row.auditor1),second:match(row.second,row.auditor2),date:row.date||''};
   }):generating.targets.length?generate267(generating,month,d.before,d.rows,d.older285):[];
  if(!existing){
   const generated=plan;
   plan=cfg.targets.map(t=>generated.find(x=>x.sector===t.sector)||{sector:t.sector,first:'',second:'',date:''});
  }
  const capacity282=cfg.people.filter(a=>a.on&&!a.off.includes(month)).reduce((sum,a)=>sum+a.limit,0);

  const unknown282=cfg.people.filter(a=>a.on&&a.limit>0&&!a.off.includes(month)&&!a.origins?.some(Boolean)).map(a=>a.name);
  const root=e('draft267'),dates=dates283(plan,month);
  const dateValue=root.querySelector?.('#common283')?.value??dates.value;
  root.innerHTML=`<div class="sheet267"><h3>Sugestão · ${esc(month)}</h3><p id="size290" role="status"></p>${cfg.own&&unknown282.length?'<p class="notice">Confira o próprio setor antes de aprovar. Faltam setores de origem para '+esc(unknown282.join(', '))+'.</p>':''}<p>As dispensas valem apenas para este mês e serão salvas ao aprovar. Revise todas as linhas. Publicar substitui a escala inteira deste mês. As versões anteriores ficam registradas.</p>
  <div class="info267" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
   <label style="font-weight:600">Data prevista para todos os setores
    <input id="common283" type="date" min="${esc(month)}-01" max="${dates.end}" value="${esc(dateValue)}" style="width:172px;background:white">
   </label><span id="dateHint283" role="status"></span>
  </div>
  <style>#plan267 #draft267 select.again284{background-color:#fff1bc!important;color:#674409!important;border-color:#ce9416!important;box-shadow:inset 3px 0 #ce9416;font-weight:600}#plan267 #draft267 select.again284 option{background:#fff;color:#172b40;font-weight:400}
  #plan267 #draft267 select.stay287{background-color:#d3f5e5!important;color:#064c38!important;border-color:#16805c!important;box-shadow:inset 4px 0 #16805c!important;font-weight:700!important}
  #plan267 #draft267 select.stay287.again284{box-shadow:inset 7px 0 #e4ab12!important;padding-left:14px!important}
  #plan267 #draft267 select.stay287 option{background:white;color:#172b40;font-weight:400}
  </style>
  <p style="font-size:13px"><span style="background:#d3f5e5;color:#064c38;border-radius:5px;padding:3px 7px">Verde</span> · Permanece no setor desde o mês anterior.</p>
  <p id="legend284"  hidden style="font-size:13px"><span style="background:#fff1bc;color:#674409;border-radius:5px;padding:3px 7px">Amarelo</span> · Segunda participação ou mais no mês. No campo verde, aparece como uma faixa amarela.</p>
  <div id="missing286" role="status"></div><p>Os auditores podem participar de outros setores com parceiros diferentes. Nas duplas, mantenha uma pessoa do mês anterior e troque a outra. O terceiro mês seguido no setor é bloqueado.</p>
  ${plan.map((x,i)=>`<div class="line267"><b>${esc(x.sector)}<small id="turn285_${i}" style="display:block;margin-top:4px"></small><span style="display:block;font-size:12px;font-weight:400;margin-top:5px">${check('omit290_'+i,'Sem auditoria neste mês',skipped.includes(cfg.targets[i]))}</span></b>${['first','second'].slice(0,cfg.targets[i].count).map(k=>{
    const eligible=cfg.people.filter(a=>possible267(a,cfg.targets[i],cfg,month));
    return '<select aria-label="'+k+'" id="'+k+i+'p267"><option value="">Escolher auditor</option>'+opts(eligible.map(a=>a.id),x[k],eligible.map(a=>a.name+' · '+a.sector))+'</select>'
   }).join('')}</div>`).join('')}
   <style>
   #totals289{margin:20px 0 12px;border-top:1px solid #dbe3eb;padding-top:16px}
   #totals289 .head289,#totals289 summary{display:flex;align-items:center;justify-content:space-between;gap:9px}
   #totals289 .head289{flex-wrap:wrap;margin-bottom:12px}
   #totals289 h4{margin:0;font-size:16px}
   #totals289 .grid289{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:8px;align-items:start}
   #totals289 details{padding:10px 12px;margin:0;border-radius:9px}
   #totals289 details div{font-size:12px;margin-top:8px;color:#52667b}
   #totals289 summary{font-size:13px;font-weight:600}
   #totals289 summary span{overflow-wrap:anywhere}
   #totals289 summary span:before{content:'▸ ';color:#627586}
   #totals289 details[open] summary span:before{content:'▾ '}
   #totals289 b{border-radius:14px;padding:4px 9px;background:#e6f2ff;color:#135988;font-size:12px;white-space:nowrap}
   #totals289 .zero289{background:#eef1f5;color:#536478}
   #totals289 .excess289{background:#ffe9e4;color:#963222}
   </style><section id="totals289" aria-label="Auditorias por auditor"></section>
   <div class="info267" id="warning267"></div><button type="button" class="btn primary" id="publish267">Aprovar e publicar escala</button></div>`;
  let rows,selected,skip;
  function validate(){
   skip=[];
   rows=plan.filter((x,i)=>{
    const omit=e('omit290_'+i).checked,other=e('skip277_'+i);
    if(other)other.checked=omit;
    if(omit)skip.push(x.sector);
    for(const k of ['first','second']){
     const input=e(k+i+'p267');
     if(input){input.disabled=omit;input.style.display=omit?'none':''}
     x[k]=omit?'':input?.value||'';
    }
    return !omit;
   });
   selected={...cfg,targets:cfg.targets.filter(t=>!skip.includes(t.sector))};
   const slots=selected.targets.reduce((n,t)=>n+t.count,0);
   e('size290').textContent=rows.length+' setores · '+slots+' vagas · capacidade de '+capacity282+' auditorias individuais'+(slots>capacity282?' · Faltam '+(slots-capacity282)+' vagas':'')+(skip.length?' · Sem auditoria em '+skip.join(', '):'');
   highlight284(plan,e);
   summary289(e('totals289'),rows,selected,month,esc);
   const missing=rows.filter((x,i)=>!x.first||(selected.targets[i].count===2&&!x.second));
   e('missing286').innerHTML=missing.length?'<div class="notice"><b>Escala incompleta</b><ul>'+missing.map(x=>'<li>'+esc(x.sector)+' · '+esc(missing286(cfg.targets[plan.indexOf(x)],rule(x),cfg,month,plan,d.before))+'</li>').join('')+'</ul></div>':'';
   plan.forEach((x,i)=>{
    const t=cfg.targets[i],rot=rule(t),info=e('turn285_'+i),ids=[x.first,x.second].filter(Boolean);
    if(skip.includes(x.sector)){stay287(x,i,null,e);info.textContent='Fora da escala deste mês';info.style.color='#52667b';return}
    const retained=cfg.people.filter(a=>rot.prev.has(a.id)&&!rot.blocked(a.id)&&possible267(a,t,cfg,month));
    const kept=retained.find(a=>ids.includes(a.id));
    const problem=checkRotation285({...cfg,targets:[t]},[x],rule);
    stay287(x,i,!problem&&rot.keep?kept?.id:null,e);
    info.style.color=problem?'#a03424':'#096658';
    info.textContent=ids.some(rot.blocked)?'Terceiro mês consecutivo. Troque o auditor.':rot.keep?
      (!retained.length?'Sem auditor elegível para permanecer. Confira vínculos, impedimentos e afastamentos.':
      problem?'Deve permanecer um de '+retained.map(a=>a.name).join(' ou '):kept?'Permanece · '+kept.name:'Confira a dupla.')
      :!rot.prev.size?'Sem escala anterior neste setor.':'Rodízio individual';
   });
   const field=e('common283'),value=field.value||'';
   const validDate=!field.validity?.badInput&&dates.apply(value);
   e('dateHint283').textContent=!validDate?'Escolha uma data dentro do mês da escala.':value?'Aplicada a '+rows.length+' setores.':dates.different?'As datas atuais são diferentes. Se deixar em branco, elas serão mantidas.':dates.value?'A data anterior será mantida.':'Sem data definida.';
   const problem=(!rows.length?'Mantenha ao menos um setor na escala.':'')||repeated288(rows)||(missing.length?'Complete a escala antes de publicar. Confira os avisos no início da sugestão.':'')||(!validDate?'Confira a data prevista.':'')||(excluded.length?'Inclua nas regras os setores já escalados ou ajuste a seleção antes de publicar. '+excluded.map(x=>x.sector).join(', '):'')||checkRotation285(selected,rows,rule)||issue267(selected,month,rows)||(rows.some(x=>x.date&&!x.date.startsWith(month+'-'))?'Ajuste as datas para o mês escolhido.':'');
   e('warning267').textContent=problem||'Sugestão pronta para sua aprovação. A data é opcional.';
   e('publish267').disabled=!!problem;return !problem;
  }
  e('common283').oninput=validate;root.onchange=validate;validate();
  e('publish267').onclick=()=>{
   if(!validate())return;
   const current=d.rules.months277?.[month]||{};
   const changed=JSON.stringify(current.skip||[])!==JSON.stringify(skip);
   if(!confirm('Publicar a escala de '+month+' em '+nucleo5sUnitLabel(unit)+' no teste?'+(skip.length?'\nSem auditoria em '+skip.join(', ')+'.':'')+(changed?'\nAs exceções serão salvas antes da publicação.':'')))return;
   if(!changed)return send('publish267',rows);
   const members=d.rules.people.filter(a=>a.on&&!a.inactive5);
   const off=members.filter(a=>a.off.includes(month)).map(a=>a.id);
   const limits=(current.limits||[]).filter(l=>members.some(a=>a.id===l.id));
   return send('exceptions277',{skip,off,limits},rows);
  };
  root.scrollIntoView({block:'start'});
 };
}


function span279(month,n){
 const [y,m]=month.split('-').map(Number);
 return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7);
}
function mean279(list){
 const v=list.filter(Number.isFinite);
 return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
}
function model279(month,today,scheduled,history,actions,access,scope){
 const allowed=s=>!scope||same268(s,scope);
 const permits=s=>access.canSeeAllResults||access.resultSectors.some(v=>same268(v,s));
 const records=history.filter(r=>r.sector&&allowed(r.sector)&&permits(r.sector)&&Number.isFinite(r.score)&&!/(cancel|rascunho|naoentreg|pendente)/.test(norm267(r.status)));
 const at=m=>records.filter(r=>r.date?.slice(0,7)===m);
 const current=at(month),last=at(span279(month,-1));
 const score=rows=>mean279(rows.map(r=>r.score));
 const rowsFor=(rows,s)=>rows.filter(r=>same268(s,r.sector));
 const schedule=(scheduled||[]).filter(r=>allowed(r.sector));
 const rows=unique268(schedule.map(r=>r.sector)).map(s=>{
  const r=rowsFor(schedule,s)[0],details=rowsFor(current,s);
  const confirmed=access.deliveries281?.find(v=>same268(v.sector,s))?.done;
  const state=details.length||confirmed===true?'done':confirmed!==false&&(!permits(s)||!access.available)?'unknown':r.date&&r.date<today?'late':'pending';
  return {...r,state,details,score:score(details),mine:access.auditSectors.some(v=>same268(v,s))};
 });
 const rank=unique268(current.map(r=>r.sector)).map(sector=>{
  const details=rowsFor(current,sector),avg=score(details),old=score(rowsFor(last,sector));
  return {sector,details,score:avg,delta:old===null?null:avg-old};
 }).sort((a,b)=>b.score-a.score);
 const line=Array.from({length:12},(_,i)=>{const m=span279(month,i-11);return {month:m,avg:score(at(m))}});
 const senses=['Utilização','Ordenação','Limpeza','Padronização','Autodisciplina'].map((name,i)=>({name,avg:mean279(current.map(r=>r.senses?.[i]))}));
 const open=(actions||[]).filter(a=>allowed(a.sector)&&permits(a.sector));
 const overdue=open.filter(a=>/^\d{4}-\d\d-\d\d/.test(a.dueDate)&&a.dueDate.slice(0,10)<today);
 const count=k=>rows.filter(r=>r.state===k).length;
 return {rows,rank,line,senses,open,overdue,done:count('done'),late:count('late'),pending:count('pending')+count('late'),unknown:count('unknown'),avg:score(current),n:current.length};
}
function reference291(line,legacy,access,scope){
 const months=['janeiro','fevereiro','marco','abril','maio','junho','julho'];
 return line.map(point=>{
  const m=Number(point.month.slice(5))-1;
  if(point.avg!=null||!point.month.startsWith('2026-')||!months[m])return point;
  const groups=new Map();
  for(const r of legacy){
   if(!r.sector||(scope&&!same268(scope,r.sector))||(!access.canSeeAllResults&&!access.resultSectors?.some(s=>same268(s,r.sector))))continue;
   const key=key268(r.sector),values=groups.get(key)||new Map();
   for(const [label,value,col] of r.values||[]){
    if(norm267(label)===months[m]&&Number.isFinite(value)&&value>=0&&value<=100)values.set(col,value);
   }
   if(values.size)groups.set(key,values);
  }
  const avg=mean279(Array.from(groups.values(),values=>mean279([...values.values()])));
  return avg==null?point:{...point,avg,reference:true,n:groups.size};
 });
}
async function dashboard279(host,a,month=month5()){
 const token=++stamp5,unit=nucleo5sCurrentUnit,esc=x=>escapeHtml(String(x??'')),today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
 const active=()=>valid5()&&stamp5===token&&by5('audit5sPanel')===host;
 const br=x=>x?x.slice(0,10).split('-').reverse().join('/'):'A definir';
 const num=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1});
 const pct=x=>Number.isFinite(x)?num(x)+'%':'—';
 const bar=(x,c='')=>`<div class="track279"><i class="${c}" style="width:${Math.max(0,Math.min(100,x||0))}%"></i></div>`;
 const delta=x=>x==null?'—':(x>0?'+':'')+num(x)+' p.p.';
 const yearly=[...new Set([month.slice(0,4),span279(month,-11).slice(0,4)])];
 host.innerHTML=`<div id="dash279"><div class="top279"><div><h2>Visão geral · ${nucleo5sUnitLabel(unit)}</h2><small>${a.canSeeAllResults?'Todos os setores da unidade':'Somente setores autorizados'} · Rascunhos locais ficam fora dos indicadores.</small></div><div class="filters279"><label>Mês<input type="month" min="2001-01" max="2099-12" id="m279" value="${month}"></label><label>Setor<select id="s279" disabled><option value="">Todos os autorizados</option></select></label><button type="button" id="refresh279" class="btn secondary">Atualizar</button></div></div><div id="content279" aria-live="polite"><p>Consultando escala, ações e histórico…</p></div></div>`;
 const input=by5('m279'),filter=by5('s279'),body=by5('content279');
 input.onchange=()=>{if(/^20\d\d-(0[1-9]|1[012])$/.test(input.value))dashboard279(host,a,input.value)};
 by5('refresh279').onclick=()=>dashboard279(host,a,month);
 const load=async(action,params)=>{try{const r=await nucleo5sBackend('nucleo_5s_'+action,params);return Array.isArray(r.rows)?r:null}catch{return null}};
 const hasResults=a.canSeeAllResults||a.resultSectors.length>0;
 const [schedule,acts,...years]=await Promise.all([load('schedule',{month,sector:'',track281:'1'}),hasResults?load('actions',{status:'open',sector:''}):null,...yearly.map(year=>hasResults?load('history',{year,sector:''}):null)]);
 if(!active())return;
 const history=years.flatMap(x=>x?.rows||[]),access={...a,available:!!years[0],auditSectors:schedule?.access?.auditSectors||[]};
 access.deliveries281=schedule?.deliveries281||[];
 const drafts281=new Set();
 if(month===month5())await Promise.all(access.auditSectors.map(async s=>{
  if(await draft281(key281(getSession(),{unit,month},s)))drafts281.add(key268(s));
 }));
 if(!active())return;
 const legacy=unit==='matriz'?(years[yearly.indexOf('2026')]?.legacy||[]).filter(r=>a.canSeeAllResults||a.resultSectors?.some(s=>same268(s,r.sector))):[];
 const sectors=unique268([...(schedule?.rows||[]),...legacy,...history.filter(r=>r.date>=span279(month,-11)&&r.date.slice(0,7)<=month),...(acts?.rows||[])].map(r=>r.sector).filter(Boolean)).sort((x,y)=>x.localeCompare(y,'pt-BR'));
 for(const s of sectors)filter.add(new Option(label268(s),s));
 filter.disabled=!sectors.length;
 const state={late:'Atrasada',pending:'Pendente',done:'Entregue',unknown:'Sem consulta'};
 const chip=k=>`<span class="chip279 ${k}">${state[k]}</span>`;
 const missing=[!schedule?'cronograma':'',hasResults&&!acts?'ações':'',...yearly.map((y,i)=>hasResults&&!years[i]?'histórico de '+y:'')].filter(Boolean);
 const details=rs=>rs.map(r=>`<p><b>${esc(br(r.actual||r.date))} · ${pct(r.score)}</b> · ${esc([r.auditor1,r.auditor2].filter(Boolean).join(' e ')||'Auditores não informados')}</p><div class="small">${(r.senses||[]).map((v,i)=>['Utilização','Ordenação','Limpeza','Padronização','Autodisciplina'][i]+' '+pct(v)).join(' · ')}</div>`).join('');
 function render(){
  const z=model279(month,today,schedule?.rows,history,acts?.rows,access,filter.value),n=z.rows.length;
  const countable=!!schedule&&access.available&&n>z.unknown,completion=countable?100*z.done/(n-z.unknown):null;
  const previous=z.line[10].avg,diff=previous==null||z.avg==null?null:z.avg-previous;
  const metric=(title,val,sub,cls='')=>`<div class="box279 metric279 ${cls}"><small>${title}</small><strong>${val}</strong><small>${sub}</small></div>`;
  const drops=z.rank.filter(r=>r.delta<-.05).sort((x,y)=>x.delta-y.delta);
  const series=reference291(z.line,legacy,access,filter.value).map((v,i)=>({...v,x:28+i*43,y:130-(v.avg||0)*1.03}));
  const chart=`<svg viewBox="0 0 530 164" role="img" aria-label="Médias mensais dos últimos doze meses">${[27,78,130].map(y=>'<path stroke="#e1e8ef" d="M10 '+y+'H520"/>').join('')}${series.map((v,i)=>{
   const prev=series[i-1],color=v.reference?'#a25a08':'#0c6983';return `<text x="${v.x}" y="153" text-anchor="middle">${['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][+v.month.slice(5)-1]}</text>${v.avg==null?'':`${prev?.avg!=null&&prev.reference===v.reference?`<path stroke="${color}" ${v.reference?'stroke-dasharray="5 3"':''} stroke-width="3" d="M${prev.x} ${prev.y} L${v.x} ${v.y}"/>`:''}<circle cx="${v.x}" cy="${v.y}" r="4" fill="${color}"><title>${v.reference?'Histórico sem ano confirmado · '+v.n+' setor(es)':v.month} · ${num(v.avg)}%</title></circle><text x="${v.x}" y="${v.y-10}" text-anchor="middle" font-weight="700">${num(v.avg)}</text>`}`;
  }).join('')}</svg>`;
  const mine=z.rows.filter(r=>r.mine);
  const tr=r=>`<tr><td>${r.details.length?`<details><summary>${esc(label268(r.sector))}</summary>${details(r.details)}</details>`:esc(label268(r.sector))}</td><td>${esc([r.auditor1,r.auditor2].filter(Boolean).join(' e ')||'A definir')}</td><td>${esc(br(r.date))}</td><td>${pct(r.score)}</td><td>${chip(r.state)}</td></tr>`;
  body.innerHTML=`${missing.length?'<p class="notice">Consulta indisponível para '+esc(missing.join(', '))+'. Clique em Atualizar para tentar novamente.</p>':''}
  ${mine.length?`<div class="mine279"><b>Minha escala</b>${mine.map((r,i)=>{
   const done=r.state==='done',unknown=r.state==='unknown',draft=drafts281.has(key268(r.sector));
   const label=done?'Auditoria realizada':unknown?'Entrega não confirmada':draft?'Em andamento':r.state==='late'?'Atrasada':'Pendente';
   return `<div class="task281"><b>${esc(label268(r.sector))} · Previsão ${esc(br(r.date))}</b>
   <span class="chip279 ${r.state}">${label}</span>
   ${!done&&!unknown&&month===month5()&&a.canAudit?`<button type="button" class="btn" data-task281="${i}">${draft?'Continuar auditoria':'Fazer auditoria'}</button>`:''}</div>`;
  }).join('')}</div>`:''}
  <div class="metrics279">${metric('Setores previstos',schedule?n:'—',br(month))}${metric('Entregues',countable?z.done:'—',countable?pct(completion)+' concluído':'Sem base de comparação','good279')}${metric('Pendentes',countable?z.pending:'—',countable?z.late+' em atraso':'Sem base de comparação',z.late?'bad279':'')}${hasResults?metric('Média do mês',pct(z.avg),diff==null?z.n+' com nota':delta(diff)+' vs. mês anterior','blue279')+metric('Ações vencidas',acts?z.overdue.length:'—',acts?z.open.length+' abertas hoje':'Sem consulta',z.overdue.length?'bad279':''):''}</div>
  <div class="cols279"><section class="box279"><div class="top279"><h3>Auditorias do mês</h3><select aria-label="Filtrar situação" id="state279"><option value="">Todas</option><option value="open">Pendentes e atrasadas</option><option value="late">Atrasadas</option><option value="done">Entregues</option></select></div>
  ${countable?bar(completion):''}<div class="scroll279"><table><thead><tr><th>Setor</th><th>Auditores</th><th>Previsão</th><th>Nota</th><th>Situação</th></tr></thead><tbody id="rows279"></tbody></table></div>
  <small>${z.unknown?'Há setores sem acesso ao resultado ou sem consulta disponível. Eles ficam fora da taxa. ':''}Entrega indica uma nota registrada no histórico do mês. Atraso considera a data prevista.</small></section>
  <section class="box279"><h3>Pontos de atenção</h3><div class="alerts279">${[
   ...z.rows.filter(r=>r.state==='late').map(r=>'<p><b>'+esc(r.sector)+'</b> · Auditoria prevista para '+esc(br(r.date))+'</p>'),
   ...z.overdue.map(r=>'<p><b>'+esc(r.sector)+'</b> · Ação vencida em '+esc(br(r.dueDate))+'<br>'+esc(r.description)+'</p>'),
   ...drops.map(r=>'<p><b>'+esc(r.sector)+'</b> · '+delta(r.delta)+' em relação ao mês anterior</p>'),
   ...z.rows.filter(r=>r.state==='pending'&&!r.date).map(r=>'<p>'+esc(r.sector)+' · Definir data</p>')
  ].join('')||'<p>Sem alertas nos dados disponíveis.</p>'}</div><small>As ações refletem a situação atual, independentemente do mês.</small></section></div>
  ${hasResults?`<div class="cols279"><section class="box279"><h3>Evolução da média · ${series[0].month.slice(0,4)===month.slice(0,4)?month.slice(0,4):series[0].month.split('-').reverse().join('/')+' a '+month.split('-').reverse().join('/')}</h3><div class="chart279">${series.some(v=>v.avg!=null)?chart:'<p>Sem notas no período.</p>'}</div><small>${series.some(v=>v.reference)?'<b style="color:#0c6983">Azul · Auditorias com data</b><br><b style="color:#a25a08">Tracejado · Histórico sem ano confirmado</b><br>Os pontos em laranja são referências, sem confirmação de que sejam de 2026. Calculamos a média de cada setor e depois a média dos setores. Esses valores não entram nos indicadores.':'Percentual médio das auditorias com nota. Meses sem dados ficam em branco.'}</small></section>
  <section class="box279"><h3>Desempenho por senso</h3>${z.senses.some(v=>v.avg!=null)?z.senses.map(v=>`<div class="sense279"><span>${v.name}</span>${bar(v.avg)}<b>${pct(v.avg)}</b></div>`).join(''):'<p>Sem notas por senso neste mês.</p>'}</section></div>
  <section class="box279"><h3>Ranking dos setores · ${esc(br(month))}</h3><small>Variação em pontos percentuais sobre o mês anterior. Selecione um setor para ver as auditorias.</small>
  ${z.rank.map((r,i)=>`<details class="rank279"><summary><span>${i+1}. ${esc(label268(r.sector))}</span>${bar(r.score)}<b>${pct(r.score)}</b><span class="${r.delta<0?'bad279':''}">${delta(r.delta)}</span></summary>${details(r.details)}</details>`).join('')||'<p>Sem notas disponíveis.</p>'}</section>`:''}`;
  const status=by5('state279');
  function table(){
   const list=z.rows.filter(r=>!status.value||status.value===r.state||(status.value==='open'&&['late','pending'].includes(r.state)));
   by5('rows279').innerHTML=list.map(tr).join('')||'<tr><td colspan="5">'+(!schedule?'Escala indisponível.':'Nenhum setor nesta seleção.')+'</td></tr>';
  }
  status.onchange=table;table();
  for(const btn of body.querySelectorAll('[data-task281]'))btn.onclick=()=>nucleo5sShowPanel('audit',mine[Number(btn.dataset.task281)].sector);
 }
 filter.onchange=render;render();
}
