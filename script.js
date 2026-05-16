/* ════════════════════════════════════════════════
   OUTER — DIMENSIONS · script.js
════════════════════════════════════════════════ */

// ── Helpers ──────────────────────────────────────
const $  = id => document.getElementById(id);
const qs = s  => document.querySelector(s);
const qsa= s  => document.querySelectorAll(s);
function save(k, v){ try{ localStorage.setItem('outer_'+k, JSON.stringify(v)); }catch(e){} }
function load(k, d){ try{ const r=localStorage.getItem('outer_'+k); return r!==null?JSON.parse(r):d; }catch(e){ return d; } }
function ts(){ return new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}); }

// ════════════════════════════════════════════════
// 1. SISTEMA DE CORES — onboarding + troca em tempo real
// ════════════════════════════════════════════════
(function initColor(){
  const onboard   = $('onboardScreen');
  const wrapper   = $('pageWrapper');
  const confirm   = $('btnOnboardConfirm');
  const presets   = qsa('.color-preset');
  const custom    = $('customColorPicker');
  const preview   = $('onboardPreview');
  const btnChange = $('btnChangeColor');

  let chosen = load('accentColor', null);

  function hexToRgb(hex){
    const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    return {r,g,b};
  }
  function applyColor(hex){
    const {r,g,b} = hexToRgb(hex);
    const root = document.documentElement;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-bright', adjustBrightness(hex, 30));
    root.style.setProperty('--accent-dim',    adjustBrightness(hex,-40));
    root.style.setProperty('--accent-glow',   `rgba(${r},${g},${b},0.4)`);
    root.style.setProperty('--accent-subtle', `rgba(${r},${g},${b},0.08)`);
    root.style.setProperty('--border',        `rgba(${r},${g},${b},0.22)`);
    root.style.setProperty('--border-bright', `rgba(${r},${g},${b},0.55)`);
    if(preview) { preview.style.background = hex; preview.style.boxShadow = `0 0 20px rgba(${r},${g},${b},0.5)`; }
  }
  function adjustBrightness(hex, pct){
    let {r,g,b} = hexToRgb(hex);
    r = Math.min(255,Math.max(0, r + Math.round(255*pct/100)));
    g = Math.min(255,Math.max(0, g + Math.round(255*pct/100)));
    b = Math.min(255,Math.max(0, b + Math.round(255*pct/100)));
    return '#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
  }

  // clique nos presets
  presets.forEach(p=>{
    p.addEventListener('click', ()=>{
      presets.forEach(x=>x.classList.remove('selected'));
      p.classList.add('selected');
      const c = p.dataset.color;
      custom.value = c;
      applyColor(c);
    });
  });
  custom.addEventListener('input', ()=>{ applyColor(custom.value); presets.forEach(x=>x.classList.remove('selected')); });

  // aplicar pré-visualização inicial
  applyColor(load('accentColor','#cc1f1f'));

  // confirmar
  confirm.addEventListener('click', ()=>{
    const c = custom.value;
    applyColor(c);
    save('accentColor', c);
    onboard.classList.add('hide');
    setTimeout(()=>{
      onboard.style.display='none';
      wrapper.style.opacity='1';
      wrapper.style.pointerEvents='';
    }, 700);
  });

  // se já escolheu, pular onboarding
  if(chosen){
    applyColor(chosen);
    onboard.style.display='none';
    wrapper.style.opacity='1';
    wrapper.style.pointerEvents='';
  }

  // reabrir escolha de cor pelo rodapé
  btnChange.addEventListener('click', ()=>{
    applyColor(load('accentColor','#cc1f1f'));
    onboard.style.display='flex';
    onboard.classList.remove('hide');
  });
})();

// ════════════════════════════════════════════════
// 2. CANVAS DE FUNDO POR CLASSE
// ════════════════════════════════════════════════
const bgCanvas = $('bgCanvas');
const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
let bgAnimFrame = null;

function resizeBgCanvas(){
  if(!bgCanvas) return;
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeBgCanvas);
resizeBgCanvas();

function stopBgCanvas(){ if(bgAnimFrame){ cancelAnimationFrame(bgAnimFrame); bgAnimFrame=null; } bgCanvas.classList.remove('active'); }

