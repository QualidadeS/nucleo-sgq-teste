window.NUCLEO_SUPPLIER_ROUTER_BUILD='2026-10-09-integrated-v3';

async function nucleoAdminDriveMutation(action,params){
  if(typeof nucleoDriveMutation!=='function'){
    if(typeof nucleoDriveLoad!=='function') throw new Error('Módulo de persistência central indisponível. Recarregue o Núcleo.');
    await nucleoDriveLoad();
  }
  if(typeof nucleoDriveMutation!=='function') throw new Error('Não foi possível carregar o módulo de persistência central.');
  return nucleoDriveMutation(action,params);
}
function renderStandardDocumentsWorkspace(){
  if(!isAdmin())return;
  const host=document.getElementById('adminModuleContent');if(!host)return;
  const docs=getStandardDocuments().slice().sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')));
  host.innerHTML=`<div style="grid-column:1/-1">
    <button class="btn secondary" type="button" onclick="showAdminOperationalModule('documents')">← Voltar ao módulo</button>
    <div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin-top:14px"><div><h3 style="margin:0">Consultar documentos cadastrados</h3><div class="small" style="margin-top:4px">Arquivos vigentes podem ser enviados automaticamente quando uma solicitação compatível for criada.</div></div><button class="btn primary" type="button" onclick="openStandardDocumentCreate()">＋ Novo documento padrão</button></div>
    <input id="stdDocSearch" placeholder="Buscar nome, tipo, produto, unidade ou arquivo" style="margin-top:12px;width:100%" oninput="document.querySelectorAll('.std-doc-card').forEach(el=>el.style.display=el.textContent.toLowerCase().includes(this.value.toLowerCase())?'':'none')"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:16px">
      ${docs.length?docs.map(d=>`<div class="card std-doc-card" style="padding:16px">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b>${escapeHtml(d.name||'Documento')}</b><div class="small" style="margin-top:3px">${escapeHtml(standardDocumentTypeLabel(d.code,explicitRecordUnit(d)))}${d.productCode?' · '+escapeHtml(d.productCode):''}</div></div><span class="pill">${d.uploadPending&&!d.fileId?'Enviando':standardDocumentIsValid(d)?'Vigente':'Indisponível'}</span></div>
        <div class="small" style="margin-top:12px;line-height:1.6">Unidade: ${escapeHtml(d.unit==='filial'?'Linhares':d.unit==='matriz'?'Matriz':'Não informada')}<br>Versão: <b>${escapeHtml(d.version||'—')}</b><br>Idioma: ${escapeHtml(d.language||'Qualquer')}<br>Validade: ${escapeHtml(adminModuleDate(d.validUntil))}<br>Arquivo: ${escapeHtml(d.fileName||'—')}</div>
        ${d.description?`<div class="small" style="margin-top:8px">${escapeHtml(d.description)}</div>`:''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" type="button" onclick="nucleoTestDocsPreview('standard','${escapeHtml(d.id)}')">Consultar arquivo</button><button class="btn secondary" type="button" onclick="nucleoTestDocsEditStandard('${escapeHtml(d.id)}')">Editar</button><button class="btn secondary" type="button" onclick="toggleStandardDocument('${escapeHtml(d.id)}')">${d.active===false?'Ativar':'Desativar'}</button><button class="btn secondary" type="button" onclick="deleteStandardDocument('${escapeHtml(d.id)}')">Excluir</button></div>
      </div>`).join(''):'<div class="card" style="padding:24px"><b>Nenhum documento padrão cadastrado.</b><div class="small" style="margin-top:5px">Cadastre os arquivos que podem ser entregues automaticamente.</div></div>'}
    </div>
  </div>`;
}

function renderDocumentDeliveriesWorkspace(){
  if(!isAdmin())return;const host=document.getElementById('adminModuleContent');if(!host)return;const rows=getDocumentDeliveries().slice().sort((a,b)=>String(b.deliveredAt||'').localeCompare(String(a.deliveredAt||'')));
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" type="button" onclick="showAdminOperationalModule('documents')">← Voltar ao módulo</button><div class="card" style="margin-top:14px;padding:0;overflow:hidden">${rows.length?`<table style="width:100%"><thead><tr><th>Documento</th><th>Solicitação</th><th>Destinatário</th><th>Data</th><th>Resultado</th></tr></thead><tbody>${rows.map(x=>`<tr><td><b>${escapeHtml(x.documentName||x.standardDocumentId||'Documento')}</b><div class="small">${escapeHtml(x.fileName||'')}</div></td><td>${escapeHtml(x.requestTitle||x.requestId||'—')}</td><td>${escapeHtml(x.recipientEmail||'—')}</td><td>${escapeHtml(formatDateTimeBR(x.deliveredAt)||x.deliveredAt||'—')}</td><td><span class="pill">${x.simulated?'Entrega simulada':x.testOnly?'E-mail de teste':'Enviado'}</span> ${x.fileId?`<button class="btn secondary" onclick="nucleoTestDocsPreview('delivery','${escapeHtml(x.id)}')">Consultar</button>`:""}</td></tr>`).join('')}</tbody></table>`:`<div style="padding:26px"><b>Nenhuma entrega automática registrada.</b></div>`}</div></div>`;
}

function nucleoEquipmentCategories(){
  const defaults=['Paquímetro','Balança','Termômetro','Micrômetro','Trena','Manômetro','Torquímetro'];
  const existing=(typeof getAdminModuleRecords==='function'?getAdminModuleRecords():[])
    .filter(r=>r&&r.module==='equipment')
    .map(r=>String(r.equipmentType||'').trim())
    .filter(Boolean);
  return [...new Set([...defaults,...existing])].sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
}
function nucleoEquipmentCategoryOptions(selected=''){
  const current=String(selected||'').trim();
  const cats=nucleoEquipmentCategories();
  if(current&&!cats.some(x=>x.toLocaleLowerCase('pt-BR')===current.toLocaleLowerCase('pt-BR')))cats.push(current);
  cats.sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
  return `<option value="">Selecione a categoria</option>${cats.map(c=>`<option value="${escapeHtml(c)}" ${c===current?'selected':''}>${escapeHtml(c)}</option>`).join('')}<option value="__new__">＋ Cadastrar nova categoria</option>`;
}
function nucleoEquipmentCategoryChanged(select){
  if(!select||select.value!=='__new__')return;
  const name=String(prompt('Nome da nova categoria de equipamento:','')||'').trim();
  if(!name){select.value='';return;}
  const exists=[...select.options].find(o=>String(o.value||'').toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'));
  if(exists){select.value=exists.value;return;}
  const opt=document.createElement('option');opt.value=name;opt.textContent=name;
  const newOpt=[...select.options].find(o=>o.value==='__new__');select.insertBefore(opt,newOpt||null);select.value=name;
}
function nucleoEquipmentToggleScheduleFields(){
  const on=document.getElementById('admModCalibrationScheduled')?.value==='yes';
  document.querySelectorAll('.eq-schedule-field').forEach(el=>{el.style.display=on?'':'none'});
}
function nucleoEquipmentScheduleSummary(r){
  if(!r?.calibrationScheduled)return '';
  const date=adminModuleDate(r.scheduledCalibrationDate)||'data não informada';
  return `Agendada para ${date}${r.scheduledCalibrationCompany?' · '+escapeHtml(r.scheduledCalibrationCompany):''}`;
}
function nucleoEquipmentOpenSchedule(id){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const r=nucleoEquipmentRows().find(x=>String(x.id)===String(id));if(!r)return;
  let ov=document.getElementById('equipmentScheduleOverlay');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='equipmentScheduleOverlay';ov.className='modal';ov.style.zIndex='100410';
  ov.innerHTML=`<div class="modal-box" style="width:min(680px,96vw)"><div style="display:flex;justify-content:space-between;gap:12px"><div><h3 style="margin:0">Agendar calibração</h3><div class="small" style="margin-top:4px">${escapeHtml(r.title||'Equipamento')}</div></div><button class="btn secondary" type="button" onclick="document.getElementById('equipmentScheduleOverlay')?.remove()">Fechar</button></div><div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:16px"><label><span class="small">Data agendada *</span><input id="eqScheduleDate" type="date" value="${escapeHtml(r.scheduledCalibrationDate||'')}"></label><label><span class="small">Empresa / laboratório</span><input id="eqScheduleCompany" value="${escapeHtml(r.scheduledCalibrationCompany||r.lastCalibrationCompany||'')}" placeholder="Empresa que fará a calibração"></label><label style="grid-column:1/-1"><span class="small">Observação</span><textarea id="eqScheduleNotes" placeholder="Ex.: coleta confirmada, orçamento aprovado...">${escapeHtml(r.scheduledCalibrationNotes||'')}</textarea></label></div><div style="display:flex;justify-content:space-between;gap:8px;margin-top:16px"><div>${r.calibrationScheduled?`<button class="btn secondary" type="button" onclick="nucleoEquipmentCancelSchedule('${escapeHtml(id)}')">Cancelar agendamento</button>`:''}</div><button class="btn primary" type="button" onclick="nucleoEquipmentSaveSchedule('${escapeHtml(id)}')">Salvar agendamento</button></div></div>`;
  document.body.appendChild(ov);
}
function nucleoEquipmentSaveSchedule(id){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const r=nucleoEquipmentRows().find(x=>String(x.id)===String(id));if(!r)return;
  const date=String(document.getElementById('eqScheduleDate')?.value||'').trim();if(!date)return alert('Informe a data agendada.');
  const company=String(document.getElementById('eqScheduleCompany')?.value||'').trim(),notes=String(document.getElementById('eqScheduleNotes')?.value||'').trim();
  const event={id:'MET-SCH-'+Date.now(),type:'schedule',typeLabel:'Calibração agendada',date,nextDue:r.dueDate||'',company,responsible:getSession()?.name||'SGQ',notes,actor:getSession()?.name||'SGQ',at:new Date().toISOString()};
  const updated={...r,calibrationScheduled:true,scheduledCalibrationDate:date,scheduledCalibrationCompany:company,scheduledCalibrationNotes:notes,metrologyHistory:[...(Array.isArray(r.metrologyHistory)?r.metrologyHistory:[]),event],updatedAt:new Date().toISOString(),updatedBy:getSession()?.name||'SGQ'};
  const all=getAdminModuleRecords(),ix=all.findIndex(x=>String(x.id)===String(id));if(ix>=0)all[ix]=updated;saveAdminModuleRecords(all);portalBackendSave('admin_modules',id,updated);try{nucleoClearEquipmentNotifications(id)}catch(e){}document.getElementById('equipmentScheduleOverlay')?.remove();renderEquipmentControlWorkspace('active');try{nucleoRefreshMetrologyAlertsForCurrentUser()}catch(e){}
}
function nucleoEquipmentCancelSchedule(id){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const r=nucleoEquipmentRows().find(x=>String(x.id)===String(id));if(!r||!confirm('Cancelar o agendamento desta calibração?'))return;
  const event={id:'MET-SCH-CANCEL-'+Date.now(),type:'schedule_cancelled',typeLabel:'Agendamento cancelado',date:new Date().toISOString().slice(0,10),responsible:getSession()?.name||'SGQ',actor:getSession()?.name||'SGQ',at:new Date().toISOString()};
  const updated={...r,calibrationScheduled:false,scheduledCalibrationDate:'',scheduledCalibrationCompany:'',scheduledCalibrationNotes:'',metrologyHistory:[...(Array.isArray(r.metrologyHistory)?r.metrologyHistory:[]),event],updatedAt:new Date().toISOString(),updatedBy:getSession()?.name||'SGQ'};
  const all=getAdminModuleRecords(),ix=all.findIndex(x=>String(x.id)===String(id));if(ix>=0)all[ix]=updated;saveAdminModuleRecords(all);portalBackendSave('admin_modules',id,updated);try{nucleoClearEquipmentNotifications(id)}catch(e){}document.getElementById('equipmentScheduleOverlay')?.remove();renderEquipmentControlWorkspace('active');
}
function adminModuleFields(key){
  const commonStatus=`<label><span class="small">Status</span><select id="admModStatus">
    <option value="open">Aberto</option><option value="progress">Em andamento</option>
    <option value="pending">Pendente</option><option value="done">Concluído</option>
  </select></label>`;
  const map={
    equipment:`
      <label><span class="small">Unidade *</span><select id="admModEquipmentUnit" ${getSession()?.role==='quality'?'disabled':''}><option value="">Selecione a unidade</option><option value="matriz" ${getSession()?.role==='quality'?'':''}>SETA SC — Matriz</option><option value="filial" ${getSession()?.role==='quality'?'selected':''}>SETA ES — Unidade Linhares</option></select></label>
      <label><span class="small">Equipamento / instrumento *</span><input id="admModTitle" placeholder="Nome do equipamento"></label>
      <label><span class="small">Código / patrimônio</span><input id="admModCode" placeholder="Código"></label>
      <label><span class="small">Tipo / categoria</span><select id="admModEquipmentType" onchange="nucleoEquipmentCategoryChanged(this)">${nucleoEquipmentCategoryOptions()}</select></label>
      <label><span class="small">Nº de série</span><input id="admModSerialNumber" placeholder="Número de série"></label>
      <label><span class="small">Localização</span><input id="admModLocation" placeholder="Setor / local"></label>
      <label><span class="small">Responsável</span><input id="admModResponsible" placeholder="Responsável"></label>
      <label><span class="small">Última calibração</span><input id="admModLastCalibration" type="date"></label>
      <label><span class="small">Última empresa / laboratório de calibração</span><input id="admModLastCalibrationCompany" placeholder="Nome da empresa ou laboratório"></label>
      <label><span class="small">Próxima calibração</span><input id="admModDueDate" type="date"></label>
      <label><span class="small">Periodicidade (meses)</span><input id="admModCalibrationInterval" type="number" min="0" step="1" placeholder="Ex.: 12"></label>
      <label><span class="small">Alertar com antecedência (dias)</span><input id="admModAlertDays" type="number" min="0" step="1" value="30"></label>
      <label><span class="small">Exige calibração?</span><select id="admModCalibrationRequired"><option value="yes">Sim</option><option value="no">Não</option></select></label>
      <label><span class="small">Calibração já está agendada?</span><select id="admModCalibrationScheduled" onchange="nucleoEquipmentToggleScheduleFields()"><option value="no">Não</option><option value="yes">Sim</option></select></label>
      <label class="eq-schedule-field"><span class="small">Data agendada</span><input id="admModScheduledCalibrationDate" type="date"></label>
      <label class="eq-schedule-field"><span class="small">Empresa / laboratório agendado</span><input id="admModScheduledCalibrationCompany" placeholder="Empresa que fará a calibração"></label>
      <label class="eq-schedule-field" style="grid-column:1/-1"><span class="small">Observação do agendamento</span><input id="admModScheduledCalibrationNotes" placeholder="Ex.: coleta confirmada, orçamento aprovado..."></label>
      ${commonStatus}
      <label style="grid-column:1/-1"><span class="small">Situação / observações</span><textarea id="admModDescription" placeholder="Condição do ativo, manutenção, bloqueio, certificado..."></textarea></label>`,
    training:`
      <label><span class="small">Treinamento</span><input id="admModTitle" placeholder="Nome do treinamento"></label>
      <label><span class="small">Competência</span><input id="admModCode" placeholder="Competência relacionada"></label>
      <label><span class="small">Participante(s)</span><input id="admModResponsible" placeholder="Nome(s)"></label>
      <label><span class="small">Data do treinamento</span><input id="admModEventDate" type="date"></label>
      <label><span class="small">Validade / reciclagem</span><input id="admModDueDate" type="date"></label>
      ${commonStatus}
      <label><span class="small">Eficácia</span><select id="admModEffectiveness"><option value="">A avaliar</option><option value="effective">Eficaz</option><option value="ineffective">Não eficaz</option></select></label>
      <label style="grid-column:1/-1"><span class="small">Observações / evidências</span><textarea id="admModDescription" placeholder="Conteúdo, certificado, avaliação de eficácia..."></textarea></label>`,
    nccapa:`
      <div style="grid-column:1/-1;padding:12px 14px;border:1px solid #dbe6ff;background:#f7faff;border-radius:12px">
        <b>RNC de fornecedor</b>
        <div class="small" style="margin-top:4px">Este módulo é exclusivo para RNC de fornecedor. Reclamações de cliente permanecem no fluxo de SAC. A RNC pode existir com ou sem R.O. vinculada.</div>
      </div>

      <input type="hidden" id="admModNcType" value="supplier">

      <label style="grid-column:1/-1"><span class="small">Título do desvio *</span><input id="admModTitle" placeholder="Título do desvio"></label>

      <label><span class="small">Origem</span>
        <select id="admModNcOrigin">
          <option value="direct">Registro direto</option>
          <option value="ro">R.O.</option>
          <option value="receiving">Recebimento / inspeção</option>
          <option value="audit">Auditoria</option>
          <option value="process">Processo interno</option>
          <option value="other">Outra</option>
        </select>
      </label>

      <label><span class="small">R.O. vinculada (opcional)</span><input id="admModRelatedRo" placeholder="Ex.: RO-IN-00476"></label>

      <!-- ==========================================================
           RNC DE FORNECEDOR — SOMENTE O QUE O SGQ PREENCHE
           Nº da RNC, data de abertura e tipo são automáticos.
           ========================================================== -->
      <div id="admModRncOpening" class="hidden" style="grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">

        <div style="grid-column:1/-1;padding:10px 12px;background:#1f4e78;color:#fff;border-radius:8px;font-weight:700;text-align:center">IDENTIFICAÇÃO</div>

        <label><span class="small">Responsável pela identificação</span><input id="admModRncReporter" placeholder="Quem identificou / registrou"></label>
        <label><span class="small">Turno</span><input id="admModRncShift" placeholder="Ex.: 1º turno"></label>
        <label><span class="small">Supervisor da área</span><input id="admModRncSupervisor" placeholder="Supervisor"></label>
        <label><span class="small">Gerente da área</span><input id="admModRncManager" placeholder="Gerente"></label>
        <label style="grid-column:1/-1"><span class="small">Setor</span><input id="admModRncSector" placeholder="Setor de quem está registrando"></label>

        <div style="grid-column:1/-1;padding:10px 12px;background:#1f4e78;color:#fff;border-radius:8px;font-weight:700;text-align:center;margin-top:4px">BLOQUEIO</div>

        <label><span class="small">Fornecedor *</span><input id="admModSupplier" list="admModSupplierList" placeholder="Nome do fornecedor"><datalist id="admModSupplierList">${supplierDatalistOptions()}</datalist></label>
        <label><span class="small">Área responsável pelo bloqueio</span><input id="admModRncBlockArea" placeholder="Área / setor"></label>
        <label style="grid-column:1/-1"><span class="small">Etapa da área responsável pelo bloqueio</span><input id="admModRncBlockStage" placeholder="Etapa / processo em que o desvio foi identificado"></label>

        <div style="grid-column:1/-1">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:2px 0 8px">
            <div>
              <b>Itens do bloqueio</b>
              <div class="small">Pode haver mais de um produto / item na mesma RNC.</div>
            </div>
            <button class="btn secondary" type="button" onclick="addRncBlockItem()">＋ Adicionar item</button>
          </div>
          <div id="admModRncBlockItems" style="display:grid;gap:10px"></div>
        </div>

        <div style="grid-column:1/-1;padding:10px 12px;background:#1f4e78;color:#fff;border-radius:8px;font-weight:700;text-align:center;margin-top:4px">DESVIO EVIDENCIADO / DESCRIÇÃO</div>

        <label style="grid-column:1/-1"><span class="small">Desvio evidenciado — resumo</span><textarea id="admModRncSummary" placeholder="Resumo curto do problema"></textarea></label>
        <label style="grid-column:1/-1"><span class="small">Descrição detalhada da ocorrência</span><textarea id="admModRncDetailedDescription" placeholder="Relate objetivamente o problema encontrado"></textarea></label>

        <div style="grid-column:1/-1;padding:10px 12px;background:#1f4e78;color:#fff;border-radius:8px;font-weight:700;text-align:center;margin-top:4px">EFEITO DO DESVIO</div>

        <label style="grid-column:1/-1"><span class="small">Efeito observado / impacto do desvio</span><textarea id="admModRncEffect" placeholder="Informe o efeito ou impacto observado"></textarea></label>

        <div style="grid-column:1/-1;padding:10px 12px;background:#1f4e78;color:#fff;border-radius:8px;font-weight:700;text-align:center;margin-top:4px">REGISTRO FOTOGRÁFICO</div>
        <div style="grid-column:1/-1">${rncPhotoInputsHtml()}</div>
      </div>

      <!-- ==========================================================
           NC INTERNA — CAMPOS PRÓPRIOS DA NC INTERNA
           ========================================================== -->
      <div id="admModNcInternalFields" style="display:none!important">
        <label><span class="small">Processo / requisito / fonte</span><input id="admModCode" placeholder="Processo, requisito, norma ou fonte"></label>
        <label><span class="small">Unidade</span><input id="admModLocation" placeholder="Unidade"></label>
        <label><span class="small">Setor responsável</span><input id="admModSector" placeholder="Setor responsável"></label>
        <label><span class="small">Responsável</span><input id="admModResponsible" placeholder="Responsável pelo tratamento"></label>
        <label><span class="small">Prazo</span><input id="admModDueDate" type="date"></label>
        ${commonStatus}
        <label><span class="small">Gravidade</span><select id="admModSeverity"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option><option value="critical">Crítica</option></select></label>
        <label><span class="small">CAPA vinculada?</span><select id="admModCapa"><option value="no">Não</option><option value="yes">Sim</option></select></label>
        <label style="grid-column:1/-1"><span class="small">Descrição objetiva da não conformidade</span><textarea id="admModDescription" placeholder="Descreva o desvio..."></textarea></label>
        <label style="grid-column:1/-1"><span class="small">Contenção / ação / evidência</span><textarea id="admModAction" placeholder="Contenção, ação e evidências..."></textarea></label>
      </div>
    `,
    documents:`
      <label><span class="small">Documento solicitado *</span>
        <select id="admModCode">
          ${documentTypeOptions(getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz')}
        </select>
      </label>
      <label><span class="small">Título / necessidade *</span><input id="admModTitle" placeholder="Ex.: FISPQ do produto 123"></label>
      <label><span class="small">Área solicitante</span><input id="admModSector" placeholder="Setor solicitante"></label>
      <label><span class="small">Cliente / destinatário</span><input id="admModLocation" placeholder="Cliente, representante ou destino"></label>
      <label><span class="small">Produto / código</span><input id="admModProduct" placeholder="Código ou descrição do produto"></label>
      <label><span class="small">Pedido</span><input id="admModOrder" placeholder="Nº do pedido"></label>
      <label><span class="small">Nota Fiscal</span><input id="admModInvoice" placeholder="Nº da NF"></label>
      <label><span class="small">Quantidade</span><input id="admModQuantity" type="number" min="0" step="1"></label>
      <label><span class="small">Idioma</span><select id="admModLanguage"><option value="Português">Português</option><option value="Inglês">Inglês</option><option value="Espanhol">Espanhol</option><option value="Outro">Outro</option></select></label>
      <label><span class="small">Prazo necessário</span><input id="admModDueDate" type="date"></label>
      <label><span class="small">Quem deve receber</span><input id="admModRecipient" placeholder="Nome do destinatário"></label>
      <label><span class="small">E-mail do destinatário</span><input id="admModRecipientEmail" type="email" placeholder="email@empresa.com"></label>
      <label><span class="small">Status</span><select id="admModStatus">
        <option value="open">Solicitado</option>
        <option value="doc_analysis">Em análise</option>
        <option value="doc_preparation">Em preparação</option>
        <option value="doc_ready">Pronto para entrega</option>
        <option value="done">Entregue</option>
        <option value="cancelled">Cancelado</option>
      </select></label>
      <label><span class="small">Responsável SGQ</span><input id="admModResponsible" placeholder="Responsável pelo atendimento"></label>
      <label style="grid-column:1/-1"><span class="small">Informações obrigatórias no documento</span><textarea id="admModAction" placeholder="Informe dados, requisitos ou informações que precisam constar no documento."></textarea></label>
      <label style="grid-column:1/-1"><span class="small">Observações</span><textarea id="admModDescription" placeholder="Explique a necessidade ou inclua observações adicionais."></textarea></label>
      <label style="grid-column:1/-1"><span class="small">Documento entregue / link</span><input id="admModLink" placeholder="Cole aqui o link quando o documento estiver pronto."></label>`,
    processes:`
      <label>Unidade *<select id="admModProcessUnit" onchange="document.getElementById('admModDocType').innerHTML=nucleoProcessTypeOptions(this.value)" ${getSession()?.role==='quality'?'disabled':''}><option value="matriz">SETA SC — Matriz</option><option value="filial" ${getSession()?.role==='quality'?'selected':''}>SETA ES — Linhares</option></select></label>
      <label><span class="small">Tipo de documento *</span><select id="admModDocType">
        ${nucleoProcessTypeOptions(getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz')}</select></label>
      <label><span class="small">Código do documento *</span><input id="admModCode" placeholder="Ex.: POP-QUA-001"></label>
      <label><span class="small">Título do documento *</span><input id="admModTitle" placeholder="Nome do documento interno"></label>
      <label><span class="small">Área / processo</span><input id="admModSector" placeholder="Setor ou processo relacionado"></label>
      <label><span class="small">Responsável pelo documento</span><input id="admModResponsible" placeholder="Responsável"></label>
      <label><span class="small">Revisão</span><input id="admModRevision" placeholder="Ex.: 03"></label>
      <label><span class="small">Data da revisão</span><input id="admModEventDate" type="date"></label>
      <label><span class="small">Próxima revisão</span><input id="admModDueDate" type="date"></label>
      <label><span class="small">Status</span><select id="admModStatus">
        <option value="published">Vigente</option>
        <option value="review">Em revisão</option>
        <option value="approval">Aguardando aprovação</option>
        <option value="obsolete">Obsoleto / substituído</option>
      </select></label>
      <label style="grid-column:1/-1"><span class="small">Descrição / finalidade</span><textarea id="admModDescription" placeholder="Resumo da finalidade ou aplicação do documento."></textarea></label>
      <label style="grid-column:1/-1"><span class="small">Link do documento interno *</span><input id="admModLink" placeholder="Cole o link do Drive ou repositório interno"></label>`
  };
  return map[key]||'';
}


// ============================================================
// GESTÃO DE PROCESSOS — LISTA MESTRA / NOMENCLATURAS
// Primeira versão de migração dos documentos já existentes.
// ============================================================
const NUCLEO_PROCESS_DOC_TYPES_DEFAULT=[
  ['POL','Política'],['MAN','Manual'],['POP','Procedimento'],['IT','Instrução de Trabalho'],
  ['LPP','Lição Ponto a Ponto'],['GSP','Guia de Solução de Problemas'],['TAB','Tabela'],
  ['ESP','Especificação'],['FOR','Formulário'],['DOE','Documento Externo']
];
const NUCLEO_PROCESS_DOC_UNITS_DEFAULT=[
  ['ES','Linhares'],['SC','São Bento do Sul'],['RL','RL'],['PR','Paraná (Piên)'],
  ['COR','Corporativo'],['TES','TASSE Linhares'],['TSC','TASSE São Bento do Sul']
];
const NUCLEO_PROCESS_DOC_AREAS_DEFAULT=[
  ['ADM','Administrativo'],['ALM','Almoxarifado'],['AMB','Ambulatório'],['CML','Comercial'],
  ['COM','Comunicação'],['CON','Contabilidade'],['COP','Compras'],['CTS','Custos'],
  ['DHO','Desenvolvimento Humano Organizacional'],['ENG','Engenharia de Produtos'],
  ['ETE','Estação de Tratamento de Efluentes'],['EXP','Expedição'],['FAC','Facilities'],
  ['LOG','Logística'],['MAN','Manutenção'],['MEA','Meio Ambiente'],['PCM','Planejamento e Controle de Manutenção'],
  ['PCP','Planejamento e Controle de Produção'],['PES','Planejamento Estratégico'],['PRC','Processo'],
  ['PRD','Produção - Geral'],['QUA','Qualidade'],['SGQ','Sistema de Gestão da Qualidade'],
  ['REH','Recursos Humanos'],['SAC','Serviço de Atendimento ao Consumidor'],['SSO','Segurança e Saúde Ocupacional'],
  ['SUP','Suprimentos'],['UTI','Utilidades'],['VEN','Vendas']
];
function nucleoProcessCurrentSystemUnit(){return getSession()?.role==='quality'?'filial':(explicitPortalUnit(getSession()?.unit)||'matriz')}
function nucleoProcessNomenclatureId(){return 'PROC-NOMEN-'+nucleoProcessCurrentSystemUnit()}
function nucleoProcessNomenclature(){
  const rec=getAdminModuleRecords().find(r=>r.module==='processes'&&r.recordType==='nomenclature'&&String(r.id)===nucleoProcessNomenclatureId());
  return {
    types:Array.isArray(rec?.types)&&rec.types.length?rec.types:NUCLEO_PROCESS_DOC_TYPES_DEFAULT.map(x=>({code:x[0],name:x[1]})),
    units:Array.isArray(rec?.documentUnits)&&rec.documentUnits.length?rec.documentUnits:NUCLEO_PROCESS_DOC_UNITS_DEFAULT.map(x=>({code:x[0],name:x[1]})),
    areas:Array.isArray(rec?.areas)&&rec.areas.length?rec.areas:NUCLEO_PROCESS_DOC_AREAS_DEFAULT.map(x=>({code:x[0],name:x[1]}))
  };
}
function nucleoProcessControlledDocuments(){
  return getAdminModuleRecords().filter(r=>r.module==='processes'&&r.recordType!=='nomenclature'&&r.recordType!=='process_template'&&nucleoManagerScopeAllows(r));
}
function nucleoProcessStatusLabel(status){return ({published:'Vigente',review:'Em revisão',approval:'Aguardando aprovação',expired:'Vencido',provisional:'Provisório',obsolete:'Obsoleto',cancelled:'Cancelado'}[status]||status||'Vigente')}
function nucleoProcessParseCode(code){
  const raw=String(code||'').trim().toUpperCase();const parts=raw.split('-').map(x=>x.trim()).filter(Boolean);
  return {raw,type:parts[0]||'',unitCode:parts[1]||'',areaCode:parts[2]||'',sequence:parts.slice(3).join('-')||''};
}
function nucleoProcessEscapeAttr(v){return escapeHtml(String(v??'')).replace(/"/g,'&quot;')}
function nucleoProcessSelectOptions(items,selected){return items.map(x=>`<option value="${nucleoProcessEscapeAttr(x.code)}" ${String(x.code)===String(selected||'')?'selected':''}>${escapeHtml(x.code)} — ${escapeHtml(x.name)}</option>`).join('')}
function nucleoProcessNextCode(type,unitCode,areaCode){
  const prefix=[type,unitCode,areaCode].map(x=>String(x||'').trim().toUpperCase()).filter(Boolean).join('-');if(!prefix)return '';
  let max=0;nucleoProcessControlledDocuments().forEach(r=>{const c=String(r.code||'').toUpperCase();if(!c.startsWith(prefix+'-'))return;const tail=c.slice(prefix.length+1);const m=tail.match(/^(\d+)/);if(m)max=Math.max(max,Number(m[1])||0)});
  return prefix+'-'+String(max+1).padStart(4,'0');
}
function nucleoProcessGenerateCode(){
  const type=document.getElementById('procAdoptType')?.value||'';const unit=document.getElementById('procAdoptUnitCode')?.value||'';const area=document.getElementById('procAdoptAreaCode')?.value||'';
  const code=nucleoProcessNextCode(type,unit,area);const el=document.getElementById('procAdoptCode');if(el&&code)el.value=code;
}
function renderProcessMasterWorkspace(mode='master'){
  const selectedMode=mode===true?'history':mode===false?'master':mode;
  if(!['master','review','history'].includes(selectedMode)||!nucleoWorkspaceAllowed('processes',selectedMode))return;
  const viewTitle={master:'Documentos vigentes',review:'Documentos em revisão',history:'Histórico / obsoletos'}[selectedMode];
  const viewDescription={master:'Lista Mestra e arquivos vigentes.',review:'Documentos em revisão ou aguardando aprovação.',history:'Versões retiradas, canceladas e vencidas.'}[selectedMode];
  const host=document.getElementById('adminModuleContent');if(!host)return;
  const canEdit=nucleoPersonFeatureCan('processes','edit');
  const docs=nucleoProcessControlledDocuments().filter(record=>{
    const status=record.status||'published';
    const feature=['review','approval'].includes(status)?'review':['obsolete','cancelled','expired'].includes(status)?'history':'consult';
    return nucleoPersonFeatureCan('processes',feature);
  });
  const q=normalizeAnswer(document.getElementById('processMasterSearch')?.value||'');const type=document.getElementById('processMasterType')?.value||'all';const status=document.getElementById('processMasterStatus')?.value||'all';
  let rows=docs.filter(r=>selectedMode==='history'?['obsolete','cancelled','expired'].includes(r.status):selectedMode==='review'?['review','approval'].includes(r.status):!r.status||r.status==='published'||r.status==='provisional');
  if(q)rows=rows.filter(r=>normalizeAnswer([r.code,r.title,r.docType,r.documentUnitCode,r.areaCode,r.sector,r.responsible].join(' ')).includes(q));
  if(type!=='all')rows=rows.filter(r=>String(r.docType||nucleoProcessParseCode(r.code).type)===type);
  if(status!=='all')rows=rows.filter(r=>String(r.status||'published')===status);
  rows.sort((a,b)=>String(a.code||a.title||'').localeCompare(String(b.code||b.title||''),'pt-BR'));
  const counts={total:docs.length,published:docs.filter(r=>(r.status||'published')==='published').length,review:docs.filter(r=>['review','approval'].includes(r.status)).length,expired:docs.filter(r=>r.status==='expired').length,obsolete:docs.filter(r=>['obsolete','cancelled'].includes(r.status)).length};
  const nom=nucleoProcessNomenclature();
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" type="button" onclick="showAdminOperationalModule('processes')">← Voltar ao módulo</button>
    <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-top:14px"><div><h3 style="margin:0">${viewTitle}</h3><div class="small" style="margin-top:4px">${viewDescription}</div></div>${canEdit?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn secondary" onclick="renderProcessImportWorkspace()">Importar existentes</button><button class="btn primary" onclick="renderProcessAdoptWorkspace()">＋ Adicionar documento existente</button></div>`:''}</div>
    <div style="display:grid;grid-template-columns:repeat(5,minmax(120px,1fr));gap:10px;margin-top:14px"><div class="card" style="padding:12px"><span class="small">TOTAL</span><b style="font-size:22px;display:block">${counts.total}</b></div><div class="card" style="padding:12px"><span class="small">VIGENTES</span><b style="font-size:22px;display:block">${counts.published}</b></div><div class="card" style="padding:12px"><span class="small">EM FLUXO</span><b style="font-size:22px;display:block">${counts.review}</b></div><div class="card" style="padding:12px"><span class="small">VENCIDOS</span><b style="font-size:22px;display:block">${counts.expired}</b></div><div class="card" style="padding:12px"><span class="small">OBSOLETOS</span><b style="font-size:22px;display:block">${counts.obsolete}</b></div></div>
    <div class="card" style="padding:14px;margin-top:12px"><div style="display:grid;grid-template-columns:minmax(220px,1.5fr) repeat(2,minmax(150px,.6fr));gap:10px"><input id="processMasterSearch" placeholder="Pesquisar código, título, área..." value="${nucleoProcessEscapeAttr(document.getElementById('processMasterSearch')?.value||'')}" oninput="renderProcessMasterWorkspace('${selectedMode}')"><select id="processMasterType" onchange="renderProcessMasterWorkspace('${selectedMode}')"><option value="all">Todos os tipos</option>${nom.types.map(x=>`<option value="${escapeHtml(x.code)}" ${type===x.code?'selected':''}>${escapeHtml(x.code)}</option>`).join('')}</select><select id="processMasterStatus" onchange="renderProcessMasterWorkspace('${selectedMode}')"><option value="all">Todas as situações</option>${['published','review','approval','expired','provisional','obsolete','cancelled'].map(x=>`<option value="${x}" ${status===x?'selected':''}>${nucleoProcessStatusLabel(x)}</option>`).join('')}</select></div></div>
    <div class="card" style="padding:0;overflow:auto;margin-top:12px"><table style="width:100%;min-width:1120px"><thead><tr><th>Código</th><th>Documento</th><th>Tipo</th><th>Unidade / área</th><th>Revisão</th><th>Data</th><th>Situação</th><th>Arquivo</th><th>Ações</th></tr></thead><tbody>${rows.length?rows.map(r=>{const pc=nucleoProcessParseCode(r.code);return `<tr><td><b>${escapeHtml(r.code||'—')}</b></td><td><b>${escapeHtml(r.title||'Sem título')}</b><div class="small">${escapeHtml(r.description||'')}</div></td><td>${escapeHtml(r.docType||pc.type||'—')}</td><td>${escapeHtml(r.documentUnitCode||pc.unitCode||'—')} · ${escapeHtml(r.areaCode||pc.areaCode||r.sector||'—')}</td><td>${escapeHtml(r.revision||'—')}</td><td>${escapeHtml(adminModuleDate(r.eventDate)||'—')}</td><td><span class="pill">${escapeHtml(nucleoProcessStatusLabel(r.status||'published'))}</span></td><td>${r.link?`<a class="btn secondary" href="${nucleoProcessEscapeAttr(r.link)}" target="_blank" rel="noopener">Abrir arquivo</a>`:'<span class="small">Sem link</span>'}</td><td>${canEdit?`<button class="btn secondary" onclick="renderProcessAdoptWorkspace('${nucleoProcessEscapeAttr(r.id)}')">Editar controle</button>`:'—'}</td></tr>`}).join(''):`<tr><td colspan="9" style="padding:28px;text-align:center"><b>Nenhum documento encontrado.</b><div class="small" style="margin-top:5px">${canEdit?'Você pode adicionar ou importar documentos existentes.':''}</div></td></tr>`}</tbody></table></div>
  </div>`;
}
function renderProcessAdoptWorkspace(id=''){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const host=document.getElementById('adminModuleContent');if(!host)return;const existing=id?adminModuleRecord(id):null;const nom=nucleoProcessNomenclature();const pc=nucleoProcessParseCode(existing?.code||'');
  const sysUnit=explicitRecordUnit(existing)||nucleoProcessCurrentSystemUnit();
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" onclick="renderProcessMasterWorkspace(false)">← Voltar à Lista Mestra</button><div class="card" style="padding:20px;margin-top:14px"><div><h3 style="margin:0">${existing?'Editar controle documental':'Adotar documento existente'}</h3><div class="small" style="margin-top:4px">O arquivo não será recriado. O Núcleo passa a controlar código, revisão, situação e o link do documento que já existe.</div></div><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px">
    <label><span class="small">Unidade do Núcleo *</span><select id="procAdoptSystemUnit"><option value="matriz" ${sysUnit==='matriz'?'selected':''}>SETA SC — Matriz</option><option value="filial" ${sysUnit==='filial'?'selected':''}>SETA ES — Linhares</option></select></label>
    <label><span class="small">Tipo *</span><select id="procAdoptType" onchange="nucleoProcessGenerateCode()">${nucleoProcessSelectOptions(nom.types,existing?.docType||pc.type||'POP')}</select></label>
    <label><span class="small">Sigla da unidade no código *</span><select id="procAdoptUnitCode" onchange="nucleoProcessGenerateCode()">${nucleoProcessSelectOptions(nom.units,existing?.documentUnitCode||pc.unitCode||(sysUnit==='filial'?'ES':'SC'))}</select></label>
    <label><span class="small">Área responsável *</span><select id="procAdoptAreaCode" onchange="nucleoProcessGenerateCode()">${nucleoProcessSelectOptions(nom.areas,existing?.areaCode||pc.areaCode||'SGQ')}</select></label>
    <label style="grid-column:1/-1"><span class="small">Código do documento *</span><div style="display:flex;gap:8px"><input id="procAdoptCode" value="${nucleoProcessEscapeAttr(existing?.code||'')}" placeholder="Ex.: POP-COR-SGQ-0001"><button class="btn secondary" type="button" onclick="nucleoProcessGenerateCode()">Sugerir próximo</button></div></label>
    <label style="grid-column:1/-1"><span class="small">Título *</span><input id="procAdoptTitle" value="${nucleoProcessEscapeAttr(existing?.title||'')}" placeholder="Título vigente do documento"></label>
    <label><span class="small">Revisão</span><input id="procAdoptRevision" value="${nucleoProcessEscapeAttr(existing?.revision||'')}" placeholder="Ex.: 01"></label>
    <label><span class="small">Data de emissão / revisão</span><input id="procAdoptDate" type="date" value="${nucleoProcessEscapeAttr(existing?.eventDate||'')}"></label>
    <label><span class="small">Próxima análise crítica</span><input id="procAdoptDue" type="date" value="${nucleoProcessEscapeAttr(existing?.dueDate||'')}"></label>
    <label><span class="small">Situação</span><select id="procAdoptStatus">${['published','review','approval','expired','provisional','obsolete','cancelled'].map(x=>`<option value="${x}" ${(existing?.status||'published')===x?'selected':''}>${nucleoProcessStatusLabel(x)}</option>`).join('')}</select></label>
    <label><span class="small">Responsável pelo documento</span><input id="procAdoptResponsible" value="${nucleoProcessEscapeAttr(existing?.responsible||'')}"></label>
    <label><span class="small">Elaborador</span><input id="procAdoptAuthor" value="${nucleoProcessEscapeAttr(existing?.author||existing?.elaborator||'')}"></label>
    <label><span class="small">Verificador</span><input id="procAdoptVerifier" value="${nucleoProcessEscapeAttr(existing?.verifier||'')}"></label>
    <label><span class="small">Aprovador</span><input id="procAdoptApprover" value="${nucleoProcessEscapeAttr(existing?.approver||'')}"></label>
    <label><span class="small">Exige treinamento?</span><select id="procAdoptTraining"><option value="no" ${existing?.trainingRequired?'':'selected'}>Não</option><option value="yes" ${existing?.trainingRequired?'selected':''}>Sim</option></select></label>
    <label style="grid-column:1/-1"><span class="small">Link do arquivo mestre no Drive / repositório *</span><input id="procAdoptLink" value="${nucleoProcessEscapeAttr(existing?.link||'')}" placeholder="https://drive.google.com/..."></label>
    <label style="grid-column:1/-1"><span class="small">Observações / finalidade</span><textarea id="procAdoptDescription">${escapeHtml(existing?.description||'')}</textarea></label>
  </div><div id="procAdoptStatusMsg" class="small" style="margin-top:10px"></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn secondary" onclick="renderProcessMasterWorkspace(false)">Cancelar</button><button class="btn primary" onclick="nucleoProcessSaveAdopt('${nucleoProcessEscapeAttr(existing?.id||'')}')">Salvar na Lista Mestra</button></div></div></div>`;
}
async function nucleoProcessSaveAdopt(existingId=''){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const val=id=>String(document.getElementById(id)?.value||'').trim();const code=val('procAdoptCode').toUpperCase(),title=val('procAdoptTitle'),link=val('procAdoptLink');if(!code)return alert('Informe o código do documento.');if(!title)return alert('Informe o título.');if(!link)return alert('Informe o link do arquivo que já existe.');
  const duplicate=nucleoProcessControlledDocuments().find(r=>String(r.code||'').toUpperCase()===code&&String(r.id)!==String(existingId));if(duplicate&&!confirm('Já existe um documento com este código na Lista Mestra. Deseja salvar mesmo assim?'))return;
  const existing=existingId?adminModuleRecord(existingId):null,now=new Date().toISOString(),id=existing?.id||('PROC-'+Date.now()+'-'+Math.random().toString(36).slice(2,7));
  const rec={...(existing||{}),id,module:'processes',recordType:'controlled_document',unit:val('procAdoptSystemUnit')||nucleoProcessCurrentSystemUnit(),docType:val('procAdoptType'),documentUnitCode:val('procAdoptUnitCode'),areaCode:val('procAdoptAreaCode'),code,title,revision:val('procAdoptRevision'),eventDate:val('procAdoptDate'),dueDate:val('procAdoptDue'),status:val('procAdoptStatus')||'published',responsible:val('procAdoptResponsible'),author:val('procAdoptAuthor'),verifier:val('procAdoptVerifier'),approver:val('procAdoptApprover'),trainingRequired:val('procAdoptTraining')==='yes',link,description:val('procAdoptDescription'),createdAt:existing?.createdAt||now,createdBy:existing?.createdBy||getSession()?.name||'SGQ',updatedAt:now,updatedBy:getSession()?.name||'SGQ'};
  const msg=document.getElementById('procAdoptStatusMsg');if(msg)msg.textContent='Salvando na base central...';
  try{let all=getAdminModuleRecords(),ix=all.findIndex(x=>String(x.id)===String(id));if(ix>=0)all[ix]=rec;else all.unshift(rec);saveAdminModuleRecords(all);await portalBackendSaveConfirmedPost('admin_modules',id,rec,90000);if(msg)msg.textContent='✓ Documento confirmado na Lista Mestra.';setTimeout(()=>renderProcessMasterWorkspace(false),350)}catch(e){if(msg)msg.textContent='Erro ao salvar: '+(e?.message||e)}
}
function renderProcessImportWorkspace(){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const host=document.getElementById('adminModuleContent');if(!host)return;
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" onclick="renderProcessMasterWorkspace(false)">← Voltar à Lista Mestra</button><div class="card" style="padding:20px;margin-top:14px"><h3 style="margin:0">Importar documentos existentes</h3><p class="small">Copie da sua planilha e cole abaixo. O Excel e o Google Sheets colam em colunas separadas por TAB. Também é possível escolher um CSV/TSV.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><input id="processImportFile" type="file" accept=".csv,.tsv,.txt" onchange="nucleoProcessReadImportFile(this)"><select id="processImportSystemUnit"><option value="matriz">Salvar na unidade Matriz</option><option value="filial">Salvar na unidade Linhares</option></select></div><div class="small" style="margin-bottom:6px"><b>Cabeçalhos reconhecidos:</b> Código, Título/Tema, Revisão, Data, Situação/Status, Link/Arquivo, Responsável, Treinamento.</div><textarea id="processImportText" style="min-height:220px;font-family:ui-monospace,Consolas,monospace" placeholder="Código\tTítulo\tRevisão\tData\tSituação\tLink\nPOP-COR-SGQ-0001\tCONTROLE DE DOCUMENTOS E REGISTROS\t1\t20/01/2025\tVigente\thttps://..."></textarea><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn secondary" onclick="nucleoProcessPreviewImport()">Analisar importação</button></div><div id="processImportPreview" style="margin-top:14px"></div></div></div>`;
}
function nucleoProcessReadImportFile(input){const f=input?.files?.[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const el=document.getElementById('processImportText');if(el)el.value=String(rd.result||'')};rd.readAsText(f,'UTF-8')}
function nucleoProcessImportHeaderKey(v){const n=normalizeAnswer(v).replace(/[^a-z0-9]+/g,'');if(['codigo','cod','id'].includes(n))return'code';if(['titulo','tema','documento','nome'].includes(n))return'title';if(['revisao','rev'].includes(n))return'revision';if(['data','atual','datarevisao','atualizacao'].includes(n))return'eventDate';if(['status','situacao'].includes(n))return'status';if(['link','arquivo','caminho','url'].includes(n))return'link';if(['responsavel','responsavelpelodocumento'].includes(n))return'responsible';if(['treinamento','exigetreinamento'].includes(n))return'training';return''}
function nucleoProcessImportDate(v){const x=String(v||'').trim();if(/^\d{4}-\d{2}-\d{2}$/.test(x))return x;const m=x.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);if(!m)return'';const y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}
function nucleoProcessImportStatus(v){const n=normalizeAnswer(v);if(n.includes('obsolet'))return'obsolete';if(n.includes('cancel'))return'cancelled';if(n.includes('venc'))return'expired';if(n.includes('revis'))return'review';if(n.includes('aprov'))return'approval';if(n.includes('provis'))return'provisional';return'published'}
window.__processImportRows=[];
function nucleoProcessParseImportText(){
  const text=String(document.getElementById('processImportText')?.value||'').trim();if(!text)return[];const lines=text.split(/\r?\n/).filter(x=>x.trim());if(lines.length<2)return[];const delim=lines[0].includes('\t')?'\t':lines[0].includes(';')?';':',';const heads=lines[0].split(delim).map(nucleoProcessImportHeaderKey);if(!heads.includes('code')||!heads.includes('title'))throw new Error('A primeira linha precisa ter pelo menos as colunas Código e Título/Tema.');
  return lines.slice(1).map((line,i)=>{const vals=line.split(delim),o={_line:i+2};heads.forEach((h,j)=>{if(h)o[h]=String(vals[j]||'').trim()});const pc=nucleoProcessParseCode(o.code);return {...o,code:String(o.code||'').toUpperCase(),docType:pc.type,documentUnitCode:pc.unitCode,areaCode:pc.areaCode,eventDate:nucleoProcessImportDate(o.eventDate),status:nucleoProcessImportStatus(o.status),trainingRequired:['sim','yes','1','true','x'].includes(normalizeAnswer(o.training))}}).filter(x=>x.code||x.title);
}
function nucleoProcessPreviewImport(){
  const host=document.getElementById('processImportPreview');if(!host)return;try{const rows=nucleoProcessParseImportText();window.__processImportRows=rows;const knownTypes=new Set(nucleoProcessNomenclature().types.map(x=>x.code));const existing=new Set(nucleoProcessControlledDocuments().map(x=>String(x.code||'').toUpperCase()));const issues=rows.filter(x=>!x.code||!x.title||!knownTypes.has(x.docType)||existing.has(x.code));host.innerHTML=`<div class="card" style="padding:14px;background:#f8fafc"><b>${rows.length} registro(s) encontrado(s)</b><div class="small" style="margin-top:4px">${rows.length-issues.length} sem alerta · ${issues.length} precisam de conferência.</div><div style="overflow:auto;margin-top:12px;max-height:360px"><table style="width:100%;min-width:850px"><thead><tr><th>Linha</th><th>Código</th><th>Título</th><th>Tipo</th><th>Unidade / área</th><th>Revisão</th><th>Situação</th><th>Conferência</th></tr></thead><tbody>${rows.map(r=>{const warnings=[];if(!r.code)warnings.push('sem código');if(!r.title)warnings.push('sem título');if(!knownTypes.has(r.docType))warnings.push('tipo não cadastrado');if(existing.has(r.code))warnings.push('código já existe');return `<tr><td>${r._line}</td><td><b>${escapeHtml(r.code||'—')}</b></td><td>${escapeHtml(r.title||'—')}</td><td>${escapeHtml(r.docType||'—')}</td><td>${escapeHtml(r.documentUnitCode||'—')} · ${escapeHtml(r.areaCode||'—')}</td><td>${escapeHtml(r.revision||'—')}</td><td>${escapeHtml(nucleoProcessStatusLabel(r.status))}</td><td>${warnings.length?`<span style="color:#b42318">${escapeHtml(warnings.join(', '))}</span>`:'✓'}</td></tr>`}).join('')}</tbody></table></div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn primary" ${rows.length?'':'disabled'} onclick="nucleoProcessConfirmImport()">Importar para Lista Mestra</button></div></div>`}catch(e){host.innerHTML=`<div style="padding:12px;border:1px solid #fda29b;background:#fff1f0;border-radius:10px;color:#b42318">${escapeHtml(e?.message||e)}</div>`}
}
async function nucleoProcessConfirmImport(){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const rows=Array.isArray(window.__processImportRows)?window.__processImportRows:[];if(!rows.length)return;const existingCodes=new Set(nucleoProcessControlledDocuments().map(x=>String(x.code||'').toUpperCase()));const unit=String(document.getElementById('processImportSystemUnit')?.value||nucleoProcessCurrentSystemUnit());const valid=rows.filter(r=>r.code&&r.title&&!existingCodes.has(r.code));if(!valid.length)return alert('Nenhum registro novo válido para importar.');if(!confirm(`Importar ${valid.length} documento(s) para a Lista Mestra? Linhas com código já existente serão ignoradas.`))return;
  const now=new Date().toISOString(),all=getAdminModuleRecords();valid.forEach((r,i)=>all.unshift({id:'PROC-IMP-'+Date.now()+'-'+i,module:'processes',recordType:'controlled_document',unit,docType:r.docType,documentUnitCode:r.documentUnitCode,areaCode:r.areaCode,code:r.code,title:r.title,revision:r.revision||'',eventDate:r.eventDate||'',status:r.status||'published',responsible:r.responsible||'',trainingRequired:!!r.trainingRequired,link:r.link||'',createdAt:now,createdBy:getSession()?.name||'SGQ',updatedAt:now,updatedBy:getSession()?.name||'SGQ',imported:true}));saveAdminModuleRecords(all);
  const imported=all.slice(0,valid.length);for(const rec of imported){try{await portalBackendSave('admin_modules',rec.id,rec)}catch(e){console.warn('Falha ao enviar documento importado',rec.id,e)}}alert(`${valid.length} documento(s) importado(s).`);renderProcessMasterWorkspace(false);
}
function renderProcessNomenclatureWorkspace(){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const host=document.getElementById('adminModuleContent');if(!host)return;const n=nucleoProcessNomenclature();
  const group=(title,key,items)=>`<div class="card" style="padding:16px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b>${title}</b><div class="small">${items.length} item(ns)</div></div><button class="btn secondary" onclick="nucleoProcessAddNomenclature('${key}')">＋ Adicionar</button></div><div style="display:grid;gap:6px;margin-top:12px">${items.map(x=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid #eaecf0;border-radius:9px"><span><b>${escapeHtml(x.code)}</b> — ${escapeHtml(x.name)}</span><button class="btn secondary" style="padding:4px 8px" onclick="nucleoProcessRemoveNomenclature('${key}','${nucleoProcessEscapeAttr(x.code)}')">Retirar</button></div>`).join('')}</div></div>`;
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" onclick="showAdminOperationalModule('processes')">← Voltar ao módulo</button><div style="margin-top:14px"><h3 style="margin:0">Nomenclaturas</h3><div class="small" style="margin-top:4px">Padrão de codificação: TIPO – UNIDADE – ÁREA – NÚMERO SEQUENCIAL. As listas abaixo podem ser ampliadas pelo SGQ.</div></div><div style="display:grid;grid-template-columns:repeat(3,minmax(260px,1fr));gap:12px;margin-top:14px">${group('Tipos de documento','types',n.types)}${group('Unidades documentais','units',n.units)}${group('Áreas','areas',n.areas)}</div><div id="processNomenStatus" class="small" style="margin-top:10px"></div></div>`;
}
async function nucleoProcessSaveNomenclature(n){
  if(!nucleoFeatureRequire('processes','edit'))return;
  const id=nucleoProcessNomenclatureId(),existing=adminModuleRecord(id)||{},now=new Date().toISOString(),rec={...existing,id,module:'processes',recordType:'nomenclature',unit:nucleoProcessCurrentSystemUnit(),title:'Nomenclaturas documentais',types:n.types,documentUnits:n.units,areas:n.areas,status:'published',updatedAt:now,updatedBy:getSession()?.name||'SGQ',createdAt:existing.createdAt||now,createdBy:existing.createdBy||getSession()?.name||'SGQ'};let all=getAdminModuleRecords(),ix=all.findIndex(x=>String(x.id)===id);if(ix>=0)all[ix]=rec;else all.unshift(rec);saveAdminModuleRecords(all);await portalBackendSaveConfirmedPost('admin_modules',id,rec,90000);return rec;
}
async function nucleoProcessAddNomenclature(key){const labels={types:'tipo de documento',units:'unidade documental',areas:'área'};const code=String(prompt('Sigla da '+labels[key]+':','')||'').trim().toUpperCase();if(!code)return;const name=String(prompt('Nome da '+labels[key]+':','')||'').trim();if(!name)return;const n=nucleoProcessNomenclature();const prop=key==='units'?'units':key;if(n[prop].some(x=>x.code===code))return alert('Essa sigla já existe.');n[prop].push({code,name});try{await nucleoProcessSaveNomenclature(n);renderProcessNomenclatureWorkspace()}catch(e){alert('Não foi possível salvar a nomenclatura: '+(e?.message||e))}}
async function nucleoProcessRemoveNomenclature(key,code){if(!confirm('Retirar esta nomenclatura da lista? Documentos já cadastrados não serão alterados.'))return;const n=nucleoProcessNomenclature(),prop=key==='units'?'units':key;n[prop]=n[prop].filter(x=>x.code!==code);try{await nucleoProcessSaveNomenclature(n);renderProcessNomenclatureWorkspace()}catch(e){alert('Não foi possível salvar a nomenclatura: '+(e?.message||e))}}

function showAdminOperationalModule(key){
  const permissionModule={nc_capa:'nc',nccapa:'nc',documents:'documents',equipment:'equipment',training:'training',processes:'processes'}[key]||key;if(getSession()?.permissions&&!nucleoPersonCan(permissionModule)){alert('Seu cadastro não tem acesso a esta área.');return;}

  const documentsUserAccess=key==='documents' && canRequestDocuments();
  const ncCapaAccess=key==='nccapa' && canOperateNcCapa();
  const processAccess=key==='processes'&&['consult','review','history','edit','templates'].some(feature=>nucleoPersonFeatureCan('processes',feature));
  const operationalAccess=['equipment','training','nccapa'].includes(key)&&nucleoPersonCan(permissionModule);
  if(!isAdmin()&&!documentsUserAccess&&!ncCapaAccess&&!processAccess&&!operationalAccess){
    alert(key==='documents'?'Solicitação de Documentos não está disponível para este setor.':'Este módulo está disponível para o SGQ.');
    return;
  }
  const m=ADMIN_OPERATIONAL_MODULES[key]; if(!m)return;
  const navMap={equipment:'navEquipment',training:'navTraining',nccapa:'navNcCapa',documents:'navDocumentRequests',processes:'navProcesses'};
  view('adminModuleView'); setNav(navMap[key]);
  const title=document.getElementById('adminModuleTitle'), sub=document.getElementById('adminModuleSubtitle'), list=document.getElementById('adminModuleContent'), eyebrow=document.getElementById('adminModuleEyebrow');
  if(title)title.textContent=key==='documents'&&isAdmin()?'Gestão de documentos':m.title; if(sub)sub.textContent=key==='documents'&&isAdmin()?'Cadastre, anexe, consulte e prepare documentos; acompanhe as solicitações dos colaboradores.':m.desc; if(eyebrow)eyebrow.textContent=key==='documents'&&isAdmin()?'GESTÃO DE DOCUMENTOS':m.eyebrow; if(!list)return;
  if(list&&key==='documents'){}
  window.nucleoManagerModuleKey=key;
  const allModuleRecords=getAdminModuleRecords().filter(r=>r.module===key&&nucleoManagerScopeAllows(r)&&!(key==='nccapa'&&r.recordType==='supplier_profile')&&!(key==='processes'&&r.recordType==='nomenclature'));
  const records=(key==='documents'&&!isAdmin())
    ? allModuleRecords.filter(nucleoTestDocsOwnRequest)
    : allModuleRecords;
  const pendingDocuments=key==='documents'?nucleoDocumentPendingRecords(records):[];
  const pending=key==='documents'?pendingDocuments.length:records.filter(r=>isAdminModulePending(r,key)).length;
  const done=records.filter(r=>['done','published'].includes(r.status)).length;
  const visibleCards=(key==='documents'?(isAdmin()?[m.cards[8],m.cards[2],m.cards[9],...m.cards.slice(4,7),m.cards[3],m.cards[7]]:m.cards.slice(0,2)):m.cards).filter(c=>nucleoWorkspaceAllowed(key,c[2]||'history'));
  list.innerHTML=`<div style="grid-column:1/-1">
    <div style="font-size:11px;letter-spacing:.18em;color:#1455ff;font-weight:700;margin-bottom:10px">${escapeHtml(key==='documents'&&isAdmin()?'GESTÃO DE DOCUMENTOS':m.eyebrow)}</div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:18px">
      <div class="card" style="padding:16px"><span class="small">REGISTROS</span><div style="font-size:28px;font-weight:700;margin-top:5px">${records.length}</div></div>
      ${key==='documents'
        ? `<button type="button" id="documentPendingJump" aria-controls="documentPendingList" class="card" style="padding:16px;text-align:left;cursor:pointer"><span class="small">PENDÊNCIAS</span><div style="font-size:28px;font-weight:700;margin-top:5px">${pending}</div></button>`
        : `<div class="card" style="padding:16px"><span class="small">PENDÊNCIAS</span><div style="font-size:28px;font-weight:700;margin-top:5px">${pending}</div></div>`}
      <div class="card" style="padding:16px"><span class="small">CONCLUÍDOS</span><div style="font-size:28px;font-weight:700;margin-top:5px">${done}</div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:20px">
      ${visibleCards.map((c,i)=>`<button type="button" class="card" onclick="openAdminOperationalWorkspace('${key}',${m.cards.indexOf(c)})" style="text-align:left;cursor:pointer;min-height:165px;padding:18px;background:#fff">
        <div style="width:38px;height:38px;border-radius:12px;background:#eef4ff;display:grid;place-items:center;color:#1455ff;font-size:20px;margin-bottom:16px">${i===0?'＋':i===1?'◷':i===2?'▣':'↶'}</div>
        <b style="display:block;font-size:15px;margin-bottom:8px">${escapeHtml(c[0])}</b>
        <span class="small" style="display:block;line-height:1.45">${escapeHtml(c[1])}</span>
        <span style="display:block;color:#1455ff;font-size:12px;margin-top:14px">Abrir operação →</span>
      </button>`).join('')}
    </div>
    ${key==='documents'
      ? `<section id="documentPendingList" tabindex="-1" class="card" style="padding:20px"><h3 style="margin-top:0">${isAdmin()?'Pendências de documentos':'Minhas pendências'}</h3>${nucleoDocumentPendingList(pendingDocuments)}</section>`
      : key==='nccapa'
      ? `<div id="ncModuleInlineOverview"></div>`
      : `<div class="card" style="padding:20px;display:flex;justify-content:space-between;gap:18px;align-items:center;flex-wrap:wrap">
          <div><b>Espaço de trabalho</b><p class="muted" style="margin:8px 0 0">Escolha uma das opções acima.</p></div>
          ${(key==='documents'&&isAdmin()?false:key==='processes'?nucleoPersonFeatureCan('processes','edit'):nucleoWorkspaceAllowed(key,m.cards[0][2]))?`<button class="btn primary" type="button" onclick="openAdminOperationalWorkspace('${key}',${key==='processes'?m.cards.findIndex(card=>card[2]==='adopt'):0})">＋ Novo registro</button>`:''}
        </div>`}
  </div>`;

  if(key==='documents'){
    list.querySelector('#documentPendingJump').onclick=()=>{
      const section=list.querySelector('#documentPendingList');
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'nearest'});
      const first=section.querySelector('details');
      if(first)first.open=true;
    };
    nucleoRefreshDocumentActionCount();
  }
  if(key==='documents'&&getSession()?.permissions&&!isAdmin()&&nucleoPersonFeatureCan('documents','consult')){
    const consult=document.createElement('button');
    consult.type='button';
    consult.className='btn secondary';
    consult.textContent='Consultar documentos e solicitações';
    consult.addEventListener('click',()=>nucleoOpenAccessConsultation('documents'));
    list.prepend(consult);
  }
  if(key==='nccapa')renderNcCapaHomeOverview();
  if(key==='equipment')renderEquipmentHomeOverview();
}

