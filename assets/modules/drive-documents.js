/* Pastas, respostas externas e documentos: dados confirmados na base central. */
const nucleoDriveLabels={ros:'R.O.s',pdcas:'PDCAs',standard:'Documentos padrão',requested:'Documentos solicitados',templates:'Modelos editáveis'};
let nucleoDriveState={unit:'matriz',tab:'pdca',files:[],offset:0,pdcaFiles:[],templates:[],documents:[],selectedPdf:null,parsed:null,links:[],previousId:'',busy:false,pdcaLimit:5,documentLimit:5};
function nucleoDriveUnit(){return getSession()?.role==='quality'?'filial':document.getElementById('qualityConfigUnit')?.value||nucleoDriveState.unit||'matriz';}
function nucleoDriveEscape(v){return escapeHtml(String(v??''));}
function nucleoDriveStatus(text){const el=document.getElementById('ndStatus');if(el)el.textContent=text;}
async function nucleoDriveApi(action,params={},timeout=60000){const r=await portalJsonp({acao:action,unit:nucleoDriveState.unit,...params},timeout);if(!r?.sucesso)throw new Error(r?.erro||'A base central não confirmou a operação.');return r;}
async function nucleoDriveMutation(action,params){
 if(nucleoDriveState.busy)throw new Error('Aguarde a operação atual.');nucleoDriveState.busy=true;
 const id='ND-'+Date.now()+'-'+Math.random().toString(36).slice(2);let timedOut=false;
 try{
  if(!navigator.onLine)throw new Error('Conecte à internet para salvar na base central.');
  if(!portalPostForm({acao:action,unit:nucleoDriveState.unit,eventoId:id,...params}))throw new Error('Não foi possível enviar a operação.');
  const until=Date.now()+150000;
  while(Date.now()<until){
   await new Promise(r=>setTimeout(r,1800));let result;
   try{result=await portalJsonp({acao:'nucleo_drive_status',eventoId:id},Math.min(30000,Math.max(1000,until-Date.now())));}
   catch(err){if(action==='nucleo_test_docs_mutation'&&params.mode==='request'&&Date.now()<until)continue;throw err;}
   if(result?.pending)continue;
   if(!result?.sucesso)throw new Error(result?.erro||'Falha na operação.');return result;
  }
  timedOut=true;throw new Error('A confirmação demorou. Reabra a lista antes de tentar novamente para conferir se foi salvo.');
 }finally{nucleoDriveState.busy=false;}
}
function nucleoDriveInstallSettings(){
 const card=document.getElementById('unitQualitySettings');if(!card||document.getElementById('nucleoDriveFolders'))return;
 const box=document.createElement('section');box.id='nucleoDriveFolders';box.className='unit-settings-section';box.style.margin='16px 0';
 box.innerHTML='<h4>Pastas do Drive desta unidade</h4><p class="small">Cole o link de cada pasta. A validação usa o acesso do Apps Script.</p>'+Object.entries(nucleoDriveLabels).map(([k,label])=>'<label style="display:block;margin:10px 0"><span class="small">'+label+'</span><div style="display:flex;gap:8px"><input id="ndFolder_'+k+'" type="url" placeholder="https://drive.google.com/drive/folders/…"><button class="btn secondary" type="button" onclick="nucleoDriveValidateFolder(\''+k+'\')">Validar acesso</button></div><span id="ndFolderStatus_'+k+'" class="small"></span></label>').join('');
 card.querySelector('.unit-settings-footer')?.before(box);
 const unit=document.getElementById('qualityConfigUnit').value,c=unitConfiguration(unit)||{};
 Object.keys(nucleoDriveLabels).forEach(k=>{document.getElementById('ndFolder_'+k).value=c.driveFolders?.[k]||'';});
}
async function nucleoDriveValidateFolder(kind){const el=document.getElementById('ndFolderStatus_'+kind);el.textContent='Validando…';try{const r=await nucleoDriveApi('nucleo_drive_validate',{unit:nucleoDriveUnit(),kind,link:document.getElementById('ndFolder_'+kind).value});el.textContent='Acesso confirmado: '+r.name;}catch(e){el.textContent=e.message;}}
async function nucleoDriveShow(tab='pdca',initialLink=null){
 if(!isAdmin())return;
 nucleoDriveState.initialPdcaLink=initialLink;
 nucleoDriveState.unit=initialLink?.unit||nucleoDriveUnit();nucleoDriveState.tab=tab;
 if(initialLink){nucleoDriveState.pdcaPanel='import';nucleoDriveState.previousId='';}
 let host=document.getElementById('nucleoDriveOverlay');if(host)host.remove();host=document.createElement('div');host.id='nucleoDriveOverlay';host.style.cssText='position:fixed;inset:0;background:#16324d88;z-index:99990;display:flex;padding:20px;align-items:center;justify-content:center';
 host.innerHTML='<div style="background:white;border-radius:16px;padding:22px;width:min(1150px,100%);max-height:94vh;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 style="margin:0">Arquivos e documentos</h2><button class="btn secondary" onclick="document.getElementById(\'nucleoDriveOverlay\').remove()">Fechar</button></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0"><select id="ndUnit" '+(getSession()?.role==='quality'?'disabled':'')+'><option value="matriz">Unidade São Bento do Sul</option><option value="filial">Unidade Linhares</option></select><button class="btn secondary" onclick="nucleoDriveSwitchTab(\'pdca\')">Respostas de PDCA</button><button class="btn secondary" onclick="nucleoDriveSwitchTab(\'templates\')">Modelos de documentos</button><button class="btn secondary" onclick="nucleoDriveSwitchTab(\'requests\')">Preencher solicitação</button></div><p id="ndStatus" role="status" class="small">Consultando a base central…</p><div id="ndContent"></div></div>';
 if(tab==='pdca'){
  view('pdcaImportView');setNav('externalPdcas');host.style.cssText='';
  host.firstElementChild.style.cssText='';
  host.querySelector('button').remove();
  const pane=document.getElementById('pdcaImportView');pane.replaceChildren(host);
 }else{document.body.appendChild(host);if(tab==='requests')host.querySelectorAll('button[onclick*="nucleoDriveSwitchTab"]').forEach(b=>b.remove());}
 document.getElementById('ndUnit').value=nucleoDriveState.unit;document.getElementById('ndUnit').onchange=async()=>{if(nucleoDriveState.busy){document.getElementById('ndUnit').value=nucleoDriveState.unit;return;}nucleoDriveState.unit=document.getElementById('ndUnit').value;nucleoDriveState.initialPdcaLink=null;nucleoDriveState.selectedPdf=null;nucleoDriveState.previousId='';await nucleoDriveRefresh();};await nucleoDriveRefresh();
 if(initialLink?.existingIds?.length&&nucleoDriveState.initialPdcaLink===initialLink){
   const files=nucleoDriveState.pdcaFiles.filter(x=>initialLink.existingIds.includes(x.id)&&x.unit===nucleoDriveState.unit);
   const box=document.getElementById('ndPdcaConfirm');if(box){const message=document.createElement('p');message.textContent='Há mais de um PDF vinculado à R.O. Escolha qual deve ser regularizado.';box.append(message);files.forEach(record=>{const button=document.createElement('button');button.className='btn secondary';button.textContent=record.fileName;button.onclick=()=>nucleoDriveApplyExisting(record,[]);box.append(button);});}
 }
 if(initialLink?.existingId&&nucleoDriveState.initialPdcaLink===initialLink){
   const record=nucleoDriveState.pdcaFiles.find(x=>x.id===initialLink.existingId&&x.unit===nucleoDriveState.unit);
   if(record)nucleoDriveApplyExisting(record,[]);
   else nucleoDriveStatus('O vínculo mudou na base. Selecione o PDF ou sincronize novamente.');
 }
}
async function nucleoDriveRefresh(){try{const r=await nucleoDriveApi(nucleoDriveState.tab==='requests'?'nucleo_test_docs_read':'nucleo_drive_overview',nucleoDriveState.tab==='requests'?{mode:'overview'}:{});Object.assign(nucleoDriveState,{pdcaFiles:r.pdcaFiles||[],templates:r.templates||[],documents:r.documents||[],linkEditingApi:r.pdcaLinkEditingVersion||0});nucleoDriveSwitchTab(nucleoDriveState.tab);nucleoDriveStatus('Dados da unidade consultados na base central.');}catch(e){nucleoDriveStatus(e.message);}}
function nucleoDriveSwitchTab(tab){const spec=tab==='pdca'?['pdca','import']:tab==='templates'?['processes','templates']:['documents','prepare'];if(!nucleoFeatureRequire(...spec))return;if(nucleoDriveState.busy)return;nucleoDriveState.tab=tab;const host=document.getElementById('ndContent');if(!host)return;if(tab==='pdca')nucleoDrivePdcaPage(nucleoDriveState.pdcaPanel||'import');else if(tab==='templates')nucleoDriveRenderTemplates();else nucleoDriveRenderRequests();}
function nucleoDriveRenderPdca(){
 const h=document.getElementById('ndPdcaPanel')||document.getElementById('ndContent');
 if(!h)return;
 h.innerHTML='<div class="card" style="padding:18px"><h3>Importar resposta de PDCA</h3><p class="small">O PDF pode responder a várias R.O.s. Confira cada vínculo com o setor antes de salvar. O upload não encerra a ocorrência.</p><input id="ndPdf" type="file" accept="application/pdf"><button class="btn primary" onclick="nucleoDriveReadLocal()">Identificar PDF</button><button class="btn secondary" onclick="nucleoDriveListPdfs(false)">Selecionar na pasta do Drive</button><div id="ndDriveFiles"></div><div id="ndPdcaConfirm"></div></div>';
}
function nucleoDrivePdcaPage(panel){
 nucleoDriveState.pdcaPanel=panel;
 const host=document.getElementById('ndContent');
 const tabs=[
   ['import','Importar PDF'],
   ['history','Histórico de importações'],
   ['missing','R.O.s sem resposta'],
   ['no_pdca','R.O.s sem PDCA']
 ];
 host.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">'+
   tabs.map(([key,label])=>'<button class="btn '+(key===panel?'primary':'secondary')+'" onclick="nucleoDrivePdcaPage(\''+key+'\')">'+label+'</button>').join('')+
   '</div><div id="ndPdcaPanel"></div>';

 const box=document.getElementById('ndPdcaPanel');

 if(panel==='import'){
   nucleoDriveRenderPdca();
   return;
 }

 if(panel==='no_pdca'){
   box.innerHTML=
     '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px">'+
       '<div><h3 style="margin:0">R.O.s marcadas como sem PDCA</h3>'+
       '<p class="small" style="margin:5px 0 0">Lista das R.O.s em que o SGQ marcou “Não tem PDCA”. Esta lista não inclui R.O.s apenas aguardando resposta.</p></div>'+
       '<input id="ndPdcaSearch" style="min-width:280px" placeholder="Buscar R.O., cliente ou setor" oninput="nucleoDrivePdcaRows()">'+
     '</div>'+
     '<div id="ndPdcaRows"></div>';
   nucleoDrivePdcaRows();
   return;
 }

 box.innerHTML=
   '<input id="ndPdcaSearch" placeholder="Buscar R.O., setor ou arquivo" oninput="nucleoDrivePdcaRows()">'+
   '<p class="small">Dados da unidade selecionada. Para conferir pendências, mantenha as R.O.s sincronizadas.</p>'+
   '<div id="ndPdcaRows"></div>';
 nucleoDrivePdcaRows();
}
function nucleoDrivePdcaRows(){
 const query=sectorCompareKey(document.getElementById('ndPdcaSearch')?.value||'');
 let rows=[];

 if(nucleoDriveState.pdcaPanel==='history'){
   rows=nucleoDriveState.pdcaFiles.slice().reverse().map(p=>({
     text:p.fileName+' · '+p.links.map(l=>l.ro+' / '+l.sector).join(', '),
     status:p.importComplete===false?'Importação incompleta':'Importado · V'+p.version,
     fileId:p.fileId,recordId:p.id,latest:!nucleoDriveState.pdcaFiles.some(x=>x.previousId===p.id)
   }));
 }else if(nucleoDriveState.pdcaPanel==='no_pdca'){
   const review=typeof nucleoPdcaReviewMap2026==='function'?nucleoPdcaReviewMap2026():{};
   const triageMap=getSavedTriageMap();
   const groups=new Map();

   (getAllRoRecords()||[]).forEach(r=>{
     if(explicitRecordUnit(r)!==nucleoDriveState.unit)return;
     const ro=String(r?.numero||r?.id||r?.codigo||'').trim();
     if(!ro)return;
     const origin=String(r?.origemBase||r?.raw?.__origemBase||'').trim();
     const canonical=typeof nucleoPdcaReviewCanonical2026==='function'
       ? nucleoPdcaReviewCanonical2026(ro,origin)
       : ro;
     if(!canonical||review?.[canonical]?.decision!=='no')return;

     const groupKey=canonical+'|'+normalizePortalUnit(explicitRecordUnit(r)||r?.unidade||'');
     const list=groups.get(groupKey)||[];
     list.push(r);
     groups.set(groupKey,list);
   });

   groups.forEach(list=>{
     const r=typeof nucleoPdcaPreferredRo2026==='function'
       ? nucleoPdcaPreferredRo2026(list,triageMap)
       : list[0];
     if(!r)return;

     const ro=String(r?.numero||r?.id||r?.codigo||'').trim();
     const origin=String(r?.origemBase||r?.raw?.__origemBase||'').trim();
     const sector=typeof effectiveRoSector==='function'
       ? (effectiveRoSector(r,triageMap)||'Não direcionado')
       : (r?.setor||'Não direcionado');
     const date=typeof formatDateBR==='function'
       ? formatDateBR(r?.data||r?.dataRegistro||r?.dataSolicitacao||'')
       : String(r?.data||'');
     const client=String(r?.cliente||r?.origem||'—').trim()||'—';
     const unit=String(r?.unidade||'').trim()||'—';

     rows.push({
       text:[ro,client,sector,unit,date].join(' · '),
       ro,origin,client,sector,unit,date,
       status:'Não tem PDCA',
       noPdca:true
     });
   });

   rows.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 }else{
   const responses=getAllSentPdcas().filter(p=>explicitRecordUnit(p)===nucleoDriveState.unit);
   nucleoDriveCandidates().forEach(r=>{
     const ro=String(r.numero||r.id),
       base=baseTriageSituation(r),
       triages=getTriageRecordsForRoNumber(ro);
     const sectors=nucleoDriveSectors(ro).filter(sector=>
       triages.some(t=>t.decision==='directed'&&sectorCompareKey(t.responsibleSector||t.sector||t.setor||t.directedSector)===sectorCompareKey(sector))||
       (base.decision==='directed'&&sectorCompareKey(base.sector)===sectorCompareKey(sector))
     );
     sectors.forEach(sector=>{
       const imported=nucleoDriveState.pdcaFiles.some(p=>
         !nucleoDriveState.pdcaFiles.some(x=>x.previousId===p.id)&&p.links.some(l=>nucleoAssignedRoIdentity(l.ro)===nucleoAssignedRoIdentity(ro)&&sectorCompareKey(l.sector)===sectorCompareKey(sector))
       );
       const answered=responses.some(p=>
         nucleoAssignedRoIdentity(p.ro||p.roId||p.numeroRo)===nucleoAssignedRoIdentity(ro)&&sectorCompareKey(p.setor||p.sector||p.responsibleSector)===sectorCompareKey(sector)&&!pendingPresentationMissingPdf(p)
       );
       if(!imported&&!answered)rows.push({
         text:ro+' · '+(r.cliente||'')+' · '+sector,
         status:'Sem resposta de PDCA'
       });
     });
   });
 }

 rows=rows.filter(r=>!query||sectorCompareKey(r.text).includes(query));
 const host=document.getElementById('ndPdcaRows');
 if(!host)return;

 if(nucleoDriveState.pdcaPanel==='no_pdca'){
   host.innerHTML=
     '<p><b>'+rows.length+'</b> R.O.'+(rows.length===1?'':'s')+' marcada'+(rows.length===1?'':'s')+' como “Não tem PDCA”.</p>'+
     (rows.length
       ? '<div style="overflow:auto"><table class="action-table" style="min-width:900px">'+
           '<thead><tr><th>R.O.</th><th>Data</th><th>Cliente / origem</th><th>Setor</th><th>Unidade</th><th>Situação</th><th></th></tr></thead>'+
           '<tbody>'+rows.slice(0,nucleoDriveState.pdcaListLimit||50).map(r=>
             '<tr>'+
               '<td><b>'+nucleoDriveEscape(r.ro)+'</b></td>'+
               '<td>'+nucleoDriveEscape(r.date||'—')+'</td>'+
               '<td>'+nucleoDriveEscape(r.client||'—')+'</td>'+
               '<td>'+nucleoDriveEscape(r.sector||'Não direcionado')+'</td>'+
               '<td>'+nucleoDriveEscape(r.unit||'—')+'</td>'+
               '<td><span class="status-badge">'+nucleoDriveEscape(r.status)+'</span></td>'+
               '<td><button class="btn secondary" type="button" onclick="nucleoDriveUndoNoPdca(\''+
                 nucleoDriveEscape(r.ro)+'\',\''+nucleoDriveEscape(r.origin)+'\')">Voltar a perguntar</button></td>'+
             '</tr>'
           ).join('')+'</tbody></table></div>'
       : '<div class="card" style="padding:22px"><b>Nenhuma R.O. marcada como “Não tem PDCA”.</b></div>')+
     (rows.length>(nucleoDriveState.pdcaListLimit||50)
       ? '<button class="btn secondary" onclick="nucleoDriveState.pdcaListLimit=(nucleoDriveState.pdcaListLimit||50)+50;nucleoDrivePdcaRows()">Mostrar mais 50</button>'
       : '');
   return;
 }

 host.innerHTML=
   '<p>'+rows.length+' registro(s)</p>'+
   rows.slice(0,nucleoDriveState.pdcaListLimit||20).map(r=>
     '<div class="card" style="padding:12px;margin:8px 0"><b>'+nucleoDriveEscape(r.text)+'</b><p class="small">'+
     nucleoDriveEscape(r.status)+'</p>'+
     (r.fileId?'<button class="btn secondary" onclick="nucleoDriveViewFile(\''+nucleoDriveEscape(r.fileId)+'\',\'pdcas\')">Abrir PDF</button>':'')+
     (r.recordId&&r.latest?'<button class="btn secondary" onclick="nucleoDriveEditLinks(\''+nucleoDriveEscape(r.recordId)+'\')">Consultar / corrigir vínculos</button>':'')+
     '</div>'
   ).join('')+
   (rows.length>(nucleoDriveState.pdcaListLimit||20)
     ? '<button class="btn secondary" onclick="nucleoDriveState.pdcaListLimit=(nucleoDriveState.pdcaListLimit||20)+20;nucleoDrivePdcaRows()">Mostrar mais 20</button>'
     : '');
}

