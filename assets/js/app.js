// === Helpers ===
const $ = (q, ctx=document) => ctx.querySelector(q);
const $$ = (q, ctx=document) => Array.from(ctx.querySelectorAll(q));
const formatCL = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long' });

// --- RUT ---
function limpiarRut(rut){ return (rut||'').replace(/[.\-]/g,'').toUpperCase(); }
function formatearRut(rut){
  let limpio = limpiarRut(rut);
  if(!limpio) return '';
  let cuerpo = limpio.slice(0, -1);
  let dv = limpio.slice(-1);
  let r = ''; let i = 0;
  for(let j=cuerpo.length-1; j>=0; j--){ r = cuerpo[j] + r; i++; if(i%3===0 && j!==0) r = '.' + r; }
  return (cuerpo? r : '') + (dv? '-' + dv : '');
}
function dvRut(cuerpo){
  let suma = 0, mul = 2;
  for(let i=cuerpo.length-1; i>=0; i--){ suma += parseInt(cuerpo[i],10) * mul; mul = (mul===7) ? 2 : mul+1; }
  const res = 11 - (suma % 11);
  if(res === 11) return '0'; if(res === 10) return 'K'; return String(res);
}
function validarRut(rut){
  const limpio = limpiarRut(rut);
  if(limpio.length < 2) return false;
  const cuerpo = limpio.slice(0,-1);
  const dv = limpio.slice(-1);
  if(!/^\d+$/.test(cuerpo)) return false;
  return dvRut(cuerpo) === dv.toUpperCase();
}

// --- Settings ---
function getCfg(key, def=''){ return localStorage.getItem(key) || def; }

function loadCfgIntoUI(){
  const titulo = getCfg('cfg.titulo', 'Encabezado de la institución');
  $('#brand-initial').textContent = (titulo || 'HC').trim().slice(0,2).toUpperCase();

  // Default date = today
  const df = $('#pacienteFecha');
  if(df && !df.value){
    const t = new Date(); const mm=('0'+(t.getMonth()+1)).slice(-2); const dd=('0'+t.getDate()).slice(-2);
    df.value = `${t.getFullYear()}-${mm}-${dd}`;
  }

  // RUT live format/validate
  const rutI = $('#pacienteRut');
  const status = $('#rutEstado');
  if(rutI && status){
    rutI.addEventListener('input', e => {
      rutI.value = formatearRut(rutI.value);
      if(rutI.value.length >= 3){
        if(validarRut(rutI.value)){ status.textContent = 'RUT válido'; status.style.color = '#15803d'; }
        else{ status.textContent = 'RUT inválido'; status.style.color = '#b91c1c'; }
      }else{ status.textContent = ''; }
    });
  }
}

// --- Patient meta ---
function patientMeta(){
  const nombre = ($('#pacienteNombre')?.value || '').trim() || '—';
  const rut = ($('#pacienteRut')?.value || '').trim() || '—';
  const edadVal = ($('#pacienteEdad')?.value || '').trim();
  const edadTx = edadVal ? `${edadVal} años` : '—';
  const fechaI = $('#pacienteFecha');
  const d = (fechaI && fechaI.value) ? new Date(fechaI.value + 'T00:00:00') : new Date();
  const fechaTx = formatCL.format(d);
  return `<div class="page-patient">
    <div><strong>Paciente:</strong> ${nombre}</div>
    <div><strong>RUT:</strong> ${rut}</div>
    <div><strong>Edad:</strong> ${edadTx}</div>
    <div><strong>Fecha:</strong> ${fechaTx}</div>
  </div>`;
}


function autoFillGESFromCfg(){
  const setIfEmpty = (id, val) => { const el=document.getElementById(id); if(!el) return; if(!el.value) el.value = val||''; };
  const g = (k,d='') => localStorage.getItem(k) || d;

  // Notificador desde Configuración
  setIfEmpty('gesNotifNombre', g('cfg.ges.notifNombre',''));
  setIfEmpty('gesNotifRut', g('cfg.ges.notifRut',''));
  setIfEmpty('gesTelefono', g('cfg.ges.telefono',''));
  setIfEmpty('gesEmail', g('cfg.ges.email',''));

  // Fecha/hora actuales si no hay valores
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = ('0'+(now.getMonth()+1)).slice(-2);
  const dd = ('0'+now.getDate()).slice(-2);
  const hh = ('0'+now.getHours()).slice(-2);
  const mi = ('0'+now.getMinutes()).slice(-2);

  setIfEmpty('gesFechaNotif', `${yyyy}-${mm}-${dd}`);
  setIfEmpty('gesHora', `${hh}:${mi}`);
}