function drawCartografoGrid(){
  if(!bgCtx) return;
  const w=bgCanvas.width, h=bgCanvas.height;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  bgCanvas.classList.add('active');
  let t = 0;
  function frame(){
    bgCtx.clearRect(0,0,w,h);
    bgCtx.strokeStyle = accent;
    bgCtx.lineWidth = .5;
    bgCtx.globalAlpha = .12;
    const step = 40;
    // grid lines
    for(let x=0;x<w;x+=step){
      bgCtx.beginPath(); bgCtx.moveTo(x,0); bgCtx.lineTo(x,h); bgCtx.stroke();
    }
    for(let y=0;y<h;y+=step){
      bgCtx.beginPath(); bgCtx.moveTo(0,y); bgCtx.lineTo(w,y); bgCtx.stroke();
    }
    // moving ping
    bgCtx.globalAlpha = .08;
    const px = (w/2) + Math.sin(t*.004)*w*.3;
    const py = (h/2) + Math.cos(t*.003)*h*.3;
    const rad = (t*.5)%180;
    bgCtx.beginPath(); bgCtx.arc(px,py,rad,0,Math.PI*2); bgCtx.stroke();
    bgCtx.globalAlpha=1;
    t++;
    bgAnimFrame = requestAnimationFrame(frame);
  }
  frame();
}

function drawTanqueVeins(){
  if(!bgCtx) return;
  const w=bgCanvas.width, h=bgCanvas.height;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  bgCanvas.classList.add('active');
  let t = 0;
  const lines = Array.from({length:12},()=>({
    x:Math.random()*w, y:Math.random()*h,
    angle:Math.random()*Math.PI*2,
    speed:.3+Math.random()*.4,
    len:60+Math.random()*120
  }));
  function frame(){
    bgCtx.clearRect(0,0,w,h);
    lines.forEach(l=>{
      l.angle += (Math.random()-.5)*.06;
      l.x += Math.cos(l.angle)*l.speed;
      l.y += Math.sin(l.angle)*l.speed;
      if(l.x<0||l.x>w) l.angle=Math.PI-l.angle;
      if(l.y<0||l.y>h) l.angle=-l.angle;
      bgCtx.strokeStyle = accent;
      bgCtx.lineWidth = 1;
      bgCtx.globalAlpha = .07+Math.sin(t*.02+l.x)*.04;
      bgCtx.beginPath();
      bgCtx.moveTo(l.x,l.y);
      bgCtx.lineTo(l.x+Math.cos(l.angle)*l.len, l.y+Math.sin(l.angle)*l.len);
      bgCtx.stroke();
    });
    bgCtx.globalAlpha=1;
    t++;
    bgAnimFrame = requestAnimationFrame(frame);
  }
  frame();
}

function drawArmeiroGrid(){
  if(!bgCtx) return;
  const w=bgCanvas.width, h=bgCanvas.height;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  bgCanvas.classList.add('active');
  let t = 0;
  function frame(){
    bgCtx.clearRect(0,0,w,h);
    bgCtx.strokeStyle = accent;
    bgCtx.globalAlpha = .05;
    // diagonal lines
    for(let i=-h;i<w+h;i+=55){
      bgCtx.beginPath(); bgCtx.moveTo(i,0); bgCtx.lineTo(i+h,h); bgCtx.stroke();
    }
    // scanning line
    bgCtx.globalAlpha = .1;
    bgCtx.lineWidth = 1;
    const sy = (t*1.2) % h;
    bgCtx.beginPath(); bgCtx.moveTo(0,sy); bgCtx.lineTo(w,sy); bgCtx.stroke();
    bgCtx.globalAlpha=1;
    t++;
    bgAnimFrame = requestAnimationFrame(frame);
  }
  frame();
}