function openAdminOperationalWorkspace(key,index){
  const canOpen =
    isAdmin() ||
    (key==='documents' && canRequestDocuments()) ||
    (key==='nccapa' && canOperateNcCapa()) ||
    (['processes','equipment','training','nccapa'].includes(key) && nucleoPersonCan(key==='nccapa'?'nc':key));
  if(!canOpen)return;
  const m=ADMIN_OPERATIONAL_MODULES[key], c=m?.cards?.[index]; if(!c)return;
  if(key==='documents'&&((!isAdmin()&&index>1)||(isAdmin()&&index<2)))return;
  const mode=c[2]||'history';
  if(!nucleoWorkspaceAllowed(key,mode)){const [module,feature]=nucleoWorkspaceFeature(key,mode);nucleoFeatureRequire(module,feature);return;}
  const title=document.getElementById('adminModuleTitle'), sub=document.getElementById('adminModuleSubtitle'), list=document.getElementById('adminModuleContent'), eyebrow=document.getElementById('adminModuleEyebrow');
  if(title)title.textContent=c[0];
  if(sub)sub.textContent=c[1];
  if(!list)return;
  const records=filterAdminModuleRecords(key,mode);
  const back=`<button class="btn secondary" type="button" onclick="showAdminOperationalModule('${key}')">← Voltar ao módulo</button>`;
  if(key==='documents'&&mode==='register'){openStandardDocumentCreate();return}
  if(key==='documents'&&mode==='prepare_docs'){nucleoDriveOpen('requests');return}
  if(key==='documents'&&mode==='standards'){renderStandardDocumentsWorkspace();return}
  if(key==='documents'&&mode==='deliveries'){renderDocumentDeliveriesWorkspace();return}
  if(key==='processes'&&['master','review','history'].includes(mode)){renderProcessMasterWorkspace(mode);return}
  if(key==='processes'&&mode==='adopt'){renderProcessAdoptWorkspace();return}
  if(key==='processes'&&mode==='import'){renderProcessImportWorkspace();return}
  if(key==='processes'&&mode==='nomenclature'){renderProcessNomenclatureWorkspace();return}
  if(key==='processes'&&mode==='templates'){window.nucleoRncTemplateEditorOpen=false;window.nucleoProcessTemplateEditor='';renderProcessTemplatesWorkspace();return}
  if(key==='nccapa'&&mode==='active'){renderNcCapaTreatmentWorkspace();return}
  if(key==='nccapa'&&mode==='suppliers'){if(typeof window.renderSupplierWorkspace!=='function'){alert('O módulo de fornecedores não foi carregado. Atualize os arquivos do Núcleo.');return;}window.renderSupplierWorkspace();return}
  if(key==='nccapa'&&mode==='supplier_indicators'){if(typeof window.renderSupplierIndicatorsWorkspace!=='function'){alert('O módulo de indicadores de fornecedores não foi carregado. Atualize os arquivos do Núcleo.');return;}window.renderSupplierIndicatorsWorkspace();return}
  if(key==='equipment'&&['active','pending','history'].includes(mode)){renderEquipmentControlWorkspace(mode);return}
  if(mode==='new'||mode==='new_internal'||mode==='new_rnc'){
    list.innerHTML=`<div style="grid-column:1/-1">${back}
      <div class="card" style="margin-top:14px;padding:20px">
        <div style="display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:16px">
          <div><b>${escapeHtml(c[0])}</b><div class="small" style="margin-top:4px">${escapeHtml(c[1])}</div></div>
          <span class="pill">Módulo operacional</span>
        </div>
        <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${adminModuleFields(key)}</div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
          <button class="btn secondary" type="button" onclick="showAdminOperationalModule('${key}')">Cancelar</button>
          <button class="btn primary" type="button" onclick="saveAdminOperationalRecord('${key}')">Salvar registro</button>
        </div>
      </div>
    </div>`;
    if(key==='nccapa'){
      const type=document.getElementById('admModNcType');
      if(type)type.value='supplier';
      updateNcCapaFormType();
      if(mode==='new_rnc'){
        window.__rncPhotoUploadKey='RNC-TEMP-'+Date.now();
        const setor=document.getElementById('admModRncSector');
        if(setor&&!setor.value)setor.value=String(getSession()?.sector||'');

        // IMPORTANTE: no cadastro NOVO da RNC, o input de foto precisa
        // receber o onchange que comprime, fixa no hidden e mostra a prévia.
        // Antes isso só acontecia ao EDITAR uma RNC já existente.
        bindRncPhotoInputs({});
      }
      activateNcCapaForm();
      setTimeout(activateNcCapaForm,0);
    }
    if(key==='equipment')setTimeout(nucleoEquipmentToggleScheduleFields,0);
    if(key==='documents'&&!isAdmin()){
      const st=document.getElementById('admModStatus');if(st){st.value='open';st.disabled=true}
      const resp=document.getElementById('admModResponsible');if(resp)resp.closest('label')?.classList.add('hidden');
      const link=document.getElementById('admModLink');if(link)link.closest('label')?.classList.add('hidden');
      const sector=document.getElementById('admModSector');if(sector&&!sector.value)sector.value=getSession()?.sector||'';
      const rec=document.getElementById('admModRecipient');if(rec&&!rec.value)rec.value=getSession()?.name||'';
      const mail=document.getElementById('admModRecipientEmail');if(mail&&!mail.value)mail.value=getSession()?.email||'';
      nucleoInstallDocumentRequestCatalog();
    }
    return;
  }
  list.innerHTML=`<div style="grid-column:1/-1">${back}
    <div class="card" style="margin-top:14px;padding:0;overflow:hidden">
      ${records.length?`<table style="width:100%"><thead><tr><th>${key==='processes'?'Documento interno':key==='documents'?'Solicitação':'Registro'}</th><th>${key==='documents'?'Solicitante / área':'Responsável / área'}</th><th>Prazo</th><th>Status</th><th>Ações</th></tr></thead><tbody>
        ${records.map(r=>`<tr>
          <td><b>${escapeHtml(key==='nccapa'&&r.rncNumber?(r.rncNumber+' · '+(r.title||'Sem título')):(r.title||'Sem título'))}</b><div class="small">${escapeHtml(key==='nccapa'?('Fornecedor: '+(r.supplier||'—')+(r.relatedRo?' • R.O.: '+r.relatedRo:'')):(r.code||r.description||''))}</div></td>
          <td>${escapeHtml(key==='documents'?(r.createdBy||r.sector||'—'):(r.responsible||r.sector||r.location||'—'))}</td>
          <td>${escapeHtml(adminModuleDate(r.dueDate))}</td>
          <td><span class="pill">${escapeHtml(adminModuleStatusLabel(r.status))}</span></td>
          <td><div style="display:flex;gap:7px;flex-wrap:wrap">
            ${key==='documents'?nucleoDocumentListOpenButton(r):''}
            <button class="btn secondary" type="button" onclick="editAdminOperationalRecord('${escapeHtml(r.id)}')">${key==='documents'?'Detalhes':'Abrir'}</button>
            ${key==='nccapa'&&r.ncType==='supplier'?`<button class="btn danger" type="button" onclick="deleteAdminOperationalRecord('${escapeHtml(r.id)}')">Excluir RNC</button>`:''}
          </div></td>
        </tr>`).join('')}
      </tbody></table>`:`<div style="padding:28px"><b>Nenhum registro nesta visão.</b><div class="small" style="margin-top:6px">Quando houver registros compatíveis com este status, eles aparecerão aqui.</div></div>`}
    </div>
  </div>`;
}