async function nucleoDriveUndoNoPdca(ro,origin){
 if(typeof nucleoUnlinkPdcaReview2026!=='function'){
   alert('Não foi possível abrir a alteração da definição de PDCA.');
   return;
 }
 await nucleoUnlinkPdcaReview2026(ro,origin);
 if(nucleoDriveState.pdcaPanel==='no_pdca')nucleoDrivePdcaRows();
}
// V236: a correção acontece no próprio formulário, sem recarregar a tela.
function nucleoDriveLinkKey(l){return String(l.ro||'').toUpperCase()+'::'+sectorCompareKey(l.sector||'');}
function nucleoDriveMergeLinks(existing,requested){
 const result=existing.map(l=>({...l,sectorConfirmed:true}));
 for(const l of requested||[])if(l.ro&&!result.some(x=>nucleoDriveLinkKey(x)===nucleoDriveLinkKey(l)))result.push({...l,sectorConfirmed:!!l.sectorConfirmed});
 return result;
}
function nucleoDriveApplyExisting(record,requested=[],preserveFields=false){
 if(!record||record.unit!==nucleoDriveState.unit)return false;
 if(nucleoDriveState.pdcaFiles.some(x=>x.previousId===record.id)){
   nucleoDriveStatus('Este PDF possui uma revisão mais recente. Selecione o PDF da revisão atual.');return false;
 }
 const mark=Boolean(document.getElementById('ndMarkPresented')?.checked);
 const old=nucleoDriveState.parsed||{};
 const fields=preserveFields?{...old,responsible:document.getElementById('ndResponsible')?.value??old.responsible,client:document.getElementById('ndClient')?.value??old.client,date:document.getElementById('ndDate')?.value??old.date}:old;
 nucleoDriveState.pdcaFiles=nucleoDriveState.pdcaFiles.filter(x=>x.id!==record.id).concat(record);
 nucleoDriveState.previousId='';nucleoDriveState.initialPdcaLink=null;
 nucleoDriveState.selectedPdf={existingId:record.id,name:record.fileName,fileId:record.fileId,expectedVersion:record.updatedAt||record.createdAt||''};
 nucleoDriveState.parsed={numbers:fields.numbers||[],responsible:fields.responsible||record.responsavel||'',client:fields.client||record.cliente||'',date:fields.date||record.documentDate||''};
 nucleoDriveState.links=nucleoDriveMergeLinks(record.links,requested);
 if(!document.getElementById('ndPdcaConfirm'))nucleoDrivePdcaPage('import');
 nucleoDriveRenderConfirmation();
 const box=document.getElementById('ndPdcaConfirm');
 const info=document.createElement('div');info.className='card';info.style.cssText='padding:12px;background:#edf8f0;border:1px solid #98c9a5;margin:8px 0';
 const title=document.createElement('b');title.textContent='PDF já cadastrado — corrija os vínculos aqui';info.append(title);
 const text=document.createElement('p');text.textContent='Vínculos atuais e novos foram reunidos abaixo. Remova somente os incorretos, adicione os que faltam e confirme. O PDF original será mantido.';info.append(text);
 const open=document.createElement('button');open.type='button';open.className='btn secondary';open.textContent='Abrir PDF original';open.onclick=()=>nucleoDriveViewFile(record.fileId,'pdcas');info.append(open);
 const current=document.createElement('p');current.className='small';current.textContent='Vínculos já registrados: '+record.links.map(l=>l.ro+' / '+l.sector).join('; ');info.append(current);box.prepend(info);
 const history=record.linkHistory||[];
 if(history.length){const detail=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Histórico de alterações dos vínculos';detail.append(summary);for(const h of history.slice().reverse()){const line=document.createElement('p');line.className='small';line.textContent=(h.at||'')+' · '+(h.by||'')+' — Antes: '+(h.before||[]).map(l=>l.ro+' / '+l.sector).join(', ')+' — Depois: '+(h.after||[]).map(l=>l.ro+' / '+l.sector).join(', ');detail.append(line);}box.append(detail);}
 const btn=document.getElementById('ndSavePdca');btn.textContent='Confirmar e atualizar vínculos';
 const checkbox=document.getElementById('ndMarkPresented');if(checkbox)checkbox.checked=mark;
 nucleoDriveStatus('PDF original localizado. Confira e confirme nesta mesma tela.');
 return true;
}
function nucleoDriveEditLinks(id,extra=[]){
 if(!nucleoFeatureRequire('pdca','import')||nucleoDriveState.busy)return;
 const record=nucleoDriveState.pdcaFiles.find(x=>x.id===id&&x.unit===nucleoDriveState.unit);
 if(!record){nucleoDriveStatus('Registro não localizado. Atualize a lista.');return;}
 nucleoDriveState.parsed=null;nucleoDriveApplyExisting(record,extra);
}
async function nucleoDriveFindByBytes(bytes){
 try{
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 return nucleoDriveState.pdcaFiles.find(x=>x.unit===nucleoDriveState.unit&&String(x.fingerprint||'').toLowerCase()===hash)||null;
 }catch(_){return null;}
}
function nucleoDriveStartRevision(id){const r=nucleoDriveState.pdcaFiles.find(x=>x.id===id);if(!r)return;nucleoDriveState.previousId=id;nucleoDriveState.links=r.links.map(l=>({...l}));nucleoDriveStatus('Nova revisão de '+r.fileName+'. Selecione o novo PDF; os vínculos serão preservados.');document.getElementById('ndPdf').scrollIntoView({behavior:'smooth'});}
async function nucleoDriveListPdfs(more){try{if(!more){nucleoDriveState.files=[];nucleoDriveState.offset=0;}const r=await nucleoDriveApi('nucleo_drive_list',{kind:'pdcas',offset:nucleoDriveState.offset});nucleoDriveState.files.push(...r.items);nucleoDriveState.offset=r.nextOffset;document.getElementById('ndDriveFiles').innerHTML=nucleoDriveState.files.filter(f=>f.mimeType==='application/pdf').map(f=>'<div style="margin:8px"><button class="btn secondary" onclick="nucleoDriveSelectExisting(\''+nucleoDriveEscape(f.id)+'\')">'+nucleoDriveEscape(f.name)+'</button></div>').join('')+(r.hasMore?'<button class="btn secondary" onclick="nucleoDriveListPdfs(true)">Carregar mais 30 arquivos</button>':'');}catch(e){nucleoDriveStatus(e.message);}}
function nucleoDriveBase64Bytes(b64){return Uint8Array.from(atob(b64),c=>c.charCodeAt(0));}
async function nucleoDriveSelectExisting(id){const f=nucleoDriveState.files.find(x=>x.id===id);if(!f)return;const registered=nucleoDriveState.pdcaFiles.find(p=>p.fileId===id&&p.importComplete===true);if(registered){nucleoDriveEditLinks(registered.id,nucleoDriveState.initialPdcaLink?[nucleoDriveState.initialPdcaLink]:[]);return;}nucleoDriveState.selectedPdf={fileId:id,name:f.name};try{nucleoDriveStatus('Lendo o PDF da pasta…');const r=await nucleoDriveApi('nucleo_drive_read',{fileId:id,kind:'pdcas'},90000);await nucleoDriveIdentify(nucleoDriveBase64Bytes(r.base64),f.name);}catch(e){nucleoDriveState.parsed=nucleoDriveParse('',f.name);nucleoDrivePrepareLinks();nucleoDriveRenderConfirmation();nucleoDriveStatus(e.message+' Você pode conferir os vínculos manualmente.');}}
async function nucleoDriveReadLocal(){try{const f=document.getElementById('ndPdf').files[0];if(!f)throw new Error('Selecione um PDF.');if(f.size>8*1024*1024)throw new Error('Use um PDF de até 8 MB.');nucleoDriveState.selectedPdf={file:f,name:f.name};nucleoDriveStatus('Identificando o PDF…');await nucleoDriveIdentify(new Uint8Array(await f.arrayBuffer()),f.name);}catch(e){nucleoDriveStatus(e.message);}}
async function nucleoDriveIdentify(bytes,name){
 let text='';try{const lib=await import(new URL('assets/vendor/pdf.min.mjs',document.baseURI).href);lib.GlobalWorkerOptions.workerSrc=new URL('assets/vendor/pdf.worker.min.mjs',document.baseURI).href;const pdf=await lib.getDocument({data:bytes}).promise;try{for(let i=1;i<=Math.min(pdf.numPages,5);i++){const page=await pdf.getPage(i),content=await page.getTextContent();const rows=new Map();content.items.forEach(item=>{if(!item.str)return;const y=Math.round(item.transform[5]);if(!rows.has(y))rows.set(y,[]);rows.get(y).push(item);});text+=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(([,items])=>items.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(' ')).join('\n')+'\n';}}finally{await pdf.destroy();}}catch(e){nucleoDriveStatus('Leitura automática indisponível. Confira os dados manualmente.');}
 nucleoDriveState.parsed=nucleoDriveParse(text,name);nucleoDrivePrepareLinks();
 if(!nucleoDriveState.previousId){
   const existing=await nucleoDriveFindByBytes(bytes);
   if(existing&&nucleoDriveApplyExisting(existing,nucleoDriveState.links))return;
 }
 nucleoDriveRenderConfirmation();nucleoDriveStatus(text.trim()?'Dados identificados. Confira R.O.s, setor e responsável antes de salvar.':'Sem texto legível. Use os dados do nome e confira os vínculos manualmente.');
}
function nucleoDriveParse(text,name){
 const lines=String(text||'').split('\n'),filename=String(name||'').replace(/\.pdf$/i,'');
 const fileMatch=filename.match(/^(.*?)R\.?\s*O\.?[-_ ]+(\d+(?:[-–—\s_,;]+(?:e\s*)?\d+)*)[-_ ]+(intern[oa]|extern[oa])(?:[-_ ]+(.*))?$/i);
 const field=label=>{const line=lines.find(l=>new RegExp(label,'i').test(l))||'';const match=line.match(new RegExp(label+'\\s*:?\\s*(.*?)(?=\\s+(?:Setor|Tipo de|R\\.?O|Cliente|Data|Respons[aá]vel)\\s*:?|$)','i'));const value=match?.[1]?.trim()||'';return /^(?:Setor:?|Tipo de.*|Cliente:?|Respons[aá]vel:?)$/i.test(value)?'':value;};
 let numberText=fileMatch?.[2]||'';
 if(!numberText){const line=lines.find(l=>/\bR\.?\s*O\.?[-_ ]*:?\s*\d/i.test(l))||'';const match=line.match(/\bR\.?\s*O\.?[-_ ]*:?\s*([\d\s,;eE]+)/i);numberText=match?.[1]||'';}
 const numbers=[...new Set((numberText.match(/\d+/g)||[]).map(x=>String(Number(x))))];
 const source=fileMatch?.[3]||text+' '+name;
 const origin=/\bextern[oa]\b|\bRO[-_ ]EX[-_ ]/i.test(source)?'Externa':/\bintern[oa]\b|\bRO[-_ ]IN[-_ ]/i.test(source)?'Interna':'';
 const fileSector=fileMatch?fileMatch[1].replace(/[-_,\s]+$/,''):'';
 const date=field('Data').match(/\b(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}-\d{2}-\d{2})\b/)?.[0]||'';
 return {numbers,origin,sector:fileSector||field('Setor'),responsible:fileMatch?.[4]?.trim()||field('Respons[aá]vel'),client:field('Cliente'),date};
}
function nucleoDriveCandidates(){return getAllRoRecords().filter(r=>explicitRecordUnit(r)===nucleoDriveState.unit);}
function nucleoDriveRoIdentity(r){
 const key=String(r.numero||r.id||r.codigo||'');
 const marked=key.match(/^RO-(IN|EX)-/i);
 const source=String(r.origemBase||r.raw?.__origemBase||r.__origemBase||'').trim().toLowerCase();
 const origin=marked?(marked[1].toUpperCase()==='EX'?'Externa':'Interna'):/^extern[oa]$/.test(source)?'Externa':/^intern[oa]$/.test(source)?'Interna':r.ehSac===true?'Externa':'';
 const digits=(key.match(/\d+$/)||[])[0];
 return {key,origin,number:digits?Number(digits):null};
}
function nucleoDrivePrepareLinks(){
 if(nucleoDriveState.previousId)return;
 if(nucleoDriveState.initialPdcaLink){
   const {ro,sector}=nucleoDriveState.initialPdcaLink;
   nucleoDriveState.links=[{ro,sector}];
   return;
 }
 const p=nucleoDriveState.parsed,candidates=nucleoDriveCandidates();nucleoDriveState.links=[];
 p.numbers.forEach(n=>{
  const matches=new Map();
  candidates.forEach(r=>{const id=nucleoDriveRoIdentity(r);if(id.number===Number(n)&&(!p.origin||id.origin===p.origin))matches.set(id.key,r);});
  const match=matches.size===1?[...matches.values()][0]:null;
  nucleoDriveState.links.push({ro:match?(match.numero||match.id||match.codigo):'',sector:p.sector,identifiedNumber:n,identifiedOrigin:p.origin,matchWarning:match?'':matches.size>1?'Mais de uma R.O. encontrada. Selecione o vínculo correto.':'R.O. não encontrada nos dados carregados desta unidade. Confira a unidade e a sincronização antes de selecionar.'});
 });
}
function nucleoDriveSectors(ro){
 const sectors=getTriageRecordsForRoNumber(ro).map(t=>t.responsibleSector||t.sector||t.setor||t.directedSector||'');
 nucleoDriveCandidates().filter(r=>String(r.numero||r.id)===ro).forEach(r=>{const tri=getRoTriageRecord(r),base=baseTriageSituation(r);if(tri?.decision==='directed')sectors.push(tri.responsibleSector||tri.sector||tri.setor||tri.directedSector);if(base.decision==='directed')sectors.push(base.sector);});
 return [...new Set(sectors.filter(Boolean).flatMap(x=>typeof parseResponsibleSectors==='function'?parseResponsibleSectors(x):[x]))];
}
function nucleoDriveRenderConfirmation(){const p=nucleoDriveState.parsed||{};document.getElementById('ndPdcaConfirm').innerHTML='<h4>'+nucleoDriveEscape(nucleoDriveState.selectedPdf.name)+'</h4><p class="small">Números encontrados: '+nucleoDriveEscape((p.numbers||[]).join(', ')||'nenhum')+'. Confirme todos os vínculos abaixo.</p><div class="grid"><label>Responsável<input id="ndResponsible" value="'+nucleoDriveEscape(p.responsible||'')+'"></label><label>Cliente<input id="ndClient" value="'+nucleoDriveEscape(p.client||'')+'"></label><label>Data do documento<input id="ndDate" value="'+nucleoDriveEscape(p.date||'')+'"></label></div><div id="ndLinks"></div><button class="btn secondary" onclick="nucleoDriveAddLink()">Adicionar R.O. / setor</button> <button class="btn primary" id="ndSavePdca" onclick="nucleoDriveSavePdca()">Confirmar e armazenar resposta</button>'+(nucleoPersonFeatureCan('pdca','present')?'<label style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="ndMarkPresented" style="width:auto"> Marcar como apresentada ao armazenar (todos os vínculos acima)</label>':'');nucleoDriveRenderLinks();}
function nucleoDriveAddLink(){nucleoDriveState.links.push({ro:'',sector:nucleoDriveState.parsed?.sector||''});nucleoDriveRenderLinks();}
function nucleoDriveUniqueRoOptions(records){
 const byNumber=new Map();
 for(const record of records){
   const number=record.numero||record.id;
   if(number&&(!byNumber.has(number)||(!byNumber.get(number).cliente&&record.cliente)))byNumber.set(number,record);
 }
 return [...byNumber.values()];
}
function nucleoDriveRenderLinks(){const candidates=nucleoDriveUniqueRoOptions(nucleoDriveCandidates());document.getElementById('ndLinks').innerHTML=nucleoDriveState.links.map((l,i)=>{const directed=nucleoDriveSectors(l.ro);const sectors=[...new Set(directed.concat(getConfiguredSectors(nucleoDriveState.unit),l.sectorConfirmed&&l.sector?[l.sector]:[]))];const identified=l.sector||nucleoDriveState.parsed?.sector||'';const actual=directed.find(x=>sectorCompareKey(x)===sectorCompareKey(identified));const chosen=l.sectorConfirmed?sectors.find(x=>sectorCompareKey(x)===sectorCompareKey(l.sector)):actual;l.sector=chosen||(!identified&&directed.length===1?directed[0]:'');return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'+(l.matchWarning&&!l.ro?'<p class="small" style="width:100%;color:#9b3b12">'+nucleoDriveEscape('R.O. '+l.identifiedNumber+' '+l.identifiedOrigin+' — '+l.matchWarning)+'</p>':'')+(!l.sector?'<p class="small" style="width:100%">Setor direcionado não identificado. Selecione o setor.</p>':'')+'<select onchange="nucleoDriveState.links['+i+'].ro=this.value;nucleoDriveState.links['+i+'].sector=\'\';nucleoDriveState.links['+i+'].sectorConfirmed=false;nucleoDriveRenderLinks()"><option value="">Selecione a R.O.</option>'+((l.ro&&!candidates.some(r=>String(r.numero||r.id)===l.ro))?[{numero:l.ro},...candidates]:candidates).map(r=>{const key=r.numero||r.id;return '<option value="'+nucleoDriveEscape(key)+'" '+(key===l.ro?'selected':'')+'>'+nucleoDriveEscape(key+' · '+(r.cliente||''))+'</option>';}).join('')+'</select><select onchange="nucleoDriveState.links['+i+'].sector=this.value;nucleoDriveState.links['+i+'].sectorConfirmed=true;nucleoDriveRenderLinks()"><option value="">Setor direcionado</option>'+sectors.map(sector=>'<option '+(sectorCompareKey(sector)===sectorCompareKey(l.sector)?'selected':'')+' value="'+nucleoDriveEscape(sector)+'">'+nucleoDriveEscape(sector)+'</option>').join('')+'</select><button class="btn secondary" onclick="nucleoDriveState.links.splice('+i+',1);nucleoDriveRenderLinks()">Remover</button></div>';}).join('');nucleoDriveUpdateClient();}
function nucleoDriveUpdateClient(){
 const input=document.getElementById('ndClient');if(!input)return;
 const candidates=nucleoDriveCandidates(),clients=[...new Set(nucleoDriveState.links.map(l=>candidates.find(r=>String(r.numero||r.id)===l.ro)?.cliente).filter(Boolean))];
 input.value=clients.length?clients.join(' / '):(nucleoDriveState.parsed?.client||'');
}
async function nucleoDriveSavePdca(){if(!nucleoFeatureRequire('pdca','import'))return;
 const btn=document.getElementById('ndSavePdca');if(!btn||nucleoDriveState.busy)return;btn.disabled=true;
 let status=document.getElementById('ndImportResult');if(!status){status=document.createElement('p');status.id='ndImportResult';status.setAttribute('role','status');btn.after(status);}status.textContent='Conferindo vínculos…';status.scrollIntoView({behavior:'smooth',block:'center'});
 let stored=false;
 const markPresented=Boolean(document.getElementById('ndMarkPresented')?.checked&&nucleoPersonFeatureCan('pdca','present'));
 const importToken=getSession()?.authToken;
 try{
  if(!nucleoDriveState.links.length||nucleoDriveState.links.some(l=>!l.ro||!l.sector))throw new Error('Selecione a R.O. e o setor de cada vínculo.');
  const editing=nucleoDriveState.selectedPdf?.existingId;
  const oldRecord=editing?nucleoDriveState.pdcaFiles.find(x=>x.id===editing):null;
  const removed=oldRecord?.links.filter(l=>!nucleoDriveState.links.some(n=>n.ro===l.ro&&sectorCompareKey(n.sector)===sectorCompareKey(l.sector)))||[];
  if(!confirm('Confirma estes vínculos?\n'+nucleoDriveState.links.map(l=>l.ro+' — '+l.sector).join('\n')+(removed.length?'\n\nSerão retirados os vínculos incorretos:\n'+removed.map(l=>l.ro+' — '+l.sector).join('\n'):'') )){status.textContent='Confirmação cancelada. Nenhuma resposta foi armazenada.';return;}
  const selected=nucleoDriveState.selectedPdf,metadata={links:nucleoDriveState.links.map(l=>({...l,sectorConfirmed:true})),responsible:document.getElementById('ndResponsible').value,client:document.getElementById('ndClient').value,date:document.getElementById('ndDate').value},savedRos=metadata.links.map(l=>l.ro);
  if(editing){
   if(!nucleoDriveState.linkEditingApi){
     const overview=await nucleoDriveApi('nucleo_drive_overview');
     nucleoDriveState.linkEditingApi=overview.pdcaLinkEditingVersion||0;
     if(!nucleoDriveState.linkEditingApi)throw new Error('A API de produção ainda está executando o código antigo. Publique o Apps Script V236 na implantação usada pelo Núcleo; os vínculos acima foram preservados.');
   }
   metadata.existingId=editing;metadata.linkMode='replace';metadata.expectedVersion=selected.expectedVersion;
  }
  status.textContent='Armazenando na base central. Aguarde a confirmação…';
  const params={metadata:JSON.stringify(metadata),previousId:nucleoDriveState.previousId||''};let result;
  if(selected.existingId){result=await nucleoDriveMutation('nucleo_drive_pdca',params);}
  else if(selected.fileId){params.fileId=selected.fileId;nucleoDriveState.busy=true;try{result=await nucleoDriveApi('nucleo_drive_pdca',{...params,eventoId:'ND-'+Date.now()+'-'+Math.random().toString(36).slice(2)},120000);}finally{nucleoDriveState.busy=false;}}
  else{params.fileData=await fileToBase64(selected.file);params.fileName=selected.name;result=await nucleoDriveMutation('nucleo_drive_pdca',params);}
  if(getSession()?.authToken!==importToken)throw new Error('A sessão mudou. Sincronize para conferir a importação.');
  if(result?.requiresLinkDecision&&result.record){nucleoDriveState.linkEditingApi=236;nucleoDriveApplyExisting(result.record,metadata.links,true);return;}
  if(!result?.record||result.record.importComplete!==true||!Array.isArray(result.sentRecords)||!result.sentRecords.length)throw new Error('A base não confirmou a inclusão em PDCAs recebidos. Confira se a versão atual do Apps Script foi publicada antes de tentar novamente.');
  if(getSession()?.authToken!==importToken)throw new Error('A sessão mudou. Sincronize para conferir a importação.');
  stored=true;
  nucleoDriveState.initialPdcaLink=null;
  const existing=getSentPdcas(),byId=new Map(existing.filter(x=>!(result.removedSentIds||[]).includes(x.id)).map(x=>[x.id,x]));result.sentRecords.forEach(x=>byId.set(x.id,x));localStorage.setItem(SENT_PDCA_KEY,JSON.stringify([...byId.values()]));
  const files=nucleoDriveState.pdcaFiles.filter(x=>x.id!==result.record.id);files.push(result.record);nucleoDriveState.pdcaFiles=files;nucleoDriveState.previousId='';nucleoDriveState.selectedPdf=null;nucleoDriveState.links=[];nucleoDriveState.parsed=null;
  const failedPresentations=[];
  if(markPresented){
    status.textContent='PDF armazenado. Registrando a apresentação…';
    for(const pdca of result.sentRecords.filter(x=>metadata.links.some(l=>l.ro===x.ro&&sectorCompareKey(l.sector)===sectorCompareKey(x.setor)))){
      if(getSession()?.authToken!==importToken)return;
      try{await nucleoSavePdcaPresented(pdca);}
      catch(error){failedPresentations.push(pdca.ro+' · '+(pdca.setor||'')+' — '+error.message);}
    }
  }
  if(getSession()?.authToken!==importToken)return;
  if(result.reused&&typeof nucleoRunFullSync==='function'){try{await nucleoRunFullSync({force:true});}catch(_){} }
  refreshMenuNotificationBadges();
  nucleoDriveRenderPdca();nucleoDriveSavedNotice(savedRos,result.record.fileName,result.record.id);nucleoDriveStatus(result.alreadyLinked?'Este PDF já estava vinculado. Registro localizado em PDCAs recebidos.':result.reused?'Vínculos atualizados. PDF original preservado.':'PDCA confirmado em PDCAs recebidos.');
  if(markPresented){
    nucleoDriveStatus(failedPresentations.length
      ? 'PDF armazenado. Apresentação pendente em '+failedPresentations.join('; ')+'. Registre pela tela de R.O.s atribuídas.'
      : 'PDF armazenado e apresentação confirmada.');
  }
 }catch(e){
  if(/Este PDF já foi vinculado a outras R\.O\.s/i.test(e.message)){
    const selected=nucleoDriveState.selectedPdf;
    let record=selected?.fileId?nucleoDriveState.pdcaFiles.find(x=>x.fileId===selected.fileId&&x.unit===nucleoDriveState.unit):null;
    if(!record&&selected?.file)record=await nucleoDriveFindByBytes(new Uint8Array(await selected.file.arrayBuffer()));
    if(record&&getSession()?.authToken===importToken)nucleoDriveApplyExisting(record,nucleoDriveState.links,true);
    const message='A API respondeu com a regra antiga de duplicidade. Publique o Apps Script V236 na implantação ativa do Núcleo. Nenhum vínculo foi alterado.';
    nucleoDriveStatus(message);
    const currentStatus=document.getElementById('ndImportResult')||document.createElement('p');currentStatus.id='ndImportResult';currentStatus.setAttribute('role','status');currentStatus.textContent=message;currentStatus.style.color='#b42318';if(!currentStatus.isConnected)document.getElementById('ndSavePdca')?.after(currentStatus);
    return;
  }
  status.textContent='Não foi possível concluir: '+e.message;status.style.color='#b42318';status.scrollIntoView({behavior:'smooth',block:'center'});nucleoDriveStatus(e.message);}
 finally{if(!stored)btn.disabled=false;}
}

async function nucleoDriveViewFile(id,kind){try{nucleoDriveStatus('Carregando arquivo…');const r=await nucleoDriveApi('nucleo_drive_file',{fileId:id},90000);const url=URL.createObjectURL(new Blob([nucleoDriveBase64Bytes(r.base64)],{type:r.mimeType}));let pane=document.getElementById('ndPdfViewer');if(pane)pane.remove();pane=document.createElement('div');pane.id='ndPdfViewer';pane.innerHTML='<div style="margin:12px 0"><a class="btn secondary" download="'+nucleoDriveEscape(r.fileName)+'" href="'+url+'">Baixar PDF</a><button class="btn secondary" id="ndCloseViewer">Fechar visualização</button><iframe title="PDF" src="'+url+'" style="width:100%;height:65vh;border:1px solid #ddd"></iframe></div>';document.getElementById('ndContent').prepend(pane);document.getElementById('ndCloseViewer').onclick=()=>{URL.revokeObjectURL(url);pane.remove();};nucleoDriveStatus('Arquivo carregado.');}catch(e){nucleoDriveStatus(e.message);}}
function nucleoDriveLatestTemplates(){const all=nucleoDriveState.templates;return all.filter(t=>!all.some(x=>x.previousId===t.id));}
function nucleoDriveRenderTemplates(){document.getElementById('ndContent').innerHTML='<h3>Modelos de documentos solicitados</h3><p class="small">Cada alteração cria uma revisão. Arquivos já emitidos permanecem preservados.</p><button class="btn primary" onclick="nucleoDriveNewLaudo()">Adicionar modelo do laudo enviado</button> <button class="btn secondary" onclick="nucleoDriveEditTemplate(\'\')">Novo modelo</button><div>'+nucleoDriveLatestTemplates().map(t=>'<div class="card" style="padding:14px;margin:10px 0"><b>'+nucleoDriveEscape(t.model.name)+'</b><p class="small">Revisão '+t.revision+' · '+t.model.fields.length+' campos</p><button class="btn secondary" onclick="nucleoDriveEditTemplate(\''+nucleoDriveEscape(t.id)+'\')">Editar campos, fórmulas e estrutura</button></div>').join('')+'</div><div id="ndTemplateEditor"></div>';}
let nucleoDriveEditing=null;
async function nucleoDriveNewLaudo(){try{const r=await fetch(new URL('assets/modules/laudo-modelo.json',document.baseURI));if(!r.ok)throw new Error('Modelo não encontrado.');nucleoDriveEditing={previousId:'',model:await r.json()};const sourceResponse=await fetch(new URL('assets/modules/Laudos_Modelo.xltm',document.baseURI));if(sourceResponse.ok)nucleoDriveEditing.sourceFile=new File([await sourceResponse.blob()],'Laudos Modelo.xltm',{type:'application/vnd.ms-excel.template.macroEnabled.12'});nucleoDriveTemplateEditor();}catch(e){nucleoDriveStatus(e.message);}}
function nucleoDriveVisualUid(){return 'dv_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);}
function nucleoDriveVisualCell(over={}){return {id:nucleoDriveVisualUid(),source:'',type:'text',text:'',width:50,height:9,rowSpan:1,background:'#ffffff',textColor:'#222222',borderColor:'#999999',borderWidth:.5,fontSize:10,align:'left',verticalAlign:'middle',bold:false,italic:false,imageDataUrl:'',imageFileId:'',imagePreviewData:'',imageFit:'contain',...over};}
function nucleoDriveVisualRow(cells=[nucleoDriveVisualCell()]){return {id:nucleoDriveVisualUid(),cells};}
function nucleoDriveDefaultVisualLayout(model){
 const body=[];(model.fields||[]).forEach(f=>body.push(nucleoDriveVisualRow([nucleoDriveVisualCell({type:'text',text:f.label||f.id,width:38,bold:true,background:'#f1f4f3'}),nucleoDriveVisualCell({type:'field',source:f.id,width:62})])));
 return {version:2,orientation:'portrait',marginMm:12,fontSize:10,repeatHeader:true,repeatFooter:true,headerGrid:[nucleoDriveVisualRow([nucleoDriveVisualCell({type:'special',source:'#TITLE',width:72,bold:true,fontSize:16,align:'center',borderWidth:0}),nucleoDriveVisualCell({type:'special',source:'#CODE',width:28,fontSize:8,align:'right',borderWidth:0})])],bodyGrid:body.length?body:[nucleoDriveVisualRow([nucleoDriveVisualCell({text:'Documento',width:100})])],footerGrid:[nucleoDriveVisualRow([nucleoDriveVisualCell({type:'special',source:'#FOOTER',width:70,fontSize:8,borderWidth:0}),nucleoDriveVisualCell({type:'special',source:'#GENERATED',width:30,fontSize:7,align:'right',borderWidth:0})])]};
}
function nucleoDriveEnsureVisualLayout(model){
 const raw=model.visualLayout;if(!raw||raw.version!==2)return nucleoDriveDefaultVisualLayout(model);
 const color=(x,d)=>/^#[0-9a-f]{6}$/i.test(String(x||''))?x:d,clamp=(v,a,b,d)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):d));
 const normCell=c=>nucleoDriveVisualCell({...c,id:c?.id||nucleoDriveVisualUid(),width:clamp(c?.width,5,100,50),height:clamp(c?.height,3,120,9),rowSpan:clamp(c?.rowSpan,1,20,1),background:color(c?.background,'#ffffff'),textColor:color(c?.textColor,'#222222'),borderColor:color(c?.borderColor,'#999999'),borderWidth:clamp(c?.borderWidth,0,4,.5),fontSize:clamp(c?.fontSize,6,28,10),align:['left','center','right'].includes(c?.align)?c.align:'left',verticalAlign:['top','middle','bottom'].includes(c?.verticalAlign)?c.verticalAlign:'middle'});
 const normGrid=g=>Array.isArray(g)?g.filter(r=>Array.isArray(r?.cells)&&r.cells.length).map(r=>({id:r.id||nucleoDriveVisualUid(),cells:r.cells.map(normCell)})):[];
 return {version:2,orientation:raw.orientation==='landscape'?'landscape':'portrait',marginMm:clamp(raw.marginMm,5,35,12),fontSize:clamp(raw.fontSize,7,18,10),repeatHeader:raw.repeatHeader!==false,repeatFooter:raw.repeatFooter!==false,headerGrid:normGrid(raw.headerGrid),bodyGrid:normGrid(raw.bodyGrid),footerGrid:normGrid(raw.footerGrid)};
}
function nucleoDriveEditTemplate(id){
 const previous=nucleoDriveState.templates.find(t=>t.id===id),base=previous?JSON.parse(JSON.stringify(previous.model)):{name:'Novo documento',code:'',footer:'',fields:[{id:'client',label:'Cliente',type:'text',source:'client'}],layout:'<h1>Documento</h1><p>Cliente: {{client}}</p>'};
 base.visualLayout=nucleoDriveEnsureVisualLayout(base);nucleoDriveEditing={previousId:id,model:base,visualRegion:'body',visualSelected:base.visualLayout.bodyGrid[0]?.cells[0]?.id||''};nucleoDriveTemplateEditor();
}
function nucleoDriveTemplateEditor(){
 const m=nucleoDriveEditing.model;m.visualLayout=nucleoDriveEnsureVisualLayout(m);if(!['header','body','footer'].includes(nucleoDriveEditing.visualRegion))nucleoDriveEditing.visualRegion='body';if(!nucleoDriveEditing.visualSelected)nucleoDriveEditing.visualSelected=m.visualLayout.bodyGrid[0]?.cells[0]?.id||m.visualLayout.headerGrid[0]?.cells[0]?.id||'';
 document.getElementById('ndTemplateEditor').innerHTML=`<div class="card" style="padding:0;margin-top:18px;overflow:hidden"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px;border-bottom:1px solid #e2e8f0"><div><h3 style="margin:0">Editor universal do documento</h3><div class="small">A folha visual salva aqui é a mesma estrutura usada no PDF.</div></div><button class="btn primary" id="ndSaveTemplate" onclick="nucleoDriveSaveTemplate()">Salvar nova revisão</button></div><div style="display:grid;grid-template-columns:390px minmax(0,1fr);min-height:690px"><aside style="padding:12px;overflow:auto;border-right:1px solid #e2e8f0;max-height:78vh"><label>Nome<input id="ndTemplateName" value="${nucleoDriveEscape(m.name)}"></label><label>Código<input id="ndTemplateCode" value="${nucleoDriveEscape(m.code||'')}"></label><label>Rodapé<textarea id="ndTemplateFooter" rows="2">${nucleoDriveEscape(m.footer||'')}</textarea></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px"><label>Orientação<select id="ndVisOrientation"><option value="portrait" ${m.visualLayout.orientation!=='landscape'?'selected':''}>Retrato</option><option value="landscape" ${m.visualLayout.orientation==='landscape'?'selected':''}>Paisagem</option></select></label><label>Margem (mm)<input id="ndVisMargin" type="number" min="5" max="35" value="${m.visualLayout.marginMm}"></label><label>Fonte base (pt)<input id="ndVisFont" type="number" min="7" max="18" value="${m.visualLayout.fontSize}"></label><label style="display:flex;gap:6px;align-items:center"><input id="ndVisRepeatHeader" type="checkbox" ${m.visualLayout.repeatHeader?'checked':''} style="width:18px"> Repetir cabeçalho</label><label style="display:flex;gap:6px;align-items:center"><input id="ndVisRepeatFooter" type="checkbox" ${m.visualLayout.repeatFooter?'checked':''} style="width:18px"> Repetir rodapé</label></div><details><summary><b>Campos e fórmulas</b></summary><p class="small">Os campos continuam vinculados à solicitação. Você escolhe onde cada dado aparece na folha.</p><div id="ndTemplateFields" style="overflow:auto"></div><button class="btn secondary" onclick="nucleoDriveAddField()">Adicionar campo</button></details><details><summary><b>Arquivo original</b></summary><label>Referência (opcional)<input id="ndTemplateSource" type="file" accept=".doc,.docx,.xls,.xlsx,.xltm,.xlsm,.pdf"></label></details><details><summary><b>HTML legado / compatibilidade</b></summary><p class="small">Mantido para modelos antigos. O PDF usa o editor visual quando esta grade está ativa.</p><textarea id="ndTemplateLayout" rows="6" style="font-family:monospace">${nucleoDriveEscape(m.layout||'')}</textarea></details><hr><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn secondary" data-dv-region="header">Cabeçalho</button><button class="btn secondary" data-dv-region="body">Corpo</button><button class="btn secondary" data-dv-region="footer">Rodapé</button></div><div id="ndVisualToolbar" style="margin-top:8px"></div><input id="ndVisualImage" type="file" accept="image/png,image/jpeg,image/webp" hidden><p id="ndVisualStatus" class="small">Clique em uma célula da folha para editar.</p></aside><main style="background:#e9edf2;padding:20px;overflow:auto;max-height:78vh"><div id="ndTemplatePaper" style="margin:0 auto;background:#fff;box-shadow:0 7px 28px #15223925;box-sizing:border-box"></div></main></div></div>`;
 nucleoDriveRenderFields();
 ['ndTemplateName','ndTemplateCode','ndTemplateFooter','ndVisOrientation','ndVisMargin','ndVisFont','ndVisRepeatHeader','ndVisRepeatFooter'].forEach(id=>{const el=document.getElementById(id);if(el){el.oninput=()=>{nucleoDriveTemplateCollect(false);nucleoDriveVisualRender();};el.onchange=el.oninput;}});
 document.getElementById('ndVisualImage').onchange=e=>nucleoDriveVisualLoadImage(e.target.files[0]);
 nucleoDriveVisualRender();
}
function nucleoDriveVisualGrid(){return nucleoDriveEditing.model.visualLayout[nucleoDriveEditing.visualRegion+'Grid'];}
function nucleoDriveVisualSelection(){const grid=nucleoDriveVisualGrid();for(let ri=0;ri<grid.length;ri++){const ci=grid[ri].cells.findIndex(c=>c.id===nucleoDriveEditing.visualSelected);if(ci>=0)return{grid,row:grid[ri],cell:grid[ri].cells[ci],ri,ci}}return null;}
function nucleoDriveVisualSources(){return [['','# Texto livre'],['#TITLE','Título do documento'],['#CODE','Código'],['#REVISION','Revisão'],['#FOOTER','Rodapé'],['#GENERATED','Data/hora de geração']].concat((nucleoDriveEditing.model.fields||[]).map(f=>[f.id,f.label||f.id]));}
function nucleoDriveVisualSample(source){const m=nucleoDriveEditing.model;if(source==='#TITLE')return m.name||'Documento';if(source==='#CODE')return m.code||'';if(source==='#REVISION')return 'R1';if(source==='#FOOTER')return m.footer||'';if(source==='#GENERATED')return 'Gerado pelo Núcleo em 08/10/2026 13:15';const f=(m.fields||[]).find(x=>x.id===source);return f?f.label+' — exemplo':'';}
function nucleoDriveVisualBounds(row,cell){const total=row.cells.reduce((s,c)=>s+(Number(c.width)||50),0)||100;let cur=0;for(const c of row.cells){const w=(Number(c.width)||50)/total*100;if(c===cell)return[cur,cur+w];cur+=w}return[0,100];}
function nucleoDriveVisualMergeVertical(dir){const s=nucleoDriveVisualSelection();if(!s)return;const span=Math.max(1,Number(s.cell.rowSpan)||1),targetIndex=dir<0?s.ri-1:s.ri+span;if(targetIndex<0||targetIndex>=s.grid.length)return alert('Não há linha nessa direção.');const target=s.grid[targetIndex],[l,r]=nucleoDriveVisualBounds(s.row,s.cell);let best=null,bestOv=0;for(const c of target.cells){const [tl,tr]=nucleoDriveVisualBounds(target,c),ov=Math.max(0,Math.min(r,tr)-Math.max(l,tl));if(ov>bestOv){bestOv=ov;best=c}}if(!best||bestOv<Math.max(2,(r-l)*.30))return alert('Não encontrei uma célula alinhada nessa direção.');if(!confirm('Mesclar verticalmente? O conteúdo da outra célula será removido.'))return;target.cells.splice(target.cells.indexOf(best),1);if(dir<0){s.cell.rowSpan=span+Math.max(1,Number(best.rowSpan)||1);s.row.cells.splice(s.ci,1);if(!s.row.cells.length)s.grid.splice(s.grid.indexOf(s.row),1);const tr=s.grid[targetIndex]||target;tr.cells.push(s.cell);}else{s.cell.rowSpan=span+Math.max(1,Number(best.rowSpan)||1);if(!target.cells.length)s.grid.splice(targetIndex,1);}nucleoDriveVisualRender();}
function nucleoDriveVisualAction(op){const s=nucleoDriveVisualSelection(),grid=nucleoDriveVisualGrid();if(op==='addrow'){const r=nucleoDriveVisualRow([nucleoDriveVisualCell({width:100})]);grid.push(r);nucleoDriveEditing.visualSelected=r.cells[0].id;}else if(op==='addcell'){if(s){const c=nucleoDriveVisualCell({width:Math.max(10,(Number(s.cell.width)||50)/2)});s.cell.width=c.width;s.row.cells.splice(s.ci+1,0,c);nucleoDriveEditing.visualSelected=c.id}else{const r=nucleoDriveVisualRow([nucleoDriveVisualCell({width:100})]);grid.push(r);nucleoDriveEditing.visualSelected=r.cells[0].id}}else if(!s)return;else if(op==='left'&&s.ci>0)[s.row.cells[s.ci-1],s.row.cells[s.ci]]=[s.row.cells[s.ci],s.row.cells[s.ci-1]];else if(op==='right'&&s.ci<s.row.cells.length-1)[s.row.cells[s.ci],s.row.cells[s.ci+1]]=[s.row.cells[s.ci+1],s.row.cells[s.ci]];else if(op==='up'&&s.ri>0)[grid[s.ri-1],grid[s.ri]]=[grid[s.ri],grid[s.ri-1]];else if(op==='down'&&s.ri<grid.length-1)[grid[s.ri],grid[s.ri+1]]=[grid[s.ri+1],grid[s.ri]];else if(op==='merge'){if(s.ci>=s.row.cells.length-1)return alert('Não há célula à direita.');const o=s.row.cells[s.ci+1];s.cell.width=Math.min(100,(Number(s.cell.width)||50)+(Number(o.width)||50));s.row.cells.splice(s.ci+1,1);}else if(op==='split'){if(Number(s.cell.rowSpan)>1)s.cell.rowSpan=1;else{const half=Math.max(5,(Number(s.cell.width)||50)/2);s.cell.width=half;s.row.cells.splice(s.ci+1,0,nucleoDriveVisualCell({width:half}));}}else if(op==='delete'){s.row.cells.splice(s.ci,1);if(!s.row.cells.length)grid.splice(s.ri,1);nucleoDriveEditing.visualSelected='';}else if(op==='mergeup')return nucleoDriveVisualMergeVertical(-1);else if(op==='mergedown')return nucleoDriveVisualMergeVertical(1);else if(op==='image')return document.getElementById('ndVisualImage').click();nucleoDriveVisualRender();}
function nucleoDriveVisualToolbar(){const host=document.getElementById('ndVisualToolbar'),s=nucleoDriveVisualSelection();if(!host)return;host.innerHTML=`<div style="display:flex;gap:4px;flex-wrap:wrap"><button class="btn secondary" data-dv-op="addrow">+ Linha</button><button class="btn secondary" data-dv-op="addcell">+ Célula</button>${s?`<button class="btn secondary" data-dv-op="left">←</button><button class="btn secondary" data-dv-op="right">→</button><button class="btn secondary" data-dv-op="up">Linha ↑</button><button class="btn secondary" data-dv-op="down">Linha ↓</button><button class="btn secondary" data-dv-op="merge">Mesclar →</button><button class="btn secondary" data-dv-op="mergeup">Mesclar ↑</button><button class="btn secondary" data-dv-op="mergedown">Mesclar ↓</button><button class="btn secondary" data-dv-op="split">Dividir</button><button class="btn danger" data-dv-op="delete">Excluir</button>`:''}</div>`+(s?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px"><label>Conteúdo<select data-dv-cell="source">${nucleoDriveVisualSources().map(([v,l])=>`<option value="${nucleoDriveEscape(v)}" ${s.cell.source===v?'selected':''}>${nucleoDriveEscape(l)}</option>`).join('')}</select></label><label>Tipo<select data-dv-cell="type"><option value="text" ${s.cell.type==='text'?'selected':''}>Texto</option><option value="field" ${s.cell.type==='field'?'selected':''}>Campo</option><option value="divider" ${s.cell.type==='divider'?'selected':''}>Divisória</option><option value="image" ${s.cell.type==='image'?'selected':''}>Imagem</option><option value="special" ${s.cell.type==='special'?'selected':''}>Especial</option></select></label><label style="grid-column:1/-1">Texto livre<textarea data-dv-cell="text" rows="2">${nucleoDriveEscape(s.cell.text||'')}</textarea></label><label>Largura (%)<input data-dv-cell="width" type="number" min="5" max="100" value="${s.cell.width}"></label><label>Altura (mm)<input data-dv-cell="height" type="number" min="3" max="120" step=".5" value="${s.cell.height}"></label><label>Fonte (pt)<input data-dv-cell="fontSize" type="number" min="6" max="28" step=".5" value="${s.cell.fontSize}"></label><label>Esp. borda<input data-dv-cell="borderWidth" type="number" min="0" max="4" step=".25" value="${s.cell.borderWidth}"></label><label>Fundo<input data-dv-cell="background" type="color" value="${s.cell.background}"></label><label>Texto<input data-dv-cell="textColor" type="color" value="${s.cell.textColor}"></label><label>Borda<input data-dv-cell="borderColor" type="color" value="${s.cell.borderColor}"></label><label>Alinhamento<select data-dv-cell="align"><option value="left" ${s.cell.align==='left'?'selected':''}>Esquerda</option><option value="center" ${s.cell.align==='center'?'selected':''}>Centro</option><option value="right" ${s.cell.align==='right'?'selected':''}>Direita</option></select></label><label>Vertical<select data-dv-cell="verticalAlign"><option value="top" ${s.cell.verticalAlign==='top'?'selected':''}>Topo</option><option value="middle" ${s.cell.verticalAlign==='middle'?'selected':''}>Centro</option><option value="bottom" ${s.cell.verticalAlign==='bottom'?'selected':''}>Base</option></select></label><label style="display:flex;gap:6px;align-items:center"><input data-dv-cell="bold" type="checkbox" ${s.cell.bold?'checked':''} style="width:18px"> Negrito</label><label style="display:flex;gap:6px;align-items:center"><input data-dv-cell="italic" type="checkbox" ${s.cell.italic?'checked':''} style="width:18px"> Itálico</label><button class="btn secondary" data-dv-op="image">Inserir / trocar imagem</button></div>`:'<p class="small">Selecione uma célula na folha.</p>');host.querySelectorAll('[data-dv-op]').forEach(b=>b.onclick=()=>nucleoDriveVisualAction(b.dataset.dvOp));host.querySelectorAll('[data-dv-cell]').forEach(el=>{const change=()=>{const x=nucleoDriveVisualSelection();if(!x)return;const k=el.dataset.dvCell;x.cell[k]=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;if(k==='source')x.cell.type=el.value?(el.value.startsWith('#')?'special':'field'):'text';nucleoDriveVisualRenderPaper();};el.onchange=change;if(el.tagName==='TEXTAREA'||['number','color','text'].includes(el.type))el.oninput=change;});}
function nucleoDriveVisualRenderGrid(grid){if(!grid.length)return '<div style="padding:8px;border:1px dashed #cbd5e1">Região vazia</div>';return `<table style="width:100%;border-collapse:collapse;table-layout:fixed">${grid.map(r=>`<tr>${r.cells.map(c=>{let content='';if(c.type==='image'){const img=c.imageDataUrl||c.imagePreviewData;content=img?`<img src="${img}" style="display:block;width:100%;max-height:${Math.max(12,Number(c.height)||9)*3.78}px;object-fit:${c.imageFit||'contain'}">`:'Imagem';}else if(!c.source)content=`<div data-dv-edit="${c.id}" contenteditable="true" style="min-height:16px;outline:0;white-space:pre-wrap">${nucleoDriveEscape(c.text||'')}</div>`;else content=nucleoDriveEscape(nucleoDriveVisualSample(c.source)).replace(/\n/g,'<br>');const selected=c.id===nucleoDriveEditing.visualSelected;return `<td data-dv-id="${c.id}" ${Number(c.rowSpan)>1?`rowspan="${Math.floor(Number(c.rowSpan))}"`:''} style="cursor:pointer;width:${Number(c.width)||50}%;height:${(Number(c.height)||9)*3.78}px;background:${c.background||'#fff'};color:${c.textColor||'#222'};border:${selected?2:(Number(c.borderWidth)||0)}pt solid ${selected?'#2f6fed':(c.borderColor||'#999')};padding:5px;text-align:${c.align||'left'};vertical-align:${c.verticalAlign||'middle'};font-size:${Number(c.fontSize)||10}pt;font-weight:${c.bold?'700':'400'};font-style:${c.italic?'italic':'normal'};overflow-wrap:anywhere">${content||'&nbsp;'}</td>`}).join('')}</tr>`).join('')}</table>`;}
function nucleoDriveVisualRenderPaper(){const paper=document.getElementById('ndTemplatePaper');if(!paper)return;const m=nucleoDriveEditing.model,l=m.visualLayout,land=l.orientation==='landscape';paper.style.width=land?'1123px':'794px';paper.style.minHeight=land?'794px':'1123px';paper.style.padding=(Number(l.marginMm||12)*3.78)+'px';paper.style.fontSize=(Number(l.fontSize)||10)+'pt';paper.innerHTML=`<div>${nucleoDriveVisualRenderGrid(l.headerGrid)}</div><div style="margin-top:5px">${nucleoDriveVisualRenderGrid(l.bodyGrid)}</div><div style="margin-top:10px">${nucleoDriveVisualRenderGrid(l.footerGrid)}</div>`;paper.querySelectorAll('[data-dv-id]').forEach(el=>el.onclick=e=>{nucleoDriveEditing.visualSelected=el.dataset.dvId;for(const r of ['header','body','footer'])if(l[r+'Grid'].some(row=>row.cells.some(c=>c.id===el.dataset.dvId)))nucleoDriveEditing.visualRegion=r;if(e.target.closest('[contenteditable]'))nucleoDriveVisualToolbar();else nucleoDriveVisualRender();});paper.querySelectorAll('[data-dv-edit]').forEach(el=>el.oninput=()=>{for(const r of ['header','body','footer'])for(const row of l[r+'Grid']){const c=row.cells.find(x=>x.id===el.dataset.dvEdit);if(c){c.text=el.innerText;return;}}});}
function nucleoDriveVisualRender(){const l=nucleoDriveEditing.model.visualLayout;document.querySelectorAll('[data-dv-region]').forEach(b=>{b.classList.toggle('primary',b.dataset.dvRegion===nucleoDriveEditing.visualRegion);b.classList.toggle('secondary',b.dataset.dvRegion!==nucleoDriveEditing.visualRegion);b.onclick=()=>{nucleoDriveEditing.visualRegion=b.dataset.dvRegion;nucleoDriveEditing.visualSelected='';nucleoDriveVisualRender();}});nucleoDriveVisualToolbar();nucleoDriveVisualRenderPaper();}
function nucleoDriveVisualLoadImage(file){const status=document.getElementById('ndVisualStatus');if(!file)return;if(file.size>95*1024){status.textContent='Use uma imagem de até 95 KB neste modelo.';return;}const s=nucleoDriveVisualSelection();if(!s){status.textContent='Selecione uma célula primeiro.';return;}const reader=new FileReader();reader.onload=()=>{s.cell.type='image';s.cell.source='';s.cell.imageDataUrl=String(reader.result||'');s.cell.imageFileId='';s.cell.imagePreviewData='';status.textContent='Imagem inserida. Salve a revisão para gravar.';nucleoDriveVisualRender();};reader.onerror=()=>status.textContent='Não foi possível ler a imagem.';reader.readAsDataURL(file);}
function nucleoDriveRenameTemplateField(i,newId){const m=nucleoDriveEditing.model,old=m.fields[i]?.id;if(!m.fields[i])return;m.fields[i].id=newId;if(old&&old!==newId){['headerGrid','bodyGrid','footerGrid'].forEach(k=>(m.visualLayout?.[k]||[]).forEach(r=>r.cells.forEach(c=>{if(c.source===old)c.source=newId;})));}nucleoDriveVisualRender();}
function nucleoDriveRenderFields(){const m=nucleoDriveEditing.model,host=document.getElementById('ndTemplateFields');if(!host)return;host.innerHTML='<table style="width:100%;font-size:11px"><thead><tr><th>ID</th><th>Nome</th><th>Tipo</th><th>Fórmula</th><th></th></tr></thead><tbody>'+m.fields.map((f,i)=>'<tr><td><input value="'+nucleoDriveEscape(f.id)+'" onchange="nucleoDriveRenameTemplateField('+i+',this.value)"></td><td><input value="'+nucleoDriveEscape(f.label)+'" onchange="nucleoDriveEditing.model.fields['+i+'].label=this.value;nucleoDriveVisualRenderPaper()"></td><td><select onchange="nucleoDriveEditing.model.fields['+i+'].type=this.value">'+['text','number','date','textarea','select'].map(t=>'<option '+(t===f.type?'selected':'')+'>'+t+'</option>').join('')+'</select></td><td><input value="'+nucleoDriveEscape(f.formula||'')+'" onchange="nucleoDriveEditing.model.fields['+i+'].formula=this.value"></td><td><button class="btn secondary" onclick="nucleoDriveEditField('+i+')">Opções</button><button class="btn secondary" onclick="nucleoDriveRemoveField('+i+')">×</button></td></tr>').join('')+'</tbody></table>';}
function nucleoDriveRemoveField(i){const m=nucleoDriveEditing.model,old=m.fields[i]?.id;if(!old)return;m.fields.splice(i,1);['headerGrid','bodyGrid','footerGrid'].forEach(k=>(m.visualLayout?.[k]||[]).forEach(r=>r.cells.forEach(c=>{if(c.source===old){c.source='';c.type='text';}})));nucleoDriveRenderFields();nucleoDriveVisualRender();}
function nucleoDriveAddField(){const m=nucleoDriveEditing.model;let n=m.fields.length+1,id='campo'+n;while(m.fields.some(f=>f.id===id)){n++;id='campo'+n;}m.fields.push({id,label:'Novo campo',type:'text'});m.visualLayout.bodyGrid.push(nucleoDriveVisualRow([nucleoDriveVisualCell({text:'Novo campo',width:38,bold:true,background:'#f1f4f3'}),nucleoDriveVisualCell({source:id,type:'field',width:62})]));nucleoDriveRenderFields();nucleoDriveVisualRender();}
function nucleoDriveTemplateCollect(redraw=true){const m=nucleoDriveEditing.model,name=document.getElementById('ndTemplateName'),code=document.getElementById('ndTemplateCode'),footer=document.getElementById('ndTemplateFooter'),legacy=document.getElementById('ndTemplateLayout'),l=m.visualLayout;if(name)m.name=name.value;if(code)m.code=code.value;if(footer)m.footer=footer.value;if(legacy)m.layout=legacy.value;const o=document.getElementById('ndVisOrientation'),mg=document.getElementById('ndVisMargin'),fs=document.getElementById('ndVisFont'),rh=document.getElementById('ndVisRepeatHeader'),rf=document.getElementById('ndVisRepeatFooter');if(o)l.orientation=o.value;if(mg)l.marginMm=Number(mg.value);if(fs)l.fontSize=Number(fs.value);if(rh)l.repeatHeader=rh.checked;if(rf)l.repeatFooter=rf.checked;if(redraw)nucleoDriveVisualRenderPaper();return m;}
function nucleoDriveTemplatePreview(){nucleoDriveTemplateCollect();}
async function nucleoDriveSaveTemplate(){if(!nucleoFeatureRequire('processes','templates'))return;const btn=document.getElementById('ndSaveTemplate');btn.disabled=true;try{nucleoDriveStatus('Salvando nova revisão do modelo…');const model=nucleoDriveTemplateCollect(false);if(!String(model.name||'').trim())throw new Error('Informe o nome do modelo.');const payloadModel=JSON.parse(JSON.stringify(model));['headerGrid','bodyGrid','footerGrid'].forEach(k=>(payloadModel.visualLayout?.[k]||[]).forEach(r=>r.cells.forEach(c=>delete c.imagePreviewData)));const params={model:JSON.stringify(payloadModel),previousId:nucleoDriveEditing.previousId||''};const source=document.getElementById('ndTemplateSource')?.files[0]||nucleoDriveEditing.sourceFile;if(source){if(source.size>8*1024*1024)throw new Error('Arquivo original maior que 8 MB.');params.sourceData=await fileToBase64(source);params.sourceName=source.name;params.sourceMime=source.type||'application/octet-stream';}await nucleoDriveMutation('nucleo_drive_template',params);await nucleoDriveRefresh();nucleoDriveStatus('Modelo visual e revisão salvos. A mesma grade será usada na geração do PDF.');}catch(e){nucleoDriveStatus(e.message);}finally{btn.disabled=false;}}

function nucleoDriveRequests(){return getAdminModuleRecords().filter(r=>r.module==='documents'&&explicitRecordUnit(r)===nucleoDriveState.unit&&nucleoManagerScopeAllows(r));}
function nucleoDriveRenderRequests(){document.getElementById('ndContent').innerHTML='<h3>Preencher documento solicitado</h3><label>Solicitação<select id="ndRequest"><option value="">Selecione</option>'+nucleoDriveRequests().filter(r=>!['done','cancelled'].includes(r.status)).map(r=>'<option value="'+nucleoDriveEscape(r.id)+'">'+nucleoDriveEscape((r.title||r.documentType||r.id)+' · '+(r.client||r.cliente||''))+'</option>').join('')+'</select></label><label>Modelo<select id="ndRequestTemplate"><option value="">Selecione</option>'+nucleoDriveLatestTemplates().map(t=>'<option value="'+nucleoDriveEscape(t.id)+'">'+nucleoDriveEscape(t.model.name)+' · revisão '+t.revision+'</option>').join('')+'</select></label><button class="btn primary" onclick="nucleoDriveFillRequest()">Abrir preenchimento</button><div id="ndRequestForm"></div><div class="card" style="padding:16px;margin:12px 0"><h4>Adicionar documento já preenchido</h4><p class="small">Selecione a solicitação acima e envie seu PDF final.</p><input id="ndRequestedUpload" onchange="document.getElementById(\'ndRequestedDriveId\').value=\'\';document.getElementById(\'ndRequestedDriveName\').textContent=\'\'" type="file" accept="application/pdf"><button class="btn secondary" onclick="nucleoDriveUploadRequested()">Armazenar PDF da solicitação</button><button class="btn secondary" onclick="nucleoDriveChooseDocument(\'requested\')">Selecionar na pasta do Drive</button><input id="ndRequestedDriveId" type="hidden"><p id="ndRequestedDriveName" class="small"></p><div id="ndRequestedDriveList"></div></div><h3>Documentos gerados</h3>'+nucleoDriveState.documents.slice().reverse().slice(0,nucleoDriveState.documentLimit).map(d=>'<div class="card" style="padding:12px;margin:8px 0"><b>'+nucleoDriveEscape(d.fileName)+'</b><p class="small">'+nucleoDriveEscape(d.requestId)+' · revisão do modelo '+(d.templateRevision||'arquivo anexado')+(d.sentAt?' · '+nucleoDriveEscape(d.sentTo||'Entregue'):' · aguardando envio')+'</p><button class="btn secondary" onclick="nucleoTestDocsPreview(\'requested\',\''+nucleoDriveEscape(d.id)+'\')">Conferir PDF</button> '+(nucleoDriveRequests().some(r=>r.id===d.requestId&&r.generatedDocumentId===d.id&&r.status==='doc_ready')?'<button class="btn primary" onclick="nucleoDriveSendDocument(\''+nucleoDriveEscape(d.id)+'\')">Concluir entrega de teste</button>':'')+'</div>').join('');}
function nucleoDriveFillRequest(){const request=nucleoDriveRequests().find(r=>r.id===document.getElementById('ndRequest').value),template=nucleoDriveState.templates.find(t=>t.id===document.getElementById('ndRequestTemplate').value);if(!request||!template){nucleoDriveStatus('Selecione a solicitação e o modelo.');return;}document.getElementById('ndRequestForm').innerHTML='<div class="card" style="padding:18px;margin:14px 0"><h4>'+nucleoDriveEscape(template.model.name)+'</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">'+template.model.fields.map(f=>{const value=f.source?request[f.source]||'':f.default||'';return '<label>'+nucleoDriveEscape(f.label)+(f.required?' *':'')+(f.formula?'<p class="small">Calculado: '+nucleoDriveEscape(f.formula)+'</p>':f.type==='textarea'?'<textarea data-nd-field="'+f.id+'">'+nucleoDriveEscape(value)+'</textarea>':f.type==='select'?'<select data-nd-field="'+f.id+'">'+(f.options||[]).map(o=>'<option '+(o===value?'selected':'')+'>'+nucleoDriveEscape(o)+'</option>').join('')+'</select>':'<input data-nd-field="'+f.id+'" type="'+nucleoDriveEscape(f.type||'text')+'" '+(f.type==='number'?'step="any"':'')+' value="'+nucleoDriveEscape(value)+'">')+'</label>';}).join('')+'</div><button class="btn primary" id="ndGenerate" style="margin-top:16px" onclick="nucleoDriveGenerateDocument()">Gerar PDF e armazenar</button></div>';}
async function nucleoDriveGenerateDocument(){if(!nucleoFeatureRequire('documents','prepare'))return;const btn=document.getElementById('ndGenerate');btn.disabled=true;try{const values={};document.querySelectorAll('[data-nd-field]').forEach(el=>values[el.dataset.ndField]=el.value);nucleoDriveStatus('Gerando PDF na pasta de documentos solicitados…');const generated=await nucleoTestDocsOperation('generate',{requestId:document.getElementById('ndRequest').value,templateId:document.getElementById('ndRequestTemplate').value,values:JSON.stringify(values)});nucleoTestDocsApplyRequest(generated.request);await nucleoDriveRefresh();nucleoDriveStatus('Documento armazenado. Confira o PDF antes de enviar.');}catch(e){nucleoDriveStatus(e.message);}finally{btn.disabled=false;}}
async function nucleoDriveSendDocument(id){
 if(!nucleoFeatureRequire('documents','deliver'))return;
 const d=nucleoDriveState.documents.find(x=>x.id===id),r=nucleoDriveRequests().find(x=>x.id===d?.requestId);
 if(!d||!r||r.status!=='doc_ready'||r.generatedDocumentId!==id){nucleoDriveStatus('Este documento não está pronto para entrega ou já foi entregue.');return;}
 const email=getSession()?.email||'';
 const sendTest=confirm('Enviar o documento de TESTE exclusivamente para seu e-mail ('+email+')? Clique em Cancelar para simular a entrega sem enviar e-mail.');
 if(!sendTest&&!confirm('Confirmar entrega simulada, sem enviar e-mail?'))return;
 try{const result=await nucleoTestDocsOperation('deliver',{id,sendTest:sendTest?'1':'0'});nucleoTestDocsApplyRequest(result.request);nucleoTestDocsApplyHistory(result.history);await nucleoDriveRefresh();nucleoDriveStatus(sendTest?'E-mail de teste enviado apenas ao seu endereço.':'Entrega simulada e registrada. Nenhum e-mail foi enviado.');}catch(e){nucleoDriveStatus(e.message);}
}

function nucleoDriveSuggestedClaimant(ro,users){
 const exact=resolveRoClaimant(ro);if(exact?.personId&&users.some(u=>u.personId===exact.personId))return {user:exact,shortName:false};
 const key=personNameKey(roRegistrantName(ro)),parts=key.split(' ').filter(Boolean);if(!parts.length||parts[0].length<3)return {user:null,shortName:false};
 const unit=explicitRecordUnit(ro);
 const candidates=users.filter(u=>{
  const global=/^(todas|todos|geral)$/i.test(String(u.unit||'').trim());
  const allowed=global||explicitRecordUnit({unit:u.unit})===unit||(u.sectorMemberships||[]).some(m=>m.unit===unit);
  if(!unit||!allowed)return false;
  return [u.name,...(u.aliases||[])].some(name=>{const other=personNameKey(name).split(' ').filter(Boolean);return other[0]===parts[0]&&(other.length===1||parts.length===1);});
 });
 const unique=[...new Map(candidates.map(u=>[u.personId,u])).values()];
 return {user:unique.length===1?unique[0]:null,shortName:unique.length===1};
}
async function nucleoDriveSendPdca(id,selectedRo){if(!nucleoFeatureRequire('pdca','dispatch'))return;
 const record=nucleoDriveState.pdcaFiles.find(x=>x.id===id);if(!record)return;
 const ros=[...new Set(record.links.map(l=>l.ro))];
 const roKey=selectedRo|| (ros.length===1?ros[0]:prompt('Qual R.O. deseja disponibilizar? '+ros.join(', '),ros[0]));
 if(!ros.includes(roKey))return;
 const ro=getAllRoRecords().find(r=>String(r.numero||r.id)===roKey);if(!ro){nucleoDriveStatus('Sincronize a R.O. antes de confirmar o reclamante.');return;}
 claimantIdentityCache=null;
 const users=claimantIdentityIndex().users,suggestion=nucleoDriveSuggestedClaimant(ro,users),suggested=suggestion.user,registrant=roRegistrantName(ro);
 const area=document.createElement('div');area.id='ndDispatchConfirm';document.getElementById('ndDispatchConfirm')?.remove();
 area.className='card';area.style.padding='18px';
 area.innerHTML='<h3>Confirmar reclamante — '+nucleoDriveEscape(roKey)+'</h3><p>Nome na R.O.: <b>'+nucleoDriveEscape(registrant)+'</b></p><p>Cliente: '+nucleoDriveEscape(ro.cliente)+' · Unidade: '+nucleoDriveEscape(ro.unidade)+'</p><p>Setor que respondeu: '+nucleoDriveEscape(record.links.filter(l=>l.ro===roKey).map(l=>l.sector).join(', '))+'</p><button class="btn secondary" id="ndCheckRo">Ver R.O.</button><label style="display:block;margin:12px 0">Cadastro do reclamante<select id="ndClaimant"><option value="">Selecione a pessoa</option>'+users.map(u=>'<option value="'+nucleoDriveEscape(u.personId||u.email||u.name)+'" '+(u===suggested?'selected':'')+'>'+nucleoDriveEscape(personDisplayName(u)+' · '+(u.sector||'')+' · '+(u.unit||''))+'</option>').join('')+'</select></label>'+(suggestion.shortName?'<p class="small" style="color:#805d14">Cadastro sugerido pelo primeiro nome. Confira o nome completo na R.O. antes de confirmar.</p>':'')+'<p class="small">Confirmação obrigatória durante a validação inicial, inclusive após as primeiras 20 identificações. Nenhum e-mail será enviado.</p><p>Este PDF contém: '+nucleoDriveEscape(ros.join(', '))+'. O reclamante terá acesso ao arquivo completo.</p><label style="display:flex;align-items:flex-start;gap:10px;margin:16px 0;cursor:pointer"><input type="checkbox" id="ndClaimantChecked" style="width:22px;height:22px;min-width:22px;flex:0 0 22px;margin:0;accent-color:#1766a5"><span style="line-height:22px">Conferi a R.O. e confirmo que esse cadastro é o reclamante correto.</span></label><p><button class="btn primary" id="ndDispatchNow">Confirmar e disponibilizar</button> <button class="btn secondary" id="ndDispatchCancel">Cancelar</button></p><p id="ndDispatchStatus" role="status"></p>';
 document.getElementById('ndContent').prepend(area);area.scrollIntoView({behavior:'smooth'});
 document.getElementById('ndCheckRo').onclick=()=>openRoReport(roKey);
 document.getElementById('ndDispatchCancel').onclick=()=>area.remove();
 document.getElementById('ndDispatchNow').onclick=async()=>{
  const btn=area.querySelector('#ndDispatchNow'),status=area.querySelector('#ndDispatchStatus'),cancel=area.querySelector('#ndDispatchCancel'),select=area.querySelector('#ndClaimant'),checked=area.querySelector('#ndClaimantChecked');
  const show=(message,kind)=>{status.textContent=message;status.style.cssText='padding:12px;border-radius:8px;font-weight:600;background:'+(kind==='success'?'#eaf7ee':kind==='error'?'#fff0f0':'#edf4fc')+';color:'+(kind==='success'?'#23633b':kind==='error'?'#a12f2f':'#234c73');status.scrollIntoView({behavior:'smooth',block:'nearest'});};
  if(!checked.checked||!select.value){show('Selecione o cadastro e marque a confirmação.','error');return;}
  btn.disabled=true;cancel.disabled=true;select.disabled=true;checked.disabled=true;btn.textContent='Confirmando…';show('Confirmando a disponibilização na base central. Aguarde…','pending');let saved=false;
  try{
   const result=await nucleoDriveMutation('nucleo_drive_dispatch_pdca',{id,ro:roKey,personId:select.value,registrant,confirmed:'1'});
   if(!result?.record||result.record.ro!==roKey||!result.record.recipientPersonId||result.selectedRecipientKey!==select.value)throw new Error('A base central não confirmou o destinatário desta resposta. Confira antes de tentar novamente.');
   let deliveries=[];try{deliveries=JSON.parse(localStorage.getItem('nucleo-pdca-dispatches-v1')||'[]');}catch(_){}deliveries=deliveries.filter(d=>d.id!==result.record.id);deliveries.push(result.record);localStorage.setItem('nucleo-pdca-dispatches-v1',JSON.stringify(deliveries));
   saved=true;renderSentPdcas();show((result.alreadyDispatched?'Esta resposta já estava disponibilizada':'Resposta disponibilizada com sucesso')+' para '+(result.record.recipientName||select.options[select.selectedIndex].text)+'. O reclamante pode abrir o PDF em Respostas. Nenhum e-mail foi enviado.','success');
   btn.textContent='Disponibilização confirmada';cancel.textContent='Concluir';
   Promise.resolve().then(()=>syncPortalBackend(false)).catch(e=>console.warn('A resposta foi disponibilizada; atualização da tela pendente.',e));
  }catch(e){show('Não foi possível confirmar a disponibilização: '+e.message,'error');}
  finally{cancel.disabled=false;if(!saved){btn.disabled=false;select.disabled=false;checked.disabled=false;btn.textContent='Tentar novamente';}}
 };

}


function nucleoDriveEditField(i){const current=nucleoDriveEditing.model.fields[i],oldId=current?.id,text=prompt('Edite o campo: opções, valor inicial, fórmula, origem e tipo.',JSON.stringify(current,null,2));if(text===null)return;try{const field=JSON.parse(text);if(!field.id||!field.label)throw new Error('Informe identificador e nome.');nucleoDriveEditing.model.fields[i]=field;if(oldId&&oldId!==field.id){['headerGrid','bodyGrid','footerGrid'].forEach(k=>(nucleoDriveEditing.model.visualLayout?.[k]||[]).forEach(r=>r.cells.forEach(c=>{if(c.source===oldId)c.source=field.id;})));}nucleoDriveRenderFields();nucleoDriveVisualRender?.();}catch(e){nucleoDriveStatus(e.message);}}
async function nucleoDriveUploadRequested(){if(!nucleoFeatureRequire('documents','prepare'))return;try{const requestId=document.getElementById('ndRequest').value,file=document.getElementById('ndRequestedUpload').files[0],fileId=document.getElementById('ndRequestedDriveId')?.value;if(!requestId||(!file&&!fileId))throw new Error('Selecione a solicitação e o PDF final.');if(file&&!fileId&&file.size>8*1024*1024)throw new Error('Use um PDF de até 8 MB.');nucleoDriveStatus('Armazenando documento solicitado…');const params=fileId?{requestId,fileId}:{requestId,fileData:await fileToBase64(file),fileName:file.name};const result=await nucleoTestDocsOperation('attach',params);if(!result?.record?.fileId)throw new Error('A base central não confirmou o documento.');nucleoTestDocsApplyRequest(result.request);await nucleoDriveRefresh();nucleoDriveStatus('Documento confirmado. Confira o PDF antes do envio.');}catch(e){nucleoDriveStatus(e.message);}}


const ndOriginalRenderPdca=nucleoDriveRenderPdca;
nucleoDriveRenderPdca=function(){ndOriginalRenderPdca();};
const ndOriginalRenderRequests=nucleoDriveRenderRequests;
nucleoDriveRenderRequests=function(){ndOriginalRenderRequests();if(nucleoDriveState.documents.length>nucleoDriveState.documentLimit){const btn=document.createElement('button');btn.className='btn secondary';btn.textContent='Mostrar mais 5 documentos';btn.onclick=()=>{nucleoDriveState.documentLimit+=5;nucleoDriveRenderRequests();};document.getElementById('ndContent').appendChild(btn);}};

function nucleoDriveLegacyHtml(){if(getSession()?.role!=='admin')return '';const requests=getAdminModuleRecords().filter(r=>r.module==='documents'&&!explicitRecordUnit(r)),docs=getStandardDocuments().filter(r=>!explicitRecordUnit(r));if(!requests.length&&!docs.length)return '';return '<div class="card" style="padding:14px;margin:12px 0"><h4>Cadastros antigos sem unidade</h4><p class="small">Associe cada cadastro à fábrica correta para usar o fluxo de documentos.</p>'+requests.slice(0,5).map(r=>'<p>'+nucleoDriveEscape(r.title||r.id)+' <button class="btn secondary" onclick="nucleoDriveAssignLegacy(\'admin_modules\',\''+nucleoDriveEscape(r.id)+'\')">Associar à unidade selecionada</button></p>').join('')+docs.slice(0,5).map(r=>'<p>'+nucleoDriveEscape(r.name||r.fileName||r.id)+' <button class="btn secondary" onclick="nucleoDriveAssignLegacy(\'standard_documents\',\''+nucleoDriveEscape(r.id)+'\')">Associar à unidade selecionada</button></p>').join('')+'</div>'; }
async function nucleoDriveAssignLegacy(collection,id){if(getSession()?.role!=='admin')return;const record=(collection==='admin_modules'?getAdminModuleRecords():getStandardDocuments()).find(r=>r.id===id);if(!record||explicitRecordUnit(record))return;if(!confirm('Associar este cadastro à '+(nucleoDriveState.unit==='filial'?'Unidade Linhares':'Matriz')+'?'))return;try{await portalBackendSaveConfirmed(collection,id,{...record,unit:nucleoDriveState.unit,updatedAt:new Date().toISOString()});await syncPortalBackend(false);nucleoDriveRenderRequests();nucleoDriveStatus('Unidade confirmada na base central.');}catch(e){nucleoDriveStatus(e.message);}}
const ndRequestsWithLegacy=nucleoDriveRenderRequests;
nucleoDriveRenderRequests=function(){ndRequestsWithLegacy();document.getElementById('ndContent').insertAdjacentHTML('beforeend',nucleoDriveLegacyHtml());};

async function nucleoDriveUploadStandard(){if(!nucleoFeatureRequire('documents','standards'))return;
 if(!isAdmin())return;const status=document.getElementById('stdDocUploadStatus'),btn=document.getElementById('stdDocSave');if(btn?.disabled)return;
 const show=(text,error=false)=>{if(status){status.textContent=text;status.style.cssText='margin-top:12px;padding:12px;border-radius:8px;background:'+(error?'#fff0f0':'#edf8f0')+';color:'+(error?'#a12f2f':'#23633b');status.scrollIntoView({behavior:'smooth',block:'nearest'});}else alert(text);};
 let saved=false;
 try{
  const val=id=>String(document.getElementById(id)?.value||'').trim(),file=document.getElementById('stdDocFile')?.files[0],fileId=val('ndStandardDriveId'),editId=btn?.dataset.editId||'';
  if((!file&&!fileId&&!editId)||!val('stdDocName')||!val('stdDocCode'))throw new Error('Informe nome, tipo de documento e arquivo.');
  if(file&&!fileId&&file.size>8*1024*1024)throw new Error('Use um arquivo de até 8 MB.');
  const unit=val('ndStandardUnit')||nucleoDriveUnit(),signature=JSON.stringify([unit,val('stdDocName'),val('stdDocCode'),val('stdDocVersion'),val('stdDocValidUntil'),val('stdDocProduct'),val('stdDocLanguage'),val('stdDocReviewDays'),!!document.getElementById('stdDocFillable')?.checked,val('stdDocDescription'),fileId,file?.name,file?.size,file?.lastModified]),id=btn?((btn._stdSignature===signature&&btn._stdId)||'STD-'+Date.now()+'-'+Math.random().toString(36).slice(2)):'STD-'+Date.now()+'-'+Math.random().toString(36).slice(2),at=new Date().toISOString(),metadata={id,unit,name:val('stdDocName'),code:val('stdDocCode'),version:val('stdDocVersion'),validUntil:val('stdDocValidUntil'),productCode:val('stdDocProduct'),language:val('stdDocLanguage'),reviewDays:Number(val('stdDocReviewDays')||30),fillable:!!document.getElementById('stdDocFillable')?.checked,description:val('stdDocDescription'),active:true,status:'active',createdAt:at,updatedAt:at};
  if(btn){btn._stdSignature=signature;btn._stdId=id;btn.disabled=true;btn.textContent='Armazenando…';}show('Armazenando na base central. Aguarde a confirmação…');
  const preventExit=e=>{e.preventDefault();e.returnValue='';};
  window.addEventListener('beforeunload',preventExit);
  let result;
  try{result=await withNucleoLoading('Armazenando documento. Aguarde a confirmação da base central.',async()=>{
   if(!nucleoCentralDataConfirmed())await nucleoRunFullSync({source:'manual',foreground:false,forceRos:false});
   if(!nucleoCentralDataConfirmed())throw new Error('A sincronização não foi confirmada. Nenhum cadastro foi enviado.');
   const attachment=fileId?{fileId}:file?{fileName:file.name,mimeType:file.type||'application/octet-stream',fileData:await fileToBase64(file)}:{};
   if(editId)return nucleoDriveMutation('nucleo_test_docs_mutation',{mode:'standard_edit',unit,id:editId,data:JSON.stringify(metadata),...attachment});
   return nucleoDriveMutation('nucleo_test_standard_upload',{unit,id,metadata:JSON.stringify(metadata),...attachment});
  },'Cadastro de documento');}finally{window.removeEventListener('beforeunload',preventExit);}
  if(!result?.sucesso||(editId?result.record?.id!==editId||!result.record?.fileId:result.id!==id||!result.fileId))throw new Error('A base central não confirmou o cadastro do documento.');
  saved=true;
  const record=result.record||{...metadata,fileId:result.fileId,fileName:result.fileName,mimeType:file?.type||'application/octet-stream',uploadPending:false};
  try{saveStandardDocumentsLocal([record,...getStandardDocuments().filter(d=>d.id!==(editId||id))]);}catch(e){console.warn('Documento salvo; atualização local pendente.',e);}
  show('Documento armazenado com sucesso na base central: '+metadata.name+'.');
  if(btn){btn.textContent='Documento armazenado';const next=document.createElement('button');next.type='button';next.className='btn secondary';next.textContent='Ver documentos cadastrados';next.onclick=()=>renderStandardDocumentsWorkspace();btn.after(next);}
 }catch(e){show('Não foi possível concluir o cadastro: '+e.message,true);}
 finally{if(btn&&!saved){btn.disabled=false;btn.textContent='Tentar armazenar novamente';}}
}


function nucleoDriveScrollToConfirmation(){
 const box=document.getElementById('ndPdcaConfirm');if(!box)return;
 box.setAttribute('tabindex','-1');box.scrollIntoView({behavior:'smooth',block:'start'});box.focus({preventScroll:true});
}
const ndPreviousConfirmation=nucleoDriveRenderConfirmation;
nucleoDriveRenderConfirmation=function(){ndPreviousConfirmation();nucleoDriveScrollToConfirmation();};
const nucleoDriveLinkSearches=new WeakMap();
function nucleoDriveRoNumberMatches(ro,query){
 const clean=value=>String(value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const key=clean(ro), search=clean(query);
 if(!search)return true;
 const number=search.match(/^(?:RO)?(IN|EX)?(\d+)$/);
 if(!number)return key.includes(search);
 const candidate=key.match(/^(?:RO)?(IN|EX)?(\d+)$/);
 if(!candidate||(number[1]&&number[1]!==candidate[1]))return false;
 const digits=number[2];
 return candidate[2].includes(digits)||candidate[2].replace(/^0+(?=\d)/,'').includes(digits.replace(/^0+(?=\d)/,''));
}
function nucleoDriveAddRoSearch(row,link){
 const select=row.querySelector('select');
 if(!select)return;
 const input=document.createElement('input');
 input.type='search';input.placeholder='Pesquisar pelo número da R.O.';
 input.autocomplete='off';input.setAttribute('aria-label','Pesquisar pelo número da R.O.');
 input.style.width='100%';input.value=nucleoDriveLinkSearches.get(link)||'';
 const [placeholder,...options]=Array.from(select.options);
 if(!placeholder)return;
 function filter(){
   const picked=select.value;
   const matches=options.filter(option=>nucleoDriveRoNumberMatches(option.value,input.value));
   const matchedOptions=new Set(matches);
   const visible=options.filter(option=>option.value===picked||matchedOptions.has(option));
   placeholder.textContent=matches.length||!input.value.trim()?'Selecione a R.O.':'Nenhuma R.O. encontrada';
   select.replaceChildren(placeholder,...visible);
   select.value=picked;
 }
 input.addEventListener('input',()=>{
   nucleoDriveLinkSearches.set(link,input.value);
   filter();
 });
 select.before(input);
 if(input.value)filter();
}
const ndPreviousLinks=nucleoDriveRenderLinks;
nucleoDriveRenderLinks=function(){
 ndPreviousLinks();const host=document.getElementById('ndLinks');
 nucleoDriveState.links.forEach((link,i)=>{const row=host.children[i];if(!row)return;nucleoDriveAddRoSearch(row,link);const ro=nucleoDriveCandidates().find(r=>String(r.numero||r.id)===link.ro),user=ro?resolveRoClaimant(ro):null;
 const info=document.createElement('div');info.style.cssText='flex-basis:100%;padding:10px;background:#f1f5f9;border-radius:8px';
 info.innerHTML='<b>Reclamante na R.O.:</b> '+nucleoDriveEscape(ro?roRegistrantName(ro)||'Não informado':'Selecione uma R.O.')+'<br><b>Cadastro identificado:</b> '+nucleoDriveEscape(user?personDisplayName(user)+' · '+(user.sector||''):'Não identificado com segurança — o SGQ deverá escolher o cadastro.')+'<br><span class="small">Esta é uma sugestão. A confirmação do reclamante será feita antes de disponibilizar no Núcleo.</span>';
 const edit=document.createElement('button');edit.className='btn secondary';edit.textContent='Alterar reclamante';edit.disabled=!ro;edit.onclick=()=>nucleoDriveEditClaimant(link.ro,info);info.appendChild(document.createElement('br'));info.appendChild(edit);
 row.appendChild(info);});
};
function nucleoDriveSavedNotice(ros,fileName,pdcaId){
 const card=document.createElement('div');card.className='card';card.style.cssText='padding:22px;background:#edf8f0;border:2px solid #98c9a5;margin:12px 0';card.setAttribute('role','status');
 card.innerHTML='<h3>Resposta armazenada com sucesso</h3><p>A base central confirmou o recebimento de <b>'+nucleoDriveEscape(fileName)+'</b>.</p><p>Vínculos: '+nucleoDriveEscape(ros.join(', '))+'</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" id="ndContinueImport">Continuar importando PDCAs</button><button class="btn secondary" id="ndGoReceived">Ver todos os PDCAs recebidos</button><button class="btn secondary" id="ndExitImport">Sair</button></div><p class="small">A confirmação registra o PDCA em PDCAs recebidos. A disponibilização ao reclamante é uma etapa separada.</p>';
 const claimantActions=document.createElement('div');claimantActions.style.cssText='margin:14px 0;display:flex;gap:10px;flex-wrap:wrap';
 [...new Set(ros)].forEach(roKey=>{const btn=document.createElement('button');btn.className='btn primary';btn.textContent='Confirmar reclamante'+(ros.length>1?' — '+roKey:'');btn.onclick=()=>nucleoDriveSendPdca(pdcaId,roKey);claimantActions.appendChild(btn);});
 card.insertBefore(claimantActions,card.querySelector('div'));
 document.getElementById('ndContent').prepend(card);card.scrollIntoView({behavior:'smooth',block:'start'});
 card.querySelector('#ndContinueImport').onclick=()=>{nucleoDriveState.selectedPdf=null;nucleoDriveState.parsed=null;nucleoDriveState.links=[];nucleoDriveState.previousId='';nucleoDriveRenderPdca();nucleoDriveStatus('Selecione o próximo PDF para importar.');document.getElementById('ndPdf')?.scrollIntoView({behavior:'smooth',block:'center'});};
 card.querySelector('#ndGoReceived').onclick=()=>{document.getElementById('nucleoDriveOverlay')?.remove();const search=document.getElementById('sentSearch');if(search)search.value='';const filter=document.getElementById('sentStatusFilter');if(filter)filter.value='todos';showSentPdcas();};
 card.querySelector('#ndExitImport').onclick=()=>document.getElementById('nucleoDriveOverlay')?.remove();
}

async function nucleoDriveEditClaimant(roKey,host){
 const ro=nucleoDriveCandidates().find(r=>String(r.numero||r.id)===roKey);if(!ro)return;
 host.querySelector('.ndClaimantEditor')?.remove();
 const unit=explicitRecordUnit(ro),users=claimantIdentityIndex().users.filter(u=>u.personId&&String(u.approvalStatus||'approved')==='approved'&&(['todas','todos','geral'].includes(String(u.unit||'').toLowerCase())||explicitRecordUnit({unit:u.unit})===unit||(u.sectorMemberships||[]).some(m=>explicitRecordUnit({unit:m.unit})===unit)));
 const editor=document.createElement('div');editor.className='ndClaimantEditor';editor.style.marginTop='12px';
 editor.innerHTML='<label>Cadastro correto do reclamante<select><option value="">Selecione a pessoa</option>'+users.map(u=>'<option value="'+nucleoDriveEscape(u.personId)+'">'+nucleoDriveEscape(personDisplayName(u)+' · '+(u.sector||''))+'</option>').join('')+'</select></label><p class="small">Confirma o cadastro desta R.O. sem alterar o nome original da planilha ou disponibilizar respostas.</p><button class="btn primary">Salvar reclamante</button> <button class="btn secondary">Cancelar</button><p role="status"></p>';
 host.appendChild(editor);const select=editor.querySelector('select'),buttons=editor.querySelectorAll('button'),status=editor.querySelector('[role="status"]');
 const current=resolveRoClaimant(ro);if(current)select.value=current.personId;
 buttons[1].onclick=()=>editor.remove();
 buttons[0].onclick=async()=>{
  if(!select.value){status.textContent='Selecione o cadastro correto.';return;}
  const person=users.find(u=>u.personId===select.value);if(!confirm('Confirmar '+roKey+' para '+personDisplayName(person)+'?'))return;
  buttons.forEach(b=>b.disabled=true);select.disabled=true;status.textContent='Salvando reclamante na base central…';
  try{
   const result=await portalJsonp({acao:'portal_claimant_confirm',person:select.value,ro:roKey,registrant:roRegistrantName(ro),alias:'0'},60000);
   if(!result?.sucesso||result.binding?.id!==roKey||result.binding?.personId!==select.value)throw new Error(result?.erro||'A base central não confirmou o vínculo.');
   const bindings=[...claimantIdentityIndex().bindings.values()].filter(b=>b.id!==roKey);bindings.push(result.binding);localStorage.setItem('nucleo-claimant-bindings-v1',JSON.stringify(bindings));claimantIdentityCache=null;
   nucleoDriveRenderLinks();nucleoDriveStatus('Reclamante salvo na base central: '+personDisplayName(person)+'. Nenhum envio realizado.');
  }catch(e){status.textContent='Não foi possível salvar: '+e.message;buttons.forEach(b=>b.disabled=false);select.disabled=false;}
 };
}

async function nucleoDriveChooseDocument(kind,more=false){
 const standard=kind==='standard',prefix=standard?'ndStandard':'ndRequested',host=document.getElementById(prefix+'DriveList'),unit=standard?document.getElementById('ndStandardUnit').value:nucleoDriveState.unit;
 if(!host)return;
 if(!more){host._files=[];host._offset=0;host._unit=unit;}
 if(host._unit!==unit){host.textContent='A unidade mudou. Abra novamente a seleção de arquivos.';return;}
 host.textContent='Carregando arquivos da pasta…';
 try{
  const result=await nucleoDriveApi('nucleo_test_docs_read',{mode:'list',kind,unit,offset:host._offset||0});
  if(!host.isConnected)return;
  host._files.push(...result.items);host._offset=result.nextOffset;host.innerHTML='';
  const items=host._files.filter(f=>standard||f.mimeType==='application/pdf');
  if(!items.length)host.textContent='Nenhum arquivo compatível encontrado nesta pasta.';
  items.forEach(file=>{const row=document.createElement('div'),btn=document.createElement('button');row.style.margin='8px 0';btn.type='button';btn.className='btn secondary';btn.textContent=file.name;btn.onclick=()=>{
   if(standard&&document.getElementById('ndStandardUnit').value!==unit){host.textContent='A unidade mudou. Abra novamente a seleção.';return;}
   document.getElementById(prefix+'DriveId').value=file.id;document.getElementById(prefix+'DriveName').textContent='Arquivo selecionado no Drive: '+file.name;
   document.getElementById(standard?'stdDocFile':'ndRequestedUpload').value='';host.innerHTML='';
  };row.appendChild(btn);host.appendChild(row);});
  if(result.hasMore){const btn=document.createElement('button');btn.className='btn secondary';btn.textContent='Carregar mais 30 arquivos';btn.onclick=()=>nucleoDriveChooseDocument(kind,true);host.appendChild(btn);}
 }catch(e){host.textContent='Não foi possível listar os arquivos: '+e.message;}
}