function drawVistaHUD(){
  if(!bgCtx) return;
  const w=bgCanvas.width, h=bgCanvas.height;
  const cx=w/2, cy=h/2;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  bgCanvas.classList.add('active');
  let t = 0;
  function frame(){
    bgCtx.clearRect(0,0,w,h);
    bgCtx.strokeStyle = accent;
    bgCtx.lineWidth = 1;
    // crosshair
    bgCtx.globalAlpha = .07;
    bgCtx.beginPath(); bgCtx.moveTo(cx-60,cy); bgCtx.lineTo(cx-20,cy); bgCtx.stroke();
    bgCtx.beginPath(); bgCtx.moveTo(cx+20,cy); bgCtx.lineTo(cx+60,cy); bgCtx.stroke();
    bgCtx.beginPath(); bgCtx.moveTo(cx,cy-60); bgCtx.lineTo(cx,cy-20); bgCtx.stroke();
    bgCtx.beginPath(); bgCtx.moveTo(cx,cy+20); bgCtx.lineTo(cx,cy+60); bgCtx.stroke();
    // pulsing ring
    const rScale = 80 + Math.sin(t*.04)*20;
    bgCtx.globalAlpha = .05 + Math.sin(t*.04)*.03;
    bgCtx.beginPath(); bgCtx.arc(cx,cy,rScale,0,Math.PI*2); bgCtx.stroke();
    bgCtx.globalAlpha=1;
    t++;
    bgAnimFrame = requestAnimationFrame(frame);
  }
  frame();
}

function applyClassBg(role){
  stopBgCanvas();
  if(role==='Cartógrafo') drawCartografoGrid();
  else if(role==='Tanque') drawTanqueVeins();
  else if(role==='Armeiro') drawArmeiroGrid();
  else if(role==='Vista') drawVistaHUD();
}

// ════════════════════════════════════════════════
// 3. PERSONAGEM
// ════════════════════════════════════════════════
(function initPersonagem(){
  const photoArea  = $('charPhotoArea');
  const photoInput = $('charPhotoInput');
  const photoImg   = $('charPhotoImg');
  const photoPH    = $('photoPlaceholder');
  const badge      = $('charBadge');
  const badgeInput = $('badgeInput');
  const badgeImg   = $('badgeImg');
  const badgePH    = $('badgePlaceholder');
  const charName   = $('charName');
  const charAge    = $('charAge');
  const charDesc   = $('charDesc');
  const nexFill    = $('nexFill');
  const nexGlow    = $('nexGlow');
  const nexValEl   = $('nexValue');
  const nexSteps   = $('nexSteps');
  const saveBtn    = $('saveCharBtn');
  const feedback   = $('saveFeedback');
  let currentNex   = 0;

  // Build NEX step buttons
  for(let v=0;v<=100;v+=5){
    const b = document.createElement('span');
    b.className='nex-btn';b.dataset.val=v;b.textContent=v;
    b.addEventListener('click',()=>setNex(v));
    nexSteps.appendChild(b);
  }

  function setNex(val){
    currentNex=val; nexValEl.textContent=val;
    nexFill.style.width=val+'%'; nexGlow.style.width=val+'%';
    nexSteps.querySelectorAll('.nex-btn').forEach(b=>b.classList.toggle('active',+b.dataset.val===val));
  }

  // Load saved
  const sv = load('personagem',null);
  if(sv){
    charName.value=sv.name||''; charAge.value=sv.age||''; charDesc.value=sv.desc||'';
    setNex(sv.nex||0);
    if(sv.photo){ photoImg.src=sv.photo; photoImg.style.display='block'; photoPH.style.display='none'; }
    if(sv.badge){ badgeImg.src=sv.badge; badgeImg.style.display='block'; badgePH.style.display='none'; }
  }

  photoArea.addEventListener('click', e=>{ if(e.target.closest('#charBadge')) return; photoInput.click(); });
  photoInput.addEventListener('change', function(){
    const f=this.files[0]; if(!f) return;
    const r=new FileReader();
    r.onload=ev=>{ photoImg.src=ev.target.result; photoImg.style.display='block'; photoPH.style.display='none'; };
    r.readAsDataURL(f);
  });
  badge.addEventListener('click', e=>{ e.stopPropagation(); badgeInput.click(); });
  badgeInput.addEventListener('change', function(){
    const f=this.files[0]; if(!f) return;
    const r=new FileReader();
    r.onload=ev=>{ badgeImg.src=ev.target.result; badgeImg.style.display='block'; badgePH.style.display='none'; };
    r.readAsDataURL(f);
  });

  saveBtn.addEventListener('click', ()=>{
    const data={
      name:charName.value, age:charAge.value, desc:charDesc.value, nex:currentNex,
      photo: photoImg.style.display!=='none'&&photoImg.src?photoImg.src:'',
      badge: badgeImg.style.display!=='none'&&badgeImg.src?badgeImg.src:''
    };
    save('personagem',data);
    feedback.textContent='◈ SALVO COM SUCESSO';
    feedback.style.opacity='1';
    setTimeout(()=>feedback.style.opacity='0',2500);
  });
})();