function nucleoEquipmentDaysUntil(dateStr,refDate){
  if(!dateStr)return null;
  const due=new Date(String(dateStr)+'T12:00:00');
  const ref=refDate?new Date(refDate):new Date();
  if(Number.isNaN(due.getTime())||Number.isNaN(ref.getTime()))return null;
  const a=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate());
  const b=new Date(due.getFullYear(),due.getMonth(),due.getDate());
  return Math.round((b-a)/86400000);
}
function nucleoEquipmentCalibrationState(r,refDate){
  if(r?.calibrationRequired===false||String(r?.calibrationRequired)==='no')return {key:'not_required',label:'Não exige calibração',days:null,bg:'#f2f4f7',fg:'#475467'};
  if(r?.calibrationScheduled){
    const sd=nucleoEquipmentDaysUntil(r?.scheduledCalibrationDate,refDate);
    if(sd===null)return {key:'scheduled',label:'Calibração agendada',days:null,bg:'#eef4ff',fg:'#3538cd'};
    if(sd>0)return {key:'scheduled',label:`Agendada · ${sd} dia${sd===1?'':'s'}`,days:sd,bg:'#eef4ff',fg:'#3538cd'};
    if(sd===0)return {key:'scheduled_today',label:'Agendada para hoje · concluir',days:0,bg:'#fff4e5',fg:'#b54708'};
    return {key:'scheduled_pending',label:'Agendada · falta concluir',days:sd,bg:'#fff0f0',fg:'#b42318'};
  }
  const days=nucleoEquipmentDaysUntil(r?.dueDate,refDate);
  if(days===null)return {key:'no_date',label:'Sem próxima calibração',days:null,bg:'#fff4e5',fg:'#9a6700'};
  const alertDays=Math.max(0,Number(r?.alertDays??30)||0);
  if(days<0)return {key:'overdue',label:'Calibração vencida',days,bg:'#fff0f0',fg:'#b42318'};
  if(days===0)return {key:'today',label:'Vence hoje',days,bg:'#fff0f0',fg:'#b42318'};
  if(days<=alertDays)return {key:'warning',label:`Calibrar em ${days} dia${days===1?'':'s'}`,days,bg:'#fff8db',fg:'#8a6100'};
  return {key:'ok',label:`Em dia · ${days} dias`,days,bg:'#ecfdf3',fg:'#067647'};
}
function nucleoEquipmentRecordCompleteness(r){
  const fields=[r?.title,r?.code,r?.equipmentType,r?.location,r?.responsible,r?.dueDate,r?.serialNumber,r?.lastCalibrationCompany];
  const filled=fields.filter(x=>String(x||'').trim()).length;
  return Math.round((filled/fields.length)*100);
}
function nucleoEquipmentStatusPill(r,refDate){
  const st=nucleoEquipmentCalibrationState(r,refDate);
  return `<span style="display:inline-flex;align-items:center;padding:5px 9px;border-radius:999px;background:${st.bg};color:${st.fg};font-size:12px;font-weight:700">${escapeHtml(st.label)}</span>`;
}
function nucleoEquipmentRows(){
  return getAdminModuleRecords().filter(r=>r.module==='equipment'&&nucleoManagerScopeAllows(r)).slice().sort((a,b)=>String(a.title||'').localeCompare(String(b.title||''),'pt-BR'));
}
function renderEquipmentHomeOverview(){
  if(!nucleoPersonFeatureCan('equipment','consult'))return;
  const host=document.getElementById('adminModuleContent');if(!host)return;
  const records=nucleoEquipmentRows();
  const overdue=records.filter(r=>['overdue','today'].includes(nucleoEquipmentCalibrationState(r).key)).length;
  const warning=records.filter(r=>nucleoEquipmentCalibrationState(r).key==='warning').length;
  const panel=document.createElement('div');panel.style.cssText='grid-column:1/-1;margin-top:16px';panel.innerHTML=`
    <div class="card" style="padding:18px">
      <div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><b>Visão dos equipamentos</b><div class="small" style="margin-top:4px">Veja o cadastro, a situação metrológica e teste o alerta de calibração.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn secondary" type="button" onclick="nucleoOpenMetrologyAlertPreferences()">Meus alertas</button>${nucleoPersonFeatureCan('equipment','edit')?`<button class="btn secondary" type="button" onclick="nucleoEquipmentOpenAlertTester()">Testar alerta de calibração</button>`:''}<button class="btn primary" type="button" onclick="renderEquipmentControlWorkspace('active')">Ver lista completa</button></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px"><div style="padding:12px;border:1px solid #e4e7ec;border-radius:10px"><span class="small">EQUIPAMENTOS</span><div style="font-size:22px;font-weight:700">${records.length}</div></div><div style="padding:12px;border:1px solid #e4e7ec;border-radius:10px"><span class="small">VENCIDOS / HOJE</span><div style="font-size:22px;font-weight:700;color:#b42318">${overdue}</div></div><div style="padding:12px;border:1px solid #e4e7ec;border-radius:10px"><span class="small">EM ALERTA</span><div style="font-size:22px;font-weight:700;color:#8a6100">${warning}</div></div></div>
      <div style="overflow:auto;margin-top:14px">${nucleoEquipmentTableHtml(records.slice(0,8),false)}</div>
    </div>`;
  host.appendChild(panel);
}
function nucleoEquipmentOpenRecord(id){
  if(!nucleoFeatureRequire('equipment','consult'))return;
  const record=nucleoEquipmentRows().find(r=>String(r.id)===String(id));
  if(!record)return;
  if(nucleoPersonFeatureCan('equipment','edit'))return editAdminOperationalRecord(id);
  const host=document.getElementById('adminModuleContent');
  if(!host)return;
  const fields=[['Código',record.code],['Tipo',record.equipmentType],['Série',record.serialNumber],['Local',record.location],['Responsável',record.responsible],['Última calibração',adminModuleDate(record.lastCalibration)],['Próxima calibração',adminModuleDate(record.dueDate)],['Laboratório',record.lastCalibrationCompany]];
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" type="button" onclick="renderEquipmentControlWorkspace('active')">← Voltar à lista</button><section class="card" style="margin-top:12px"><h3>${escapeHtml(record.title||'Equipamento')}</h3><dl>${fields.filter(([,value])=>value).map(([label,value])=>'<dt><b>'+escapeHtml(label)+'</b></dt><dd>'+escapeHtml(value)+'</dd>').join('')}</dl>${nucleoPersonFeatureCan('equipment','history')?nucleoEquipmentHistoryHtml([record]):''}</section></div>`;
}
function nucleoEquipmentTableHtml(records,historyMode){
  const canEdit=nucleoPersonFeatureCan('equipment','edit');
  if(!records.length)return '<div style="padding:22px"><b>Nenhum equipamento cadastrado.</b><div class="small" style="margin-top:5px">Cadastre o primeiro equipamento para iniciar o controle metrológico.</div></div>';
  return `<table style="width:100%;min-width:980px"><thead><tr><th>Equipamento</th><th>Local / responsável</th><th>Última calibração</th><th>Próxima calibração</th><th>Situação</th><th>Cadastro</th><th>Ações</th></tr></thead><tbody>${records.map(r=>{const completeness=nucleoEquipmentRecordCompleteness(r);return `<tr><td><b>${escapeHtml(r.title||'Sem nome')}</b><div class="small">${escapeHtml([r.code,r.equipmentType,r.serialNumber].filter(Boolean).join(' · ')||'Sem identificação complementar')}</div></td><td>${escapeHtml(r.location||'—')}<div class="small">${escapeHtml(r.responsible||'Sem responsável')}</div></td><td>${escapeHtml(adminModuleDate(r.lastCalibration)||'—')}<div class="small">${escapeHtml(r.lastCalibrationCompany||'Empresa não informada')}</div></td><td>${escapeHtml(adminModuleDate(r.dueDate)||'—')}${r.calibrationScheduled?`<div class="small" style="margin-top:4px;color:#3538cd"><b>Agendada:</b> ${escapeHtml(adminModuleDate(r.scheduledCalibrationDate)||'data não informada')}${r.scheduledCalibrationCompany?' · '+escapeHtml(r.scheduledCalibrationCompany):''}</div>`:''}</td><td>${nucleoEquipmentStatusPill(r)}</td><td><b>${completeness}%</b><div class="small">${completeness>=75?'Cadastro bom':completeness>=50?'Cadastro parcial':'Cadastro incompleto'}</div></td><td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn secondary" type="button" onclick="nucleoEquipmentOpenRecord('${escapeHtml(r.id)}')">Abrir</button>${canEdit?`<button class="btn secondary" type="button" onclick="nucleoEquipmentOpenSchedule('${escapeHtml(r.id)}')">${r.calibrationScheduled?'Editar agendamento':'Agendar calibração'}</button><button class="btn secondary" type="button" onclick="nucleoEquipmentOpenCalibrationRecord('${escapeHtml(r.id)}')">Registrar calibração</button><button class="btn secondary" type="button" onclick="nucleoEquipmentTestAlert('${escapeHtml(r.id)}')">Testar alerta</button>`:''}</div></td></tr>`}).join('')}</tbody></table>`;
}
function renderEquipmentControlWorkspace(mode='active'){
  if(!nucleoFeatureRequire('equipment',mode==='pending'?'pending':mode==='history'?'history':'consult'))return;
  const host=document.getElementById('adminModuleContent');if(!host)return;
  let records=nucleoEquipmentRows();
  if(mode==='pending')records=records.filter(r=>['overdue','today','warning','no_date','scheduled_today','scheduled_pending'].includes(nucleoEquipmentCalibrationState(r).key));
  const title=mode==='pending'?'Calibrações pendentes':mode==='history'?'Histórico metrológico':'Lista de equipamentos';
  host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" type="button" onclick="showAdminOperationalModule('equipment')">← Voltar ao módulo</button><div class="card" style="margin-top:14px;padding:18px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><h3 style="margin:0">${title}</h3><div class="small" style="margin-top:4px">${mode==='pending'?'Equipamentos vencidos, próximos do vencimento ou sem data de calibração.':mode==='history'?'Consulte o histórico de calibrações registradas por equipamento.':'Situação atual do cadastro e da calibração de cada equipamento.'}</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn secondary" type="button" onclick="nucleoOpenMetrologyAlertPreferences()">Meus alertas</button>${nucleoPersonFeatureCan('equipment','edit')?`<button class="btn secondary" type="button" onclick="nucleoEquipmentOpenAlertTester()">Testar alerta</button><button class="btn primary" type="button" onclick="openAdminOperationalWorkspace('equipment',0)">＋ Novo equipamento</button>`:''}</div></div>${mode==='history'?nucleoEquipmentHistoryHtml(records):`<div style="overflow:auto;margin-top:16px">${nucleoEquipmentTableHtml(records,false)}</div>`}</div></div>`;
}
function nucleoEquipmentHistoryHtml(records){
  const events=[];
  records.forEach(r=>(Array.isArray(r.metrologyHistory)?r.metrologyHistory:[]).forEach(e=>events.push({...e,equipmentId:r.id,equipmentTitle:r.title,code:r.code})));
  events.sort((a,b)=>String(b.at||b.date||'').localeCompare(String(a.at||a.date||'')));
  if(!events.length)return '<div style="padding:26px 0"><b>Nenhum evento metrológico registrado ainda.</b><div class="small" style="margin-top:5px">Use “Registrar calibração” em um equipamento para construir o histórico.</div></div>';
  return `<div style="overflow:auto;margin-top:16px"><table style="width:100%;min-width:900px"><thead><tr><th>Data</th><th>Equipamento</th><th>Evento</th><th>Resultado</th><th>Próxima calibração</th><th>Empresa / laboratório</th><th>Responsável</th></tr></thead><tbody>${events.map(e=>`<tr><td>${escapeHtml(adminModuleDate(e.date)||adminModuleDate(String(e.at||'').slice(0,10))||'—')}</td><td><b>${escapeHtml(e.equipmentTitle||'—')}</b><div class="small">${escapeHtml(e.code||'')}</div></td><td>${escapeHtml(e.typeLabel||e.type||'Calibração')}</td><td>${escapeHtml(e.result||'—')}</td><td>${escapeHtml(adminModuleDate(e.nextDue)||'—')}</td><td>${escapeHtml(e.company||'—')}</td><td>${escapeHtml(e.responsible||e.actor||'—')}</td></tr>`).join('')}</tbody></table></div>`;
}
function nucleoEquipmentOpenCalibrationRecord(id){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const r=adminModuleRecord(id);if(!r)return;
  let ov=document.getElementById('equipmentCalibrationOverlay');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='equipmentCalibrationOverlay';ov.className='modal';ov.style.zIndex='100400';ov.innerHTML=`<div class="modal-box" style="width:min(720px,96vw)"><div style="display:flex;justify-content:space-between;gap:12px"><div><h3 style="margin:0">Registrar calibração</h3><div class="small" style="margin-top:4px">${escapeHtml(r.title||'Equipamento')}</div></div><button class="btn secondary" type="button" onclick="document.getElementById('equipmentCalibrationOverlay')?.remove()">Fechar</button></div><div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:16px"><label><span class="small">Data da calibração</span><input id="eqCalDate" type="date" value="${new Date().toISOString().slice(0,10)}"></label><label><span class="small">Resultado</span><select id="eqCalResult"><option value="Aprovado">Aprovado</option><option value="Aprovado com restrição">Aprovado com restrição</option><option value="Reprovado">Reprovado</option></select></label><label><span class="small">Próxima calibração</span><input id="eqCalNext" type="date" value="${escapeHtml(r.dueDate||'')}"></label><label><span class="small">Empresa / laboratório que realizou</span><input id="eqCalCompany" value="${escapeHtml(r.lastCalibrationCompany||'')}" placeholder="Nome da empresa / laboratório"></label><label><span class="small">Responsável pelo registro</span><input id="eqCalResponsible" value="${escapeHtml(getSession()?.name||r.responsible||'')}"></label><label style="grid-column:1/-1"><span class="small">Observações</span><textarea id="eqCalNotes" placeholder="Certificado, condição encontrada, ajuste realizado..."></textarea></label></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><button class="btn primary" type="button" onclick="nucleoEquipmentSaveCalibration('${escapeHtml(id)}')">Salvar calibração</button></div></div>`;document.body.appendChild(ov);
}
function nucleoEquipmentSaveCalibration(id){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const r=adminModuleRecord(id);if(!r)return;
  const date=String(document.getElementById('eqCalDate')?.value||'').trim();if(!date)return alert('Informe a data da calibração.');
  const nextDue=String(document.getElementById('eqCalNext')?.value||'').trim();
  const company=String(document.getElementById('eqCalCompany')?.value||'').trim();
  const event={id:'MET-'+Date.now(),type:'calibration',typeLabel:'Calibração',date,nextDue,result:String(document.getElementById('eqCalResult')?.value||''),company,responsible:String(document.getElementById('eqCalResponsible')?.value||'').trim(),notes:String(document.getElementById('eqCalNotes')?.value||'').trim(),actor:getSession()?.name||'SGQ',at:new Date().toISOString()};
  const updated={...r,lastCalibration:date,lastCalibrationCompany:company||r.lastCalibrationCompany||'',dueDate:nextDue,calibrationScheduled:false,scheduledCalibrationDate:'',scheduledCalibrationCompany:'',scheduledCalibrationNotes:'',metrologyHistory:[...(Array.isArray(r.metrologyHistory)?r.metrologyHistory:[]),event],updatedAt:new Date().toISOString(),updatedBy:getSession()?.name||'SGQ'};
  const all=getAdminModuleRecords();const ix=all.findIndex(x=>String(x.id)===String(id));if(ix>=0)all[ix]=updated;saveAdminModuleRecords(all);portalBackendSave('admin_modules',id,updated);try{nucleoClearEquipmentNotifications(id)}catch(e){}document.getElementById('equipmentCalibrationOverlay')?.remove();alert('Calibração registrada.');renderEquipmentControlWorkspace('active');
}
function nucleoEquipmentOpenAlertTester(){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const records=nucleoEquipmentRows();if(!records.length)return alert('Cadastre um equipamento primeiro.');
  let ov=document.getElementById('equipmentAlertTesterOverlay');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='equipmentAlertTesterOverlay';ov.className='modal';ov.style.zIndex='100420';ov.innerHTML=`<div class="modal-box" style="width:min(650px,96vw)"><div style="display:flex;justify-content:space-between;gap:12px"><div><h3 style="margin:0">Testar alerta de calibração</h3><div class="small" style="margin-top:4px">O teste não altera a data real do equipamento. Ao executar, ele também testa o envio por e-mail se sua preferência estiver ativada.</div></div><button class="btn secondary" type="button" onclick="document.getElementById('equipmentAlertTesterOverlay')?.remove()">Fechar</button></div><div class="grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:16px"><label><span class="small">Equipamento</span><select id="eqAlertEquipment" onchange="nucleoEquipmentRenderAlertTestPreview()">${records.map(r=>`<option value="${escapeHtml(r.id)}">${escapeHtml(r.title||r.code||r.id)}</option>`).join('')}</select></label><label><span class="small">Simular situação</span><select id="eqAlertScenario" onchange="nucleoEquipmentRenderAlertTestPreview()"><option value="real">Usar data real</option><option value="overdue">Vencido há 1 dia</option><option value="today">Vence hoje</option><option value="7">Vence em 7 dias</option><option value="30">Vence em 30 dias</option><option value="90">Vence em 90 dias</option></select></label></div><div id="eqAlertPreview" style="margin-top:16px"></div><div id="eqAlertEmailTestStatus" class="small" style="margin-top:10px"></div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button id="eqAlertRunBtn" class="btn primary" type="button" onclick="nucleoEquipmentRunAlertTest()">Executar teste</button></div></div>`;document.body.appendChild(ov);nucleoEquipmentRenderAlertTestPreview();
}
function nucleoEquipmentBuildAlertTest(){
  const id=String(document.getElementById('eqAlertEquipment')?.value||'');const r=adminModuleRecord(id);if(!r)return null;
  const scenario=String(document.getElementById('eqAlertScenario')?.value||'real');let test={...r};
  if(scenario!=='real'){const n=scenario==='overdue'?-1:scenario==='today'?0:Number(scenario);const d=new Date();d.setDate(d.getDate()+n);test.dueDate=d.toISOString().slice(0,10);test.calibrationRequired=true;test.calibrationScheduled=false;test.alertDays=Math.max(Number(test.alertDays||30),30)}
  const st=nucleoEquipmentCalibrationState(test);return {id,r,test,scenario,st};
}
function nucleoEquipmentRenderAlertTestPreview(){
  const ctx=nucleoEquipmentBuildAlertTest();if(!ctx)return;const {r,test,st}=ctx;const host=document.getElementById('eqAlertPreview');if(!host)return;
  const urgent=['overdue','today'].includes(st.key),warning=st.key==='warning',scheduled=st.key==='scheduled_today';
  host.innerHTML=`<div style="padding:16px;border:1px solid ${urgent?'#fda29b':warning||scheduled?'#fedf89':'#abefc6'};background:${urgent?'#fff1f0':warning||scheduled?'#fffaeb':'#ecfdf3'};border-radius:12px"><div style="font-size:11px;font-weight:800;letter-spacing:.12em">TESTE DE ALERTA</div><h3 style="margin:7px 0 5px">${escapeHtml(r.title||'Equipamento')}</h3><div>${nucleoEquipmentStatusPill(test)}</div><div class="small" style="margin-top:10px">Próxima calibração: <b>${escapeHtml(adminModuleDate(test.dueDate)||'não informada')}</b>${r.code?' · Código: '+escapeHtml(r.code):''}</div>${urgent||warning||scheduled?'<div style="margin-top:12px;font-weight:700">Este cenário gera alerta. Ao clicar em Executar teste, o Núcleo também tentará enviar o e-mail de teste.</div>':'<div style="margin-top:12px">Este cenário não geraria alerta real; portanto, o teste de e-mail também não será enviado.</div>'}</div>`;
  const status=document.getElementById('eqAlertEmailTestStatus');if(status)status.textContent='';
}
async function nucleoEquipmentRunAlertTest(){
  if(!nucleoFeatureRequire('equipment','edit'))return;
  const ctx=nucleoEquipmentBuildAlertTest();if(!ctx)return;const {id,scenario,st}=ctx;nucleoEquipmentRenderAlertTestPreview();
  const status=document.getElementById('eqAlertEmailTestStatus'),btn=document.getElementById('eqAlertRunBtn');if(status)status.textContent='Testando alerta e envio por e-mail...';if(btn)btn.disabled=true;
  const alertWouldFire=['overdue','today','warning','scheduled_today'].includes(st.key);
  if(!alertWouldFire){if(status)status.textContent='✓ Teste concluído: este cenário não gera alerta, então nenhum e-mail foi enviado.';if(btn)btn.disabled=false;return;}
  try{
    const res=await portalJsonp({acao:'portal_metrology_email_test',equipmentId:id,scenario:scenario},30000);
    if(res?.sucesso===false)throw new Error(res.erro||'Não foi possível executar o teste de e-mail.');
    if(status){
      if(res.enviado)status.textContent='✓ Alerta testado e e-mail de teste enviado para '+(res.email||'seu e-mail')+'.';
      else if(res.motivo==='email_disabled')status.textContent='✓ Alerta testado. O e-mail não foi enviado porque sua preferência de alertas por e-mail está desativada.';
      else if(res.motivo==='no_alert')status.textContent='✓ Teste concluído: este cenário não gera alerta real, então nenhum e-mail foi enviado.';
      else status.textContent='✓ Alerta testado. '+(res.mensagem||'Nenhum e-mail foi enviado.');
    }
  }catch(e){if(status)status.textContent='O alerta foi simulado, mas o teste de e-mail falhou: '+(e?.message||e)}finally{if(btn)btn.disabled=false}
}
function nucleoEquipmentTestAlert(id){nucleoEquipmentOpenAlertTester();setTimeout(()=>{const el=document.getElementById('eqAlertEquipment');if(el){el.value=id;nucleoEquipmentRenderAlertTestPreview()}},0)}

if(typeof window.nucleoRncTemplateEditorOpen!=='boolean')window.nucleoRncTemplateEditorOpen=false;
if(typeof window.nucleoProcessTemplateEditor!=='string')window.nucleoProcessTemplateEditor='';

function nucleoOpenProcessTemplateEditor(kind){
  window.nucleoProcessTemplateEditor=String(kind||'');
  window.nucleoRncTemplateEditorOpen=window.nucleoProcessTemplateEditor==='rnc';
  renderProcessTemplatesWorkspace();
  setTimeout(()=>document.getElementById('nucleoInlineProcessEditor')?.scrollIntoView({behavior:'smooth',block:'start'}),0);
}
function nucleoCloseProcessTemplateEditor(){
  window.nucleoProcessTemplateEditor='';
  window.nucleoRncTemplateEditorOpen=false;
  renderProcessTemplatesWorkspace();
}
function nucleoOpenSystemModelEditor(kind){
  if(!['ro','sac','pdca'].includes(kind))return;
  nucleoOpenProcessTemplateEditor(kind);
}
function nucleoOpenFreeDocumentEditorInline(id){
  if(!id)return;
  nucleoOpenProcessTemplateEditor('free:'+id);
}
function nucleoOpenRncTemplateEditor(){
  nucleoOpenProcessTemplateEditor('rnc');
}
function nucleoCloseRncTemplateEditor(){
  nucleoCloseProcessTemplateEditor();
}