// --- Exams helpers ---
function gatherList(selector){ return $$(selector).filter(x=>x.checked).map(x=>x.value); }
function buildSectionHTML(title, items){
  if(!items || items.length===0) return '';
  return `<div class="section"><div class="section-title">${title}</div><ul class="clean">${items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`;
}

// --- Settings getters for images/texts ---
function cfgTextsAndImages(){
  return {
    titulo: getCfg('cfg.titulo','Encabezado de la institución'),
    footer: getCfg('cfg.footerText',''),
    logo: getCfg('cfg.logo',''),
    firma: getCfg('cfg.firma',''),
    timbre: getCfg('cfg.timbre',''),
    profNombre: getCfg('cfg.profNombre',''),
    profRut: getCfg('cfg.profRut',''),
    profEsp: getCfg('cfg.profEsp',''),
  };
}

// --- Header/Signature/Footer ---
function pageHeaderHTML(cfg){
  return `<div class="page-header">
    ${cfg.logo ? `<img src="${cfg.logo}" alt="Logo" />` : ''}
    <div class="hdr-title">${cfg.titulo}</div>
  </div>`;
}
function pageSignatureHTML(cfg){
  const id = [cfg.profNombre, cfg.profRut, cfg.profEsp].filter(Boolean).join(' · ');
  const firma = cfg.firma ? `<img class="sign-firma" src="${cfg.firma}" alt="Firma" />` : '';
  const timbre = cfg.timbre ? `<img class="sign-timbre" src="${cfg.timbre}" alt="Timbre" />` : '';
  return `<div class="page-sign">
    <div class="sign-left">
      <div style="display:flex; align-items:flex-end; gap:12px;">
        ${firma}
        ${timbre}
      </div>
      <div class="sign-id">${id}</div>
    </div>
  </div>`;
}
function pageFooterHTML(cfg){
  return `<div class="page-footer">${cfg.footer || ''}</div>`;
}

// --- Lists from textarea ---
function renderListFromTextarea(text){
  if(!text) return '';
  const lines = text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!lines.length) return '';
  const ordered = lines.some(l => /^\d+[\.)]\s+/.test(l));
  const items = lines.map(l => l.replace(/^[-•\d]+[\.)]?\s*/, ''));
  if(ordered){ return '<ol>' + items.map(li => '<li>'+li+'</li>').join('') + '</ol>'; }
  return '<ul class="clean">' + items.map(li => '<li>'+li+'</li>').join('') + '</ul>';
}

// --- Section toggle ---
function setupSectionToggles(){
  $$('.section-toggle').forEach(chk => {
    chk.addEventListener('change', e => {
      const target = $(chk.dataset.target);
      if(!target) return;
      target.classList.toggle('hidden', !chk.checked);
      if(chk.checked && chk.dataset.target==='#sec-ges'){ try{ autoFillGESFromCfg(); }catch(e){} }
    });
  });
  const toggleAll = $('#toggleTodos');
  if(toggleAll){
    toggleAll.addEventListener('change', e => {
      const val = e.target.checked;
      $$('.section-toggle').forEach(chk => {
        chk.checked = val;
        const target = $(chk.dataset.target);
        if(target) target.classList.toggle('hidden', !val);
      });
    });
  }
}
function isSelected(selId){ const sec = document.querySelector(selId); return sec && !sec.classList.contains('hidden'); }