// ════════════════════════════════════════════════
// 4. INVENTÁRIO — arrastar e soltar
// ════════════════════════════════════════════════
(function initInventario(){
  const TOTAL = 20;
  const chest          = $('invChest');
  const invOverlay     = $('invOverlay');
  const invCloseBtn    = $('invCloseBtn');
  const invGrid        = $('invGrid');
  const itemOverlay    = $('itemOverlay');
  const itemFormOv     = $('itemFormOverlay');
  const itemModalName  = $('itemModalName');
  const itemModalPeso  = $('itemModalPeso');
  const itemModalTipo  = $('itemModalTipo');
  const itemModalDesc  = $('itemModalDesc');
  const itemTypeBadge  = $('itemTypeBadge');
  const btnEditItem    = $('btnEditItem');
  const btnDeleteItem  = $('btnDeleteItem');
  const btnCloseItem   = $('btnCloseItem');
  const itemFormTitle  = $('itemFormTitle');
  const itemNameI      = $('itemName');
  const itemPesoI      = $('itemPeso');
  const itemTipoS      = $('itemTipo');
  const itemDescI      = $('itemDesc');
  const btnSaveItem    = $('btnSaveItem');
  const btnCancelItem  = $('btnCancelItem');

  let items       = load('inventario', Array(TOTAL).fill(null));
  while(items.length<TOTAL) items.push(null);
  let currentSlot = null;
  let viewingSlot = null;
  let dragSrc     = null;

  // ── Grid render ──
  function renderGrid(){
    invGrid.innerHTML='';
    items.forEach((item,i)=>{
      const slot = document.createElement('div');
      slot.className='inv-slot '+(item?'inv-slot--filled':'inv-slot--empty');
      slot.dataset.index=i;
      slot.draggable=!!item;

      const num=document.createElement('span'); num.className='slot-num'; num.textContent=String(i+1).padStart(2,'0');
      slot.appendChild(num);

      if(item){
        const nm=document.createElement('span'); nm.className='slot-name'; nm.textContent=item.name||'—'; slot.appendChild(nm);
        if(item.tipo){ const tb=document.createElement('span'); tb.className='slot-type-badge'; tb.textContent=item.tipo; slot.appendChild(tb); }
        slot.addEventListener('click',()=>openDetail(i));
        slot.addEventListener('dragstart', e=>{ dragSrc=i; slot.classList.add('dragging'); e.dataTransfer.effectAllowed='move'; });
        slot.addEventListener('dragend', ()=>{ slot.classList.remove('dragging'); cleanDragOver(); });
      } else {
        const ic=document.createElement('span'); ic.className='slot-icon'; ic.textContent='+'; slot.appendChild(ic);
        slot.addEventListener('click',()=>openForm(i,null));
      }

      // Drop targets (every slot)
      slot.addEventListener('dragover', e=>{ e.preventDefault(); slot.classList.add('drag-over'); });
      slot.addEventListener('dragleave', ()=>slot.classList.remove('drag-over'));
      slot.addEventListener('drop', e=>{ e.preventDefault(); handleDrop(i); });

      invGrid.appendChild(slot);
    });
  }

  function cleanDragOver(){ qsa('#invGrid .drag-over').forEach(s=>s.classList.remove('drag-over')); }

  function handleDrop(destIdx){
    if(dragSrc===null||dragSrc===destIdx){ cleanDragOver(); return; }
    // Swap
    [items[dragSrc], items[destIdx]] = [items[destIdx], items[dragSrc]];
    save('inventario', items);
    dragSrc=null;
    renderGrid();
  }

  // ── Open/close ──
  chest.addEventListener('click', ()=>{ invOverlay.classList.add('open'); document.body.classList.add('inv-open'); renderGrid(); });
  invCloseBtn.addEventListener('click', closeInv);
  invOverlay.addEventListener('click', e=>{ if(e.target===invOverlay) closeInv(); });
  function closeInv(){ invOverlay.classList.remove('open'); document.body.classList.remove('inv-open'); }

  // ── Detail ──
  function openDetail(i){
    viewingSlot=i; const item=items[i];
    itemModalName.textContent=item.name||'—';
    itemModalPeso.textContent=(item.peso!==undefined&&item.peso!=='')?item.peso:'—';
    itemModalTipo.textContent=item.tipo||'—';
    itemModalDesc.textContent=item.desc||'—';
    itemTypeBadge.textContent=item.tipo||'ITEM';
    itemOverlay.classList.add('open'); document.body.classList.add('item-open');
  }
  btnCloseItem.addEventListener('click', closeDetail);
  itemOverlay.addEventListener('click', e=>{ if(e.target===itemOverlay) closeDetail(); });
  function closeDetail(){ itemOverlay.classList.remove('open'); document.body.classList.remove('item-open'); viewingSlot=null; }

  btnEditItem.addEventListener('click', ()=>{ if(viewingSlot===null) return; closeDetail(); openForm(viewingSlot,items[viewingSlot]); });
  btnDeleteItem.addEventListener('click', ()=>{
    if(viewingSlot===null) return;
    items[viewingSlot]=null; save('inventario',items);
    closeDetail(); renderGrid();
  });

  // ── Formulário ──
  function openForm(i, existing){
    currentSlot=i;
    itemFormTitle.textContent=existing?'EDITAR ITEM — SLOT '+(i+1):'NOVO ITEM — SLOT '+(i+1);
    itemNameI.value=existing?(existing.name||''):'';
    itemPesoI.value=existing&&existing.peso!==undefined?existing.peso:'';
    itemTipoS.value=existing?(existing.tipo||''):'';
    itemDescI.value=existing?(existing.desc||''):'';
    itemFormOv.classList.add('open'); document.body.classList.add('item-open');
    setTimeout(()=>itemNameI.focus(),100);
  }
  btnCancelItem.addEventListener('click', closeForm);
  itemFormOv.addEventListener('click', e=>{ if(e.target===itemFormOv) closeForm(); });
  function closeForm(){ itemFormOv.classList.remove('open'); document.body.classList.remove('item-open'); currentSlot=null; }

  btnSaveItem.addEventListener('click', ()=>{
    if(currentSlot===null) return;
    const name=itemNameI.value.trim();
    if(!name){ shake(itemNameI); return; }
    items[currentSlot]={ name, peso:itemPesoI.value, tipo:itemTipoS.value, desc:itemDescI.value.trim() };
    save('inventario',items); closeForm(); renderGrid();
  });

  function shake(el){ el.style.animation='none'; el.style.outline='1px solid var(--accent-bright)'; setTimeout(()=>el.style.outline='',900); }

  document.addEventListener('keydown', e=>{
    if(e.key==='Escape'){
      if(itemFormOv.classList.contains('open')) closeForm();
      else if(itemOverlay.classList.contains('open')) closeDetail();
      else if(invOverlay.classList.contains('open')) closeInv();
    }
  });
})();

