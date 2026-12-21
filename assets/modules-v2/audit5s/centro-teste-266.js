// Centro 5S de teste. Somente leituras remotas.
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
 return [...new Set(access5.resultSectors.concat(schedule?access5.auditSectors:[]))].map(x=>'<option>'+escapeHtml(x)+'</option>').join('');
}
function showAudit5S(){
 const s=getSession();if(!s?.authToken)return;
 view('audit5sView');setNav('audit5s');
 const units=unit5();
 return nucleoOpen5SUnit(units.includes(explicitPortalUnit(s.unit))?explicitPortalUnit(s.unit):units[0]);
}
async function nucleoOpen5SUnit(unit){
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
  cards.style.display='grid';
  for(const b of cards.querySelectorAll('button')){
   const kind=b.getAttribute('onclick').split("'")[1];
   b.style.display=(kind==='audit'?!a.canAudit:kind!=='tutorial'&&!(kind==='schedule'&&a.canAudit)&&!a.canSeeAllResults&&!a.resultSectors.length)?'none':'';
  }
  nucleo5sShowPanel('home');
 }catch(e){if(seq===stamp5)host.textContent='Falha ao abrir o Centro 5S. '+e.message}
}
function nucleo5sShowPanel(kind){
 if(!access5||!valid5())return showAudit5S();
 ++stamp5;
 const h=by5('audit5sPanel'),a=access5;
 h.replaceChildren();
 if(kind==='home'){
  h.textContent='Escala de '+a.month+' · '+(a.canAudit?a.auditSectors.join(', '):'Sem auditoria atribuída')+'. Resultados disponíveis para '+(a.canSeeAllResults?'toda a unidade':a.resultSectors.join(', ')||'nenhum setor')+'.';
 }else if(kind==='tutorial'){
  h.innerHTML='<h3>Como testar a auditoria</h3><p>Escolha o setor da escala deste mês. Avalie cada item de 0 a 3 e anote o que observou. Na entrevista, registre a pergunta e a resposta sem dados pessoais.</p><p>O rascunho fica neste navegador. A simulação não altera o resultado do ciclo, não cria ações oficiais e não envia notificações.</p>';
 }else if(kind==='audit'){
  if(a.canAudit&&a.month===month5())check5(h,a);else h.textContent='Confira a escala do mês atual.';
 }else if(a.canSeeAllResults||a.resultSectors.length||(kind==='schedule'&&a.canAudit)){
  const render={schedule:nucleo5sRenderSchedule,actions:nucleo5sRenderActions,history:nucleo5sRenderHistory,cycle:nucleo5sRenderCycle}[kind];
  if(render)render(h);
 }
}
function check5(h,a){
 const u=getSession(),seq=stamp5;
 h.innerHTML='<h3>Simulação local · '+nucleo5sUnitLabel(a.unit)+'</h3><p>Sem envio. Use dados fictícios. As respostas ficam neste navegador.</p><label>Setor da escala <select></select></label><form style="margin-top:14px"></form>';
 const sel=h.querySelector('select'),form=h.querySelector('form');
 a.auditSectors.forEach(s=>sel.add(new Option(s,s)));
 function draw(){
  const sector=sel.value;
  if(!valid5()||!a.auditSectors.includes(sector)||seq!==stamp5)return;
  const key='teste-5s-v1:'+JSON.stringify([u.personId||u.email||u.name,u.sector,a.unit,a.month,sector]);
  const groups=questions5[a.unit],labels=['Ruim','Regular','Bom','Excelente'];
  form.innerHTML=groups.map(g=>'<fieldset style="border:1px solid #ccd9e4;border-radius:12px;margin:12px 0;padding:14px"><legend><strong>'+escapeHtml(g.nome)+'</strong></legend>'+g.itens.map(it=>{
   const code=it.cod;
   return '<div style="padding:12px 0"><b>'+escapeHtml(it.label)+'</b><p class="small">'+escapeHtml(it.lembrete||'')+'</p>'+(code==='5.5'?'<p>Indicador automático de R.O.s indisponível na simulação.</p>':
   '<select aria-label="Nota '+code+'" name="nota'+code+'"><option value="">Escolha a nota</option>'+labels.map((l,i)=>'<option value="'+i+'">'+i+' · '+l+'</option>').join('')+'</select><textarea name="obs'+code+'" aria-label="Observação '+code+'" placeholder="'+(code==='5.2'?'Pergunta e resposta':'Observação e ação sugerida')+'"></textarea>')+'</div>';
  }).join('')+'</fieldset>').join('')+'<button type="submit" class="btn primary">Salvar rascunho local</button> <output role="status"></output>';
  const out=form.querySelector('output');
  try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const el of form.elements)if(el.name)el.value=saved[el.name]??''}
  catch(e){out.textContent='Não foi possível recuperar o rascunho.';return}
  function save(e){
   e.preventDefault();
   if(!valid5()||seq!==stamp5||a.month!==month5())return;
   try{const data=Object.fromEntries(new FormData(form));localStorage.setItem(key,JSON.stringify(data));out.textContent='Salvo neste navegador às '+new Date().toLocaleTimeString('pt-BR')+'.'}
   catch(e){out.textContent='Falha ao salvar. Mantenha a tela aberta.'}
  }
  form.oninput=save;form.onsubmit=save;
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
function nucleo5sRenderSchedule(host){
 host.innerHTML=`<div class="card" style="padding:18px">
 <div style="display:flex;justify-content:space-between;gap:12px"><h3>Cronograma · ${nucleo5sUnitLabel(nucleo5sCurrentUnit)}</h3><button type="button" class="btn secondary" onclick="nucleo5sShowPanel('home')">Voltar</button></div>
 <div class="toolbar"><label>Mês <input type="month" id="month266" value="${month5()}"></label>
 <label>Setor <select id="filter266"><option value="">Todos os autorizados</option>${nucleo5sSectorOptions(true)}</select></label>
 <button type="button" class="btn primary" id="load266">Consultar</button></div>
 <div id="schedule266" style="margin-top:18px" aria-live="polite"></div></div>`;
 by5('load266').onclick=()=>nucleo5sLoadSchedule();
 by5('month266').onchange=by5('filter266').onchange=()=>nucleo5sLoadSchedule();
 return nucleo5sLoadSchedule();
}
async function nucleo5sLoadSchedule(message=''){
 const box=by5('schedule266'),month=by5('month266').value,sector=by5('filter266').value,unit=nucleo5sCurrentUnit;
 const ticket=++stamp5;
 if(!month){box.textContent='Escolha o mês.';return}
 box.textContent='Consultando escala…';
 try{
 const data=await nucleo5sBackend('nucleo_5s_schedule',{month,sector});
 if(ticket!==stamp5)return;
 if(month===month5()&&data.access)access5=data.access;
 const ed=data.editor,rows=ed?ed.rows:data.rows,esc=v=>escapeHtml(String(v||''));
 if(!Array.isArray(rows))throw Error('Resposta sem escala.');
 box.innerHTML=`<div class="small">${message?esc(message)+' · ':''}${rows.length} setor(es) · ${esc(month.split('-').reverse().join('/'))}</div>
 ${ed?`<div class="toolbar" style="margin:12px 0"><button type="button" class="btn primary" id="add266">+ Escalar setor</button><span class="small">${ed.revision?'Versão '+ed.revision+' · '+esc(ed.by)+' · '+new Date(ed.at).toLocaleString('pt-BR'):month.startsWith('2026-')?'Escala original de 2026':'Novo mês'}</span></div><div id="edit266"></div>`:''}
 ${rows.length?`<div style="overflow:auto"><table><thead><tr><th>Setor</th><th>Data prevista</th><th>Auditor 1</th><th>Auditor 2</th>${ed?'<th>Escala</th>':''}</tr></thead><tbody>
 ${rows.map((r,i)=>`<tr><td>${esc(r.sector)}</td><td>${r.date?esc(r.date.split('-').reverse().join('/')):'A definir'}</td><td>${esc(r.auditor1)||'A definir'}</td><td>${esc(r.auditor2)||'—'}</td>${ed?'<td><button type="button" class="btn secondary" data-change="'+i+'">Editar</button></td>':''}</tr>`).join('')}</tbody></table></div>`:'<p>Nenhuma escala para este filtro.</p>'}`;
 if(!ed)return;
 const filter=by5('filter266');
 for(const s of ed.options)if(!Array.from(filter.options).some(o=>o.value===s))filter.add(new Option(s,s));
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
 for(const s of ed.options)by5('sectors266').appendChild(new Option(s,s));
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
  if(!old&&ed.options.some(x=>x.trim().toLowerCase()===target.toLowerCase())&&rows.some(x=>x.sector.toLowerCase()===target.toLowerCase())){status.textContent='Este setor já consta na escala. Use Editar.';return}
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
      const items=(r.items||[]).map(x=>'<tr><td>'+enc(x[0])+'</td><td>'+enc(x[1])+'</td><td>'+enc(x[2])+'</td></tr>').join('');
      return `<details style="margin:9px 0;border:1px solid #cfdae4;border-radius:12px;padding:14px"><summary style="cursor:pointer"><b>${enc(r.sector)} · ${pct(r.score)}</b> &nbsp; ${enc(br(r.date))} · ${enc(r.status)} · ${enc(r.id)}</summary>
      <p>Auditores · ${enc([r.auditor1,r.auditor2].filter(Boolean).join(' e ')||'Não informado')}</p>
      ${r.actual?'<p>Realizada em '+enc(br(r.actual))+'. A data de referência define o ciclo.</p>':''}
      <div style="display:flex;gap:14px;flex-wrap:wrap">${rates}</div>
      ${items?'<table style="margin-top:12px"><thead><tr><th>Item</th><th>Avaliação</th><th>Pontos</th></tr></thead><tbody>'+items+'</tbody></table>':'<p class="small">Sem respostas individuais confirmadas para esta auditoria.</p>'}</details>`;
    }).join('');
    box.innerHTML='<div class="small">'+enc(data.origin||'Supabase')+(data.origin?' · Acervo de 2026 até 17/12/2026':'')+'</div>'+cards+list+old;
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