function renderProcessTemplatesWorkspace(){
  if(!nucleoFeatureRequire('processes','templates'))return;
  const list=document.getElementById('adminModuleContent');if(!list)return;const t=getRncProcessTemplate();
  const active=String(window.nucleoProcessTemplateEditor||'');
  window.nucleoRncTemplateEditorOpen=active==='rnc';
  const base=`<div style="grid-column:1/-1"><button class="btn secondary" type="button" onclick="showAdminOperationalModule('processes')">← Voltar ao módulo</button><button class="btn primary" onclick="nucleoDriveOpen('templates')">Modelos de documentos solicitados</button>${processDocumentLibraryHtml()}`;
  if(!active){
    list.innerHTML=base+`</div>`;
    return;
  }
  if(['ro','sac','pdca'].includes(active)){
    list.innerHTML=base+`<div id="nucleoInlineProcessEditor" class="card" style="margin-top:14px;padding:0;overflow:hidden;min-height:620px;height:calc(100vh - 180px)"><div style="padding:20px">Carregando editor…</div></div></div>`;
    setTimeout(()=>nucleoEditRoModelVisual(active,true),0);
    return;
  }
  if(active.startsWith('free:')){
    const id=active.slice(5);
    list.innerHTML=base+`<div id="nucleoInlineProcessEditor" class="card" style="margin-top:14px;padding:0;overflow:hidden;min-height:620px;height:calc(100vh - 180px)"><div style="padding:20px">Carregando editor…</div></div></div>`;
    setTimeout(()=>nucleoOpenFreeDocumentEditor(id,true),0);
    return;
  }
  list.innerHTML=base+`
  <div class="card" style="margin-top:14px;padding:20px">
    <div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap"><div><div class="small" style="letter-spacing:.12em;color:#1455ff;font-weight:700">MODELO CONTROLADO</div><h3 style="margin:6px 0 4px">${escapeHtml(t.code)} · ${escapeHtml(t.name)}</h3><div class="small">A prévia mantém a estrutura do formulário padrão atual. Aqui você controla a identidade SETA e quais partes entram no documento, sem precisar editar o Excel.</div></div><div style="display:flex;gap:8px;align-items:center"><span class="pill">${t.status==='obsolete'?'Obsoleto':'Vigente'}</span><button class="btn secondary" type="button" onclick="nucleoCloseRncTemplateEditor()">Fechar editor</button></div></div>
    <div id="rncTemplateEditorSplit" style="display:grid;grid-template-columns:minmax(430px,.95fr) minmax(520px,1.35fr);gap:18px;margin-top:18px;align-items:start;height:calc(100vh - 185px);min-height:560px;overflow:hidden">
      <div id="rncTemplateControlsScroll" style="display:grid;gap:12px;overflow-y:auto;overflow-x:hidden;height:100%;padding-right:10px;align-content:start;scrollbar-gutter:stable">
        <label><span class="small">Código do formulário</span><input id="tplCode" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.code)}"></label>
        <label><span class="small">Nome</span><input id="tplName" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.name)}"></label>
        <label><span class="small">Revisão</span><input id="tplRevision" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.revision)}"></label>
        <label><span class="small">Título no documento</span><input id="tplTitle" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.title)}"></label>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px;display:grid;gap:9px"><b style="font-size:13px">Textos fixos do documento</b><div class="small">Estes textos fazem parte do modelo e podem ser alterados aqui.</div><label><span class="small">Título da resposta</span><input id="tplSupplierResponseTitle" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.supplierResponseTitle||'RESPOSTA DO FORNECEDOR')}"></label><label><span class="small">Orientação da resposta do fornecedor</span><textarea id="tplSupplierResponseNote" oninput="scheduleRncTemplatePreview()" style="min-height:70px">${escapeHtml(t.supplierResponseNote||'')}</textarea></label><label><span class="small">Texto do rodapé</span><textarea id="tplFooterText" oninput="scheduleRncTemplatePreview()" placeholder="Digite o conteúdo fixo que deve aparecer no rodapé" style="min-height:70px">${escapeHtml(t.footerText||'')}</textarea></label></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px;display:grid;gap:9px"><b style="font-size:13px">Páginas e padrões</b><div class="small">Separe a parte interna da resposta do fornecedor e reutilize cabeçalho/rodapé como padrão.</div><label style="display:flex;gap:8px;align-items:center"><input id="tplPageBreakSupplier" type="checkbox" style="width:auto" ${t.pageBreakBeforeSupplier!==false?'checked':''} onchange="refreshRncTemplatePreview()"> Iniciar a parte do fornecedor em uma nova página</label><label style="display:flex;gap:8px;align-items:center"><input id="tplRepeatHeader" type="checkbox" style="width:auto" ${t.repeatHeaderOnPages!==false?'checked':''} onchange="refreshRncTemplatePreview()"> Repetir cabeçalho em todas as páginas</label><label style="display:flex;gap:8px;align-items:center"><input id="tplRepeatFooter" type="checkbox" style="width:auto" ${t.repeatFooterOnPages!==false?'checked':''} onchange="refreshRncTemplatePreview()"> Repetir rodapé em todas as páginas</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn secondary" type="button" onclick="saveRncHeaderAsStandard(this)">Fixar cabeçalho como padrão</button><button class="btn secondary" type="button" onclick="saveRncFooterAsStandard(this)">Fixar rodapé como padrão</button><button class="btn secondary" type="button" onclick="applyRncHeaderStandard(this)">Aplicar cabeçalho padrão</button><button class="btn secondary" type="button" onclick="applyRncFooterStandard(this)">Aplicar rodapé padrão</button></div><div id="rncStandardFeedback" role="status" aria-live="polite" style="display:none;padding:9px 10px;border-radius:9px;font-size:12px;font-weight:700"></div><div><span class="small">Formato de envio ao fornecedor</span><div style="margin-top:5px;padding:9px 11px;border:1px solid #d8e0ea;border-radius:9px;background:#f8fafc">PDF fechado + documento editável (.docx)</div></div></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><b style="font-size:13px">Identidade SETA</b><div class="small" style="margin:3px 0 9px">Envie a logo que deve aparecer no cabeçalho do formulário e do PDF.</div>
          <div id="tplLogoCurrent" style="min-height:64px;border:1px dashed #cbd5e1;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:8px;background:#fff">${rncTemplateLogoHtml(t,true)}</div>
          <input id="tplLogoFile" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="margin-top:8px" onchange="handleRncTemplateLogoUpload(this)">
          <input id="tplLogoData" type="hidden" value="${escapeHtml(t.logoDataUrl||'')}">
          <div style="display:flex;gap:8px;margin-top:8px"><label style="flex:1"><span class="small">Texto alternativo</span><input id="tplLogoText" oninput="scheduleRncTemplatePreview()" value="${escapeHtml(t.logoText||'SETA')}"></label><label style="width:92px"><span class="small">Cor</span><input id="tplAccent" type="color" value="${escapeHtml(t.accent||'#1f4e78')}" style="height:42px;padding:4px"></label></div>
          <button class="btn secondary" type="button" style="margin-top:8px" onclick="removeRncTemplateLogo()">Remover logo enviada</button>
        </div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><b style="font-size:13px">Padrão visual de base</b><div class="small" style="margin:3px 0 8px">Escolha um dos padrões salvos para carregar suas proporções e identidade. Depois você ainda pode personalizar este documento.</div><select id="tplLayoutBase" onchange="if(this.value)applyProcessLayoutToRnc(this.value)"><option value="">Layout independente</option>${getProcessLayouts().filter(x=>x.status!=='obsolete').map(x=>`<option value="${x.id}" ${t.layoutId===x.id?'selected':''}>${escapeHtml(x.name)}</option>`).join('')}</select></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><b style="font-size:13px">Proporções do documento</b><div class="small" style="margin:3px 0 9px">Ajuste cabeçalho, linhas e texto. A prévia acompanha as alterações.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><label><span class="small">Logo / cabeçalho (%)</span><input id="tplLogoWidth" type="number" min="12" max="30" value="${Number(t.layout?.logoWidth)||19}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Código/revisão (%)</span><input id="tplMetaWidth" type="number" min="18" max="36" value="${Number(t.layout?.metaWidth)||25}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Altura cabeçalho (mm)</span><input id="tplHeaderHeight" type="number" min="9" max="24" value="${Number(t.layout?.headerHeight)||13}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Altura linhas (mm)</span><input id="tplRowHeight" type="number" min="5" max="14" value="${Number(t.layout?.rowHeight)||7}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Espessura linhas (px)</span><input id="tplBorderWidth" type="number" min="0.4" max="2" step="0.1" value="${Number(t.layout?.borderWidth)||0.65}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Texto (%)</span><input id="tplFontScale" type="number" min="80" max="125" step="5" value="${Number(t.layout?.fontScale)||100}" oninput="refreshRncTemplatePreview()"></label><label><span class="small">Altura das faixas (mm)</span><input id="tplSectionHeight" type="number" min="4" max="9" value="${Number(t.layout?.sectionHeight)||5}" oninput="refreshRncTemplatePreview()"></label></div><button class="btn secondary" type="button" style="margin-top:9px" onclick="compactRncTemplateLayout()">Proporções compactas</button></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><div><b style="font-size:13px">Grade do cabeçalho</b><div class="small" style="margin:3px 0 9px">Título, Área, Código, Revisão, Registro e Página ficam na mesma grade. Ajuste largura e altura como nos campos do documento; na folha, arraste as divisórias.</div></div><div id="tplHeaderLayoutList" style="display:grid;gap:8px">${renderRncHeaderLayoutEditor(t)}</div><input id="tplHeaderLayoutData" type="hidden" value="${escapeHtml(JSON.stringify(t.headerLayout||defaultRncHeaderLayout()))}"></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><b style="font-size:13px">Imagens fixas do layout</b><div class="small" style="margin:3px 0 9px">Para selo, marca, certificação ou outro elemento que deve aparecer em todas as RNCs.</div><div id="tplFixedImagesList">${renderRncFixedImagesEditor(t)}</div><input id="tplFixedImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onchange="addRncFixedImage(this)"><input id="tplFixedImagesData" type="hidden" value="${escapeHtml(JSON.stringify(t.fixedImages||[]))}"></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b style="font-size:13px">Campos de foto</b><div class="small">Espaços preenchidos com fotos de cada RNC.</div></div><button class="btn secondary" type="button" onclick="addRncPhotoField()">+ Campo de foto</button></div><div id="tplPhotoFieldsList" style="display:grid;gap:7px;margin-top:9px">${renderRncPhotoFieldsEditor(t)}</div><input id="tplPhotoFieldsData" type="hidden" value="${escapeHtml(JSON.stringify(t.photoFields||[]))}"></div>
        <div style="border:1px solid #e3e8f1;border-radius:12px;padding:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b style="font-size:13px">Editor completo dos campos</b><div class="small">Edite texto, sequência, largura e dado de origem. Use ↑ ↓ para reorganizar.</div></div><button class="btn secondary" type="button" onclick="addRncLayoutField()">+ Campo</button></div><div id="tplFieldLayoutList" style="display:grid;gap:7px;margin-top:9px">${renderRncFieldLayoutEditor(t)}</div><input id="tplFieldLayoutData" type="hidden" value="${escapeHtml(JSON.stringify(t.fieldLayout||defaultRncFieldLayout()))}"></div>
        <div><span class="small">Seções do padrão</span><div style="display:grid;gap:7px;margin-top:7px">${t.sections.map((x,i)=>`<label style="display:grid;grid-template-columns:auto minmax(0,1fr) 112px auto;align-items:center;gap:8px;border:1px solid #e3e8f1;border-radius:10px;padding:9px 10px"><input type="checkbox" id="tplSec${i}" ${x.enabled?'checked':''} style="width:auto" onchange="refreshRncTemplatePreview()"><input id="tplSecLabel${i}" value="${escapeHtml(x.label)}" oninput="scheduleRncTemplatePreview()" style="border:0;padding:2px;background:transparent;min-width:0"><select id="tplSecAlign${i}" onchange="refreshRncTemplatePreview()" title="Alinhamento do título da seção" style="padding:6px 7px"><option value="left" ${(x.align||'left')==='left'?'selected':''}>Esquerda</option><option value="center" ${x.align==='center'?'selected':''}>Centralizado</option><option value="right" ${x.align==='right'?'selected':''}>Direita</option></select><select id="tplSecOwner${i}" onchange="refreshRncTemplatePreview()" title="Quem preenche esta seção" style="padding:6px 7px"><option value="sgq" ${(x.owner||'sgq')==='sgq'?'selected':''}>Interno / SETA</option><option value="supplier" ${x.owner==='supplier'?'selected':''}>Fornecedor</option><option value="footer" ${x.owner==='footer'?'selected':''}>Rodapé</option></select></label>`).join('')}</div><div class="small" style="margin-top:6px">Você decide livremente se cada seção pertence à parte interna, à parte do fornecedor ou ao rodapé repetido.</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" type="button" onclick="saveRncProcessTemplateFromForm()">Salvar modelo</button><button class="btn secondary" type="button" onclick="resetRncProcessTemplate()">Restaurar padrão</button></div>
      </div>
      <div id="rncTemplatePreviewColumn" style="position:relative;align-self:start;height:100%;overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:12px"><div><b>Prévia ao vivo</b><div class="small">Clique nas células, arraste a divisória e edite a grade diretamente na folha.</div></div><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn secondary" type="button" onclick="changeRncPreviewZoom(-10)" title="Diminuir somente o documento">−</button><button id="rncPreviewZoomLabel" class="btn secondary" type="button" onclick="setRncPreviewZoom(100)" title="Voltar para 100% do ajuste">100%</button><button class="btn secondary" type="button" onclick="changeRncPreviewZoom(10)" title="Aumentar somente o documento">+</button><button class="btn secondary" type="button" onclick="setRncPreviewZoom('fit')" title="Ajustar a folha inteira à área disponível">Ajustar</button><button class="btn secondary" type="button" onclick="refreshRncTemplatePreview()">Atualizar</button></div></div><div id="rncGridToolbar"></div><div id="rncTemplatePreview" style="overflow:hidden;border-radius:14px;height:calc(100% - 88px)"></div></div>
    </div>
  </div></div>`;
  const editor=list.querySelector('.card[style*="margin-top:14px"]');
  if(!nucleoProcessShowRetired&&!getProcessTemplates().some(x=>x.kind==='RNC'&&x.status!=='obsolete')){editor?.remove();window.nucleoRncTemplateEditorOpen=false;return;}
  if(editor){editor.addEventListener('input',e=>{if(e.target.closest('#rncTemplatePreview'))return;if(e.target.matches('input,select,textarea'))scheduleRncTemplatePreview()});editor.addEventListener('change',e=>{if(e.target.closest('#rncTemplatePreview'))return;if(e.target.matches('input,select,textarea'))scheduleRncTemplatePreview()})}
  refreshRncTemplatePreview();
}

function editAdminOperationalRecord(id){
  const r=adminModuleRecord(id); if(!r)return;
  const key=r.module, m=ADMIN_OPERATIONAL_MODULES[key];
  if(key==='documents'&&!isAdmin()){
    if(!nucleoTestDocsOwnRequest(r))return;
    const host=document.getElementById('adminModuleContent');host.innerHTML=`<div style="grid-column:1/-1"><button class="btn secondary" onclick="showAdminOperationalModule('documents')">← Voltar</button><div class="card" style="padding:20px;margin-top:12px"><h3>${escapeHtml(r.title)}</h3><p>${escapeHtml(adminModuleStatusLabel(r.status))}</p><p>${escapeHtml(r.description||'')}</p><p>${escapeHtml(r.action||'')}</p>${r.status==='done'&&(r.testDeliveryId||r.generatedDocumentId)?`<button class="btn primary" onclick="nucleoTestDocsPreview('${r.testDeliveryId?'delivery':'requested'}','${escapeHtml(r.testDeliveryId||r.generatedDocumentId)}')">Consultar documento</button>`:''}</div></div>`;return;
  }
  if(!isAdmin()){
    const podeDocumento=key==='documents'&&normalizeAnswer(r.createdBy||'')===normalizeAnswer(getSession()?.name||'');
    const podeRnc=key==='nccapa'&&canOperateNcCapa();
    const podeEquipamento=key==='equipment'&&nucleoPersonFeatureCan('equipment','edit');
    if(!podeDocumento&&!podeRnc&&!podeEquipamento)return;
  }
  view('adminModuleView');
  const title=document.getElementById('adminModuleTitle'), sub=document.getElementById('adminModuleSubtitle'), list=document.getElementById('adminModuleContent'), eyebrow=document.getElementById('adminModuleEyebrow');
  if(title)title.textContent='Editar registro';
  if(sub)sub.textContent=m?.title||'Módulo ADM';
  list.innerHTML=`<div style="grid-column:1/-1">
    <button class="btn secondary" type="button" onclick="showAdminOperationalModule('${key}')">← Voltar ao módulo</button>
    <div class="card" style="margin-top:14px;padding:20px">
      <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${adminModuleFields(key)}</div>
      <div style="display:flex;justify-content:space-between;gap:8px;margin-top:16px">
        <button class="btn secondary" type="button" onclick="deleteAdminOperationalRecord('${escapeHtml(r.id)}')">Excluir</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${key==='nccapa'&&r.ncType==='supplier'?`<button class="btn secondary" type="button" onclick="printRncStandard('${escapeHtml(r.id)}')">Gerar PDF padrão</button>`:''}<button class="btn primary" type="button" onclick="saveAdminOperationalRecord('${key}','${escapeHtml(r.id)}')">Salvar alterações</button></div>
      </div>
    </div>
  </div>`;
  if(key==='processes'){document.getElementById('admModProcessUnit').value=explicitRecordUnit(r)||(getSession()?.role==='quality'?'filial':'matriz');document.getElementById('admModDocType').innerHTML=nucleoProcessTypeOptions(document.getElementById('admModProcessUnit').value,r.docType);nucleoProcessReportsPanel(r);}
  if(key==='equipment'){document.getElementById('admModEquipmentUnit').value=explicitRecordUnit(r)||(getSession()?.role==='quality'?'filial':'');nucleoEquipmentReportsPanel(r);}
  const set=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v||''};
  set('admModNcType',r.ncType||'internal');set('admModNcOrigin',r.ncOrigin||'direct');set('admModSupplier',r.supplier);set('admModRelatedRo',r.relatedRo);
  [['admModRncReporter','rncReporter'],['admModRncShift','rncShift'],['admModRncSupervisor','rncSupervisor'],['admModRncManager','rncManager'],['admModRncSector','sector'],['admModRncBlockArea','rncBlockArea'],['admModRncBlockStage','rncBlockStage'],['admModRncSummary','rncSummary'],['admModRncDetailedDescription','rncDetailedDescription'],['admModRncEffect','rncEffect']].forEach(([id,k])=>set(id,r[k]));
  renderRncBlockItems(legacyRncBlockItems(r));
  bindRncPhotoInputs(r.rncPhotos||{});
  set('admModTitle',r.title);set('admModCode',r.code);set('admModLocation',r.location);set('admModSector',r.sector);
  set('admModResponsible',r.responsible);set('admModEventDate',r.eventDate);set('admModDueDate',r.dueDate);set('admModStatus',r.status);
  set('admModEffectiveness',r.effectiveness);set('admModSeverity',r.severity);set('admModCapa',r.capa);
  set('admModDescription',r.description);set('admModAction',r.action);set('admModLink',r.link);
  set('admModProduct',r.product);set('admModOrder',r.order);set('admModInvoice',r.invoice);
  set('admModQuantity',r.quantity);set('admModLanguage',r.language);set('admModRecipient',r.recipient);
  set('admModRecipientEmail',r.recipientEmail);set('admModDocType',r.docType);set('admModRevision',r.revision);
  if(key==='equipment'){set('admModEquipmentType',r.equipmentType);set('admModSerialNumber',r.serialNumber);set('admModLastCalibration',r.lastCalibration);set('admModLastCalibrationCompany',r.lastCalibrationCompany);set('admModCalibrationInterval',r.calibrationIntervalMonths);set('admModAlertDays',r.alertDays??30);set('admModCalibrationRequired',r.calibrationRequired===false?'no':'yes');set('admModCalibrationScheduled',r.calibrationScheduled?'yes':'no');set('admModScheduledCalibrationDate',r.scheduledCalibrationDate);set('admModScheduledCalibrationCompany',r.scheduledCalibrationCompany);set('admModScheduledCalibrationNotes',r.scheduledCalibrationNotes);setTimeout(nucleoEquipmentToggleScheduleFields,0);}
  if(key==='nccapa'){
    updateNcCapaFormType();
    activateNcCapaForm();
    setTimeout(activateNcCapaForm,0);
  }
  if(key==='documents'&&isAdmin()){
    const u=document.getElementById('ndRequestUnit');if(u){u.value=r.unit;u.disabled=true;document.getElementById('admModCode').innerHTML=documentTypeOptions(r.unit,r.code);}
    const buttons=list.querySelector('.card');if(buttons){const area=document.createElement('div');area.style.marginTop='14px';area.innerHTML=`<button class="btn primary" onclick="nucleoTestDocsOpenRequest('${escapeHtml(r.id)}')">Preparar / anexar documento</button> ${r.generatedDocumentId?`<button class="btn secondary" onclick="nucleoTestDocsPreview('requested','${escapeHtml(r.generatedDocumentId)}')">Consultar arquivo</button>`:''}`;buttons.append(area);}const del=list.querySelector('button[onclick^="deleteAdminOperationalRecord"]');if(del)del.remove();if(r.status==='done'){list.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=true);list.querySelector('button[onclick^="saveAdminOperationalRecord"]')?.remove();buttons?.querySelector('button[onclick^="nucleoTestDocsOpenRequest"]')?.remove();}if(r.testDeliveryId&&buttons){const b=document.createElement('button');b.className='btn secondary';b.textContent='Consultar documento entregue';b.onclick=()=>nucleoTestDocsPreview('delivery',r.testDeliveryId);buttons.append(b);}
  }
  if(key==='documents'&&!isAdmin()){
    const st=document.getElementById('admModStatus');if(st)st.disabled=true;
    const resp=document.getElementById('admModResponsible');if(resp)resp.disabled=true;
    const link=document.getElementById('admModLink');if(link)link.disabled=true;
  }
}

const ndOriginalAdminFields=adminModuleFields;
adminModuleFields=function(key){let html=ndOriginalAdminFields(key);if(key==='documents'){const unit=getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz';html='<label>Unidade da solicitação<select id="ndRequestUnit" onchange="document.getElementById(\'admModCode\').innerHTML=documentTypeOptions(this.value)" '+(getSession()?.role==='quality'?'disabled':'')+'><option value="matriz" '+(unit==='matriz'?'selected':'')+'>SETA SC — Matriz</option><option value="filial" '+(unit==='filial'?'selected':'')+'>SETA ES — Unidade Linhares</option></select></label>'+html;}return html;};

async function nucleoEquipmentReportsPanel(record){
 const list=document.getElementById('adminModuleContent'),box=document.createElement('div');box.className='card';box.style.cssText='padding:20px;margin-top:16px;grid-column:1/-1';box.id='equipmentReportsPanel';
 box.innerHTML='<h3>Laudos do equipamento</h3><label>Tipo / descrição do laudo<input id="equipmentReportTitle" maxlength="160" placeholder="Ex.: Laudo de calibração"></label><div class="grid"><label>Emissão<input type="date" id="equipmentReportIssued"></label><label>Validade (opcional)<input type="date" id="equipmentReportExpires"></label></div><label>Arquivo PDF<input id="equipmentReportFile" type="file" accept="application/pdf"></label><button class="btn primary" onclick="nucleoEquipmentUploadReport(this,\''+escapeHtml(record.id)+'\')">Anexar laudo</button><p id="equipmentReportStatus" role="status"></p><button class="btn secondary" onclick="nucleoEquipmentResetAttempt(\''+escapeHtml(record.id)+'\')">Descartar tentativa pendente</button><div id="equipmentReportsList">Consultando laudos…</div>';list.appendChild(box);
 if(!explicitRecordUnit(record)){document.getElementById('equipmentReportsList').textContent='Selecione a Unidade no cadastro acima, clique em Salvar alterações e reabra o equipamento para anexar os laudos.';return;}
 try{const r=await portalJsonp({acao:'nucleo_drive_equipment_reports',unit:explicitRecordUnit(record),equipmentId:record.id},60000);if(!r?.sucesso){if(/desconhecid/i.test(r?.erro||''))throw Error(await nucleoEquipmentDeploymentMessage());throw Error(r?.erro||'Consulta não concluída.');}if(!box.isConnected)return;nucleoEquipmentRenderReports(record,r.reports||[]);}catch(e){if(box.isConnected)document.getElementById('equipmentReportsList').textContent=e.message;}
}
function nucleoEquipmentRenderReports(record,reports){
 const host=document.getElementById('equipmentReportsList');if(!host)return;
 host.innerHTML=reports.slice().reverse().map(p=>'<div class="card" style="padding:12px;margin:10px 0"><b>'+escapeHtml(p.title||p.fileName)+'</b><p class="small">'+escapeHtml(p.fileName)+(p.issued?' · Emissão: '+escapeHtml(p.issued):'')+(p.expires?' · Validade: '+escapeHtml(p.expires):'')+'</p><button class="btn secondary" onclick="nucleoEquipmentViewReport(\''+escapeHtml(record.id)+'\',\''+escapeHtml(p.id)+'\')">Abrir / baixar PDF</button><button class="btn secondary" style="margin-left:8px;color:#b42318" onclick="nucleoEquipmentDeleteReport(this,\''+escapeHtml(record.id)+'\',\''+escapeHtml(p.id)+'\')">Excluir laudo</button></div>').join('')||'<p class="small">Nenhum laudo anexado.</p>';
}
async function nucleoEquipmentUploadReport(button,id){
 if(!nucleoFeatureRequire('equipment','edit'))return;const status=document.getElementById('equipmentReportStatus');button.disabled=true;
 try{const record=adminModuleRecord(id);if(!explicitRecordUnit(record))throw Error('Selecione a Unidade no cadastro acima e salve as alterações antes de anexar o laudo.');const file=document.getElementById('equipmentReportFile').files[0];if(!file&&!localStorage.getItem(nucleoEquipmentPendingKey(record)))throw Error('Selecione o PDF do laudo.');if(file&&file.size>8*1024*1024)throw Error('Selecione um PDF de até 8 MB.');status.textContent='Salvando laudo no Drive e vinculando ao equipamento…';await nucleoDriveLoad();
 const r=await nucleoEquipmentReportMutation({unit:explicitRecordUnit(record),equipmentId:id,fileData:file?await fileToBase64(file):'',fileName:file?.name||'',title:document.getElementById('equipmentReportTitle').value.trim(),issued:document.getElementById('equipmentReportIssued').value,expires:document.getElementById('equipmentReportExpires').value});
 nucleoEquipmentRenderReports(record,r.reports||[]);try{await syncPortalBackend(false);}catch(_){}document.getElementById('equipmentReportFile').value='';status.textContent='Laudo anexado e confirmado na base central.';
 }catch(e){status.textContent=e.message;}finally{button.disabled=false;}
}
async function nucleoEquipmentViewReport(id,reportId){
 try{const record=adminModuleRecord(id),r=await portalJsonp({acao:'nucleo_drive_equipment_read',unit:explicitRecordUnit(record),equipmentId:id,reportId},90000);if(!r?.sucesso)throw Error(r?.erro||'Laudo indisponível.');const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0))],{type:'application/pdf'}));const dialog=document.createElement('dialog');dialog.style.cssText='width:90vw;border:0;border-radius:12px';dialog.innerHTML='<h3>'+escapeHtml(r.fileName)+'</h3><a class="btn secondary" download="'+escapeHtml(r.fileName)+'" href="'+url+'">Baixar PDF</a> <button class="btn secondary">Fechar</button><iframe title="Laudo" src="'+url+'" style="width:100%;height:70vh"></iframe>';document.body.appendChild(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>{URL.revokeObjectURL(url);dialog.remove();};dialog.showModal();}catch(e){alert(e.message);}
}

function nucleoEquipmentPendingKey(record){return 'nucleo-equipment-upload:'+String(getSession()?.personId||getSession()?.email||getSession()?.name)+':'+record.id;}
async function nucleoEquipmentReportMutation(params){
 const record=adminModuleRecord(params.equipmentId),key=nucleoEquipmentPendingKey(record),prior=localStorage.getItem(key);let pending=prior?JSON.parse(prior):null;
 const ready=await portalJsonp({acao:'nucleo_drive_equipment_reports',equipmentId:params.equipmentId,unit:params.unit},30000);if(!ready?.sucesso)throw Error(/desconhecid/i.test(ready?.erro||'')?await nucleoEquipmentDeploymentMessage():ready?.erro||'Não foi possível consultar os laudos.');if(pending&&(ready.reports||[]).some(r=>r.id===pending.id)){localStorage.removeItem(key);return ready;}
 if(!pending){pending={id:'EQ-'+Date.now()+'-'+Math.random().toString(36).slice(2),at:Date.now()};localStorage.setItem(key,JSON.stringify(pending));if(!portalPostForm({acao:'nucleo_drive_equipment_upload',eventoId:pending.id,...params})){localStorage.removeItem(key);throw Error('Não foi possível enviar o laudo.');}}
 const status=document.getElementById('equipmentReportStatus');
 for(let attempt=0;attempt<6;attempt++){
  status.textContent=prior?'Conferindo o envio anterior, sem reenviar o arquivo…':'Aguardando confirmação do laudo na base central…';
  await new Promise(r=>setTimeout(r,2000));let result;
  try{result=await portalJsonp({acao:'nucleo_drive_status',eventoId:pending.id},15000);}catch(e){if(/sess[aã]o|acesso|permiss/i.test(e.message))throw e;}
  if(result&&!result.pending){if(!result.sucesso){localStorage.removeItem(key);throw Error(result.erro||'O envio não foi concluído.');}localStorage.removeItem(key);return result;}
  // The equipment record remains authoritative even if the callback cache expires.
  if(attempt===2||attempt===5){try{const check=await portalJsonp({acao:'nucleo_drive_equipment_reports',equipmentId:params.equipmentId,unit:params.unit},20000);if(check?.sucesso&&(check.reports||[]).some(p=>p.id===pending.id)){localStorage.removeItem(key);return check;}}catch(e){if(/sess[aã]o|acesso|permiss/i.test(e.message))throw e;}}
 }
 throw Error('A confirmação ainda não chegou. Clique em Anexar laudo para conferir novamente o mesmo envio; o arquivo não será reenviado.');
}

async function nucleoEquipmentResetAttempt(id){
 const record=adminModuleRecord(id),status=document.getElementById('equipmentReportStatus');
 try{const r=await portalJsonp({acao:'nucleo_drive_equipment_reports',unit:explicitRecordUnit(record),equipmentId:id},30000);if(!r?.sucesso)throw Error(r?.erro||'Confira a implantação do Apps Script.');nucleoEquipmentRenderReports(record,r.reports||[]);
 if(!confirm('Confira a lista de laudos acima. Deseja descartar apenas a tentativa pendente deste navegador? Nenhum laudo salvo será removido.'))return;
 localStorage.removeItem(nucleoEquipmentPendingKey(record));status.textContent='Tentativa pendente descartada. Se o laudo ainda não aparece na lista, selecione o PDF e clique em Anexar laudo.';
 }catch(e){status.textContent=e.message;}
}

async function nucleoEquipmentDeploymentMessage(){
 let version='sem identificação (versão anterior)';try{const r=await portalJsonp({acao:'portal_public_config'},20000);version=r.backendRevision||version;}catch(_){}
 return 'O endereço conectado ao Núcleo não reconhece os laudos. Versão recebida: '+version+'. No Apps Script, execute verificarImplantacaoLaudos e confira a URL registrada. A versão esperada é laudos-avatar-20261007-v2.';
}

async function nucleoEquipmentDeleteReport(button,id,reportId){
 if(!nucleoFeatureRequire('equipment','edit'))return;
 if(!confirm('Excluir este laudo? O vínculo será removido do equipamento e o PDF irá para a lixeira do Drive.'))return;
 const record=adminModuleRecord(id),status=document.getElementById('equipmentReportStatus');button.disabled=true;
 try{
  status.textContent='Excluindo laudo e aguardando confirmação…';
  const result=await portalJsonp({acao:'nucleo_drive_equipment_delete',equipmentId:id,unit:explicitRecordUnit(record),reportId,eventoId:'EQ-DEL-'+Date.now()+'-'+Math.random().toString(36).slice(2)},60000);
  if(!result?.sucesso)throw Error(result?.erro||'A exclusão não foi confirmada.');
  nucleoEquipmentRenderReports(record,result.reports||[]);status.textContent='Laudo excluído.';
  try{await syncPortalBackend(false)}catch(_){}
 }catch(e){status.textContent='Não foi possível confirmar a exclusão: '+e.message;button.disabled=false;}
}

// Anexos de Gestão de processos.
async function nucleoProcessReportsPanel(record){
 const list=document.getElementById('adminModuleContent'),box=document.createElement('div');box.className='card';box.style.cssText='padding:20px;margin-top:16px;grid-column:1/-1';box.id='processAttachmentsPanel';
 box.innerHTML='<h3>Documentos anexados</h3><label>Descrição do documento<input id="processAttachmentTitle" maxlength="160" placeholder="Ex.: Procedimento vigente — revisão 03"></label><label>Arquivo PDF ou Word (.docx)<input id="processAttachmentFile" type="file" accept=".pdf,.docx"></label><button class="btn primary" onclick="nucleoProcessUploadReport(this,\''+escapeHtml(record.id)+'\')">Anexar documento</button><p id="processAttachmentStatus" role="status"></p><button class="btn secondary" onclick="nucleoProcessResetAttempt(\''+escapeHtml(record.id)+'\')">Descartar tentativa pendente</button><div id="processAttachmentsList">Consultando documentos…</div>';list.appendChild(box);
 if(!explicitRecordUnit(record)){document.getElementById('processAttachmentsList').textContent='Selecione a Unidade no cadastro acima, clique em Salvar alterações e reabra o registro para anexar os documentos.';return;}
 try{const r=await portalJsonp({acao:'nucleo_drive_process_reports',unit:explicitRecordUnit(record),processId:record.id},60000);if(!r?.sucesso){if(/desconhecid/i.test(r?.erro||''))throw Error(await nucleoProcessDeploymentMessage());throw Error(r?.erro||'Consulta não concluída.');}if(!box.isConnected)return;nucleoProcessRenderReports(record,r.reports||[]);}catch(e){if(box.isConnected)document.getElementById('processAttachmentsList').textContent=e.message;}
}
function nucleoProcessRenderReports(record,reports){
 record.processAttachments=reports;const records=getAdminModuleRecords(),own=records.find(x=>x.id===record.id);if(own){own.processAttachments=reports;saveAdminModuleRecords(records);}
 const host=document.getElementById('processAttachmentsList');if(!host)return;
 host.innerHTML=reports.slice().reverse().map(p=>'<div class="card" style="padding:12px;margin:10px 0"><b>'+escapeHtml(p.title||p.fileName)+'</b><p class="small">'+escapeHtml(p.fileName)+(p.revision?' · Revisão: '+escapeHtml(p.revision):'')+'</p><button class="btn secondary" onclick="nucleoProcessViewReport(\''+escapeHtml(record.id)+'\',\''+escapeHtml(p.id)+'\')">Abrir / baixar documento</button><button class="btn secondary" style="margin-left:8px;color:#b42318" onclick="nucleoProcessDeleteReport(this,\''+escapeHtml(record.id)+'\',\''+escapeHtml(p.id)+'\')">Excluir documento</button></div>').join('')||'<p class="small">Nenhum documento anexado.</p>';
}
async function nucleoProcessUploadReport(button,id){
 if(!nucleoFeatureRequire('processes','edit'))return;const status=document.getElementById('processAttachmentStatus');button.disabled=true;
 try{const record=adminModuleRecord(id);if(!explicitRecordUnit(record))throw Error('Selecione a Unidade no cadastro acima e salve as alterações antes de anexar o documento.');const file=document.getElementById('processAttachmentFile').files[0];if(!file&&!localStorage.getItem(nucleoProcessPendingKey(record)))throw Error('Selecione o documento PDF ou Word (.docx).');if(file&&file.size>8*1024*1024)throw Error('Selecione um PDF ou Word (.docx) de até 8 MB.');status.textContent='Salvando documento no Drive e vinculando ao registro…';await nucleoDriveLoad();
 const r=await nucleoProcessReportMutation({unit:explicitRecordUnit(record),processId:id,fileData:file?await fileToBase64(file):'',fileName:file?.name||'',title:document.getElementById('processAttachmentTitle').value.trim(),mimeType:file?.type||''});
 nucleoProcessRenderReports(record,r.reports||[]);try{await syncPortalBackend(false);}catch(_){}document.getElementById('processAttachmentFile').value='';status.textContent='Documento anexado e confirmado na base central.';
 }catch(e){status.textContent=e.message;}finally{button.disabled=false;}
}
async function nucleoProcessViewReport(id,reportId){
 try{const record=adminModuleRecord(id),r=await portalJsonp({acao:'nucleo_drive_process_read',unit:explicitRecordUnit(record),processId:id,reportId},90000);if(!r?.sucesso)throw Error(r?.erro||'Documento indisponível.');const isPdf=r.mimeType==='application/pdf',url=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0))],{type:r.mimeType||'application/octet-stream'}));const dialog=document.createElement('dialog');dialog.style.cssText='width:90vw;border:0;border-radius:12px';dialog.innerHTML='<h3>'+escapeHtml(r.fileName)+'</h3><a class="btn secondary" download="'+escapeHtml(r.fileName)+'" href="'+url+'">Baixar documento</a> <button class="btn secondary">Fechar</button>'+(isPdf?'<iframe title="Documento" src="'+url+'" style="width:100%;height:70vh"></iframe>':'<p>Baixe o arquivo Word para abrir e editar.</p>')+'';document.body.appendChild(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>{URL.revokeObjectURL(url);dialog.remove();};dialog.showModal();}catch(e){alert(e.message);}
}