// ════════════════════════════════════════════════
// 5. TERMINAL / REGISTROS
// ════════════════════════════════════════════════
(function initTerminal(){
  const logList    = $('terminalLogList');
  const input      = $('terminalInput');
  const sendBtn    = $('terminalSendBtn');
  const fileInput  = $('terminalFileInput');

  let logs = load('terminal_logs', []);

  function renderLogs(){
    logList.innerHTML='';
    if(!logs.length){
      const em=document.createElement('div'); em.className='terminal-empty';
      em.textContent='— nenhum registro. aguardando transmissão —';
      logList.appendChild(em); return;
    }
    logs.forEach((log,i)=>{
      const entry=document.createElement('div');
      entry.className='log-entry log--'+log.type;

      const meta=document.createElement('div'); meta.className='log-meta';
      const time=document.createElement('span'); time.className='log-time'; time.textContent=log.time;
      const del=document.createElement('button'); del.className='log-delete'; del.textContent='✕';
      del.title='Remover';
      del.addEventListener('click', ()=>{ logs.splice(i,1); save('terminal_logs',logs); renderLogs(); });
      meta.appendChild(time); meta.appendChild(del);

      const text=document.createElement('div'); text.className='log-text'; text.textContent=log.text||log.name||'';

      entry.appendChild(meta); entry.appendChild(text);

      if(log.type==='file'&&log.data){
        const att=document.createElement('div'); att.className='log-attachment';
        if(log.mime&&log.mime.startsWith('image/')){
          const img=document.createElement('img'); img.src=log.data; img.alt=log.name; att.appendChild(img);
        } else if(log.mime&&log.mime.startsWith('audio/')){
          const aud=document.createElement('audio'); aud.controls=true; aud.src=log.data; att.appendChild(aud);
        } else {
          const a=document.createElement('a'); a.href=log.data; a.download=log.name;
          a.className='log-file-link'; a.textContent='⊕ '+log.name; att.appendChild(a);
        }
        entry.appendChild(att);
      }
      logList.appendChild(entry);
    });
    logList.scrollTop=logList.scrollHeight;
  }
  renderLogs();

  function sendText(){
    const val=input.value.trim(); if(!val) return;
    logs.push({type:'text',text:val,time:ts()});
    save('terminal_logs',logs); input.value=''; renderLogs();
  }
  sendBtn.addEventListener('click',sendText);
  input.addEventListener('keydown',e=>{ if(e.key==='Enter') sendText(); });

  fileInput.addEventListener('change', function(){
    Array.from(this.files).forEach(file=>{
      const reader=new FileReader();
      reader.onload=ev=>{
        // Limit storage: only keep data if <500KB
        const data = ev.target.result;
        const entry = {type:'file',name:file.name,mime:file.type,time:ts()};
        if(data.length < 700000) entry.data=data;
        else entry.text='[arquivo grande — '+file.name+']';
        logs.push(entry);
        save('terminal_logs',logs); renderLogs();
      };
      reader.readAsDataURL(file);
    });
    this.value='';
  });
})();

