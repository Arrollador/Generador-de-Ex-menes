
// === Configuración: carga/guarda en localStorage + previews ===
const $ = (q, ctx=document) => ctx.querySelector(q);

const getCfg = (k, d='') => localStorage.getItem(k) || d;
const setCfg = (k, v) => localStorage.setItem(k, v ?? '');
const rmCfg  = (k) => localStorage.removeItem(k);

function dataURLFromFile(file){
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

function populateFromStorage(){
  // Textos
  const m = new Map([
    ['gesCfgNotifNombre','cfg.ges.notifNombre'],
    ['gesCfgNotifRut','cfg.ges.notifRut'],
    ['gesCfgTelefono','cfg.ges.telefono'],
    ['gesCfgEmail','cfg.ges.email'],
    ['titulo',      'cfg.titulo'],
    ['profNombre',  'cfg.profNombre'],
    ['profRut',     'cfg.profRut'],
    ['profEsp',     'cfg.profEsp'],
    ['footerTextCfg','cfg.footerText'],
  ]);
  for(const [id, key] of m){
    const el = $('#'+id);
    if(el) el.value = getCfg(key, el.value || '');
  }

  // Imágenes
  const logo  = getCfg('cfg.logo','');
  const firma = getCfg('cfg.firma','');
  const timbre= getCfg('cfg.timbre','');

  if(logo)  { const img=$('#prevLogo');  if(img){ img.src=logo;  img.style.display='block'; } }
  if(firma) { const img=$('#prevFirma'); if(img){ img.src=firma; img.style.display='block'; } }
  if(timbre){ const img=$('#prevTimbre');if(img){ img.src=timbre;img.style.display='block'; } }
}

function wireInputs(){
  // Archivos -> dataURL + guardar + preview
  const wireFile = (inputId, key, previewId) => {
    const inp = $('#'+inputId);
    if(!inp) return;
    inp.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if(!f) return;
      const url = await dataURLFromFile(f);
      setCfg(key, url);
      const prev = $('#'+previewId);
      if(prev){ prev.src = url; prev.style.display='block'; }
    });
  };
  wireFile('logo',   'cfg.logo',   'prevLogo');
  wireFile('firma',  'cfg.firma',  'prevFirma');
  wireFile('timbre', 'cfg.timbre', 'prevTimbre');

  // Botón Guardar
  const btnG = $('#btnGuardar');
  if(btnG){
    btnG.addEventListener('click', () => {
      const pairs = [
        ['cfg.ges.notifNombre', $('#gesCfgNotifNombre')?.value?.trim() || ''],
        ['cfg.ges.notifRut', $('#gesCfgNotifRut')?.value?.trim() || ''],
        ['cfg.ges.telefono', $('#gesCfgTelefono')?.value?.trim() || ''],
        ['cfg.ges.email', $('#gesCfgEmail')?.value?.trim() || ''],
        ['cfg.titulo',     $('#titulo')?.value?.trim() || ''],
        ['cfg.profNombre', $('#profNombre')?.value?.trim() || ''],
        ['cfg.profRut',    $('#profRut')?.value?.trim() || ''],
        ['cfg.profEsp',    $('#profEsp')?.value?.trim() || ''],
        ['cfg.footerText', $('#footerTextCfg')?.value?.trim() || ''],
      ];
      for(const [k,v] of pairs){ setCfg(k,v); }
      const old = btnG.textContent; btnG.textContent='Guardado ✓';
      setTimeout(()=> btnG.textContent = old, 1200);
    });
  }

  // Botón Borrar
  const btnB = $('#btnBorrar');
  if(btnB){
    btnB.addEventListener('click', () => {
      if(!confirm('¿Borrar logos/firmas/timbres y textos guardados?')) return;
      ['cfg.titulo','cfg.profNombre','cfg.profRut','cfg.profEsp','cfg.footerText','cfg.logo','cfg.firma','cfg.timbre','cfg.ges.notifNombre','cfg.ges.notifRut','cfg.ges.telefono','cfg.ges.email']
        .forEach(rmCfg);
      // limpiar previews/inputs
      ['prevLogo','prevFirma','prevTimbre'].forEach(id => { const img=$('#'+id); if(img){ img.removeAttribute('src'); img.style.display='none'; } });
      ['titulo','profNombre','profRut','profEsp','footerTextCfg','gesCfgNotifNombre','gesCfgNotifRut','gesCfgTelefono','gesCfgEmail'].forEach(id => { const el=$('#'+id); if(el) el.value=''; });
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  populateFromStorage();
  wireInputs();
});


// === Extensión: Prestador (GES) ===
function loadPrestador(){
  const map = [
    ['prestInst','cfg.prestInst'],
    ['prestDir','cfg.prestDir'],
    ['prestCiudad','cfg.prestCiudad'],
  ];
  map.forEach(([id,key]) => { const el=document.getElementById(id); if(el) el.value = getCfg(key,''); });
}
function savePrestador(){
  const getVal = id => (document.getElementById(id)?.value || '').trim();
  [['cfg.prestInst','prestInst'],['cfg.prestDir','prestDir'],['cfg.prestCiudad','prestCiudad']]
    .forEach(([k,id]) => localStorage.setItem(k, getVal(id)));
}
function clearPrestador(){
  ['cfg.prestInst','cfg.prestDir','cfg.prestCiudad'].forEach(k => localStorage.removeItem(k));
  ['prestInst','prestDir','prestCiudad'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
}
window.addEventListener('DOMContentLoaded', () => {
  try{ loadPrestador(); }catch{}
  const btnG = document.getElementById('btnGuardar');
  if(btnG) btnG.addEventListener('click', () => { try{ savePrestador(); }catch{} });
  const btnB = document.getElementById('btnBorrar');
  if(btnB) btnB.addEventListener('click', () => { try{ clearPrestador(); }catch{} });
});