function nucleoProcessPendingKey(record){return 'nucleo-process-upload:'+String(getSession()?.personId||getSession()?.email||getSession()?.name)+':'+record.id;}
async function nucleoProcessReportMutation(params){
 const record=adminModuleRecord(params.processId),key=nucleoProcessPendingKey(record),prior=localStorage.getItem(key);let pending=prior?JSON.parse(prior):null;
 const ready=await portalJsonp({acao:'nucleo_drive_process_reports',processId:params.processId,unit:params.unit},30000);if(!ready?.sucesso)throw Error(/desconhecid/i.test(ready?.erro||'')?await nucleoProcessDeploymentMessage():ready?.erro||'Não foi possível consultar os documentos.');if(pending&&(ready.reports||[]).some(r=>r.id===pending.id)){localStorage.removeItem(key);return ready;}
 if(!pending){pending={id:'PROC-'+Date.now()+'-'+Math.random().toString(36).slice(2),at:Date.now()};localStorage.setItem(key,JSON.stringify(pending));if(!portalPostForm({acao:'nucleo_drive_process_upload',eventoId:pending.id,...params})){localStorage.removeItem(key);throw Error('Não foi possível enviar o documento.');}}
 const status=document.getElementById('processAttachmentStatus');
 for(let attempt=0;attempt<6;attempt++){
  status.textContent=prior?'Conferindo o envio anterior, sem reenviar o arquivo…':'Aguardando confirmação do documento na base central…';
  await new Promise(r=>setTimeout(r,2000));let result;
  try{result=await portalJsonp({acao:'nucleo_drive_status',eventoId:pending.id},15000);}catch(e){if(/sess[aã]o|acesso|permiss/i.test(e.message))throw e;}
  if(result&&!result.pending){if(!result.sucesso){localStorage.removeItem(key);throw Error(result.erro||'O envio não foi concluído.');}localStorage.removeItem(key);return result;}
  // The process record remains authoritative even if the callback cache expires.
  if(attempt===2||attempt===5){try{const check=await portalJsonp({acao:'nucleo_drive_process_reports',processId:params.processId,unit:params.unit},20000);if(check?.sucesso&&(check.reports||[]).some(p=>p.id===pending.id)){localStorage.removeItem(key);return check;}}catch(e){if(/sess[aã]o|acesso|permiss/i.test(e.message))throw e;}}
 }
 throw Error('A confirmação ainda não chegou. Clique em Anexar documento para conferir novamente o mesmo envio; o arquivo não será reenviado.');
}

async function nucleoProcessResetAttempt(id){
 const record=adminModuleRecord(id),status=document.getElementById('processAttachmentStatus');
 try{const r=await portalJsonp({acao:'nucleo_drive_process_reports',unit:explicitRecordUnit(record),processId:id},30000);if(!r?.sucesso)throw Error(r?.erro||'Confira a implantação do Apps Script.');nucleoProcessRenderReports(record,r.reports||[]);
 if(!confirm('Confira a lista de documentos acima. Deseja descartar apenas a tentativa pendente deste navegador? Nenhum documento salvo será removido.'))return;
 localStorage.removeItem(nucleoProcessPendingKey(record));status.textContent='Tentativa pendente descartada. Se o documento ainda não aparece na lista, selecione o PDF e clique em Anexar documento.';
 }catch(e){status.textContent=e.message;}
}

async function nucleoProcessDeploymentMessage(){return 'A implantação atual do Apps Script ainda não reconhece os anexos de Gestão de processos. Atualize o código e publique uma nova versão da implantação existente.';}

async function nucleoProcessDeleteReport(button,id,reportId){
 if(!nucleoFeatureRequire('processes','edit'))return;
 if(!confirm('Excluir este documento? O vínculo será removido do registro e o PDF irá para a lixeira do Drive.'))return;
 const record=adminModuleRecord(id),status=document.getElementById('processAttachmentStatus');button.disabled=true;
 try{
  status.textContent='Excluindo documento e aguardando confirmação…';
  const result=await portalJsonp({acao:'nucleo_drive_process_delete',processId:id,unit:explicitRecordUnit(record),reportId,eventoId:'PROC-DEL-'+Date.now()+'-'+Math.random().toString(36).slice(2)},60000);
  if(!result?.sucesso)throw Error(result?.erro||'A exclusão não foi confirmada.');
  nucleoProcessRenderReports(record,result.reports||[]);status.textContent='Documento excluído.';
  try{await syncPortalBackend(false)}catch(_){}
 }catch(e){status.textContent='Não foi possível confirmar a exclusão: '+e.message;button.disabled=false;}
}


function nucleoEditProcessLayout(id){
 if(!nucleoFeatureRequire('processes','templates'))return;
 const all=getProcessLayouts(),original=all.find(x=>x.id===id);if(!original)return;
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(600px,94vw);max-height:85vh;overflow:auto';
 const fields=['logoWidth','metaWidth','headerHeight','rowHeight','borderWidth','fontScale','sectionHeight'];
 const labels=['Largura da logo (%)','Largura do código/revisão (%)','Altura do cabeçalho (mm)','Altura das linhas (mm)','Espessura das bordas','Tamanho do texto (%)','Altura das seções (mm)'];
 dialog.innerHTML='<h3>Editar padrão</h3><label>Nome<input id="pmLayoutName" value="'+escapeHtml(original.name)+'"></label><label>Tipo<input id="pmLayoutType" value="'+escapeHtml(original.type||'')+'"></label>'+fields.map((k,i)=>'<label>'+labels[i]+'<input type="number" min="0.1" max="150" step="0.1" data-layout-key="'+k+'" value="'+Number(original.layout?.[k]||1)+'"></label>').join('')+'<p role="status"></p><button class="btn primary">Salvar</button> <button class="btn secondary">Cancelar</button>';
 dialog.querySelector('.secondary').onclick=()=>dialog.close();dialog.querySelector('.primary').onclick=async()=>{const status=dialog.querySelector('[role="status"]');try{const layout={...original.layout};dialog.querySelectorAll('[data-layout-key]').forEach(el=>{const v=Number(el.value);if(!Number.isFinite(v)||v<=0||v>150)throw Error('Confira as proporções.');layout[el.dataset.layoutKey]=v});const name=dialog.querySelector('#pmLayoutName').value.trim();if(!name)throw Error('Informe o nome.');const updated={...original,name,type:dialog.querySelector('#pmLayoutType').value.trim(),layout,updatedAt:new Date().toISOString()},items=all.map(x=>x.id===id?updated:x);await portalBackendSaveConfirmedPost('shared_state','process_layouts',{items,updatedAt:updated.updatedAt});safeStorageSet(PROCESS_LAYOUT_KEY,JSON.stringify(items));dialog.close();renderProcessTemplatesWorkspace();}catch(e){status.textContent=e.message;}};
 dialog.onclose=()=>dialog.remove();document.body.appendChild(dialog);dialog.showModal();
}
// Editor de folha para os modelos livres. Não modifica o fluxo dos modelos operacionais.
function nucleoOpenFreeDocumentEditor(id,inlineRender=false){
 if(!nucleoFeatureRequire('processes','templates'))return;
 if(!inlineRender){nucleoOpenFreeDocumentEditorInline(id);return;}
 const original=getProcessTemplates().find(x=>x.id===id);if(!original)return;
 const model=JSON.parse(JSON.stringify(original));
 model.freeLayout={...{page:'A4',orientation:'portrait',margin:14,fontSize:11,border:'#334155',text:'#172033',background:'#ffffff'},...(model.freeLayout||{})};
 let seq=0,selectedId='';const uid=()=>`fg_${Date.now().toString(36)}_${++seq}_${Math.random().toString(36).slice(2,5)}`,num=(v,a,b,d)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):d)),clr=(x,d)=>/^#[0-9a-f]{6}$/i.test(String(x||''))?x:d;
 const mk=(over={})=>({id:uid(),type:'text',text:'',width:100,height:10,rowSpan:1,align:'left',verticalAlign:'middle',bold:false,italic:false,fontSize:model.freeLayout.fontSize||11,background:'#ffffff',textColor:model.freeLayout.text||'#172033',borderColor:model.freeLayout.border||'#334155',borderWidth:.5,dataUrl:'',imageFileId:'',imageFit:'contain',...over});
 const row=(cells=[mk()])=>({id:uid(),cells});
 model.freeGrid=Array.isArray(model.freeGrid)&&model.freeGrid.length?model.freeGrid.map(r=>({id:r.id||uid(),cells:(r.cells||[]).map(c=>mk({...c,id:c.id||uid(),rowSpan:num(c.rowSpan,1,20,1),fontSize:num(c.fontSize,6,28,model.freeLayout.fontSize||11),borderWidth:num(c.borderWidth,0,4,.5),textColor:clr(c.textColor,model.freeLayout.text||'#172033'),borderColor:clr(c.borderColor,model.freeLayout.border||'#334155')}))})):[row([mk({text:model.title||model.name||'DOCUMENTO',bold:true,align:'center',fontSize:16})]),row([mk()])];
 selectedId=model.freeGrid[0]?.cells[0]?.id||'';
 const dlg=document.getElementById('nucleoInlineProcessEditor');if(!dlg)return;dlg.style.cssText='margin-top:14px;padding:0;overflow:hidden;border:1px solid #cbd5e1;border-radius:14px;min-height:620px;height:calc(100vh - 180px)';
 dlg.close=()=>nucleoCloseProcessTemplateEditor();
 dlg.innerHTML=`<div style="height:100%;display:flex;flex-direction:column"><header style="display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 16px;border-bottom:1px solid #dbe2ea"><div><b>Editor universal · ${escapeHtml(model.name||'Documento')}</b><div class="small">Edição livre de folha, células, imagens, bordas e conteúdo.</div></div><div style="display:flex;gap:7px"><button class="btn secondary" data-act="print">Imprimir / PDF</button><button class="btn primary" data-act="save">Salvar modelo</button><button class="btn secondary" data-act="close">Fechar</button></div></header><div style="display:grid;grid-template-columns:370px minmax(0,1fr);min-height:0;flex:1"><aside style="padding:12px;overflow:auto;border-right:1px solid #e2e8f0"><label>Nome<input data-setting="name"></label><label>Título da folha<input data-setting="title"></label><label>Código<input data-setting="code"></label><label>Revisão<input data-setting="revision"></label><label>Rodapé<textarea data-setting="footerText" rows="2"></textarea></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px"><label>Orientação<select data-layout="orientation"><option value="portrait">Retrato</option><option value="landscape">Paisagem</option></select></label><label>Margem (mm)<input data-layout="margin" type="number" min="5" max="35"></label><label>Fonte base<input data-layout="fontSize" type="number" min="7" max="24"></label><label>Cor do texto<input data-layout="text" type="color"></label><label>Cor da borda<input data-layout="border" type="color"></label><label>Fundo da folha<input data-layout="background" type="color"></label></div><hr><div id="fgToolbar"></div><input data-image type="file" accept="image/png,image/jpeg,image/webp" hidden><p data-status class="small">Clique em uma célula da folha para editar.</p></aside><main style="background:#e9edf2;overflow:auto;padding:20px"><div data-page style="margin:auto;background:#fff;box-shadow:0 7px 28px #15223925;box-sizing:border-box"></div></main></div></div>`;
 const $=q=>dlg.querySelector(q),status=$('[data-status]');
 ['name','title','code','revision','footerText'].forEach(k=>{const el=$(`[data-setting="${k}"]`);el.value=model[k]||'';el.oninput=()=>{model[k]=el.value;drawPaper();}});
 ['orientation','margin','fontSize','text','border','background'].forEach(k=>{const el=$(`[data-layout="${k}"]`);if(!el)return;el.value=model.freeLayout[k]??(k==='orientation'?'portrait':'');el.oninput=()=>{model.freeLayout[k]=el.type==='number'?Number(el.value):el.value;drawPaper();};el.onchange=el.oninput;});
 function locate(){for(let ri=0;ri<model.freeGrid.length;ri++){const ci=model.freeGrid[ri].cells.findIndex(c=>c.id===selectedId);if(ci>=0)return{grid:model.freeGrid,row:model.freeGrid[ri],cell:model.freeGrid[ri].cells[ci],ri,ci}}return null;}
 function bounds(r,c){const total=r.cells.reduce((s,x)=>s+(Number(x.width)||50),0)||100;let cur=0;for(const x of r.cells){const w=(Number(x.width)||50)/total*100;if(x===c)return[cur,cur+w];cur+=w}return[0,100];}
 function mergeV(dir){const s=locate();if(!s)return;const span=Math.max(1,Number(s.cell.rowSpan)||1),ti=dir<0?s.ri-1:s.ri+span;if(ti<0||ti>=model.freeGrid.length)return alert('Não há linha nessa direção.');const target=model.freeGrid[ti],[l,r]=bounds(s.row,s.cell);let best=null,bo=0;for(const c of target.cells){const [tl,tr]=bounds(target,c),ov=Math.max(0,Math.min(r,tr)-Math.max(l,tl));if(ov>bo){bo=ov;best=c}}if(!best||bo<Math.max(2,(r-l)*.3))return alert('Não encontrei uma célula alinhada nessa direção.');if(!confirm('Mesclar verticalmente? O conteúdo da outra célula será removido.'))return;target.cells.splice(target.cells.indexOf(best),1);s.cell.rowSpan=span+Math.max(1,Number(best.rowSpan)||1);if(dir<0){s.row.cells.splice(s.ci,1);if(!s.row.cells.length)model.freeGrid.splice(model.freeGrid.indexOf(s.row),1);(model.freeGrid[ti]||target).cells.push(s.cell)}else if(!target.cells.length)model.freeGrid.splice(ti,1);draw();}
 function moveFreeCellVertical(dir){const s=locate();if(!s)return;const ti=s.ri+dir;if(ti<0||ti>=model.freeGrid.length)return alert(dir<0?'Não há linha acima.':'Não há linha abaixo.');const target=model.freeGrid[ti];if(!target?.cells?.length)return;const [l,r]=bounds(s.row,s.cell),mid=(l+r)/2;let bestIndex=0,bestScore=Infinity;for(let i=0;i<target.cells.length;i++){const [tl,tr]=bounds(target,target.cells[i]),tm=(tl+tr)/2,overlap=Math.max(0,Math.min(r,tr)-Math.max(l,tl));const score=overlap>0?-overlap:Math.abs(tm-mid);if(score<bestScore){bestScore=score;bestIndex=i}}const other=target.cells[bestIndex];target.cells[bestIndex]=s.cell;s.row.cells[s.ci]=other;selectedId=s.cell.id;}
 function action(op){const s=locate();if(op==='addrow'){const r=row([mk()]);model.freeGrid.push(r);selectedId=r.cells[0].id;}else if(op==='addcell'){if(s){const c=mk({width:Math.max(10,(Number(s.cell.width)||50)/2)});s.cell.width=c.width;s.row.cells.splice(s.ci+1,0,c);selectedId=c.id}else{const r=row([mk()]);model.freeGrid.push(r);selectedId=r.cells[0].id}}else if(!s)return;else if(op==='left'&&s.ci>0)[s.row.cells[s.ci-1],s.row.cells[s.ci]]=[s.row.cells[s.ci],s.row.cells[s.ci-1]];else if(op==='right'&&s.ci<s.row.cells.length-1)[s.row.cells[s.ci],s.row.cells[s.ci+1]]=[s.row.cells[s.ci+1],s.row.cells[s.ci]];else if(op==='cellup')moveFreeCellVertical(-1);else if(op==='celldown')moveFreeCellVertical(1);else if(op==='rowup'&&s.ri>0)[model.freeGrid[s.ri-1],model.freeGrid[s.ri]]=[model.freeGrid[s.ri],model.freeGrid[s.ri-1]];else if(op==='rowdown'&&s.ri<model.freeGrid.length-1)[model.freeGrid[s.ri],model.freeGrid[s.ri+1]]=[model.freeGrid[s.ri+1],model.freeGrid[s.ri]];else if(op==='merge'){if(s.ci>=s.row.cells.length-1)return alert('Não há célula à direita.');const o=s.row.cells[s.ci+1];s.cell.width=Math.min(100,(Number(s.cell.width)||50)+(Number(o.width)||50));s.row.cells.splice(s.ci+1,1);}else if(op==='mergeup')return mergeV(-1);else if(op==='mergedown')return mergeV(1);else if(op==='split'){if(Number(s.cell.rowSpan)>1)s.cell.rowSpan=1;else{const h=Math.max(5,(Number(s.cell.width)||50)/2);s.cell.width=h;s.row.cells.splice(s.ci+1,0,mk({width:h}));}}else if(op==='delete'){s.row.cells.splice(s.ci,1);if(!s.row.cells.length)model.freeGrid.splice(s.ri,1);selectedId='';}else if(op==='image')return $('[data-image]').click();draw();}
 function drawToolbar(){const h=$('#fgToolbar'),s=locate();h.innerHTML=`<div style="display:flex;gap:4px;flex-wrap:wrap"><button class="btn secondary" data-cell-act="addrow">+ Linha</button><button class="btn secondary" data-cell-act="addcell">+ Célula</button>${s?`<button class="btn secondary" data-cell-act="left">←</button><button class="btn secondary" data-cell-act="right">→</button><button class="btn secondary" data-cell-act="cellup">Célula ↑</button><button class="btn secondary" data-cell-act="celldown">Célula ↓</button><button class="btn secondary" data-cell-act="rowup">Linha ↑</button><button class="btn secondary" data-cell-act="rowdown">Linha ↓</button><button class="btn secondary" data-cell-act="merge">Mesclar →</button><button class="btn secondary" data-cell-act="mergeup">Mesclar ↑</button><button class="btn secondary" data-cell-act="mergedown">Mesclar ↓</button><button class="btn secondary" data-cell-act="split">Dividir</button><button class="btn danger" data-cell-act="delete">Excluir</button>`:''}</div>`+(s?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px"><label style="grid-column:1/-1">Texto<textarea data-prop="text" rows="3">${escapeHtml(s.cell.text||'')}</textarea></label><label>Tipo<select data-prop="type"><option value="text" ${s.cell.type==='text'?'selected':''}>Texto</option><option value="divider" ${s.cell.type==='divider'?'selected':''}>Divisória</option><option value="image" ${s.cell.type==='image'?'selected':''}>Imagem</option></select></label><label>Largura (%)<input data-prop="width" type="number" min="5" max="100" value="${s.cell.width}"></label><label>Altura (mm)<input data-prop="height" type="number" min="3" max="120" step=".5" value="${s.cell.height}"></label><label>Fonte (pt)<input data-prop="fontSize" type="number" min="6" max="28" step=".5" value="${s.cell.fontSize}"></label><label>Fundo<input data-prop="background" type="color" value="${clr(s.cell.background,'#ffffff')}"></label><label>Texto<input data-prop="textColor" type="color" value="${clr(s.cell.textColor,'#172033')}"></label><label>Borda<input data-prop="borderColor" type="color" value="${clr(s.cell.borderColor,'#334155')}"></label><label>Esp. borda<input data-prop="borderWidth" type="number" min="0" max="4" step=".25" value="${s.cell.borderWidth}"></label><label>Alinhamento<select data-prop="align"><option value="left" ${s.cell.align==='left'?'selected':''}>Esquerda</option><option value="center" ${s.cell.align==='center'?'selected':''}>Centro</option><option value="right" ${s.cell.align==='right'?'selected':''}>Direita</option></select></label><label>Vertical<select data-prop="verticalAlign"><option value="top" ${s.cell.verticalAlign==='top'?'selected':''}>Topo</option><option value="middle" ${s.cell.verticalAlign==='middle'?'selected':''}>Centro</option><option value="bottom" ${s.cell.verticalAlign==='bottom'?'selected':''}>Base</option></select></label><label style="display:flex;gap:6px;align-items:center"><input data-prop="bold" type="checkbox" ${s.cell.bold?'checked':''} style="width:18px"> Negrito</label><label style="display:flex;gap:6px;align-items:center"><input data-prop="italic" type="checkbox" ${s.cell.italic?'checked':''} style="width:18px"> Itálico</label><button class="btn secondary" data-cell-act="image">Inserir / trocar imagem</button></div>`:'<p class="small">Selecione uma célula.</p>');h.querySelectorAll('[data-cell-act]').forEach(b=>b.onclick=()=>action(b.dataset.cellAct));h.querySelectorAll('[data-prop]').forEach(el=>{const change=()=>{const x=locate();if(!x)return;const k=el.dataset.prop;x.cell[k]=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;drawPaper();};el.onchange=change;if(el.tagName==='TEXTAREA'||['number','color'].includes(el.type))el.oninput=change;});}
 function drawPaper(){const page=$('[data-page]'),L=model.freeLayout,land=L.orientation==='landscape';page.style.width=land?'1123px':'794px';page.style.minHeight=land?'794px':'1123px';page.style.padding=(num(L.margin,5,35,14)*3.78)+'px';page.style.background=clr(L.background,'#ffffff');page.style.color=clr(L.text,'#172033');page.style.fontSize=num(L.fontSize,7,24,11)+'pt';const top=`<div style="display:flex;justify-content:space-between;gap:8px;padding-bottom:8px"><span>${escapeHtml(model.code||'')}</span><span>${escapeHtml(model.revision||'')}</span></div>`;const table=`<table style="width:100%;border-collapse:collapse;table-layout:fixed">${model.freeGrid.map(r=>`<tr>${r.cells.map(c=>{const selected=c.id===selectedId,border=selected?'#2f6fed':clr(c.borderColor,L.border||'#334155'),bw=selected?2:num(c.borderWidth,0,4,.5);const content=c.type==='image'?(c.dataUrl?`<img src="${c.dataUrl}" style="display:block;width:100%;max-height:${num(c.height,3,120,10)*3.78}px;object-fit:${c.imageFit||'contain'}">`:'Imagem'):`<div data-edit="${c.id}" contenteditable="true" style="min-height:16px;outline:0;white-space:pre-wrap">${escapeHtml(c.text||'')}</div>`;return `<td data-cell="${c.id}" ${Number(c.rowSpan)>1?`rowspan="${Math.floor(Number(c.rowSpan))}"`:''} style="cursor:pointer;width:${num(c.width,5,100,50)}%;height:${num(c.height,3,120,10)*3.78}px;background:${clr(c.background,'#ffffff')};color:${clr(c.textColor,L.text||'#172033')};border:${bw}pt solid ${border};padding:5px;text-align:${c.align||'left'};vertical-align:${c.verticalAlign||'middle'};font-size:${num(c.fontSize,6,28,L.fontSize||11)}pt;font-weight:${c.bold?'700':'400'};font-style:${c.italic?'italic':'normal'}">${content}</td>`}).join('')}</tr>`).join('')}</table>`;page.innerHTML=top+table+`<footer style="margin-top:20px;padding-top:7px;border-top:1px solid ${clr(L.border,'#334155')};white-space:pre-wrap;font-size:9px">${escapeHtml(model.footerText||'')}</footer>`;page.querySelectorAll('[data-cell]').forEach(td=>td.onclick=e=>{selectedId=td.dataset.cell;if(e.target.closest('[contenteditable]'))drawToolbar();else draw();e.stopPropagation();});page.querySelectorAll('[data-edit]').forEach(el=>el.oninput=()=>{const id=el.dataset.edit;for(const r of model.freeGrid){const c=r.cells.find(x=>x.id===id);if(c){c.text=el.innerText;break}}});}
 function draw(){drawToolbar();drawPaper();}
 $('[data-image]').onchange=e=>{const file=e.target.files[0],s=locate();if(!file||!s)return;if(file.size>120*1024){status.textContent='Use imagem de até 120 KB.';e.target.value='';return;}const rd=new FileReader();rd.onload=()=>{s.cell.type='image';s.cell.dataUrl=String(rd.result||'');s.cell.imageFileId='';draw();};rd.readAsDataURL(file);e.target.value='';};
 dlg.querySelectorAll('[data-act]').forEach(b=>b.onclick=async()=>{const a=b.dataset.act;if(a==='close')return dlg.close();if(a==='print'){const w=window.open('','_blank');if(!w)return;const clone=$('[data-page]').cloneNode(true);clone.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));w.document.write('<!doctype html><html><head><title>'+escapeHtml(model.name||'Documento')+'</title><style>@page{size:A4 '+(model.freeLayout.orientation==='landscape'?'landscape':'portrait')+';margin:0}body{margin:0;background:#fff}button{display:none}</style></head><body>'+clone.outerHTML+'</body></html>');w.document.close();w.focus();setTimeout(()=>w.print(),120);return;}if(a==='save'){b.disabled=true;try{if(!String(model.name||'').trim())throw new Error('Informe o nome do modelo.');model.updatedAt=new Date().toISOString();const all=getProcessTemplates(),items=all.map(x=>x.id===id?model:x);await saveProcessTemplates(items);status.textContent='Modelo salvo e confirmado na base central.';setTimeout(()=>{dlg.close();},450);}catch(err){status.textContent=err.message;}finally{b.disabled=false;}}});
 draw();
}

function nucleoSystemModelsHtml(){return '<div class="card" style="padding:16px"><h3>Modelos usados pelo sistema</h3><p class="small">Alterações valem para próximas emissões. Arquivos já emitidos permanecem preservados.</p><div class="actions"><button class="btn secondary" onclick="nucleoEditProcessTypes()">Editar tipos: POP, Formulário, Relatório…</button><button class="btn secondary" onclick="nucleoEditSystemModel(\'ro\')">R.O.</button><button class="btn secondary" onclick="nucleoEditSystemModel(\'sac\')">SAC</button><button class="btn secondary" onclick="nucleoEditSystemModel(\'pdca\')">PDCA gerado no Núcleo</button><button class="btn secondary" onclick="nucleoOpenRncTemplateEditor()">RNC — campos e estrutura</button><button class="btn secondary" onclick="nucleoDriveOpen(\'templates\')">Laudos e documentos solicitados — campos e estrutura</button></div></div>';}
async function nucleoEditSystemModel(kind){
 if(['ro','sac','pdca'].includes(kind))return nucleoOpenSystemModelEditor(kind);
 if(!nucleoFeatureRequire('processes','templates'))return;
 const dialog=document.createElement('dialog');dialog.style.cssText='width:min(760px,94vw);max-height:90vh;overflow:auto';document.body.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.innerHTML='<p>Consultando modelo…</p>';dialog.showModal();
 let unit=getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz';
 async function load(){try{const r=await portalJsonp({acao:'nucleo_drive_process_formats',unit},60000);if(!r?.sucesso)throw Error(r?.erro||'Modelo indisponível.');const model=r.formats?.[kind]||{};
 const defaults={ro:'RELATO DE OCORRÊNCIA',sac:'SERVIÇO DE ATENDIMENTO AO CLIENTE',pdca:'RELATÓRIO PDCA'};
 dialog.innerHTML='<h3>Modelo de '+kind.toUpperCase()+'</h3><label>Unidade<select id="smUnit" '+(getSession()?.role==='quality'?'disabled':'')+'><option value="matriz">Matriz</option><option value="filial">Filial</option></select></label><label>Título<input id="smTitle" maxlength="180" value="'+escapeHtml(model.title||defaults[kind])+'"></label><label>Texto adicional no rodapé<textarea id="smFooter" maxlength="1500">'+escapeHtml(model.footer||'')+'</textarea></label><label>Tamanho do texto (opcional)<input id="smFont" type="number" min="7" max="18" value="'+(model.fontSize||'')+'"></label><h4>Nomes e textos dos campos</h4><p class="small">Informe o texto atual e como deve aparecer no documento. Os dados e as regras de preenchimento permanecem os mesmos.</p><div id="smLabels"></div><button class="btn secondary" id="smAdd">Adicionar texto para alterar</button><p id="smStatus" role="status"></p><button class="btn primary" id="smSave">Salvar modelo</button> <button class="btn secondary" id="smClose">Fechar</button>';
 dialog.querySelector('#smUnit').value=unit;dialog.querySelector('#smUnit').onchange=e=>{unit=e.target.value;load()};
 function row(from='',to=''){const el=document.createElement('div');el.className='actions';el.innerHTML='<input placeholder="Texto atual" maxlength="200" data-from value="'+escapeHtml(from)+'"><input placeholder="Novo texto" maxlength="200" data-to value="'+escapeHtml(to)+'"><button class="btn secondary">Remover</button>';el.querySelector('button').onclick=()=>el.remove();dialog.querySelector('#smLabels').appendChild(el);}
 (model.labels||[]).forEach(x=>row(x.from,x.to));dialog.querySelector('#smAdd').onclick=()=>row();dialog.querySelector('#smClose').onclick=()=>dialog.close();dialog.querySelector('#smSave').onclick=async e=>{e.target.disabled=true;try{const labels=[...dialog.querySelectorAll('#smLabels>div')].map(el=>({from:el.querySelector('[data-from]').value.trim(),to:el.querySelector('[data-to]').value.trim()}));if(labels.some(x=>!x.from||!x.to))throw Error('Preencha os dois textos de cada linha.');const format={title:dialog.querySelector('#smTitle').value.trim(),footer:dialog.querySelector('#smFooter').value.trim(),fontSize:Number(dialog.querySelector('#smFont').value)||null,labels};const result=await portalJsonp({acao:'nucleo_drive_process_formats',unit,kind,data:JSON.stringify(format)},60000);if(!result?.sucesso)throw Error(result?.erro||'Modelo não confirmado.');const configs=JSON.parse(localStorage.getItem('nucleo-unit-configs')||'[]'),own=configs.find(x=>x.id===unit)||{id:unit,unit};own.documentFormats=result.formats;localStorage.setItem('nucleo-unit-configs',JSON.stringify(configs.filter(x=>x.id!==unit).concat(own)));dialog.querySelector('#smStatus').textContent='Modelo salvo na base central. Válido para próximas emissões desta unidade.';}catch(error){dialog.querySelector('#smStatus').textContent=error.message;}finally{e.target.disabled=false;}};
 }catch(e){dialog.innerHTML='<p>'+escapeHtml(e.message)+'</p><button class="btn secondary">Fechar</button>';dialog.querySelector('button').onclick=()=>dialog.close();}}
 await load();
}