// ════════════════════════════════════════════════
// 6. STATUS — função + pontos de classe
// ════════════════════════════════════════════════
(function initStatus(){
  const roleGrid      = $('roleGrid');
  const btnOpen       = $('btnOpenPoints');
  const setup         = $('pointsSetup');
  const setupCircles  = $('pointsCirclesSetup');
  const btnSave       = $('btnSavePoints');
  const btnCancel     = $('btnCancelPoints');
  const wheelWrap     = $('pointsWheelWrapper');
  const wheel         = $('pointsWheel');
  const remaining     = $('pointsRemaining');
  const btnAdd        = $('btnAddPoint');
  const btnReset      = $('btnResetPoints');

  const TOTAL = 15;
  let setupSel  = 0;
  let wheelSt   = load('wheel', null);
  let selRole   = load('role', null);

  // Role
  function renderRoles(){
    qsa('.role-btn').forEach(b=>b.classList.toggle('selected',b.dataset.role===selRole));
    document.body.dataset.class = selRole || '';
    applyClassBg(selRole||'');
  }
  renderRoles();

  roleGrid.addEventListener('click', e=>{
    const b=e.target.closest('.role-btn'); if(!b) return;
    selRole=b.dataset.role; save('role',selRole); renderRoles();
  });

  // Setup circles
  function buildSetup(){
    setupCircles.innerHTML='';
    for(let i=0;i<TOTAL;i++){
      const c=document.createElement('div');
      c.className='point-circle'+(i<setupSel?' lit':'');
      c.dataset.index=i;
      c.addEventListener('click',()=>{ setupSel = (i+1===setupSel)?i:i+1; updateSetup(); });
      setupCircles.appendChild(c);
    }
  }
  function updateSetup(){ qsa('.point-circle').forEach((c,i)=>c.classList.toggle('lit',i<setupSel)); }

  btnOpen.addEventListener('click', ()=>{
    setupSel=wheelSt?wheelSt.total:0; buildSetup();
    setup.style.display='block'; btnOpen.style.display='none'; wheelWrap.style.display='none';
  });
  btnCancel.addEventListener('click', ()=>{
    setup.style.display='none'; btnOpen.style.display=''; if(wheelSt) wheelWrap.style.display='';
  });
  btnSave.addEventListener('click', ()=>{
    if(!setupSel) return;
    wheelSt={total:setupSel,spent:0}; save('wheel',wheelSt);
    setup.style.display='none'; btnOpen.style.display='none';
    renderWheel(); wheelWrap.style.display='';
  });

  // Wheel
  function renderWheel(){
    if(!wheelSt) return;
    wheel.innerHTML='';
    for(let i=0;i<wheelSt.total;i++){
      const c=document.createElement('div');
      c.className='wheel-circle'+(i<wheelSt.spent?' spent':'');
      c.addEventListener('click',()=>{
        if(i<wheelSt.spent) wheelSt.spent=i; else wheelSt.spent=i+1;
        save('wheel',wheelSt); updateWheel();
      });
      wheel.appendChild(c);
    }
    updateWheel();
  }
  function updateWheel(){
    remaining.textContent=wheelSt.total-wheelSt.spent;
    qsa('.wheel-circle').forEach((c,i)=>c.classList.toggle('spent',i<wheelSt.spent));
  }

  btnAdd.addEventListener('click', ()=>{
    if(!wheelSt) return;
    wheelSt.total++; save('wheel',wheelSt); renderWheel();
    const circles=qsa('.wheel-circle');
    if(circles.length){ const last=circles[circles.length-1]; last.style.transform='scale(1.6)'; last.style.boxShadow='0 0 30px rgba(240,236,228,.9)'; setTimeout(()=>{ last.style.transform=''; last.style.boxShadow=''; },500); }
  });
  btnReset.addEventListener('click', ()=>{
    wheelWrap.style.display='none'; setupSel=wheelSt?wheelSt.total:0; buildSetup();
    setup.style.display='block'; btnOpen.style.display='none';
  });

  if(wheelSt){ btnOpen.style.display='none'; renderWheel(); wheelWrap.style.display=''; }
})();