// --- Peritaje paste sanitizer ---
function sanitizePeritajeHTML(html){
  const template = document.createElement('template');
  template.innerHTML = html;

  // Allow safe tags incl. headings
  const allow = new Set(['P','BR','B','STRONG','I','EM','U','OL','UL','LI','DIV','SPAN','H1','H2','H3','H4']);

  const keepFontSize = (el) => {
    const s = (el.getAttribute('style')||'').toLowerCase();
    const m = s.match(/font-size\s*:\s*([\d\.]+)\s*(px|pt|em|rem)\s*;?/);
    el.removeAttribute('style');
    if(m){ el.style.fontSize = m[1] + m[2]; }
  };

  const clean = (node) => {
    if(node.nodeType===Node.TEXT_NODE) return node.cloneNode();
    if(node.nodeType!==Node.ELEMENT_NODE) return document.createTextNode('');
    if(!allow.has(node.tagName)) return document.createDocumentFragment();
    const el = document.createElement(node.tagName);
    if(['P','SPAN','DIV'].includes(node.tagName)){ keepFontSize(node); if(node.getAttribute('style')) el.setAttribute('style', node.getAttribute('style')); }
    for(const ch of node.childNodes){ el.appendChild(clean(ch)); }
    return el;
  };

  const container = document.createElement('div');
  Array.from(template.content.childNodes).forEach(ch => container.appendChild(clean(ch)));

  // Trim empty p/li
  container.querySelectorAll('p,li').forEach(el => {
    const txt = (el.textContent||'').replace(/\u00a0/g,' ').trim();
    if(!txt) el.remove();
  });

  return container.innerHTML;
}

function setupPeritajePasteHandler(){
  const ed = document.getElementById('peritajeTexto');
  if(!ed) return;
  
  // Evitar registrar dos veces el listener de 'paste'
  if(ed.__pasteWired) return;
  ed.__pasteWired = true;
ed.addEventListener('paste', (e) => {
    const dt = e.clipboardData;
    if(!dt) return;
    const html = dt.getData('text/html');
    const text = dt.getData('text/plain');
    if(html){
      e.preventDefault();
      const cleanHTML = sanitizePeritajeHTML(html);
      document.execCommand('insertHTML', false, cleanHTML);
    } else if(text){
      e.preventDefault();
      const lines = text.replace(/\r/g,'').split('\n');
      let htmlOut = '';
      let inUL = false, inOL = false;
      const closeLists = () => { if(inUL){htmlOut+='</ul>'; inUL=false;} if(inOL){htmlOut+='</ol>'; inOL=false;} };
      for(const raw of lines){
        const l = raw.trim();
        if(/^(-|\*)\s+/.test(l)){
          if(inOL){ htmlOut += '</ol>'; inOL=false; }
          if(!inUL){ htmlOut += '<ul>'; inUL=true; }
          htmlOut += '<li>' + l.replace(/^(-|\*)\s+/, '') + '</li>';
        }else if(/^\d+[\.)]\s+/.test(l)){
          if(inUL){ htmlOut += '</ul>'; inUL=false; }
          if(!inOL){ htmlOut += '<ol>'; inOL=true; }
          htmlOut += '<li>' + l.replace(/^\d+[\.)]\s+/, '') + '</li>';
        }else if(l){
          closeLists();
          htmlOut += '<p>' + l + '</p>';
        }else{
          closeLists();
        }
      }
      closeLists();
      document.execCommand('insertHTML', false, htmlOut || '<p></p>');
    }
  });
}