function nucleoProcessTypes(unit){try{const types=JSON.parse(localStorage.getItem('nucleo-unit-configs')||'[]').find(x=>x.id===unit)?.processDocumentTypes;if(Array.isArray(types))return types;}catch(e){}return [{id:'IT',label:'IT'},{id:'GSP',label:'GSP'},{id:'POP',label:'POP'},{id:'LPP',label:'LPP'},{id:'FORM',label:'Formulário'},{id:'MANUAL',label:'Manual'},{id:'REPORT',label:'Relatório'},{id:'OTHER',label:'Outro'}];}
function nucleoProcessTypeOptions(unit,current){const types=nucleoProcessTypes(unit).slice();if(current&&!types.some(x=>x.id===current))types.push({id:current,label:current+' (tipo anterior)'});return '<option value="">Selecione...</option>'+types.map(x=>'<option value="'+escapeHtml(x.id)+'">'+escapeHtml(x.label)+'</option>').join('');}
async function nucleoEditProcessTypes(){
 if(!nucleoFeatureRequire('processes','templates'))return;let unit=getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz';const dialog=document.createElement('dialog');dialog.style.cssText='width:min(650px,94vw);max-height:85vh;overflow:auto';document.body.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
 async function load(){try{const result=await portalJsonp({acao:'nucleo_drive_process_formats',unit},60000);if(!result?.sucesso)throw Error(result?.erro||'Consulta não concluída.');const types=result.processDocumentTypes||nucleoProcessTypes(unit);dialog.innerHTML='<h3>Tipos de documento</h3><label>Unidade<select id="ptUnit" '+(getSession()?.role==='quality'?'disabled':'')+'><option value="matriz">Matriz</option><option value="filial">Filial</option></select></label><div id="ptRows"></div><button class="btn secondary" id="ptAdd">Adicionar tipo</button><p id="ptStatus" role="status"></p><button class="btn primary" id="ptSave">Salvar</button> <button class="btn secondary" id="ptClose">Fechar</button>';dialog.querySelector('#ptUnit').value=unit;dialog.querySelector('#ptUnit').onchange=e=>{unit=e.target.value;load()};function row(type){const el=document.createElement('div');el.className='actions';el.dataset.typeId=type.id;el.innerHTML='<input maxlength="150" value="'+escapeHtml(type.label)+'"><button class="btn secondary">Retirar</button>';el.querySelector('button').onclick=()=>el.remove();dialog.querySelector('#ptRows').appendChild(el);}types.forEach(row);dialog.querySelector('#ptAdd').onclick=()=>row({id:'type-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),label:''});dialog.querySelector('#ptClose').onclick=()=>dialog.close();dialog.querySelector('#ptSave').onclick=async e=>{e.target.disabled=true;try{const items=[...dialog.querySelectorAll('#ptRows>div')].map(el=>({id:el.dataset.typeId,label:el.querySelector('input').value.trim()}));const r=await portalJsonp({acao:'nucleo_drive_process_formats',unit,kind:'types',data:JSON.stringify(items)},60000);if(!r?.sucesso)throw Error(r?.erro||'Não confirmado.');const configs=JSON.parse(localStorage.getItem('nucleo-unit-configs')||'[]'),own=configs.find(x=>x.id===unit)||{id:unit,unit};own.processDocumentTypes=r.processDocumentTypes;localStorage.setItem('nucleo-unit-configs',JSON.stringify(configs.filter(x=>x.id!==unit).concat(own)));dialog.querySelector('#ptStatus').textContent='Tipos salvos na base central. Os cadastros anteriores foram preservados.';}catch(error){dialog.querySelector('#ptStatus').textContent=error.message;}finally{e.target.disabled=false;}};}catch(error){dialog.innerHTML='<p>'+escapeHtml(error.message)+'</p><button>Fechar</button>';dialog.querySelector('button').onclick=()=>dialog.close();}}await load();
}

async function toggleProcessLayoutStatus(id){
 if(!nucleoFeatureRequire('processes','templates'))return;const items=getProcessLayouts().map(x=>x.id===id?{...x,status:x.status==='obsolete'?'active':'obsolete',updatedAt:new Date().toISOString()}:x);try{await portalBackendSaveConfirmedPost('shared_state','process_layouts',{items,updatedAt:new Date().toISOString()});safeStorageSet(PROCESS_LAYOUT_KEY,JSON.stringify(items));renderProcessTemplatesWorkspace();}catch(e){alert('A alteração não foi confirmada: '+e.message);}
}
async function toggleProcessDocumentStatus(id){
 if(!nucleoFeatureRequire('processes','templates'))return;const items=getProcessTemplates().map(x=>x.id===id?{...x,status:x.status==='obsolete'?'active':'obsolete',updatedAt:new Date().toISOString()}:x);try{await saveProcessTemplates(items);renderProcessTemplatesWorkspace();}catch(e){alert('A alteração não foi confirmada: '+e.message);}
}

async function nucleoEditRoModelVisual(kind='ro',inlineRender=false){
 const modelName=kind==='pdca'?'PDCA':kind==='sac'?'SAC':'R.O.';
 const defaultTitle=kind==='pdca'?'RELATÓRIO PDCA':kind==='sac'?'SERVIÇO DE ATENDIMENTO AO CLIENTE':'RELATO DE OCORRÊNCIA';
 if(!nucleoFeatureRequire('processes','templates'))return;
 const dialog=inlineRender?document.getElementById('nucleoInlineProcessEditor'):document.createElement('dialog');
 if(!dialog)return;
 dialog.style.cssText=inlineRender?'margin-top:14px;padding:0;overflow:hidden;border:1px solid #cbd5e1;border-radius:14px;min-height:620px;height:calc(100vh - 180px)':'width:min(1540px,99vw);max-width:99vw;height:96vh;max-height:96vh;padding:0;overflow:hidden;border:1px solid #cbd5e1;border-radius:14px';
 dialog.innerHTML='<p style="padding:20px">Carregando editor universal…</p>';
 if(inlineRender){dialog.close=()=>nucleoCloseProcessTemplateEditor();}else{document.body.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();}
 let unit=getSession()?.role==='quality'?'filial':explicitPortalUnit(getSession()?.unit)||'matriz';
 let model={},fields=[],catalog=[],imagePreviews={},logoPreview='',pendingLogo=null,standards={header:null,footer:null},standardImagePreviews={},loadVersion=0,selectedId='',region='body',nativeRncHeader=null,nativeRncFooter=null;
 const esc=escapeHtml;
 const uid=()=>`uc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
 const clamp=(v,min,max,def)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Number(v):def));
 const color=(v,def)=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):def;
 const newCell=(over={})=>({id:uid(),source:'',type:'text',text:'',labelText:'',labelBold:true,labelFontSize:7,width:50,height:9,rowSpan:1,background:'#ffffff',backgroundNone:false,textColor:'#222222',borderColor:'#999999',borderWidth:.5,borderTop:true,borderRight:true,borderBottom:true,borderLeft:true,borderTopColor:'#999999',borderRightColor:'#999999',borderBottomColor:'#999999',borderLeftColor:'#999999',fontSize:9,align:'left',verticalAlign:'middle',bold:false,italic:false,imageFileId:'',imageFit:'contain',...over});
 const newRow=(cells=[newCell()])=>({id:uid(),cells});
 function normalizeCell(c){const bc=color(c?.borderColor,'#999999'),systemSource=String(c?.systemSource||'');const mask=/^[01]{4}$/.test(String(c?.borderMask||''))?String(c.borderMask):'';const restored=systemSource.startsWith('#')?{...c,source:systemSource,type:'special'}:c;return newCell({...restored,id:c?.id||uid(),width:clamp(c?.width,5,100,50),height:clamp(c?.height,3,120,9),rowSpan:clamp(c?.rowSpan,1,20,1),background:color(c?.background,'#ffffff'),backgroundNone:c?.backgroundNone===true||String(c?.background||'').toLowerCase()==='transparent',textColor:color(c?.textColor,'#222222'),borderColor:bc,borderWidth:clamp(c?.borderWidth,0,4,.5),borderTop:mask?mask[0]==='1':c?.borderTop!==false,borderRight:mask?mask[1]==='1':c?.borderRight!==false,borderBottom:mask?mask[2]==='1':c?.borderBottom!==false,borderLeft:mask?mask[3]==='1':c?.borderLeft!==false,borderTopColor:color(c?.borderTopColor,bc),borderRightColor:color(c?.borderRightColor,bc),borderBottomColor:color(c?.borderBottomColor,bc),borderLeftColor:color(c?.borderLeftColor,bc),fontSize:clamp(c?.fontSize,6,28,9),labelText:String(c?.labelText??c?.systemLabelText??''),labelBold:c?.labelBold!==false,labelFontSize:clamp(c?.labelFontSize,5,20,7),align:['left','center','right'].includes(c?.align)?c.align:'left',verticalAlign:['top','middle','bottom'].includes(c?.verticalAlign)?c.verticalAlign:'middle',imageFit:c?.imageFit==='cover'?'cover':'contain'});}
 function normalizeGrid(g){return Array.isArray(g)?g.filter(r=>Array.isArray(r?.cells)&&r.cells.length).map(r=>({id:r.id||uid(),cells:r.cells.map(normalizeCell)})):[];}
 function defaultBodyGrid(){
  const out=[];let previous='';
  fields.filter(f=>f.enabled!==false).forEach(f=>{
   const sec=String(f.section||'');
   if(sec&&sec!==previous)out.push(newRow([newCell({type:'text',text:sec,width:100,bold:true,background:'#24577b',textColor:'#ffffff',align:'left',height:8})]));
   previous=sec;
   if(f.kind==='divider')out.push(newRow([newCell({type:'text',text:f.label||'',width:100,bold:true,background:f.color||'#24577b',textColor:'#ffffff'})]));
   else if(f.kind==='fixed'||String(f.source||'').startsWith('@'))out.push(newRow([newCell({type:'text',text:f.label||'',width:38,bold:true,background:f.color||'#f1f4f3'}),newCell({type:'text',text:f.value||'',width:62})]));
   else out.push(newRow([newCell({type:'text',text:f.label||f.source||'',width:clamp(f.labelWidth,15,65,38),bold:true,background:f.color||'#f1f4f3',align:f.align||'left'}),newCell({type:'field',source:f.source,width:100-clamp(f.labelWidth,15,65,38),align:f.valueAlign||'left'})]));
  });
  return out.length?out:[newRow([newCell({text:'Documento sem campos',width:100})])];
 }
 function standardHeaderGrid(){return [newRow([newCell({source:'#TITLE',type:'special',width:72,bold:true,fontSize:15,align:'center',height:11,borderWidth:.75,borderTop:false,borderLeft:false,borderRight:false,borderBottom:true,borderBottomColor:'#24577b'}),newCell({source:'#CODE',type:'special',width:28,fontSize:8,align:'right',height:11,borderWidth:.75,borderTop:false,borderRight:false,borderBottom:true,borderLeft:true,borderBottomColor:'#24577b',borderLeftColor:'#24577b'})])];}
 function standardFooterGrid(){return [newRow([newCell({source:'#FOOTER',type:'special',width:70,fontSize:8,height:8,borderWidth:.6,borderTop:true,borderRight:false,borderBottom:false,borderLeft:false,borderTopColor:'#999999'}),newCell({source:'#GENERATED',type:'special',width:30,fontSize:7,align:'right',height:8,borderWidth:.6,borderTop:true,borderRight:false,borderBottom:false,borderLeft:false,borderTopColor:'#999999'})])];}
 function defaultLayout(){return {version:2,repeatHeader:true,repeatFooter:true,headerGrid:standardHeaderGrid(),bodyGrid:defaultBodyGrid(),footerGrid:standardFooterGrid()};}
 let layout=defaultLayout();
 function currentGrid(){return layout[region+'Grid'];}
 function findSelected(){for(let r=0;r<currentGrid().length;r++){const c=currentGrid()[r].cells.find(x=>x.id===selectedId);if(c)return {cell:c,row:currentGrid()[r],ri:r,ci:currentGrid()[r].cells.indexOf(c)}}return null;}
 function sourceOptions(){
  const special=[['','# Texto livre'],['#TITLE','Título do documento'],['#HEADER','Texto do cabeçalho'],['#CODE','Código do documento (preenchido no documento)'],['#REVISION','Revisão (preenchida no documento)'],['#REGISTER','Número / registro (gerado ou preenchido no documento)'],['#PAGE','Página (automática)'],['#FOOTER','Rodapé'],['#GENERATED','Data/hora de geração'],['#EVIDENCE','Evidências / anexos'],['#HISTORY','Histórico / tratativa']];
  const normal=fields.filter(f=>f.kind!=='divider'&&f.kind!=='fixed'&&!String(f.source).startsWith('@')).map(f=>[f.source,f.label||f.source]);
  return special.concat(normal);
 }
 function sample(source){
  // No editor, estes campos mostram apenas a posição. O valor real pertence ao
  // documento emitido/revisado e nunca fica cadastrado no modelo.
  const fixed={'#TITLE':dialog.querySelector('#umTitle')?.value||defaultTitle,'#HEADER':dialog.querySelector('#ud_header')?.value||'','#CODE':'[CÓDIGO DO DOCUMENTO]','#REVISION':'[REVISÃO]','#REGISTER':'[NÚMERO / REGISTRO]','#PAGE':'[PÁGINA]','#FOOTER':dialog.querySelector('#umFooter')?.value||'','#GENERATED':'[DATA/HORA DE GERAÇÃO]','#EVIDENCE':'Evidências e anexos do documento','#HISTORY':'Histórico / tratativa do documento'};
  if(source in fixed)return fixed[source];
  return ({'R.O.':'RO-IN-00296','Cliente':'Cliente de exemplo','Descrição':'Descrição do problema registrada no documento','Unidade':unit==='filial'?'SETA ES — Unidade Linhares':'SETA SC — Matriz','Data':'08/10/2026','Quantidade de peças com desvio':'120','Responsável':'Responsável de exemplo','Setor':'Qualidade'})[source]||'Dado do documento';
 }
 function cellDisplay(c){if(c.type==='image')return '';if(c.source)return sample(c.source);return c.text||'';}
 function rowBounds(row,cell){const total=row.cells.reduce((s,c)=>s+(Number(c.width)||50),0)||100;let cur=0;for(const c of row.cells){const w=(Number(c.width)||50)/total*100;if(c===cell)return[cur,cur+w];cur+=w}return[0,100];}
 function mergeVertical(dir){const sel=findSelected();if(!sel)return;const {cell,row,ri}=sel,span=Math.max(1,Number(cell.rowSpan)||1),targetIndex=dir<0?ri-1:ri+span;if(targetIndex<0||targetIndex>=currentGrid().length)return alert('Não há linha nessa direção.');const target=currentGrid()[targetIndex];const [l,r]=rowBounds(row,cell);let best=null,bestOverlap=0;for(const c of target.cells){const [tl,tr]=rowBounds(target,c),ov=Math.max(0,Math.min(r,tr)-Math.max(l,tl));if(ov>bestOverlap){bestOverlap=ov;best=c}}if(!best||bestOverlap<Math.max(2,(r-l)*.30))return alert('Não encontrei uma célula alinhada nessa direção.');if(!confirm('Mesclar verticalmente? O conteúdo da outra célula será removido.'))return;target.cells.splice(target.cells.indexOf(best),1);if(!target.cells.length)currentGrid().splice(targetIndex,1);if(dir<0){cell.rowSpan=span+Math.max(1,Number(best.rowSpan)||1);const sourceRow=currentGrid().indexOf(row);if(targetIndex<sourceRow){row.cells.splice(row.cells.indexOf(cell),1);if(!row.cells.length)currentGrid().splice(sourceRow,1);const tr=currentGrid()[targetIndex]||target;tr.cells.push(cell);}}else cell.rowSpan=span+Math.max(1,Number(best.rowSpan)||1);renderAll();}
 function splitCell(){const sel=findSelected();if(!sel)return;const c=sel.cell;if((Number(c.rowSpan)||1)>1){c.rowSpan=1;renderAll();return;}const half=Math.max(5,(Number(c.width)||50)/2);c.width=half;sel.row.cells.splice(sel.ci+1,0,newCell({width:half}));renderAll();}
 function mergeRight(){const sel=findSelected();if(!sel||sel.ci>=sel.row.cells.length-1)return alert('Não há célula à direita.');const other=sel.row.cells[sel.ci+1];if(!confirm('Mesclar com a célula à direita? O conteúdo da segunda célula será removido.'))return;sel.cell.width=Math.min(100,(Number(sel.cell.width)||50)+(Number(other.width)||50));sel.row.cells.splice(sel.ci+1,1);renderAll();}
 function moveCell(dir){const s=findSelected();if(!s)return;const j=s.ci+dir;if(j<0||j>=s.row.cells.length)return;[s.row.cells[s.ci],s.row.cells[j]]=[s.row.cells[j],s.row.cells[s.ci]];renderAll();}
 function moveRow(dir){const s=findSelected();if(!s)return;const j=s.ri+dir;if(j<0||j>=currentGrid().length)return;[currentGrid()[s.ri],currentGrid()[j]]=[currentGrid()[j],currentGrid()[s.ri]];renderAll();}
 function moveCellVertical(dir){const s=findSelected();if(!s)return;const grid=currentGrid(),ti=s.ri+dir;if(ti<0||ti>=grid.length)return alert(dir<0?'Não há linha acima.':'Não há linha abaixo.');const target=grid[ti];if(!target?.cells?.length)return;const srcBounds=(()=>{const total=s.row.cells.reduce((z,c)=>z+(Number(c.width)||50),0)||100;let cur=0;for(let i=0;i<s.row.cells.length;i++){const w=(Number(s.row.cells[i].width)||50)/total*100;if(i===s.ci)return[cur,cur+w];cur+=w}return[0,100]})();const [l,r]=srcBounds,mid=(l+r)/2;const targetTotal=target.cells.reduce((z,c)=>z+(Number(c.width)||50),0)||100;let cur=0,bestIndex=0,bestScore=Infinity;for(let i=0;i<target.cells.length;i++){const w=(Number(target.cells[i].width)||50)/targetTotal*100,tl=cur,tr=cur+w,tm=(tl+tr)/2,overlap=Math.max(0,Math.min(r,tr)-Math.max(l,tl));const score=overlap>0?-overlap:Math.abs(tm-mid);if(score<bestScore){bestScore=score;bestIndex=i}cur=tr}const other=target.cells[bestIndex];target.cells[bestIndex]=s.cell;s.row.cells[s.ci]=other;selectedId=s.cell.id;renderAll();}
 function deleteSelected(){const s=findSelected();if(!s)return;s.row.cells.splice(s.ci,1);if(!s.row.cells.length)currentGrid().splice(s.ri,1);selectedId='';renderAll();}
 async function uploadCellImage(file){if(!file)return;if(file.size>150*1024)throw new Error('A imagem deve ter até 150 KB.');const sel=findSelected();if(!sel)throw new Error('Selecione uma célula primeiro.');const data=await fileToBase64(file),res=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit,kind:'logo',modelKind:kind,fileData:data});sel.cell.type='image';sel.cell.source='';sel.cell.imageFileId=res.logoFileId;sel.cell.text='';imagePreviews[res.logoFileId]='data:'+(file.type||'image/png')+';base64,'+data;renderAll();}
 async function ensureLogoUploaded(file){if(!file)return '';if(file.size>150*1024)throw new Error('A logo deve ter até 150 KB.');const data=await fileToBase64(file),res=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit,kind:'logo',modelKind:kind,fileData:data});const id=res.logoFileId;if(!id)throw new Error('A base central não confirmou a logo.');logoPreview='data:'+(file.type||'image/png')+';base64,'+data;imagePreviews[id]=logoPreview;model.design={...(model.design||{}),logoFileId:id};pendingLogo=null;return id;}
 function placeCurrentLogo(){const sel=findSelected();if(!sel)throw new Error('Selecione a célula onde a logo deve ficar.');const id=String(model.design?.logoFileId||'');if(!id||!logoPreview)throw new Error('Escolha a logo primeiro.');for(const r of ['header','body','footer'])for(const row of layout[r+'Grid'])for(const c of row.cells){if(c.imageFileId===id){c.type='text';c.source='';c.imageFileId='';c.text='';}}sel.cell.type='image';sel.cell.source='';sel.cell.imageFileId=id;sel.cell.text='';renderAll();}
 function standardCacheKey(){return 'nucleo_document_format_standards_v3_'+String(unit||'matriz');}
 function readStandardsCache(){
  try{const x=JSON.parse(localStorage.getItem(standardCacheKey())||'null');return x&&typeof x==='object'?x:{};}catch(_){return {};}
 }
 function writeStandardsCache(){
  try{localStorage.setItem(standardCacheKey(),JSON.stringify({header:standards.header||null,footer:standards.footer||null,confirmedAt:new Date().toISOString()}));}catch(_){ }
 }
 function hydrateStandards(raw,{allowCache=true}={}){
  raw=raw&&typeof raw==='object'?raw:{};
  const cached=allowCache?readStandardsCache():{};
  const headerRaw=(raw.header&&typeof raw.header==='object'?raw.header:(raw.headerGrid?{grid:raw.headerGrid,repeat:true}:null)) || (cached.header&&typeof cached.header==='object'?cached.header:null);
  const footerRaw=(raw.footer&&typeof raw.footer==='object'?raw.footer:(raw.footerGrid?{grid:raw.footerGrid,repeat:true}:null)) || (cached.footer&&typeof cached.footer==='object'?cached.footer:null);
  standards={
   header:headerRaw?{...headerRaw,grid:normalizeGrid(headerRaw.grid||headerRaw.headerGrid||[])}:null,
   footer:footerRaw?{...footerRaw,grid:normalizeGrid(footerRaw.grid||footerRaw.footerGrid||[])}:null
  };
 }
 function showStandardFeedback(message,type='info'){
  const box=dialog.querySelector('#umStandardFeedback');
  const status=dialog.querySelector('#umStatus');
  if(status)status.textContent=message;
  const palette=type==='success'?{bg:'#ecfdf3',bd:'#86efac',tx:'#166534'}:type==='error'?{bg:'#fff1f2',bd:'#fda4af',tx:'#9f1239'}:{bg:'#eff6ff',bd:'#93c5fd',tx:'#1d4ed8'};
  if(box){box.style.display='block';box.style.background=palette.bg;box.style.border='1px solid '+palette.bd;box.style.color=palette.tx;box.textContent=message;}
  let toast=document.getElementById('nucleoUniversalStandardToast');if(!toast){toast=document.createElement('div');toast.id='nucleoUniversalStandardToast';toast.style.cssText='position:fixed;right:22px;bottom:22px;z-index:2147483647;max-width:min(440px,calc(100vw - 44px));padding:13px 16px;border-radius:12px;box-shadow:0 12px 34px #0f172a33;font:700 13px/1.35 Arial,sans-serif';document.body.appendChild(toast);}toast.textContent=message;toast.style.display='block';toast.style.background=palette.bg;toast.style.border='1px solid '+palette.bd;toast.style.color=palette.tx;clearTimeout(window.__nucleoUniversalStandardToastTimer);window.__nucleoUniversalStandardToastTimer=setTimeout(()=>{toast.style.display='none'},6500);
 }
 async function saveStandard(part,button){
  const label=part==='header'?'cabeçalho':'rodapé';
  const original=button?.textContent||'';
  if(button){button.disabled=true;button.textContent='Salvando…';}
  showStandardFeedback('Salvando '+label+' padrão na base central…','info');
  const design=readDesign(false);
  const snapshot=part==='header'
   ?{version:6,grid:backendSafeGrid(JSON.parse(JSON.stringify(layout.headerGrid))),repeat:layout.repeatHeader!==false,nativeRncHeader:nativeRncHeader?JSON.parse(JSON.stringify(nativeRncHeader)):null,identity:{accent:design.accent,textColor:design.textColor,borderColor:design.borderColor,borderWidth:design.borderWidth,titleSize:design.titleSize,logoWidth:design.logoWidth,align:design.align,logoFileId:String(model.design?.logoFileId||'')}}
   :{version:5,grid:backendSafeGrid(JSON.parse(JSON.stringify(layout.footerGrid))),repeat:layout.repeatFooter!==false,nativeRncFooter:nativeRncFooter?JSON.parse(JSON.stringify(nativeRncFooter)):null};

  // O endpoint de formatos não possui um modelo válido para kind=standards e devolve
  // “Modelo inválido”. Persistimos o padrão na biblioteca central de modelos, que já
  // possui fluxo de gravação/confirmação estável, separando os padrões por unidade.
  const all=getProcessTemplates().map(x=>x&&typeof x==='object'?JSON.parse(JSON.stringify(x)):x);
  let ix=all.findIndex(x=>x?.kind==='RNC'&&x.status!=='obsolete');
  if(ix<0){all.unshift(defaultRncProcessTemplate());ix=0;}
  const holder=normalizeRncTemplate(all[ix]);
  const byUnit=holder.universalStandardsByUnit&&typeof holder.universalStandardsByUnit==='object'
   ?JSON.parse(JSON.stringify(holder.universalStandardsByUnit)):{};
  const bucket=byUnit[unit]&&typeof byUnit[unit]==='object'?byUnit[unit]:{};
  bucket[part]=snapshot;
  bucket.updatedAt=new Date().toISOString();
  byUnit[unit]=bucket;
  holder.universalStandardsByUnit=byUnit;
  holder.updatedAt=new Date().toISOString();
  all[ix]=holder;
  await saveProcessTemplates(all);

  const confirmed=normalizeRncTemplate(getProcessTemplates().find(x=>x?.kind==='RNC'&&x.status!=='obsolete')||holder);
  const persisted=confirmed.universalStandardsByUnit?.[unit]?.[part];
  if(!persisted||!Array.isArray(persisted.grid)||!persisted.grid.length)throw new Error('A base central não devolveu o '+label+' padrão depois do salvamento.');
  if(part==='header')standards.header={...persisted,grid:normalizeGrid(persisted.grid)};
  else standards.footer={...persisted,grid:normalizeGrid(persisted.grid)};
  writeStandardsCache();
  showStandardFeedback((part==='header'?'Cabeçalho':'Rodapé')+' padrão salvo e confirmado na base central.','success');
  if(button){button.disabled=false;button.textContent='✓ Padrão salvo';setTimeout(()=>{button.textContent=original;},1800);}
  return true;
 }
 function renderToolbar(){
  const host=dialog.querySelector('#umToolbar'),inspector=dialog.querySelector('#umCellInspector'),s=findSelected();
  if(!host)return;
  host.innerHTML=`<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center"><button class="btn secondary" data-op="addrow">+ Linha</button><button class="btn secondary" data-op="addcell">+ Célula</button>${s?`<button class="btn secondary" data-op="left">←</button><button class="btn secondary" data-op="right">→</button><button class="btn secondary" data-op="cellup">Célula ↑</button><button class="btn secondary" data-op="celldown">Célula ↓</button><button class="btn secondary" data-op="rowup">Linha ↑</button><button class="btn secondary" data-op="rowdown">Linha ↓</button><button class="btn secondary" data-op="merge">Mesclar →</button><button class="btn secondary" data-op="mergeup">Mesclar ↑</button><button class="btn secondary" data-op="mergedown">Mesclar ↓</button><button class="btn secondary" data-op="split">Dividir</button><button class="btn danger" data-op="delete">Excluir</button>`:''}</div>`;
  if(inspector){
   inspector.innerHTML=s?`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><b style="font-size:13px">Célula selecionada</b><button class="btn secondary" type="button" data-op="clearSelection">Fechar edição</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px"><label>Conteúdo<select data-cell="source">${sourceOptions().map(([v,l])=>`<option value="${esc(v)}" ${s.cell.source===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label><label>Tipo<select data-cell="type"><option value="text" ${s.cell.type==='text'?'selected':''}>Texto</option><option value="field" ${s.cell.type==='field'?'selected':''}>Campo</option><option value="divider" ${s.cell.type==='divider'?'selected':''}>Divisória</option><option value="image" ${s.cell.type==='image'?'selected':''}>Imagem</option><option value="special" ${s.cell.type==='special'?'selected':''}>Especial</option></select></label><label style="grid-column:1/-1">Rótulo da célula (opcional)<input data-cell="labelText" value="${esc(s.cell.labelText||'')}"></label><label>Tam. rótulo (pt)<input data-cell="labelFontSize" type="number" min="5" max="20" step=".5" value="${clamp(s.cell.labelFontSize,5,20,7)}"></label><label style="display:flex;gap:6px;align-items:center"><input data-cell="labelBold" type="checkbox" ${s.cell.labelBold!==false?'checked':''} style="width:18px"> Rótulo em negrito</label><label style="grid-column:1/-1">Texto livre<textarea data-cell="text" rows="2">${esc(s.cell.text||'')}</textarea></label><label>Largura (%)<input data-cell="width" type="number" min="5" max="100" step="1" value="${clamp(s.cell.width,5,100,50)}"></label><label>Altura mín. (mm)<input data-cell="height" type="number" min="3" max="120" step=".5" value="${clamp(s.cell.height,3,120,9)}"></label><label>Tamanho fonte (pt)<input data-cell="fontSize" type="number" min="6" max="28" step=".5" value="${clamp(s.cell.fontSize,6,28,9)}"></label><label>Fundo<input data-cell="background" type="color" value="${color(s.cell.background,'#ffffff')}"></label><label style="display:flex;gap:6px;align-items:center"><input data-cell="backgroundNone" type="checkbox" ${s.cell.backgroundNone===true||String(s.cell.background||'').toLowerCase()==='transparent'?'checked':''} style="width:18px"> Sem preenchimento</label><label>Texto<input data-cell="textColor" type="color" value="${color(s.cell.textColor,'#222222')}"></label><label>Esp. borda (pt)<input data-cell="borderWidth" type="number" min="0" max="4" step=".25" value="${clamp(s.cell.borderWidth,0,4,.5)}"></label><label>Alinhamento<select data-cell="align"><option value="left" ${s.cell.align==='left'?'selected':''}>Esquerda</option><option value="center" ${s.cell.align==='center'?'selected':''}>Centro</option><option value="right" ${s.cell.align==='right'?'selected':''}>Direita</option></select></label><label>Vertical<select data-cell="verticalAlign"><option value="top" ${s.cell.verticalAlign==='top'?'selected':''}>Topo</option><option value="middle" ${s.cell.verticalAlign==='middle'?'selected':''}>Centro</option><option value="bottom" ${s.cell.verticalAlign==='bottom'?'selected':''}>Base</option></select></label><label style="display:flex;gap:6px;align-items:center"><input data-cell="bold" type="checkbox" ${s.cell.bold?'checked':''} style="width:18px"> Negrito</label><label style="display:flex;gap:6px;align-items:center"><input data-cell="italic" type="checkbox" ${s.cell.italic?'checked':''} style="width:18px"> Itálico</label><div style="grid-column:1/-1;border:1px solid #dbe2ea;border-radius:10px;padding:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:12px">Bordas da célula</b><div style="display:flex;gap:5px"><button class="btn secondary" data-op="bordersAll" type="button">Todas</button><button class="btn secondary" data-op="bordersNone" type="button">Nenhuma</button></div></div><div style="display:grid;grid-template-columns:1fr;gap:7px;margin-top:7px">${[['borderTop','borderTopColor','Superior'],['borderRight','borderRightColor','Direita'],['borderBottom','borderBottomColor','Inferior'],['borderLeft','borderLeftColor','Esquerda']].map(([k,ck,l])=>`<label style="display:grid;grid-template-columns:auto 1fr;gap:6px;align-items:center;border:1px solid #e6eaf0;border-radius:8px;padding:6px"><span style="display:flex;gap:5px;align-items:center"><input data-cell="${k}" type="checkbox" ${s.cell[k]!==false?'checked':''} style="width:18px"> ${l}</span><input data-cell="${ck}" type="color" value="${color(s.cell[ck],color(s.cell.borderColor,'#999999'))}" title="Cor da borda ${l.toLowerCase()}"></label>`).join('')}</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;grid-column:1/-1"><button class="btn secondary" data-op="image">Inserir / trocar imagem</button><button class="btn secondary" data-op="logoHere">Colocar logo nesta célula</button></div></div>`:`<div style="padding:10px;border:1px dashed #cbd5e1;border-radius:10px;color:#64748b;font-size:12px">Clique em uma célula da folha para editar suas propriedades. A prévia permanece livre.</div>`;
  }
  const roots=[host,inspector].filter(Boolean);
  roots.forEach(root=>root.querySelectorAll('[data-op]').forEach(b=>b.onclick=async()=>{try{const op=b.dataset.op;if(region==='header'&&nativeRncHeader&&op!=='clearSelection'){nativeRncHeader=null;showStandardFeedback('Cabeçalho convertido para a grade editável deste documento.','info');}if(region==='footer'&&nativeRncFooter&&op!=='clearSelection'){nativeRncFooter=null;showStandardFeedback('Rodapé convertido para a grade editável deste documento.','info');}if(op==='clearSelection'){selectedId='';renderAll();return;}if(op==='addrow'){const r=newRow([newCell({width:100})]);currentGrid().push(r);selectedId=r.cells[0].id}else if(op==='addcell'){const x=findSelected();if(x){const c=newCell({width:Math.max(10,Math.round((Number(x.cell.width)||50)/2))});x.cell.width=c.width;x.row.cells.splice(x.ci+1,0,c);selectedId=c.id}else{const r=newRow([newCell({width:100})]);currentGrid().push(r);selectedId=r.cells[0].id}}else if(op==='left')moveCell(-1);else if(op==='right')moveCell(1);else if(op==='cellup')moveCellVertical(-1);else if(op==='celldown')moveCellVertical(1);else if(op==='rowup')moveRow(-1);else if(op==='rowdown')moveRow(1);else if(op==='merge')mergeRight();else if(op==='mergeup')mergeVertical(-1);else if(op==='mergedown')mergeVertical(1);else if(op==='split')splitCell();else if(op==='delete')deleteSelected();else if(op==='image')dialog.querySelector('#umCellImage').click();else if(op==='logoHere')placeCurrentLogo();else if(op==='bordersAll'){const x=findSelected();if(x){x.cell.borderTop=x.cell.borderRight=x.cell.borderBottom=x.cell.borderLeft=true;}}else if(op==='bordersNone'){const x=findSelected();if(x){x.cell.borderTop=x.cell.borderRight=x.cell.borderBottom=x.cell.borderLeft=false;}}renderAll();}catch(e){dialog.querySelector('#umStatus').textContent=e.message;}}));
  if(inspector)inspector.querySelectorAll('[data-cell]').forEach(el=>{const apply=()=>{const x=findSelected();if(!x)return;const k=el.dataset.cell;if(k==='backgroundNone'){x.cell.backgroundNone=!!el.checked;x.cell.background=color(x.cell.background,'#ffffff');renderAll();return;}x.cell[k]=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;if(k==='source')x.cell.type=el.value?(String(el.value).startsWith('#')?'special':'field'):'text';renderPreview();};el.onchange=apply;if(['text','number','color'].includes(el.type)||el.tagName==='TEXTAREA')el.oninput=apply;});
 }
 function rowUnits(row){const cells=row?.cells||[];if(!cells.length)return[];const total=cells.reduce((sum,c)=>sum+Math.max(0.01,Number(c.width)||50),0)||100;let used=0;return cells.map((c,i)=>{if(i===cells.length-1)return Math.max(1,100-used);const remaining=cells.length-i-1;let u=Math.max(1,Math.round((Math.max(.01,Number(c.width)||50)/total)*100));u=Math.min(u,Math.max(1,100-used-remaining));used+=u;return u;});}
 function renderPreviewGrid(grid){
  if(!grid.length)return '<div style="padding:8px;border:1px dashed #cbd5e1;color:#64748b">Região vazia</div>';
  const cols='<colgroup>'+Array.from({length:100},()=>'<col style="width:1%">').join('')+'</colgroup>';
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed">${cols}<tbody>${grid.map((row,ri)=>{const units=rowUnits(row);return `<tr data-univ-row="${ri}">${row.cells.map((c,ci)=>{const selected=c.id===selectedId,bw=clamp(c.borderWidth,0,4,.5),bc=color(c.borderColor,'#999999'),bt=c.borderTop!==false?`${bw}pt solid ${color(c.borderTopColor,bc)}`:'0 solid transparent',br=c.borderRight!==false?`${bw}pt solid ${color(c.borderRightColor,bc)}`:'0 solid transparent',bb=c.borderBottom!==false?`${bw}pt solid ${color(c.borderBottomColor,bc)}`:'0 solid transparent',bl=c.borderLeft!==false?`${bw}pt solid ${color(c.borderLeftColor,bc)}`:'0 solid transparent';let content;if(c.type==='image'){const src=imagePreviews[c.imageFileId]||'';content=src?`<img src="${src}" style="display:block;width:100%;max-height:${clamp(c.height,3,120,9)*3.78}px;object-fit:${c.imageFit||'contain'}">`:'<span style="color:#64748b">Imagem</span>';}else if(!c.source)content=`<div data-univ-edit="${c.id}" contenteditable="true" style="min-height:16px;outline:0;white-space:pre-wrap">${esc(c.text||'')}</div>`;else content=esc(cellDisplay(c)).replace(/\n/g,'<br>');if(c.labelText){content=`<div style="display:flex;flex-direction:column;gap:1px;min-width:0"><span style="font-size:${clamp(c.labelFontSize,5,20,7)}pt;font-weight:${c.labelBold!==false?'700':'400'};line-height:1.1">${esc(c.labelText)}</span><span style="min-width:0">${content||''}</span></div>`;}const xHandle=ci<row.cells.length-1?`<span data-univ-resize-x="${c.id}" title="Arraste para ajustar a largura" style="position:absolute;right:-7px;top:0;width:14px;height:100%;cursor:col-resize;z-index:40;touch-action:none;display:flex;justify-content:center;align-items:center"><i style="display:block;width:${selected?'3':'2'}px;height:100%;background:${selected?'#2f6fed':'rgba(47,111,237,.35)'};pointer-events:none"></i></span>`:'';const yHandle=`<span data-univ-resize-y="${c.id}" title="Arraste para ajustar a altura" style="position:absolute;left:0;bottom:-7px;width:100%;height:14px;cursor:row-resize;z-index:39;touch-action:none;display:flex;align-items:center"><i style="display:block;width:100%;height:${selected?'3':'2'}px;background:${selected?'#2f6fed':'rgba(47,111,237,.25)'};pointer-events:none"></i></span>`;return `<td data-univ-cell="${c.id}" colspan="${units[ci]||1}" ${Number(c.rowSpan)>1?`rowspan="${Math.floor(Number(c.rowSpan))}"`:''} style="position:relative;cursor:pointer;height:${clamp(c.height,3,120,9)*3.78}px;background:${c.backgroundNone===true?'transparent':color(c.background,'#ffffff')};color:${color(c.textColor,'#222222')};border-top:${bt};border-right:${br};border-bottom:${bb};border-left:${bl};padding:5px;text-align:${c.align||'left'};vertical-align:${c.verticalAlign||'middle'};font-size:${clamp(c.fontSize,6,28,9)}pt;font-weight:${c.bold?'700':'400'};font-style:${c.italic?'italic':'normal'};overflow-wrap:anywhere;${selected?'box-shadow:inset 0 0 0 2px #2f6fed;':''}">${content||'&nbsp;'}${xHandle}${yHandle}</td>`}).join('')}</tr>`}).join('')}</tbody></table>`;
 }
 function nativeRncValue(x){
  const src=String(x?.source||'');
  if(src==='@logo')return '__RNC_LOGO__';
  if(src==='title')return dialog.querySelector('#umTitle')?.value||model.title||defaultTitle;
  if(src==='code')return '[CÓDIGO DO DOCUMENTO]';
  if(src==='revision')return '[REVISÃO]';
  if(src==='@label')return '';
  if(x?.id==='h-register')return '[NÚMERO / REGISTRO]';
  if(x?.id==='h-page')return '[PÁGINA]';
  if(src.startsWith('@'))return src.slice(1);
  return String(x?.value||'');
 }
 function renderNativeRncHeader(){
  const n=nativeRncHeader;if(!n||!Array.isArray(n.headerLayout)||!n.headerLayout.length)return '';
  const logoData=String(n.logoDataUrl||'')||(n.logoFileId?imagePreviews[n.logoFileId]||standardImagePreviews[n.logoFileId]||'':'');
  const t={headerLayout:JSON.parse(JSON.stringify(n.headerLayout)),title:dialog.querySelector('#umTitle')?.value||model.title||defaultTitle,code:'[CÓDIGO DO DOCUMENTO]',revision:'[REVISÃO]',logoDataUrl:logoData,logoText:String(n.logoText||'SETA'),accent:String(n.accent||'#1f4e78'),layout:{logoWidth:Number(n.layout?.logoWidth)||19,metaWidth:Number(n.layout?.metaWidth)||25,headerHeight:Number(n.layout?.headerHeight)||13,borderWidth:Number(n.layout?.borderWidth)||.65,fontScale:Number(n.layout?.fontScale)||100}};
  const register='[NÚMERO / REGISTRO]';
  if(typeof rncHeaderRowsHtml==='function'){try{return `<div data-native-rnc-header="1">${rncHeaderRowsHtml(t,false,{rncNumber:register})}</div>`;}catch(_){}}
  return renderPreviewGrid(layout.headerGrid);
 }
 function renderNativeRncFooter(){
  const n=nativeRncFooter;if(!n)return '';
  const L={rowHeight:7,borderWidth:.65,fontScale:100,sectionHeight:5,...(n.layout||{})},bw=Math.max(.4,Number(L.borderWidth)||.65),fs=(Number(L.fontScale)||100)/100,sections=Array.isArray(n.sections)?n.sections:[],fieldLayout=Array.isArray(n.fieldLayout)?n.fieldLayout:[];
  const t={sections,fieldLayout,footerText:String(n.footerText||''),accent:String(n.accent||'#1f4e78'),layout:L,photoFields:[]};
  let html='';
  for(const sx of sections){
   if(sx?.enabled===false)continue;
   let rows='';
   if(typeof rncLayoutRowsHtml==='function'){try{rows=rncLayoutRowsHtml(t,sx.id,{},false,'','footer');}catch(_){}}
   if(!rows){
    const fields=fieldLayout.filter(x=>x.section===sx.id&&((x.owner&&x.owner!=='inherit')?x.owner:(sx.owner||'footer'))==='footer');
    if(fields.length){const rowNums=[...new Set(fields.map(x=>Math.max(1,Number(x.row)||1)))].sort((a,b)=>a-b);rows=rowNums.map(rr=>{const cells=fields.filter(x=>Math.max(1,Number(x.row)||1)===rr),total=cells.reduce((z,x)=>z+(Number(x.width)||25),0)||100;return `<div style="display:grid;grid-template-columns:${cells.map(x=>`${Math.max(1,(Number(x.width)||25)/total*100)}fr`).join(' ')};border-bottom:${bw}px solid #777">${cells.map(x=>{const fixed=String(x.source||'').startsWith('@')?String(x.source).slice(1):'—',inline=(x.display||'stack')==='inline';return `<div style="min-height:${Math.max(3,Number(x.height)||L.rowHeight)}mm;padding:1mm;border-right:${bw}px solid #777;text-align:${['left','center','right'].includes(x.align)?x.align:'left'};overflow-wrap:anywhere"><span style="font-size:${6.5*fs}pt;font-weight:700">${esc(x.label||'')}</span>${inline?'<b>:</b> ':`<div style="margin-top:1.2mm">`}<span style="font-size:${8*fs}pt;font-weight:400">${esc(fixed||'—')}</span>${inline?'':'</div>'}</div>`;}).join('')}</div>`;}).join('');}
   }
   if(rows){const al=['left','center','right'].includes(sx.align)?sx.align:'left',jc=al==='center'?'center':al==='right'?'flex-end':'flex-start';html+=`<div style="background:${esc(t.accent)};color:#fff;font-weight:800;min-height:${Math.max(3,Number(L.sectionHeight)||5)}mm;display:flex;align-items:center;justify-content:${jc};text-align:${al};padding:.7mm 1.5mm;border-top:${bw}px solid #111;border-bottom:${bw}px solid #111">${esc(sx.label||'')}</div>${rows}`;}
  }
  if(t.footerText)html+=`<div style="padding:2mm;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;font-size:${6.8*fs}pt">${esc(t.footerText)}</div>`;
  return html?`<div data-native-rnc-footer="1" style="border-top:${bw}px solid #111">${html}</div>`:'';
 }
 function renderPreview(){
  const paper=dialog.querySelector('#umPaper');if(!paper)return;const d=readDesign(false),m=clamp(dialog.querySelector('#umMargin')?.value,5,35,10),font=clamp(dialog.querySelector('#umFont')?.value,7,18,9),land=d.orientation==='landscape';paper.style.width=land?'1123px':'794px';paper.style.minHeight=land?'794px':'1123px';paper.style.padding=(m*3.78)+'px';paper.style.fontSize=font+'pt';paper.style.color=d.textColor;const logoId=String(model.design?.logoFileId||''),logoPlaced=!!nativeRncHeader||!!logoId&&['header','body','footer'].some(r=>layout[r+'Grid'].some(row=>row.cells.some(c=>c.type==='image'&&c.imageFileId===logoId))),headerHtml=nativeRncHeader?renderNativeRncHeader():renderPreviewGrid(layout.headerGrid),footerHtml=nativeRncFooter?renderNativeRncFooter():renderPreviewGrid(layout.footerGrid);paper.innerHTML=`${logoPreview&&!logoPlaced?`<div style="text-align:${d.align};margin-bottom:8px"><img src="${logoPreview}" style="width:${clamp(d.logoWidth,10,80,30)}mm;max-height:25mm;object-fit:contain"></div>`:''}<div data-region-preview="header">${headerHtml}</div>${d.before?`<div style="white-space:pre-wrap;margin:8px 0">${esc(d.before)}</div>`:''}<div data-region-preview="body">${renderPreviewGrid(layout.bodyGrid)}</div>${d.after?`<div style="white-space:pre-wrap;margin:8px 0">${esc(d.after)}</div>`:''}<div data-region-preview="footer" style="margin-top:12px">${footerHtml}</div>`;
  paper.querySelectorAll('[data-univ-cell]').forEach(el=>el.onclick=e=>{if(e.target.closest('[data-univ-resize-x],[data-univ-resize-y]'))return;selectedId=el.dataset.univCell;for(const r of ['header','body','footer'])if(layout[r+'Grid'].some(row=>row.cells.some(c=>c.id===selectedId)))region=r;if(e.target.closest('[contenteditable]')){renderTabs();renderToolbar();return;}renderAll();});
  paper.querySelectorAll('[data-univ-edit]').forEach(el=>el.oninput=()=>{for(const r of ['header','body','footer'])for(const row of layout[r+'Grid']){const c=row.cells.find(x=>x.id===el.dataset.univEdit);if(c){c.text=el.innerText;return;}}});
  const locateCell=id=>{for(const r of ['header','body','footer'])for(let ri=0;ri<layout[r+'Grid'].length;ri++){const row=layout[r+'Grid'][ri];const ci=row.cells.findIndex(c=>c.id===id);if(ci>=0)return{region:r,grid:layout[r+'Grid'],row,ri,ci,cell:row.cells[ci]};}return null;};
  const beginResize=(e,axis)=>{
   e.preventDefault();e.stopPropagation();const handle=e.currentTarget,id=axis==='x'?handle.dataset.univResizeX:handle.dataset.univResizeY,hit=locateCell(id);if(!hit)return;selectedId=id;region=hit.region;
   const startX=e.clientX,startY=e.clientY,table=handle.closest('table'),tableWidth=Math.max(1,table?.getBoundingClientRect().width||1),pointerId=e.pointerId;
   try{handle.setPointerCapture(pointerId)}catch(_){ }
   if(axis==='x'){
    const next=hit.row.cells[hit.ci+1];if(!next)return;const a0=clamp(hit.cell.width,5,100,50),b0=clamp(next.width,5,100,50),pair=a0+b0,td=handle.closest('td'),nextTd=td?.nextElementSibling;
    const move=ev=>{if(ev.pointerId!==pointerId)return;const delta=(ev.clientX-startX)/tableWidth*100;const a=Math.max(5,Math.min(pair-5,a0+delta)),b=pair-a;hit.cell.width=+a.toFixed(2);next.width=+b.toFixed(2);const units=rowUnits(hit.row);if(td)td.colSpan=units[hit.ci]||1;if(nextTd)nextTd.colSpan=units[hit.ci+1]||1;dialog.querySelector('#umStatus').textContent=`Largura: ${hit.cell.width.toFixed(1)}% / ${next.width.toFixed(1)}%`;};
    const end=ev=>{if(ev.pointerId!==pointerId)return;cleanup();renderAll();};
    const cleanup=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);try{handle.releasePointerCapture(pointerId)}catch(_){ }document.body.style.cursor='';document.body.style.userSelect='';};
    document.body.style.cursor='col-resize';document.body.style.userSelect='none';handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end,{once:true});handle.addEventListener('pointercancel',end,{once:true});
   }else{
    const h0=clamp(hit.cell.height,3,120,9),rowEl=handle.closest('tr');
    const move=ev=>{if(ev.pointerId!==pointerId)return;const h=Math.max(3,Math.min(120,h0+(ev.clientY-startY)/3.78));hit.row.cells.forEach(c=>c.height=+h.toFixed(2));rowEl?.querySelectorAll('[data-univ-cell]').forEach(td=>td.style.height=(h*3.78)+'px');dialog.querySelector('#umStatus').textContent=`Altura da linha: ${h.toFixed(1)} mm`;};
    const end=ev=>{if(ev.pointerId!==pointerId)return;cleanup();renderAll();};
    const cleanup=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);try{handle.releasePointerCapture(pointerId)}catch(_){ }document.body.style.cursor='';document.body.style.userSelect='';};
    document.body.style.cursor='row-resize';document.body.style.userSelect='none';handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end,{once:true});handle.addEventListener('pointercancel',end,{once:true});
   }
  };
  paper.querySelectorAll('[data-univ-resize-x]').forEach(h=>{h.onpointerdown=e=>beginResize(e,'x');h.onmouseenter=()=>h.querySelector('i').style.background='#2f6fed';h.onmouseleave=()=>{if(h.dataset.univResizeX!==selectedId)h.querySelector('i').style.background='rgba(47,111,237,.35)';}});
  paper.querySelectorAll('[data-univ-resize-y]').forEach(h=>{h.onpointerdown=e=>beginResize(e,'y');h.onmouseenter=()=>h.querySelector('i').style.background='#2f6fed';h.onmouseleave=()=>{if(h.dataset.univResizeY!==selectedId)h.querySelector('i').style.background='rgba(47,111,237,.25)';}});
 }
 function renderTabs(){dialog.querySelectorAll('[data-region]').forEach(b=>{b.classList.toggle('primary',b.dataset.region===region);b.classList.toggle('secondary',b.dataset.region!==region);b.onclick=()=>{region=b.dataset.region;selectedId='';renderAll();}});}
 function backendRecordSource(){
  const sources=fields.map(f=>String(f.source||'')).filter(Boolean);
  const tests=kind==='ro'?[/^R\.?O\.?$/i,/relato.*ocorr/i,/numero.*ro/i]:kind==='sac'?[/^SAC$/i,/numero.*sac/i,/R\.?O\.?/i]:[/^PDCA$/i,/numero.*pdca/i,/R\.?O\.?/i];
  for(const re of tests){const hit=sources.find(x=>re.test(x));if(hit)return hit;}
  return '';
 }
 function cellPersistMetaEncode(cell){
  const rawId=String(cell?.id||uid()),baseId=rawId.split('~nmeta~')[0];
  const src=String(cell?.source||cell?.systemSource||'');
  const mask=[cell?.borderTop!==false,cell?.borderRight!==false,cell?.borderBottom!==false,cell?.borderLeft!==false].map(v=>v?'1':'0').join('');
  const fill=cell?.backgroundNone===true||String(cell?.background||'').toLowerCase()==='transparent'?'1':'0';
  const label=String(cell?.labelText||cell?.systemLabelText||'');
  const enc=v=>encodeURIComponent(v).replace(/~/g,'%7E');
  return `${baseId}~nmeta~${enc(src)}~${mask}~${fill}~${enc(label)}`;
 }
 function cellPersistMetaDecode(cell){
  const raw=String(cell?.id||''),mark='~nmeta~',i=raw.indexOf(mark);
  if(i<0)return {id:raw,source:'',mask:'',fill:'',label:''};
  const parts=raw.slice(i+mark.length).split('~');
  const dec=v=>{try{return decodeURIComponent(String(v||''));}catch(_){return String(v||'');}};
  const hasFill=/^[01]$/.test(parts[2]||'');
  return {id:raw.slice(0,i)||uid(),source:dec(parts[0]),mask:/^[01]{4}$/.test(parts[1]||'')?parts[1]:'',fill:hasFill?parts[2]:'',label:dec(parts.slice(hasFill?3:2).join('~'))};
 }
 function backendSafeGrid(grid){
  return (grid||[]).map(row=>({...row,cells:(row.cells||[]).map(cell=>{
   const c=JSON.parse(JSON.stringify(cell||{})),src=String(c.source||'');
   // V60: o backend pode normalizar/remover propriedades extras. Por isso o estado
   // que PRECISA sobreviver (quais bordas existem + rótulo/origem dos campos
   // dinâmicos) também viaja dentro do `id`, que já faz parte da estrutura aceita.
   // Ao reabrir, o id volta ao id original e esses metadados são restaurados.
   c.id=cellPersistMetaEncode(c);
   c.borderMask=[c.borderTop!==false,c.borderRight!==false,c.borderBottom!==false,c.borderLeft!==false].map(v=>v?'1':'0').join('');
   // O backend aceita apenas cores hexadecimais. 'Sem preenchimento' viaja no ID;
   // a cor enviada continua válida para não disparar 'Cor inválida na grade'.
   c.background=color(c.background,'#ffffff');
   c.textColor=color(c.textColor,'#222222');
   c.borderColor=color(c.borderColor,'#999999');
   c.borderTopColor=color(c.borderTopColor,c.borderColor);
   c.borderRightColor=color(c.borderRightColor,c.borderColor);
   c.borderBottomColor=color(c.borderBottomColor,c.borderColor);
   c.borderLeftColor=color(c.borderLeftColor,c.borderColor);
   delete c.backgroundNone;
   const specialText={'#CODE':'[CÓDIGO DO DOCUMENTO]','#REVISION':'[REVISÃO]','#REGISTER':'[NÚMERO / REGISTRO]','#PAGE':'[PÁGINA]'};
   if(Object.prototype.hasOwnProperty.call(specialText,src)){
    c.systemSource=src;c.systemLabelText=String(c.labelText||'');c.source='';c.type='text';
    // O texto persistido fica só com o placeholder. O rótulo visível (CÓDIGO,
    // REVISÃO, PÁGINA...) fica no metadado do id para não sumir nem aparecer duplicado.
    c.text=specialText[src];
   }
   return c;
  })}));
 }
 function restoreSystemSources(grid){
  return (grid||[]).map(row=>({...row,cells:(row.cells||[]).map(cell=>{
   const c=JSON.parse(JSON.stringify(cell||{})),meta=cellPersistMetaDecode(c);
   if(meta.id)c.id=meta.id;
   const sys=String(c.systemSource||meta.source||'');
   if(['#CODE','#REVISION','#REGISTER','#PAGE'].includes(sys)){
    const placeholder={'#CODE':'[CÓDIGO DO DOCUMENTO]','#REVISION':'[REVISÃO]','#REGISTER':'[NÚMERO / REGISTRO]','#PAGE':'[PÁGINA]'}[sys];
    const txt=String(c.text||'');
    const inferred=(txt&&txt!==placeholder&&txt.endsWith('\n'+placeholder))?txt.slice(0,-(placeholder.length+1)):'';
    c.labelText=String(c.labelText||c.systemLabelText||meta.label||inferred||'');
    c.source=sys;c.type='special';c.text='';
   }else if(meta.label&&!c.labelText){c.labelText=meta.label;}
   const mask=meta.mask||String(c.borderMask||'');
   if(/^[01]{4}$/.test(mask)){c.borderTop=mask[0]==='1';c.borderRight=mask[1]==='1';c.borderBottom=mask[2]==='1';c.borderLeft=mask[3]==='1';}
   if(meta.fill==='1')c.backgroundNone=true;else if(meta.fill==='0')c.backgroundNone=false;
   c.background=color(c.background,'#ffffff');
   return c;
  })}));
 }
 function renderAll(){renderTabs();renderToolbar();renderPreview();}
 function readDesign(strict=true){const q=id=>dialog.querySelector('#ud_'+id);const base=model.design||{};const d={header:q('header')?.value??base.header??'',code:'[CÓDIGO DO DOCUMENTO]',revision:'[REVISÃO]',before:q('before')?.value??base.before??'',after:q('after')?.value??base.after??'',accent:q('accent')?.value||base.accent||'#24577b',textColor:q('textColor')?.value||base.textColor||'#222222',borderColor:q('borderColor')?.value||base.borderColor||'#999999',borderWidth:Number(q('borderWidth')?.value??base.borderWidth??.5),labelWidth:Number(base.labelWidth??38),padding:Number(base.padding??4),titleSize:Number(q('titleSize')?.value??base.titleSize??16),logoWidth:Number(q('logoWidth')?.value??base.logoWidth??30),orientation:q('orientation')?.value||base.orientation||'portrait',align:q('align')?.value||base.align||'center',repeatHeader:dialog.querySelector('#umRepeatHeader')?.checked!==false,repeatFooter:dialog.querySelector('#umRepeatFooter')?.checked!==false,logoFileId:base.logoFileId||''};if(strict){d.borderWidth=clamp(d.borderWidth,0,3,.5);d.titleSize=clamp(d.titleSize,10,32,16);d.logoWidth=clamp(d.logoWidth,10,80,30);}return d;}
 function renderFieldList(){const host=dialog.querySelector('#umFields');host.innerHTML=fields.map((f,i)=>`<div style="display:grid;grid-template-columns:24px 1fr 1fr;gap:5px;align-items:center;margin:4px 0"><input type="checkbox" data-fi="${i}" data-fk="enabled" ${f.enabled!==false?'checked':''}><input data-fi="${i}" data-fk="label" value="${esc(f.label||'')}" title="Nome do campo"><input data-fi="${i}" data-fk="section" value="${esc(f.section||'')}" title="Seção"></div>`).join('');host.querySelectorAll('[data-fi]').forEach(el=>el.onchange=()=>{const f=fields[Number(el.dataset.fi)],k=el.dataset.fk;f[k]=el.type==='checkbox'?el.checked:el.value;});}
 async function load(){
  const version=++loadVersion;try{
   const result=await portalJsonp({acao:'nucleo_drive_process_formats',unit,kind},60000);if(!dialog.isConnected||version!==loadVersion)return;if(!result?.sucesso)throw Error(result?.erro||'Modelo indisponível.');
   catalog=kind==='pdca'?result.pdcaFieldCatalog:kind==='sac'?result.sacFieldCatalog:result.roFieldCatalog;if(!Array.isArray(catalog)||!catalog.length)throw Error('Atualize o Apps Script para carregar os campos deste editor.');
   model=result.formats?.[kind]||{};hydrateStandards(result.documentFormatStandards||{});standardImagePreviews=result.standardImagePreviews||{};imagePreviews={...(result.gridImagePreviews||{}),...standardImagePreviews};logoPreview=result.logoPreviews?.[kind]||result.logoPreview||'';pendingLogo=null;
   fields=(model.fields||catalog.map(source=>({source,label:(kind==='sac'?result.sacDefaultLabels?.[source]:null)||source,enabled:true,section:kind==='pdca'?result.pdcaDefaultSections?.[source]||'':kind==='sac'?result.sacDefaultSections?.[source]||'':''}))).map(x=>({...x}));
   const raw=model.universalLayout;
   if(raw?.version>=2){
     layout={version:2,repeatHeader:raw.repeatHeader!==false,repeatFooter:raw.repeatFooter!==false,headerGrid:restoreSystemSources(normalizeGrid(raw.headerGrid)),bodyGrid:restoreSystemSources(normalizeGrid(raw.bodyGrid)),footerGrid:restoreSystemSources(normalizeGrid(raw.footerGrid))};nativeRncHeader=raw.nativeRncHeader&&typeof raw.nativeRncHeader==='object'?JSON.parse(JSON.stringify(raw.nativeRncHeader)):null;nativeRncFooter=raw.nativeRncFooter&&typeof raw.nativeRncFooter==='object'?JSON.parse(JSON.stringify(raw.nativeRncFooter)):null;
   }else{
     // Preserve o desenho já existente do modelo operacional. O editor universal
     // não deve "trocar" o PDCA/R.O./SAC por uma tabela nova só porque entrou em edição.
     const legacyBody=restoreSystemSources(normalizeGrid(model.layoutGrid));
     layout={version:2,repeatHeader:true,repeatFooter:true,headerGrid:standardHeaderGrid(),bodyGrid:legacyBody.length?legacyBody:defaultBodyGrid(),footerGrid:standardFooterGrid()};nativeRncHeader=null;nativeRncFooter=null;
   }
   region='body';selectedId='';
   const d={header:'',before:'',after:'',accent:'#24577b',textColor:'#222222',borderColor:'#999999',borderWidth:.5,titleSize:16,logoWidth:30,orientation:'portrait',align:'center',repeatHeader:true,repeatFooter:true,...(model.design||{})};
   dialog.innerHTML=`<div style="height:100%;display:flex;flex-direction:column"><header style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #dbe2ea"><div><b>Editor universal · ${modelName}</b><div class="small">Edite a folha diretamente. Esta estrutura é usada na emissão do PDF.</div></div><div style="display:flex;gap:7px"><button class="btn primary" id="umSave">Salvar modelo</button><button class="btn secondary" id="umClose">Fechar</button></div></header><div style="display:grid;grid-template-columns:370px minmax(0,1fr);min-height:0;flex:1"><aside style="overflow:auto;padding:12px;border-right:1px solid #e2e8f0"><label>Unidade base<select id="umUnit" ${getSession()?.role==='quality'?'disabled':''}><option value="matriz">SETA SC — Matriz</option><option value="filial">SETA ES — Unidade Linhares</option></select></label><label>Validade do modelo<select id="umScope" ${getSession()?.role==='quality'?'disabled':''}><option value="current">Somente esta unidade</option><option value="both">Matriz e Filial</option></select></label><div class="small" style="margin:-2px 0 8px">Ao escolher Matriz e Filial, este mesmo desenho é gravado nas duas unidades. Modelos que precisarem ser diferentes continuam sendo salvos por unidade.</div><label>Título<input id="umTitle" maxlength="180" value="${esc(model.title||defaultTitle)}"></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px"><label>Fonte base (pt)<input id="umFont" type="number" min="7" max="18" value="${model.fontSize||9}"></label><label>Margem (mm)<input id="umMargin" type="number" min="5" max="35" value="${model.marginMm||10}"></label></div><label>Rodapé<textarea id="umFooter" rows="2" maxlength="1500">${esc(model.footer||'')}</textarea></label><label style="display:flex;gap:7px;align-items:center"><input id="umEvidence" type="checkbox" ${model.showEvidence!==false?'checked':''} style="width:18px"> Incluir evidências</label><details open><summary><b>Cabeçalho, página e identidade</b></summary><label>Logo PNG/JPEG (até 150 KB)<input id="umLogo" type="file" accept="image/png,image/jpeg"></label><button class="btn secondary" id="umRemoveLogo" type="button">Retirar logo</button><label>Texto do cabeçalho<input id="ud_header" value="${esc(d.header)}"></label><div style="margin:8px 0;padding:9px 10px;border:1px solid #dbe6ff;background:#f7faff;border-radius:9px" class="small"><b>Dados do documento não são cadastrados no modelo.</b><br>Código, revisão, número/registro e página são apenas campos de posição. Os valores reais serão preenchidos ou calculados quando o documento for criado, revisado ou emitido.</div><label>Texto antes dos campos<textarea id="ud_before" rows="2">${esc(d.before)}</textarea></label><label>Texto depois dos campos<textarea id="ud_after" rows="2">${esc(d.after)}</textarea></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px"><label>Orientação<select id="ud_orientation"><option value="portrait" ${d.orientation!=='landscape'?'selected':''}>Retrato</option><option value="landscape" ${d.orientation==='landscape'?'selected':''}>Paisagem</option></select></label><label>Alinhamento<select id="ud_align"><option value="left" ${d.align==='left'?'selected':''}>Esquerda</option><option value="center" ${d.align==='center'?'selected':''}>Centro</option><option value="right" ${d.align==='right'?'selected':''}>Direita</option></select></label><label>Tamanho título<input id="ud_titleSize" type="number" min="10" max="32" value="${d.titleSize}"></label><label>Largura logo (mm)<input id="ud_logoWidth" type="number" min="10" max="80" value="${d.logoWidth}"></label><label>Cor destaque<input id="ud_accent" type="color" value="${color(d.accent,'#24577b')}"></label><label>Cor texto<input id="ud_textColor" type="color" value="${color(d.textColor,'#222222')}"></label><label>Cor borda padrão<input id="ud_borderColor" type="color" value="${color(d.borderColor,'#999999')}"></label><label>Esp. borda padrão<input id="ud_borderWidth" type="number" min="0" max="3" step=".25" value="${d.borderWidth}"></label></div><label style="display:flex;gap:7px;align-items:center"><input id="umRepeatHeader" type="checkbox" ${layout.repeatHeader!==false?'checked':''} style="width:18px"> Repetir cabeçalho nas páginas</label><label style="display:flex;gap:7px;align-items:center"><input id="umRepeatFooter" type="checkbox" ${layout.repeatFooter!==false?'checked':''} style="width:18px"> Repetir rodapé nas páginas</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px"><button class="btn secondary" id="umSaveHeaderStandard" type="button">Fixar cabeçalho como padrão</button><button class="btn secondary" id="umHeaderStandard" type="button">Aplicar cabeçalho padrão</button><button class="btn secondary" id="umSaveFooterStandard" type="button">Fixar rodapé como padrão</button><button class="btn secondary" id="umFooterStandard" type="button">Aplicar rodapé padrão</button></div><div id="umStandardFeedback" role="status" aria-live="polite" style="display:none;margin-top:8px;padding:9px 10px;border-radius:9px;font-size:12px;font-weight:700"></div><div class="small" style="margin-top:5px">O padrão é salvo e relido da base central antes da confirmação. Ele pode ser aplicado em R.O., SAC e PDCA sem alterar o padrão original.</div></details><div id="umCellInspector" style="margin-top:10px;border:1px solid #dbe2ea;border-radius:12px;padding:10px;background:#f8fafc"></div><details><summary><b>Campos disponíveis</b></summary><p class="small">Isto controla os nomes usados na estrutura padrão. A folha pode ter qualquer arranjo.</p><div id="umFields"></div><button class="btn secondary" id="umRebuild" type="button">Regenerar corpo com os campos</button></details><input id="umCellImage" type="file" accept="image/png,image/jpeg" hidden><p id="umStatus" class="small" role="status">Clique em uma célula da folha para editar.</p></aside><main style="overflow:auto;background:#e9edf2;padding:16px"><div style="position:sticky;top:0;z-index:80;background:#f8fafc;border:1px solid #dbe3ee;border-radius:12px;padding:9px;margin:0 auto 10px;max-width:1123px;box-shadow:0 3px 14px #0f172a12"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px"><button class="btn secondary" data-region="header">Cabeçalho</button><button class="btn secondary" data-region="body">Corpo</button><button class="btn secondary" data-region="footer">Rodapé</button><span style="width:1px;background:#cbd5e1;margin:0 3px"></span><button class="btn secondary" id="umHeaderStandardTop" type="button">Aplicar cabeçalho padrão</button><button class="btn secondary" id="umFooterStandardTop" type="button">Aplicar rodapé padrão</button></div><div id="umToolbar"></div></div><div id="umPaper" style="margin:0 auto;background:#fff;box-shadow:0 7px 28px #15223925;box-sizing:border-box"></div></main></div></div>`;
   dialog.querySelector('#umUnit').value=unit;dialog.querySelector('#umUnit').onchange=e=>{unit=e.target.value;load()};const scopeEl=dialog.querySelector('#umScope');if(scopeEl)scopeEl.value='current';dialog.querySelector('#umClose').onclick=()=>dialog.close();
   ['umTitle','umFont','umMargin','umFooter','umEvidence','umRepeatHeader','umRepeatFooter','ud_header','ud_before','ud_after','ud_orientation','ud_align','ud_titleSize','ud_logoWidth','ud_accent','ud_textColor','ud_borderColor','ud_borderWidth'].forEach(id=>{const el=dialog.querySelector('#'+id);if(el){el.oninput=()=>{layout.repeatHeader=dialog.querySelector('#umRepeatHeader').checked;layout.repeatFooter=dialog.querySelector('#umRepeatFooter').checked;renderPreview()};el.onchange=el.oninput;}});
   dialog.querySelector('#umLogo').onchange=async e=>{const f=e.target.files[0];if(!f)return;const status=dialog.querySelector('#umStatus');try{status.textContent='Enviando logo para a base central…';await ensureLogoUploaded(f);status.textContent='Logo carregada. Selecione uma célula e clique em “Colocar logo nesta célula”.';renderAll();}catch(err){status.textContent=err.message;}finally{e.target.value='';}};
   dialog.querySelector('#umRemoveLogo').onclick=()=>{const oldId=String(model.design?.logoFileId||'');pendingLogo=null;logoPreview='';model.design={...(model.design||{}),logoFileId:''};if(oldId)for(const r of ['header','body','footer'])for(const row of layout[r+'Grid'])for(const c of row.cells)if(c.imageFileId===oldId){c.type='text';c.source='';c.imageFileId='';c.text='';}renderAll();};
   function universalStandardsFromRncTemplate(){
    try{
     if(typeof getProcessTemplates!=='function')return {};
     const rnc=(getProcessTemplates()||[]).find(x=>x&&x.kind==='RNC'&&x.status!=='obsolete');
     if(!rnc)return {};
     const out={};
     const hs=rnc.headerStandard;
     if(hs&&Array.isArray(hs.headerLayout)&&hs.headerLayout.length){
      const byRow=new Map();
      hs.headerLayout.forEach((x,i)=>{const rr=Math.max(1,Number(x.row)||1);if(!byRow.has(rr))byRow.set(rr,[]);byRow.get(rr).push({...x,__i:i});});
      const logoId=String(hs.logoFileId||rnc.logoFileId||'');
      const logoData=String(hs.logoDataUrl||rnc.logoDataUrl||'');
      const bw=Math.max(.4,Number(rnc.layout?.borderWidth)||.65),fs=(Number(rnc.layout?.fontScale)||100)/100;
      const grid=[...byRow.keys()].sort((a,b)=>a-b).map(rr=>newRow(byRow.get(rr).map(x=>{
       const src=String(x.source||''),label=String(x.label||''),literal=src.startsWith('@')?src.slice(1):'';
       let over={width:clamp(x.width,5,100,25),height:clamp(x.height,3,120,7),rowSpan:clamp(x.rowSpan,1,20,1),align:['left','center','right'].includes(x.align)?x.align:'left',verticalAlign:'middle',bold:!!x.bold,fontSize:7.4*fs,labelText:'',labelBold:true,labelFontSize:6.7*fs,background:'#ffffff',textColor:'#111111',borderColor:'#777777',borderWidth:bw,borderTop:x.borderTop!==false,borderRight:x.borderRight!==false,borderBottom:x.borderBottom!==false,borderLeft:x.borderLeft!==false,borderTopColor:color(x.borderTopColor,'#777777'),borderRightColor:color(x.borderRightColor,'#777777'),borderBottomColor:color(x.borderBottomColor,'#777777'),borderLeftColor:color(x.borderLeftColor,'#777777')};
       if(src==='@logo'){
        if(logoId)over={...over,type:'image',source:'',imageFileId:logoId,text:'',bold:false};
        else over={...over,type:'text',source:'',text:'',bold:false,__needsRncLogo:true};
       }else if(src==='title'){
        over={...over,type:'special',source:'#TITLE',text:'',labelText:label,bold:true};
       }else if(src==='code'){
        over={...over,type:'special',source:'#CODE',text:'',labelText:label||'Código',bold:false};
       }else if(src==='revision'){
        over={...over,type:'special',source:'#REVISION',text:'',labelText:label||'Revisão',bold:false};
       }else if(x.id==='h-register'){
        over={...over,type:'special',source:'#REGISTER',text:'',labelText:label||'Registro',bold:false};
       }else if(x.id==='h-page'){
        over={...over,type:'special',source:'#PAGE',text:'',labelText:label||'Página',bold:false};
       }else if(src==='@label'){
        over={...over,type:'text',source:'',text:label||String(x.value||''),labelText:'',bold:true};
       }else if(src.startsWith('@')){
        over={...over,type:'text',source:'',text:literal||String(x.value||''),labelText:label,bold:!!x.bold};
       }else{
        over={...over,type:'text',source:'',text:String(x.value||''),labelText:label,bold:!!x.bold};
       }
       return newCell(over);
      })));
      out.header={version:5,grid,repeat:rnc.repeatHeaderOnPages!==false,nativeRncHeader:{version:1,headerLayout:JSON.parse(JSON.stringify(hs.headerLayout)),logoFileId:logoId,logoDataUrl:logoData,logoText:String(hs.logoText||rnc.logoText||'SETA'),accent:String(rnc.accent||'#1f4e78'),layout:{logoWidth:Number(hs.layout?.logoWidth||rnc.layout?.logoWidth)||19,metaWidth:Number(hs.layout?.metaWidth||rnc.layout?.metaWidth)||25,headerHeight:Number(hs.layout?.headerHeight||rnc.layout?.headerHeight)||13,borderWidth:bw,fontScale:Number(rnc.layout?.fontScale)||100}},identity:{logoFileId:logoId,logoDataUrl:logoData,logoWidth:Number(hs.layout?.logoWidth||rnc.layout?.logoWidth)||30,align:'center',borderWidth:bw}};
      if(logoId&&logoData){standardImagePreviews[logoId]=logoData;imagePreviews[logoId]=logoData;}
      else if(logoId&&rnc.logoDataUrl){standardImagePreviews[logoId]=String(rnc.logoDataUrl);imagePreviews[logoId]=String(rnc.logoDataUrl);}
     }
     const fs=rnc.footerStandard;
     if(fs){
      const text=String(fs.footerText||rnc.footerText||'');
      const footerSections=JSON.parse(JSON.stringify(fs.footerSections||[]));
      const footerFields=JSON.parse(JSON.stringify(fs.footerFields||[]));
      if(text||footerSections.length||footerFields.length){
       const footerGrid=[];
       const accent=String(rnc.accent||'#1f4e78'),fbw=Math.max(.4,Number(rnc.layout?.borderWidth)||.65),ffs=(Number(rnc.layout?.fontScale)||100)/100;
       const enabledSections=footerSections.filter(x=>x&&x.enabled!==false);
       for(const sx of enabledSections){
        footerGrid.push(newRow([newCell({type:'text',source:'',text:String(sx.label||''),width:100,height:Number(rnc.layout?.sectionHeight)||5,fontSize:7.2*ffs,bold:true,align:['left','center','right'].includes(sx.align)?sx.align:'left',background:accent,textColor:'#ffffff',borderWidth:fbw,borderTop:true,borderRight:true,borderBottom:true,borderLeft:true,borderTopColor:'#111111',borderRightColor:'#111111',borderBottomColor:'#111111',borderLeftColor:'#111111'})]));
        const secFields=footerFields.filter(x=>x&&x.section===sx.id);
        const rowNums=[...new Set(secFields.map(x=>Math.max(1,Number(x.row)||1)))].sort((a,b)=>a-b);
        for(const rr of rowNums){
         const rcells=secFields.filter(x=>Math.max(1,Number(x.row)||1)===rr).map(x=>{
          const src=String(x.source||''),literal=src.startsWith('@')?src.slice(1):'';
          let source='',type='text',value=literal;
          if(src==='title'){source='#TITLE';type='special';value='';}
          else if(src==='code'){source='#CODE';type='special';value='';}
          else if(src==='revision'){source='#REVISION';type='special';value='';}
          else if(x.id==='h-register'||src==='#REGISTER'){source='#REGISTER';type='special';value='';}
          else if(x.id==='h-page'||src==='#PAGE'){source='#PAGE';type='special';value='';}
          else if(catalog.includes(src)){source=src;type='field';value='';}
          else if(src&&!src.startsWith('@')){value=String(x.value||'');}
          return newCell({type,source,text:value,labelText:String(x.label||''),labelBold:true,labelFontSize:6.5*ffs,width:clamp(x.width,5,100,25),height:clamp(x.height,3,120,Number(rnc.layout?.rowHeight)||7),rowSpan:clamp(x.rowSpan,1,20,1),fontSize:8*ffs,align:['left','center','right'].includes(x.align)?x.align:'left',borderWidth:fbw,borderTop:true,borderRight:true,borderBottom:true,borderLeft:true,borderTopColor:'#777777',borderRightColor:'#777777',borderBottomColor:'#777777',borderLeftColor:'#777777'});
         });
         if(rcells.length)footerGrid.push(newRow(rcells));
        }
       }
       if(text)footerGrid.push(newRow([newCell({type:'text',source:'',text,width:100,fontSize:7*ffs,align:'center',height:8,borderWidth:fbw,borderTop:true,borderRight:true,borderBottom:true,borderLeft:true,borderTopColor:'#777777',borderRightColor:'#777777',borderBottomColor:'#777777',borderLeftColor:'#777777'})]));
       out.footer={version:5,grid:footerGrid,repeat:rnc.repeatFooterOnPages!==false,nativeRncFooter:{version:1,footerText:text,sections:footerSections,fieldLayout:footerFields,accent:accent,layout:{rowHeight:Number(rnc.layout?.rowHeight)||7,borderWidth:fbw,fontScale:Number(rnc.layout?.fontScale)||100,sectionHeight:Number(rnc.layout?.sectionHeight)||5}}};
      }
     }
     return out;
    }catch(_){return {};}
   }
   const reloadStandards=async()=>{
    // Primeiro tenta o padrão universal central salvo por unidade na biblioteca de modelos.
    try{
     const holder=normalizeRncTemplate(getProcessTemplates().find(x=>x?.kind==='RNC'&&x.status!=='obsolete')||defaultRncProcessTemplate());
     const centralUniversal=holder.universalStandardsByUnit?.[unit];
     if(centralUniversal?.header||centralUniversal?.footer){
      if(centralUniversal.header)standards.header={...centralUniversal.header,grid:normalizeGrid(centralUniversal.header.grid||[])};
      if(centralUniversal.footer)standards.footer={...centralUniversal.footer,grid:normalizeGrid(centralUniversal.footer.grid||[])};
      writeStandardsCache();
      return standards;
     }
    }catch(_){ }
    let check=null,centralError=null;
    try{check=await portalJsonp({acao:'nucleo_drive_process_formats',unit,kind},60000);}catch(e){centralError=e;}
    if(check?.sucesso){
     hydrateStandards(check.documentFormatStandards||{}, {allowCache:true});
     standardImagePreviews=check.standardImagePreviews||{};
     Object.assign(imagePreviews,standardImagePreviews);
     // A RNC e o editor universal historicamente salvaram padrões em coleções diferentes.
     // Se o padrão universal não existir, usa diretamente o padrão confirmado da RNC.
     const rncFallback=universalStandardsFromRncTemplate();
     if(rncFallback.header?.nativeRncHeader)standards.header=rncFallback.header;else if(!standards.header&&rncFallback.header)standards.header=rncFallback.header;
     if(rncFallback.footer)standards.footer=rncFallback.footer;
     if(standards.header||standards.footer)writeStandardsCache();
     return standards;
    }
    hydrateStandards({}, {allowCache:true});
    const rncFallback=universalStandardsFromRncTemplate();
    if(rncFallback.header?.nativeRncHeader)standards.header=rncFallback.header;else if(!standards.header&&rncFallback.header)standards.header=rncFallback.header;
    if(rncFallback.footer)standards.footer=rncFallback.footer;
    if(standards.header||standards.footer){writeStandardsCache();return standards;}
    throw new Error(check?.erro||centralError?.message||'Não foi possível ler os padrões da base central.');
   };
   const applyHeaderStandard=async(button)=>{
    const original=button?.textContent||'Aplicar cabeçalho padrão';
    try{
     if(button){button.disabled=true;button.textContent='Aplicando…';}
     showStandardFeedback('Buscando cabeçalho padrão na base central…','info');
     await reloadStandards();
     const st=standards.header;if(!st||!Array.isArray(st.grid)||!st.grid.length)throw new Error('Ainda não existe cabeçalho padrão salvo para esta unidade.');
     nativeRncHeader=null;
     layout.headerGrid=normalizeGrid(JSON.parse(JSON.stringify(st.grid)));
     layout.repeatHeader=st.repeat!==false;const repeat=dialog.querySelector('#umRepeatHeader');if(repeat)repeat.checked=layout.repeatHeader;
     const ident=st.identity||{},set=(id,val)=>{const el=dialog.querySelector('#'+id);if(el&&val!==undefined&&val!==null)el.value=val;};
     set('ud_accent',ident.accent);set('ud_textColor',ident.textColor);set('ud_borderColor',ident.borderColor);set('ud_borderWidth',ident.borderWidth);set('ud_titleSize',ident.titleSize);set('ud_logoWidth',ident.logoWidth);set('ud_align',ident.align);
     const sourceLogoId=String(ident.logoFileId||'');
     let appliedLogoId=sourceLogoId;
     // A logo de um padrão pode ter sido salva pelo editor da RNC em outra pasta do Drive.
     // Ao aplicar o padrão em R.O./SAC/PDCA, sempre clonamos a imagem para a pasta de logos
     // da unidade/modelos operacionais. Assim o documento recebe uma cópia própria e editável
     // e não falha na validação com “Logo não pertence aos modelos desta unidade”.
     if(ident.logoDataUrl&&/^data:image\/(png|jpeg);base64,/i.test(String(ident.logoDataUrl))){
      const m=String(ident.logoDataUrl).match(/^data:(image\/(?:png|jpeg));base64,(.+)$/i);
      if(m){
       const up=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit,kind:'logo',modelKind:kind,fileData:m[2]});
       const clonedId=String(up.logoFileId||'');
       if(clonedId){appliedLogoId=clonedId;logoPreview=String(ident.logoDataUrl);imagePreviews[clonedId]=logoPreview;standardImagePreviews[clonedId]=logoPreview;}
      }
     }
     if(appliedLogoId){
      model.design={...(model.design||{}),logoFileId:appliedLogoId};
      if(standardImagePreviews[appliedLogoId])logoPreview=standardImagePreviews[appliedLogoId];
      let placed=false;
      for(const row of layout.headerGrid)for(const c of row.cells){
       if(c.__needsRncLogo||(sourceLogoId&&c.imageFileId===sourceLogoId)||(!c.imageFileId&&c.type==='text'&&!c.source&&!c.text&&Number(c.width)<=30)){
        c.type='image';c.source='';c.imageFileId=appliedLogoId;c.text='';delete c.__needsRncLogo;placed=true;
       }
      }
      if(!placed&&layout.headerGrid[0]?.cells?.[0]&&logoPreview){const c=layout.headerGrid[0].cells[0];c.type='image';c.source='';c.imageFileId=appliedLogoId;c.text='';}
     }
     region='header';selectedId=layout.headerGrid[0]?.cells[0]?.id||'';renderAll();showStandardFeedback('Cabeçalho padrão aplicado como cópia editável. Você pode alterar textos, campos, bordas e medidas sem mudar o padrão salvo.','success');
     if(button){button.textContent='✓ Cabeçalho aplicado';setTimeout(()=>{button.textContent=original},1800);}
    }catch(err){showStandardFeedback('Não foi possível aplicar o cabeçalho padrão: '+(err?.message||err),'error');if(button)button.textContent=original;}finally{if(button)button.disabled=false;}
   };
   const applyFooterStandard=async(button)=>{
    const original=button?.textContent||'Aplicar rodapé padrão';
    try{
     if(button){button.disabled=true;button.textContent='Aplicando…';}
     showStandardFeedback('Buscando rodapé padrão na base central…','info');
     await reloadStandards();
     const st=standards.footer;if(!st||(!Array.isArray(st.grid)&&!st.nativeRncFooter))throw new Error('Ainda não existe rodapé padrão salvo para esta unidade.');
     nativeRncFooter=null;
     layout.footerGrid=Array.isArray(st.grid)?normalizeGrid(JSON.parse(JSON.stringify(st.grid))):[];
     layout.repeatFooter=st.repeat!==false;const repeat=dialog.querySelector('#umRepeatFooter');if(repeat)repeat.checked=layout.repeatFooter;
     region='footer';selectedId=layout.footerGrid[0]?.cells[0]?.id||'';renderAll();showStandardFeedback('Rodapé padrão aplicado como cópia editável. Você pode alterar textos, campos, bordas e medidas sem mudar o padrão salvo.','success');
     if(button){button.textContent='✓ Rodapé aplicado';setTimeout(()=>{button.textContent=original},1800);}
    }catch(err){showStandardFeedback('Não foi possível aplicar o rodapé padrão: '+(err?.message||err),'error');if(button)button.textContent=original;}finally{if(button)button.disabled=false;}
   };
   dialog.querySelector('#umSaveHeaderStandard').onclick=async e=>{const btn=e.currentTarget;try{await saveStandard('header',btn)}catch(err){btn.disabled=false;btn.textContent='Fixar cabeçalho como padrão';showStandardFeedback('Não foi possível salvar o cabeçalho padrão: '+(err?.message||err),'error');}};
   dialog.querySelector('#umSaveFooterStandard').onclick=async e=>{const btn=e.currentTarget;try{await saveStandard('footer',btn)}catch(err){btn.disabled=false;btn.textContent='Fixar rodapé como padrão';showStandardFeedback('Não foi possível salvar o rodapé padrão: '+(err?.message||err),'error');}};
   dialog.querySelector('#umHeaderStandard').onclick=e=>applyHeaderStandard(e.currentTarget);
   dialog.querySelector('#umFooterStandard').onclick=e=>applyFooterStandard(e.currentTarget);
   dialog.querySelector('#umHeaderStandardTop').onclick=e=>applyHeaderStandard(e.currentTarget);
   dialog.querySelector('#umFooterStandardTop').onclick=e=>applyFooterStandard(e.currentTarget);
   dialog.querySelector('#umCellImage').onchange=async e=>{try{dialog.querySelector('#umStatus').textContent='Enviando imagem…';await uploadCellImage(e.target.files[0]);dialog.querySelector('#umStatus').textContent='Imagem incluída na célula. Salve o modelo para gravar o layout.';}catch(err){dialog.querySelector('#umStatus').textContent=err.message;}finally{e.target.value='';}};
   dialog.querySelector('#umRebuild').onclick=()=>{if(!confirm('Substituir o corpo atual pela grade gerada a partir dos campos?'))return;layout.bodyGrid=defaultBodyGrid();region='body';selectedId='';renderAll();};
   async function cloneFormatAssetsForUnit(targetUnit,format){
    const copy=JSON.parse(JSON.stringify(format||{}));
    if(targetUnit===unit)return copy;
    const ids=new Set();
    const logoId=String(copy?.design?.logoFileId||'');if(logoId)ids.add(logoId);
    const grids=[copy?.layoutGrid,copy?.universalLayout?.headerGrid,copy?.universalLayout?.bodyGrid,copy?.universalLayout?.footerGrid];
    grids.forEach(g=>(g||[]).forEach(r=>(r?.cells||[]).forEach(c=>{const id=String(c?.imageFileId||'');if(id)ids.add(id)})));
    const idMap={};
    for(const oldId of ids){
     let dataUri=String(imagePreviews[oldId]||standardImagePreviews[oldId]||'');
     if(!dataUri&&oldId===logoId)dataUri=String(logoPreview||'');
     const m=dataUri.match(/^data:image\/(?:png|jpeg|jpg|webp);base64,(.+)$/i);
     if(!m)throw new Error('Não foi possível copiar uma imagem do modelo para a outra unidade. Reabra o modelo e tente novamente.');
     const up=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit:targetUnit,kind:'logo',modelKind:kind,fileData:m[1]});
     const newId=String(up?.logoFileId||'');if(!newId)throw new Error('A base central não confirmou a cópia de uma imagem para '+(targetUnit==='filial'?'Filial':'Matriz')+'.');
     idMap[oldId]=newId;
    }
    if(copy.design?.logoFileId&&idMap[copy.design.logoFileId])copy.design.logoFileId=idMap[copy.design.logoFileId];
    grids.forEach(g=>(g||[]).forEach(r=>(r?.cells||[]).forEach(c=>{if(c?.imageFileId&&idMap[c.imageFileId])c.imageFileId=idMap[c.imageFileId]})));
    return copy;
   }
   dialog.querySelector('#umSave').onclick=async e=>{const btn=e.currentTarget,status=dialog.querySelector('#umStatus');btn.disabled=true;try{if(!String(dialog.querySelector('#umTitle').value||'').trim())throw new Error('Informe o título.');if(!fields.length||fields.some(f=>!String(f.label||'').trim()))throw new Error('Confira os nomes dos campos.');if(!fields.some(f=>f.enabled!==false))throw new Error('Mantenha pelo menos um campo disponível.');const font=clamp(dialog.querySelector('#umFont').value,7,18,9),margin=clamp(dialog.querySelector('#umMargin').value,5,35,10),design=readDesign(true);if(pendingLogo){status.textContent='Enviando logo…';const up=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit,kind:'logo',modelKind:kind,...pendingLogo});design.logoFileId=up.logoFileId;model.design={...(model.design||{}),logoFileId:up.logoFileId};pendingLogo=null;}else design.logoFileId=model.design?.logoFileId||design.logoFileId||'';layout.repeatHeader=dialog.querySelector('#umRepeatHeader').checked;layout.repeatFooter=dialog.querySelector('#umRepeatFooter').checked;const format={title:dialog.querySelector('#umTitle').value.trim(),footer:dialog.querySelector('#umFooter').value,fontSize:font,labels:model.labels||[],fields:fields.map(f=>({...f,enabled:f.enabled!==false,label:String(f.label||'').trim(),section:String(f.section||'').trim()})),marginMm:margin,labelColor:model.labelColor||'#f1f4f3',showEvidence:dialog.querySelector('#umEvidence').checked,design,layoutGrid:backendSafeGrid(layout.bodyGrid),universalLayout:{version:4,headerGrid:backendSafeGrid(layout.headerGrid),bodyGrid:backendSafeGrid(layout.bodyGrid),footerGrid:backendSafeGrid(layout.footerGrid),repeatHeader:layout.repeatHeader,repeatFooter:layout.repeatFooter,nativeRncHeader:nativeRncHeader?JSON.parse(JSON.stringify(nativeRncHeader)):null,nativeRncFooter:nativeRncFooter?JSON.parse(JSON.stringify(nativeRncFooter)):null}};const both=dialog.querySelector('#umScope')?.value==='both'&&getSession()?.role!=='quality';const targets=both?['matriz','filial']:[unit];let primarySaved=null;for(const targetUnit of targets){status.textContent=both?'Salvando modelo em '+(targetUnit==='filial'?'Filial':'Matriz')+'…':'Salvando e aguardando confirmação da base central…';const targetFormat=targetUnit===unit?format:await cloneFormatAssetsForUnit(targetUnit,format);const saved=await nucleoAdminDriveMutation('nucleo_drive_process_formats',{unit:targetUnit,kind,data:JSON.stringify(targetFormat)});if(saved?.sucesso===false)throw new Error((targetUnit==='filial'?'Filial':'Matriz')+': '+(saved?.erro||'A base central recusou o salvamento do modelo.'));if(targetUnit===unit)primarySaved=saved;}model=primarySaved?.formats?.[kind]||{...(model||{}),...format};status.style.color='';status.style.fontWeight='';status.textContent=both?'Modelo salvo e confirmado para Matriz e Filial. As duas unidades usarão este mesmo desenho nas próximas emissões de '+modelName+'.':'Modelo salvo e confirmado. A grade desta folha será usada nas próximas emissões de '+modelName+'.';}catch(err){const msg=String(err?.message||err||'Erro ao salvar o modelo.');status.textContent=msg;status.style.color='#9f1239';status.style.fontWeight='700';try{rncStandardFeedback('Erro ao salvar: '+msg,'error')}catch(_){ }btn.title=msg;}finally{btn.disabled=false;}};
   renderFieldList();renderAll();
  }catch(error){if(version!==loadVersion)return;dialog.innerHTML='<div style="padding:20px"><p>'+esc(error.message)+'</p><button class="btn secondary">Fechar</button></div>';dialog.querySelector('button').onclick=()=>dialog.close();}
 }
 await load();
}


