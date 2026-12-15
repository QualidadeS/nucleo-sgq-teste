/* R.O.s a apresentar — fila derivada dos recebimentos, sem cópia de registros. */
function pendingPresentationCompleted(pdca){
  return Boolean(pdca&&(pdca.apresentadoEm||pdca.presentedAt||pdca.presented===true||
    pdca.presentationCompleted===true||normalizeAnswer(pdca.status||'')==='apresentado'||(!pdca.externalPdf&&nucleoPdcaDelivery(pdca))));
}
function pendingPresentationCanManage(){
  return isAdmin()&&nucleoPersonFeatureCan('pdca','present');
}
function pendingPresentationCanConsult(){
  return !!getSession()?.authToken&&(pendingPresentationCanManage()||
    nucleoPersonFeatureCan('pdca','received')||nucleoPersonFeatureCan('ros','submitted'));
}
function pendingPresentationOwnRecord(pdca){
  const session=getSession();
  if(!session?.authToken)return false;
  const unit=explicitRecordUnit(pdca);
  if(!unit||!nucleoPersonUnits(session).includes(unit))return false;
  if(pendingPresentationCanManage())return canViewPdca(pdca);
  const key=String(pdca.ro||pdca.roId||pdca.numeroRo||'');
  const ro=getAllRoRecords().find(r=>String(r.numero||r.id||r.codigo||'')===key&&explicitRecordUnit(r)===unit);
  const mine=!!ro&&wasRoSubmittedByCurrentUser(ro);
  const email=value=>String(value||'').trim().toLowerCase();
  const author=!!session.email&&[pdca.email,pdca.responsavelEmail,pdca.responderEmail].some(v=>email(v)===email(session.email));
  return (mine||author)&&canViewPdca(pdca);
}
function pendingPresentationMissingPdf(pdca){
  if(!nucleoPdcaUsesAttachedPdf(pdca)||nucleoPdcaDriveFileId(pdca)||pdca.pdcaFileId)return false;
  if(pdca.controlImported||pdca.legacyMissingPdf||pdca.pdfPending)return true;
  const tri=getTriageRecordForRoSector(pdca.ro||pdca.roId,pdca.setor||pdca.sector);
  return !tri?.pdcaFileId;
}
function pendingPresentationRows(){
  if(!pendingPresentationCanConsult())return [];
  return getAllSentPdcas().filter(pdca=>pendingPresentationOwnRecord(pdca)&&
    !pendingPresentationMissingPdf(pdca)&&!pendingPresentationCompleted(pdca));
}
function refreshPendingPresentationMenu(){
  const button=document.getElementById('navPresentations');
  if(!button)return;
  const visible=pendingPresentationCanConsult()&&(pendingPresentationCanManage()||pendingPresentationRows().length>0);
  button.hidden=!visible;
  button.classList.toggle('hidden',!visible);
}
function showPendingPresentations(){
  if(!pendingPresentationCanConsult()||(!pendingPresentationCanManage()&&!pendingPresentationRows().length))return;
  view('pendingPresentationsView');setNav('presentations');
  renderPendingPresentations();refreshMenuNotificationBadges();
}
function refreshPendingPresentationView(){
  const view=document.getElementById('pendingPresentationsView');
  if(view&&!view.classList.contains('hidden'))renderPendingPresentations();
}
function renderPendingPresentations(){
  const host=document.getElementById('pendingPresentationRows');if(!host)return;
  const query=normalizeAnswer(document.getElementById('pendingPresentationSearch')?.value||'');
  const all=pendingPresentationRows();
  const rows=all.filter(p=>normalizeAnswer([p.ro,p.roId,p.setor,p.sector,p.cliente,p.client,p.responsavel,p.fileName,canonicalUnitName(p.unidade||p.unit||'')].join(' ')).includes(query));
  rows.sort((a,b)=>String(b.sentAt||b.envio||b.createdAt||'').localeCompare(String(a.sentAt||a.envio||a.createdAt||'')));
  document.getElementById('pendingPresentationSummary').textContent=rows.length+' resposta(s) a apresentar'+(query?' · '+all.length+' pendente(s) no total':'');
  const manage=pendingPresentationCanManage();
  host.innerHTML=rows.length?rows.map(p=>{
    const id=String(p.id||p.pdcaId||''),when=p.sentAt||p.envio||p.createdAt||'';
    const open='<button class="btn secondary" type="button" data-presentation-action="open" data-pdca-id="'+escapeHtml(id)+'">'+(manage?'Abrir apresentação':'Consultar')+'</button>';
    return '<tr><td><b>'+escapeHtml(p.ro||p.roId||'—')+'</b><div class="small">'+escapeHtml(p.cliente||p.client||'')+'</div></td><td>'+escapeHtml(p.setor||p.sector||'—')+'</td><td>'+escapeHtml(canonicalUnitName(p.unidade||p.unit||'')||'—')+'</td><td>'+escapeHtml(formatDateTimeBR(when)||'—')+'</td><td><div class="actions">'+open+(manage?'<button class="btn primary" type="button" data-presentation-action="complete" data-pdca-id="'+escapeHtml(id)+'">Registrar conclusão</button>':'')+'</div></td></tr>';
  }).join(''):'<tr><td colspan="5" class="small">'+(query?'Nenhuma resposta corresponde à busca.':'Nenhuma R.O. aguardando apresentação.')+'</td></tr>';
}
document.addEventListener('click',async event=>{
  const button=event.target.closest?.('[data-presentation-action]');if(!button)return;
  const pdca=findSentPdcaById(button.dataset.pdcaId);
  if(!pdca||!pendingPresentationCanConsult()||!pendingPresentationOwnRecord(pdca)||pendingPresentationMissingPdf(pdca)||pendingPresentationCompleted(pdca))return;
  if(button.dataset.presentationAction==='open'){
    if(pendingPresentationCanManage()){openPdcaPresentation(pdca);return;}
    if(nucleoPdcaUsesAttachedPdf(pdca)){
      const token=getSession()?.authToken;
      try{
        const attachment=await nucleoResolvePdcaAttachment(pdca);
        if(token===getSession()?.authToken&&pendingPresentationOwnRecord(pdca))await nucleoDriveOpenExternalPdf(attachment,false);
      }catch(error){alert(error.message||String(error));}
    }else{
      openPdcaReport(pdca.id||pdca.pdcaId);
      const present=document.getElementById('pdcaPresentBtn');if(present)present.hidden=true;
    }
    return;
  }
  if(button.dataset.presentationAction==='complete'&&pendingPresentationCanManage()){
    await nucleoMarkAssignedPresented(button);
    refreshPendingPresentationView();refreshMenuNotificationBadges();
  }
});

refreshPendingPresentationMenu();