// ════════════════════════════════════════════════
// 7. CONEXÕES
// ════════════════════════════════════════════════
(function initConexoes(){
  const list           = $('conexoesList');
  const btnAdd         = $('btnAddConexao');
  const formOv         = $('conexaoFormOverlay');
  const formTitle      = $('conexaoFormTitle');
  const nameI          = $('conexaoName');
  const tipoS          = $('conexaoTipo');
  const relacaoS       = $('conexaoRelacao');
  const nivelI         = $('conexaoNivel');
  const notaI          = $('conexaoNota');
  const btnSave        = $('btnSaveConexao');
  const btnCancel      = $('btnCancelConexao');

  let conexoes  = load('conexoes', []);
  let editIndex = null;

  const MAX_LEVEL = { player:5, npc:5, lider:7 };
  const RELACAO_LABELS = { aliado:'ALIADO', neutro:'NEUTRO', inimigo:'INIMIGO' };

  function renderList(){
    list.innerHTML='';
    if(!conexoes.length){
      const em=document.createElement('div'); em.className='conexoes-empty';
      em.textContent='— nenhuma conexão registrada —';
      list.appendChild(em); return;
    }
    conexoes.forEach((c,i)=>{
      const max = MAX_LEVEL[c.tipo]||5;
      const card=document.createElement('div'); card.className='conexao-card';

      // Avatar
      const av=document.createElement('div'); av.className='conexao-avatar';
      av.textContent=c.name?c.name[0].toUpperCase():'?';

      // Info
      const info=document.createElement('div'); info.className='conexao-info';
      const nm=document.createElement('div'); nm.className='conexao-name'; nm.textContent=c.name||'—';
      const sub=document.createElement('div'); sub.className='conexao-sub';
      const tipoLbl=document.createElement('span'); tipoLbl.textContent=c.tipo?c.tipo.toUpperCase():'—';
      const relLbl=document.createElement('span'); relLbl.className='conexao-relacao '+(c.relacao||'neutro'); relLbl.textContent=RELACAO_LABELS[c.relacao]||'—';
      sub.appendChild(tipoLbl); sub.appendChild(relLbl);
      if(c.nota){ const nt=document.createElement('span'); nt.textContent=c.nota; nt.style.cssText='font-size:9px;color:var(--white-faint);opacity:.7;'; sub.appendChild(nt); }
      info.appendChild(nm); info.appendChild(sub);

      // Right: pip bar + actions
      const right=document.createElement('div'); right.className='conexao-right';

      const barWrap=document.createElement('div'); barWrap.className='conexao-level-bar-wrap';
      const lbl=document.createElement('div'); lbl.className='conexao-level-label';
      lbl.textContent='CONEXÃO '+(c.nivel||0)+'/'+max;
      const pips=document.createElement('div'); pips.className='conexao-pip-row';
      for(let p=0;p<max;p++){
        const pip=document.createElement('div');
        pip.className='conexao-pip'+(p<(c.nivel||0)?' filled':'');
        pip.title='Definir nível '+(p+1);
        pip.addEventListener('click',()=>{
          const newNivel = (p+1===(c.nivel||0))? p : p+1;
          conexoes[i].nivel=newNivel; save('conexoes',conexoes); renderList();
        });
        pips.appendChild(pip);
      }
      barWrap.appendChild(lbl); barWrap.appendChild(pips);

      const acts=document.createElement('div'); acts.className='conexao-actions';
      const editBtn=document.createElement('button'); editBtn.className='btn-edit-conexao'; editBtn.textContent='✎ EDITAR';
      editBtn.addEventListener('click',()=>openForm(i));
      const delBtn=document.createElement('button'); delBtn.className='btn-del-conexao'; delBtn.textContent='✕';
      delBtn.addEventListener('click',()=>{ conexoes.splice(i,1); save('conexoes',conexoes); renderList(); });
      acts.appendChild(editBtn); acts.appendChild(delBtn);

      right.appendChild(barWrap); right.appendChild(acts);
      card.appendChild(av); card.appendChild(info); card.appendChild(right);
      list.appendChild(card);
    });
  }
  renderList();

  function openForm(i){
    editIndex=i;
    const c = i!==null?conexoes[i]:{};
    formTitle.textContent = i!==null?'EDITAR CONEXÃO':'NOVA CONEXÃO';
    nameI.value=c.name||''; tipoS.value=c.tipo||'player'; relacaoS.value=c.relacao||'aliado';
    nivelI.value=c.nivel!==undefined?c.nivel:0; notaI.value=c.nota||'';
    formOv.classList.add('open'); document.body.classList.add('item-open');
  }
  function closeForm(){ formOv.classList.remove('open'); document.body.classList.remove('item-open'); editIndex=null; }

  btnAdd.addEventListener('click', ()=>openForm(null));
  btnCancel.addEventListener('click', closeForm);
  formOv.addEventListener('click', e=>{ if(e.target===formOv) closeForm(); });

  btnSave.addEventListener('click', ()=>{
    const name=nameI.value.trim(); if(!name){ nameI.style.outline='1px solid var(--accent-bright)'; setTimeout(()=>nameI.style.outline='',900); return; }
    const tipo=tipoS.value;
    const max=MAX_LEVEL[tipo]||5;
    const nivel=Math.min(parseInt(nivelI.value)||0, max);
    const entry={ name, tipo, relacao:relacaoS.value, nivel, nota:notaI.value.trim() };
    if(editIndex!==null) conexoes[editIndex]=entry; else conexoes.push(entry);
    save('conexoes',conexoes); closeForm(); renderList();
  });
})();