// Lista de documentos da categoria consultada diretamente na base central.
function nucleoInstallDocumentRequestCatalog(){
 const type=document.getElementById('admModCode'),unit=document.getElementById('ndRequestUnit'),title=document.getElementById('admModTitle');
 if(!type||!unit||!title)return;
 const label=title.closest('label');label.style.display='none';title.value='';
 const container=document.createElement('label'),caption=document.createElement('span'),select=document.createElement('select'),status=document.createElement('span'),retry=document.createElement('button');
 caption.className='small';caption.textContent='Qual documento você precisa? *';select.id='ndRequestDocument';status.className='small';status.setAttribute('role','status');retry.type='button';retry.className='btn secondary';retry.textContent='Tentar consultar novamente';retry.hidden=true;
 container.append(caption,select,status,retry);label.after(container);
 let generation=0,autoProduct='',autoLanguage='';
 const clearAuto=()=>{const product=document.getElementById('admModProduct'),lang=document.getElementById('admModLanguage');if(product&&autoProduct&&product.value===autoProduct)product.value='';if(lang&&autoLanguage&&lang.value===autoLanguage)lang.value='Português';autoProduct='';autoLanguage='';};
 const option=(value,text)=>{const op=document.createElement('option');op.value=value;op.textContent=text;return op;};
 const refresh=async()=>{
  const revision=++generation,category=type.value,selectedUnit=unit.value;
  clearAuto();title.value='';select.replaceChildren(option('',category?'Consultando documentos…':'Selecione primeiro a categoria'));select.disabled=true;retry.hidden=true;status.textContent='';
  if(!category||!selectedUnit)return;
  try{
    const res=await portalJsonp({acao:'nucleo_test_docs_read',mode:'catalog',unit:selectedUnit,code:category},30000);
    if(revision!==generation||!select.isConnected)return;
    if(!res?.sucesso)throw Error(res?.erro||'Consulta não confirmada.');
    const rows=Array.isArray(res.documents)?res.documents:[];
    select.replaceChildren(option('',rows.length?'Selecione o documento':'Nenhum documento cadastrado nesta categoria'));
    rows.forEach(d=>{
     const details=[d.productCode?'Produto: '+d.productCode:'',d.language||'',d.version?'Rev. '+d.version:'',d.fillable?'Requer preparação pelo SGQ':''].filter(Boolean);
     const o=option(d.id,d.name+(details.length?' — '+details.join(' · '):''));o.dataset.title=d.name;o.dataset.product=d.productCode||'';o.dataset.language=d.language||'';select.append(o);
    });
    select.append(option('__other__','Não encontrei o documento — solicitar ao SGQ'));
    select.disabled=false;status.textContent=rows.length?rows.length+' documento(s) vigente(s) disponíveis.':'Nenhum documento vigente cadastrado. Você pode encaminhar a necessidade ao SGQ.';
  }catch(e){if(revision!==generation||!select.isConnected)return;select.replaceChildren(option('','Não foi possível consultar os documentos'));status.textContent=e.message;retry.hidden=false;}
 };
 select.addEventListener('change',()=>{
  clearAuto();const chosen=select.selectedOptions[0];
  title.value=select.value==='__other__'?standardDocumentTypeLabel(type.value,unit.value)+' — solicitação ao SGQ':chosen?.dataset.title||'';
  const product=document.getElementById('admModProduct'),lang=document.getElementById('admModLanguage');
  if(product&&chosen?.dataset.product){product.value=chosen.dataset.product;autoProduct=product.value;}
  if(lang&&chosen?.dataset.language&&Array.from(lang.options).some(o=>o.value===chosen.dataset.language)){lang.value=chosen.dataset.language;autoLanguage=lang.value;}
 });
 type.addEventListener('change',refresh);unit.addEventListener('change',refresh);retry.onclick=refresh;refresh();
}

// Abre o arquivo entregue diretamente na lista, usando a mesma consulta autenticada.
function nucleoDocumentListOpenButton(r){
 if(!r||!nucleoPersonFeatureCan('documents','consult'))return '';
 const staff=isAdmin(),done=r.status==='done',ready=['doc_ready','ready'].includes(r.status);
 if(!done&&!(staff&&ready))return '';
 if(!staff&&!nucleoTestDocsOwnRequest(r))return '';
 const history=done?(r.testDeliveryId||getDocumentDeliveries().filter(d=>d.requestId===r.id&&d.unit===r.unit&&d.fileId).sort((a,b)=>String(b.deliveredAt||b.sentAt||'').localeCompare(String(a.deliveredAt||a.sentAt||'')))[0]?.id):'';
 const kind=history?'delivery':'requested',id=history||r.generatedDocumentId;
 if(!id)return '';
 return `<button class="btn primary" type="button" onclick="nucleoTestDocsPreview('${kind}','${escapeHtml(id)}')">Abrir documento</button>`;
}