// --- Pages ---
function buildPages(){
  const cfg = cfgTextsAndImages();
  const sangre = gatherList('.chk.sangre');
  const sangExtraTx = (document.getElementById('sangreExtra')?.value || '').trim();
  if(sangExtraTx){
    const extras = sangExtraTx.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    sangre.push(...extras);
  }
  const orina = gatherList('.chk.orina');
  const cardio = gatherList('.chk.cardio');
  const img = $('#imgTexto') ? $('#imgTexto').value.trim() : '';

  let pages = [];

  // Exámenes
  if(isSelected('#sec-examenes') && (sangre.length || orina.length)){
    let body = '<div class="columns-2">';
    if(sangre.length) body += buildSectionHTML('Analítica Sanguínea', sangre);
    if(orina.length)  body += buildSectionHTML('Orina', orina);
    body += '</div>';
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }
  // Imagenológicos
  if(isSelected('#sec-examenes') && img){
    let body = `<div class="section"><div class="section-title">Imagenológicos</div><div>${img.replace(/\n/g,'<br>')}</div></div>`;
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }
  // Cardiológicos
  if(isSelected('#sec-examenes') && cardio.length){
    let body = buildSectionHTML('Cardiológicos', cardio);
    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}${patientMeta()}
      <div class="page-body">${body}</div>
      ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
    </div></div>`);
  }

  // Interconsulta
  if(isSelected('#sec-interconsulta')){
    const esp = $('#especialidad') ? $('#especialidad').value.trim() : '';
    const res = $('#derivacionResumen') ? $('#derivacionResumen').value.trim() : '';
    const d1 = ($('#diagInterconsulta')?.value || '').trim();
    const i1 = ($('#indicInterconsulta')?.value || '').trim();
    if(esp || res || d1 || i1){
      const body = `<div class="section"><div class="section-title">Interconsulta</div>
        ${esp ? `<div><strong>Especialidad destino:</strong> ${esp}</div>` : ''}
        ${res ? `<div style="margin-top:6px">${res.replace(/\n/g,'<br>')}</div>` : ''}
        ${d1 ? `<div style="margin-top:8px"><strong>Diagnósticos:</strong>${renderListFromTextarea(d1)}</div>` : ''}
        ${i1 ? `<div style="margin-top:8px"><strong>Indicaciones de tratamiento actual:</strong>${renderListFromTextarea(i1)}</div>` : ''}
      </div>`;
      pages.push(`<div class="page"><div class="page-inner">
        ${pageHeaderHTML(cfg)}${patientMeta()}
        <div class="page-body">${body}</div>
        ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
      </div></div>`);
    }
  }

  // Informe
  if(isSelected('#sec-informe')){
    const txt = $('#informeTexto') ? $('#informeTexto').value.trim() : '';
    const d2 = ($('#diagInforme')?.value || '').trim();
    const i2 = ($('#indicInforme')?.value || '').trim();
    if(txt || d2 || i2){
      const body = `<div class="section"><div class="section-title">Informe Médico</div>
        ${txt ? `<div>${txt.replace(/\n/g,'<br>')}</div>` : ''}
        ${d2 ? `<div style="margin-top:8px"><strong>Diagnósticos:</strong>${renderListFromTextarea(d2)}</div>` : ''}
        ${i2 ? `<div style="margin-top:8px"><strong>Indicaciones de tratamiento actual:</strong>${renderListFromTextarea(i2)}</div>` : ''}
      </div>`;
      pages.push(`<div class="page"><div class="page-inner">
        ${pageHeaderHTML(cfg)}${patientMeta()}
        <div class="page-body">${body}</div>
        ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
      </div></div>`);
    }
  }


// Inasistencia a Peritaje
if(isSelected('#sec-inasistencia')){
  const cfg = cfgTextsAndImages();

  // Datos del paciente (automáticos)
  const nom  = ($('#pacienteNombre')?.value || '').trim();
  const rut  = ($('#pacienteRut')?.value || '').trim();
  const edad = ($('#pacienteEdad')?.value || '').trim();

  // Fecha y hora de la citación (automáticos desde los campos del apartado)
  const f = (document.querySelector('#sec-inasistencia #inasisFecha')?.value || '').trim();
  const hRaw = (document.querySelector('#sec-inasistencia #inasisHora')?.value || '').trim();

  // Asegurar HH:MM 24h
  function toHHMM(v){
    const m = /^([0-9]{1,2}):([0-9]{2})/.exec((v||''));
    if(!m) return (v||'');
    const hh = String(m[1]).padStart(2,'0');
    const mm = String(m[2]).padStart(2,'0');
    return `${hh}:${mm}`;
  }
  const h = toHHMM(hRaw);

  // Cuerpo narrativo sin tablas y SIN datos del paciente sobre el texto
  const cuerpo = `<div class="section peritaje-body inasistencia-body">
    <p>Mediante el presente certificado se informa que el paciente ${nom||'—'}, RUT ${rut||'—'}, de ${edad||'—'} años, no se conectó a la sesión de Peritaje Psiquiátrico de Segunda Opinión realizada mediante teleatención, en la fecha ${f||'—'} a las ${h||'—'} horas. Se extiende el presente certificado para notificar a FONASA o ISAPRE al respecto.</p>
  </div>`;

  pages.push(`<div class="page"><div class="page-inner">
    ${pageHeaderHTML(cfg)}
    <div class="page-body">${cuerpo}</div>
    ${pageSignatureHTML(cfg)}${pageFooterHTML(cfg)}
  </div></div>`);
}



  // Formulario GES
  if(isSelected('#sec-ges')){
    const cfg = cfgTextsAndImages();
    const v = id => (document.getElementById(id)?.value || '').trim();
    // Prestador desde Configuración
    const prestInst   = getCfg('cfg.prestInst','');
    const prestDir    = getCfg('cfg.prestDir','');
    const prestCiudad = getCfg('cfg.prestCiudad','');
    // Paciente: desde formulario principal
    const pacNom = (document.getElementById('pacienteNombre')?.value || '').trim();
    const pacRut = (document.getElementById('pacienteRut')?.value || '').trim();
    // Notificador y campos GES
    const data = {
      inst: prestInst, dir: prestDir, ciudad: prestCiudad,
      notifNom: v('gesNotifNombre'), notifRut: v('gesNotifRut'),
      fechaNotif: v('gesFechaNotif'), hora: v('gesHora'),
      tel: v('gesTelefono'), email: v('gesEmail'),
      aseg: (document.getElementById('gesAsegFonasa')?.checked ? 'FONASA' : (document.getElementById('gesAsegIsapre')?.checked ? 'ISAPRE' : '')), diag: (function(){ const s=document.getElementById('gesDiagSel'); const t=document.getElementById('gesSubdiag'); const base = s && s.value ? s.value : ''; const extra = t && t.value ? (' — ' + t.value.trim()) : ''; return (base||''); })(),
      pacDir: v('gesPacDir'), pacComReg: v('gesPacComReg'),
      pacNom, pacRut,
      repNom: v('gesRepNombre'), repRut: v('gesRepRut'),
      repFijo: v('gesRepFijo'), repCel: v('gesRepCel'), repEmail: v('gesRepEmail'),
    };

    const headline = `<div class="ges-headline">FORMULARIO DE CONSTANCIA INFORMACIÓN AL PACIENTE GES</div>`;
    const sub = `<div class="ges-sub">(Art. 24°, Ley 19.966)</div>`;
    const boxPrest = `
      <div class="ges-box">
        <h4>Datos del prestador</h4>
        <div class="kv"><div class="kv-label">Institución</div><div class="kv-val">${data.inst||'—'}</div></div>
        <div class="kv"><div class="kv-label">Dirección</div><div class="kv-val">${data.dir||'—'}</div></div>
        <div class="kv"><div class="kv-label">Ciudad</div><div class="kv-val">${data.ciudad||'—'}</div></div>
      </div>`;
    const boxNotif = `
      <div class="ges-box">
        <h4>Notificación</h4>
        <div class="kv"><div class="kv-label">Persona que notifica</div><div class="kv-val">${data.notifNom||'—'}</div></div>
        <div class="kv"><div class="kv-label">RUT</div><div class="kv-val">${data.notifRut||'—'}</div></div>
        <div class="kv"><div class="kv-label">Fecha</div><div class="kv-val">${data.fechaNotif||'—'}</div></div>
        <div class="kv"><div class="kv-label">Hora</div><div class="kv-val">${data.hora||'—'}</div></div>
        <div class="kv"><div class="kv-label">Teléfono</div><div class="kv-val">${data.tel||'—'}</div></div>
        <div class="kv"><div class="kv-label">Email</div><div class="kv-val">${data.email||'—'}</div></div>
        <!-- Firma y timbre del prestador bajo los datos del profesional que notifica -->
        <div class="ges-sign-inline">
          ${cfg.firma ? `<img src="${cfg.firma}" alt="Firma" />` : ''}
          ${cfg.timbre ? `<img src="${cfg.timbre}" alt="Timbre" />` : ''}
        </div>
        <div class="ges-sign-id">${[data.notifNom, data.notifRut].filter(Boolean).join(' · ')}</div>
      </div>`;
    const boxPaciente = `
      <div class="ges-box">
        <h4>Antecedentes del paciente</h4>
        <div class="kv"><div class="kv-label">Nombre</div><div class="kv-val">${data.pacNom||'—'}</div></div>
        <div class="kv"><div class="kv-label">RUT</div><div class="kv-val">${data.pacRut||'—'}</div></div>
        <div class="kv"><div class="kv-label">Aseguradora</div><div class="kv-val">${data.aseg||'—'}</div></div>
        <div class="kv"><div class="kv-label">Dirección</div><div class="kv-val">${data.pacDir||'—'}</div></div>
        <div class="kv"><div class="kv-label">Comuna / Región</div><div class="kv-val">${data.pacComReg||'—'}</div></div>
      </div>`;
    const boxInfo = `
      <div class="ges-box">
        <h4>Información médica</h4>
        <div class="kv"><div class="kv-label">Diagnóstico GES</div><div class="kv-val">${data.diag||'—'}</div></div>${(document.getElementById('gesSubdiag')?.value||'').trim() ? `<div class=\"kv\"><div class=\"kv-label\">Subdiagnóstico</div><div class=\"kv-val\">${(document.getElementById('gesSubdiag')?.value||'').trim()}</div></div>` : ''}
      </div>`;
    const boxRep = (data.repNom || data.repRut || data.repFijo || data.repCel || data.repEmail) ? `
      <div class="ges-box">
        <h4>Antecedentes del representante</h4>
        <div class="kv"><div class="kv-label">Nombre</div><div class="kv-val">${data.repNom||'—'}</div></div>
        <div class="kv"><div class="kv-label">RUT</div><div class="kv-val">${data.repRut||'—'}</div></div>
        <div class="kv"><div class="kv-label">Fijo</div><div class="kv-val">${data.repFijo||'—'}</div></div>
        <div class="kv"><div class="kv-label">Celular</div><div class="kv-val">${data.repCel||'—'}</div></div>
        <div class="kv"><div class="kv-label">Email</div><div class="kv-val">${data.repEmail||'—'}</div></div>
        <div class="firma-line"><div class="firma-col narrow"><div class="line"></div><div class="lbl">Firma</div></div></div>
      </div>` : '';

    const leyenda = `<div class="ges-constancia"><strong>Declaro que, con esta fecha y hora, he tomado</strong> conocimiento que tengo derecho a acceder a las “Garantías Explícitas en Salud”, GES, siempre que la atención sea otorgada en la “Red de Prestadores” que me corresponde según Fonasa o la Isapre, a la que me encuentro adscrito.<br><br><strong>IMPORTANTE :</strong> El paciente debe tener presente que si no se cumplen las garantías, puede reclamar ante el Fonasa o la Isapre, según corresponda. Si la respuesta no es satisfactoria, puede recurrir en segunda instancia a la Superintendencia de Salud.</div>`;

    const body = `
      ${headline}${sub}
      <div class="ges-grid">
        ${boxPrest}
        ${boxNotif}
      </div>
      <div class="ges-row">
        ${boxPaciente}
        ${boxInfo}
      </div>
      <div class="firma-line">
        <div class="firma-col narrow"><div class="line"></div><div class="lbl">Firma</div></div>
      </div>
      ${boxRep}
      ${leyenda}
    `;

    pages.push(`<div class="page"><div class="page-inner">
      ${pageHeaderHTML(cfg)}
      <div class="page-body">${body}</div>
      ${pageFooterHTML(cfg)}
    </div></div>`);
  }

  return pages.join('');
}

// --- Preview & Export ---
function buildPreview(){
  const titulo = getCfg('cfg.titulo','Encabezado de la institución');
  $('#brand-initial').textContent = (titulo || 'HC').trim().slice(0,2).toUpperCase();
  const html = buildPages();
  $('#printArea').innerHTML = html || '<div class="page"><div class="page-inner"><em>No se ha seleccionado contenido.</em></div></div>';
  $('#previewWrapper').classList.remove('hidden');
  document.getElementById('printArea').scrollIntoView({behavior:'smooth'});
}
async function waitForAssetsInPrintArea(){
  const area = document.getElementById('printArea');
  if(!area) return;
  const imgs = Array.from(area.querySelectorAll('img'));
  const imgPromises = imgs.map(img => {
    if(img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise(res => { img.addEventListener('load', () => res(), {once:true}); img.addEventListener('error', () => res(), {once:true}); });
  });
  const fontPromise = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(()=>{}) : Promise.resolve();
  await Promise.all([Promise.all(imgPromises), fontPromise]);
  await new Promise(r => requestAnimationFrame(()=>requestAnimationFrame(r)));
}

function safeName(s){ return (s||'').trim().replace(/\s+/g,' ').replace(/[\\/:*?"<>|]+/g,'-'); }
function suggestFileName(){
  const nombre = safeName($('#pacienteNombre')?.value || 'Paciente');
  const fechaI = $('#pacienteFecha');
  const d = (fechaI && fechaI.value) ? fechaI.value : new Date().toISOString().slice(0,10);

  const sel = {
    exam: isSelected('#sec-examenes'),
    inter: isSelected('#sec-interconsulta'),
    perit: isSelected('#sec-peritaje'),
    informe: isSelected('#sec-informe')
  };
  const count = Object.values(sel).filter(Boolean).length;

  if(count === 1){
    if(sel.exam)    return `Exámenes ${nombre} ${d}`;
    if(sel.inter)   return `Derivación, ${nombre} ${d}`;
    if(sel.perit)   return `Peritaje ${nombre} ${d}`;
    if(sel.informe) return `Informe ${nombre} ${d}`;
  }
  // Si hay varias secciones o ninguna, usa genérico
  return `Documento médico - ${nombre} - ${d}`;
}

function setupActions(){
  $('#btnPreview').addEventListener('click', buildPreview);
  $('#btnPDF').addEventListener('click', async () => {
    const __old = document.title;
    document.title = suggestFileName();
    buildPreview();
    await waitForAssetsInPrintArea();
    window.print();
    setTimeout(()=>{ document.title = __old; }, 500);
  });
  $('#btnLimpiarPaciente').addEventListener('click', () => {
    ['pacienteNombre','pacienteRut','pacienteEdad'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    const df=document.getElementById('pacienteFecha'); if(df){ const t=new Date(); const mm=('0'+(t.getMonth()+1)).slice(-2); const dd=('0'+t.getDate()).slice(-2); df.value = `${t.getFullYear()}-${mm}-${dd}`; }
    document.querySelectorAll('.chk').forEach(chk => chk.checked = false);
    const imgT = document.getElementById('imgTexto'); if(imgT) imgT.value = '';
    ['especialidad','derivacionResumen','diagInterconsulta','indicInterconsulta','informeTexto','diagInforme','indicInforme'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    // Limpieza adicional solicitada
    const perEd = document.getElementById('peritajeTexto'); if(perEd){ perEd.innerHTML=''; }

    // GES: solo datos del paciente (no tocar los del notificador guardados en Config)
    ['gesPacDir','gesPacComReg','gesAseg'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });

    document.getElementById('printArea').innerHTML = '';
    document.getElementById('previewWrapper').classList.add('hidden');
    // Ocultar secciones
    document.querySelectorAll('.section-toggle').forEach(chk => { chk.checked = false; const target = document.querySelector(chk.dataset.target); if(target) target.classList.add('hidden'); });
    const toggleAll = document.getElementById('toggleTodos'); if(toggleAll) toggleAll.checked = false;
    window.scrollTo({top:0, behavior:'smooth'});
  });
}

window.addEventListener('DOMContentLoaded', () => {
  loadCfgIntoUI();
  setupSectionToggles();
  setupActions(); try{ autoFillGESFromCfg(); }catch(e){}
  setupPeritajePasteHandler();
});
// /* v4: limpiar placeholder del peritaje antes de exportar */
(function(){ 
  const old = window.normalizarPeritajeParaImpresion;
  window.normalizarPeritajeParaImpresion = function(){ 
    // limpiar placeholder si corresponde
    (function(){
      const placeholder = "Escribe o pega aquí el texto del peritaje (se conservarán viñetas y estilo básico).";
      const src = document.getElementById('peritajeTexto');
      if (src) {
        const raw = src.innerText.replace(/\s+/g,' ').trim();
        if (!raw || raw.startsWith("Escribe o pega aquí el texto del peritaje")) {
          const dst = document.getElementById('peritajeRender') || src;
          if (dst) dst.innerHTML = "";
          return;
        }
      }
    })();
    if (old) return old.apply(this, arguments);
  };
})();


// __peritaje_paste_bootstrap__
(function(){
  if(window.__peritajePasteWired) return;
  window.__peritajePasteWired = true;
  window.addEventListener('DOMContentLoaded', function(){
    try { if(typeof setupPeritajePasteHandler === 'function') setupPeritajePasteHandler(); } catch(_) {}
  });
})();