// ════════════════════════════════════════════════
// 8. EFEITO DE LINHA DE VARREDURA AO PASSAR O MOUSE
// ════════════════════════════════════════════════
document.querySelectorAll('.block').forEach(block=>{
  const scan=document.createElement('div');
  scan.style.cssText='position:absolute;top:-100%;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--accent),transparent);pointer-events:none;opacity:0;z-index:10;';
  block.style.position='relative'; block.appendChild(scan);
  let raf, prog=0, running=false;
  block.addEventListener('mouseenter',()=>{
    running=true; prog=0; scan.style.opacity='.8';
    function animate(){ if(!running)return; prog+=1.8; scan.style.top=prog+'%'; if(prog<110) raf=requestAnimationFrame(animate); else{ scan.style.top='-100%'; scan.style.opacity='0'; } }
    cancelAnimationFrame(raf); animate();
  });
  block.addEventListener('mouseleave',()=>{ running=false; scan.style.top='-100%'; scan.style.opacity='0'; });
});

// ════════════════════════════════════════════════
// 9. ANIMAÇÕES DE ENTRADA
// ════════════════════════════════════════════════
(function entrance(){
  const els=[qs('.site-header'),qs('.di-men-label'),...qsa('.block')];
  els.forEach((el,i)=>{
    if(!el)return;
    el.style.opacity='0'; el.style.transform='translateY(22px)';
    el.style.transition='opacity .6s ease,transform .6s ease';
    setTimeout(()=>{ el.style.opacity=''; el.style.transform=''; },100+i*130);
  });
})();
