{
/* ================== NASTAVENÍ (doplnit při nasazení) ================== */
const CONFIG = {
  tel: '+420733291774', telText: '733 291 774', mail: 'napis@kopuvezu.cz',
  endpoint: 'poptavka.php',   // skript na hostingu, který pošle poptávku e-mailem
  ga4: 'G-KC5WR8PETS',  // Google Analytics (převzato ze starého webu)
  ads: 'AW-17145063007',  // Google Ads (převzato ze starého webu)
  adsForm: '-WrsCNTUitQaEN_Ms-8_',  // štítek konverze: odeslaná poptávka
  adsCall: '',                // štítek konverze: ťuknutí na telefon
  adsPhone: '57nGCLfC09YcEN_Ms-8_',  // štítek konverze: hovory z webu (Google přepíše číslo a měří délku hovoru)
  dph: 'Ceny jsou orientační a bez\u00a0DPH.'                     // věta o DPH k cenám, např. 'Ceny jsou bez\u00a0DPH.'
};
/* měří se jen na ostrém webu, náhledy a zkoušky statistiky nezkreslí */
if (!/(^|\.)kopuvezu\.cz$/.test(location.hostname)) CONFIG.ga4 = CONFIG.ads = '';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kc = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0Kč';

/* ---------- měření: spouští se jen se souhlasem ---------- */
window.dataLayer = window.dataLayer || [];
function gtag(){ window.dataLayer.push(arguments); }
let measuring = false;
const track = (name, data = {}) => {
  if (!measuring) return;
  /* send_to: jen do Analytics; bez něj by se každá událost poslala i do Google Ads pod štítkem hovorů */
  if (CONFIG.ga4) gtag('event', {poptavka:'submit_lead_form', telefon:'telefon_click', email:'email_click'}[name] || name, {...data, send_to: CONFIG.ga4});   // názvy jako na starém webu
  const label = {poptavka: CONFIG.adsForm, telefon: CONFIG.adsCall}[name];
  if (CONFIG.ads && label) gtag('event', 'conversion', {send_to: CONFIG.ads + '/' + label});
};
function startMeasuring(){
  if (measuring || !(CONFIG.ga4 || CONFIG.ads)) return;
  measuring = true;
  gtag('consent', 'default', {ad_storage:'granted', ad_user_data:'granted', ad_personalization:'granted', analytics_storage:'granted'});
  gtag('js', new Date());
  if (CONFIG.ga4) gtag('config', CONFIG.ga4);
  if (CONFIG.ads) gtag('config', CONFIG.ads);
  if (CONFIG.ads && CONFIG.adsPhone) gtag('config', CONFIG.ads + '/' + CONFIG.adsPhone, {phone_conversion_number: CONFIG.telText});
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (CONFIG.ga4 || CONFIG.ads); document.head.append(s);
}
if (CONFIG.ga4 || CONFIG.ads){
  let c = null; try { c = localStorage.getItem('kv-souhlas'); } catch (_){}
  if (c === '1') startMeasuring(); else if (c === null) $('ck').hidden = false;
  $('ckBtn').hidden = $('ckAno').hidden = false; $('ckNe').hidden = true; $('ckBtn').onclick = () => { $('ck').hidden = false; };
  $('ck').addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (!b) return;
    try { localStorage.setItem('kv-souhlas', b.dataset.ck); } catch (_){}
    $('ck').hidden = true;
    if (b.dataset.ck === '1') startMeasuring(); else {
      /* odvolaný souhlas: smazat už uložené cookies Googlu */
      document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_(ga|gcl|gid)/.test(n)).forEach(n => ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(d => { document.cookie = n + '=; max-age=0; path=/' + d; }));
      if (measuring) location.reload();
    } });
}

/* ---------- data: sazby z ceníku ---------- */
const M = {
  r3:{t:'Pásové rypadlo do 3 t', s:'Rypadlo do 3 t', h:900, od:1}, r6:{t:'Pásové rypadlo do 6 t', s:'Rypadlo do 6 t', h:1000, od:1}, r22:{t:'Kolové rypadlo 22 t', s:'Rypadlo 22 t', h:1600, od:1},
  nak:{t:'Smykový pásový nakladač', s:'Nakladač pásový', h:1000}, unc:{t:'Kolový nakladač UNC 750', s:'Nakladač kolový', h:800},
  k5:{t:'Kontejner 3 m³, do 5 t', s:'Kontejner 5 t', h:890, km:39}, k8:{t:'Kontejner 5 m³, do 8 t', s:'Kontejner 8 t', h:990, km:45}, tat:{t:'Nákladní Tatra 815', s:'Tatra 815', h:1100, km:55}
};
/* pořadí strojů v rozcestníku (služba Stroj s obsluhou) */
const PORADI = {r3:0, r6:1, r22:2, nak:3, unc:4, tat:5};
const IC = {
  vykop:'<path d="M3 27h15M5 27v-5h10v5M8 22v-7h5l2 7M13 16l8-9 5 8M23 15h7c0 5-3 7-7 6z"/>',
  kontejner:'<path d="M2 10h19l-2 12H4zM21 14h6l3 4v4H19"/><circle cx="8" cy="25" r="3"/><circle cx="24" cy="25" r="3"/>',
  demolice:'<path d="M4 28V12h11v6l-3 3 4 3-2 4zM8 16h2M8 21h2M20 28l2-4 4-1 3 5zM18 4l9 9M24 4l3 3-6 6-3-3z"/>',
  teren:'<path d="M2 26c6 0 7-9 13-9s7 5 15 5M2 30h28M8 13V6M8 6l-3 3M8 6l3 3M24 7v8M24 15l-3-3M24 15l3-3"/>',
  sachty:'<ellipse cx="16" cy="8" rx="10" ry="4"/><path d="M6 8v16c0 2 4 4 10 4s10-2 10-4V8M6 16c0 2 4 4 10 4s10-2 10-4"/>',
  stroj:'<circle cx="16" cy="10" r="5"/><path d="M8 10h16M6 28c0-6 4-9 10-9s10 3 10 9"/>',
  jine:'<path d="M5 29V4M15 29V4M27 29V4M5 10h22M5 20h22M5 20l10-10M15 20l12-10"/>'
};
const SVC = {
  vykop:{t:'Výkop', d:'základy, přípojky, bazén', q:'Co budeme kopat?', o:[['Přípojka nebo rýha','voda, kanalizace, elektřina, plyn',['r3','r6']],['Základy domu nebo garáže','deska, pasy',['r6']],['Bazén','jen výkop, nebo celý na klíč',['r6']],['Plot, altán, patky','menší výkopy',['r3']],['Velká plocha, komunikace','rozsáhlejší stavba',['r22']],['Něco jiného','popíšete to v poptávce',['r3','r6','r22']]]},
  kontejner:{t:'Kontejner a doprava', d:'odvoz suti, dovoz materiálu', q:'Co potřebujete odvézt nebo dovézt?', o:[['Stavební suť a odpad','odvoz i likvidace',['k5','k8']],['Výkopová zemina','odvoz z pozemku',['k5','k8','tat']],['Dovoz a prodej materiálu','štěrk, recyklát, písek, hlína, kompost, uhlí',['k5','k8','tat']],['Převoz stroje nebo materiálu','i s hydraulickou rukou',['k5','k8']],['Něco jiného','popíšete to v poptávce',['k5','k8']]]},
  demolice:{t:'Demolice', d:'stavby, zídky, plochy', q:'Co se bude bourat?', o:[['Zídka nebo betonová plocha','bouráme kladivem',['r3','r6']],['Kůlna, garáž, menší stavba','včetně odvozu suti',['r6']],['Celý dům nebo objekt','cenu určíme individuálně',['r22']],['Něco jiného','popíšete to v poptávce',['r3','r6','r22']]]},
  teren:{t:'Terénní úpravy', d:'zahrada, svah, příjezd', q:'Co potřebujete upravit?', o:[['Srovnání zahrady nebo pozemku','do roviny',['unc','nak','r6']],['Svah nebo kaskády','modelace terénu',['r6']],['Příjezd, parkovací stání','výkop, podklad, hutnění',['nak','r6']],['Něco jiného','popíšete to v poptávce',['nak','r3','r6']]]},
  sachty:{t:'Čistička, nádrž, jímka', d:'prodej i montáž na klíč', q:'Co chcete osadit?', o:[['Čistička odpadních vod','prodej a montáž na klíč',['r6']],['Nádrž na dešťovou vodu','prodej a montáž na klíč',['r6']],['Jímka, žumpa nebo septik','dodávka a osazení',['r6']],['Kanalizační či vodoměrná šachta','',['r3','r6']],['Studna a skruže','',['r6']],['Něco jiného','popíšete to v poptávce',['r6']]]},
  stroj:{t:'Stroj s obsluhou', d:'na hodiny, kam potřebujete', q:'Jaký stroj potřebujete?', o:[['Rypadlo do 3 t','od 900 Kč za hodinu bez\u00a0DPH',['r3']],['Rypadlo do 6 t','od 1 000 Kč za hodinu bez\u00a0DPH',['r6']],['Kolové rypadlo 22 t','od 1 600 Kč za hodinu bez\u00a0DPH',['r22']],['Smykový pásový nakladač','1 000 Kč za hodinu bez\u00a0DPH',['nak']],['Kolový nakladač UNC 750','800 Kč za hodinu bez\u00a0DPH',['unc']],['Nákladní Tatra 815','1 100 Kč za hodinu nebo 55 Kč/km bez\u00a0DPH',['tat']],['Vozidlo s hydraulickou rukou','cena podle zakázky',[]],['Nevím, poraďte mi','vybereme podle práce',['r3','r6','r22','nak','unc']]]},
  jine:{t:'Pronájem a materiál', d:'lešení, písek, vrata…', q:'O co máte zájem?', o:[['Lešení, zábrany, lávky','pronájem',[]],['Hutnicí technika','pronájem',[]],['Štěrk, písek, hlína, kompost, uhlí','prodej a doprava',[]],['Brikety a pelety','prodej a doprava',[]],['Vrata a dveře Hörmann','prodej a montáž',[]],['Něco jiného','popíšete to v poptávce',[]]]}
};
const KDE = ['Praha','Benešov a okolí','Jinde ve Středočeském kraji','Jiný kraj'];
const KDY = ['Co nejdřív','Do měsíce','Zatím plánuji'];

/* ---------- rozcestník a poptávka ---------- */
const empty = () => ({step:0, svc:null, opt:null, kde:null, kdy:null, calc:null, f:{}});
let st = empty(), files = [];
const box = $('poptavka');
const pressed = b => `aria-pressed="${!!b}"`;
const sazba = k => { const m = M[k]; return `<div class="rate"><span>${m.t}</span><strong>${m.od ? 'od ' : ''}${kc(m.h)}/h${m.km ? ` nebo ${m.km} Kč/km` : ''}</strong></div>`; };
const head = () => `<div class="g-top"><div class="bars" aria-hidden="true">${[0,1,2,3].map(i => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join('')}</div><span>Krok ${st.step + 1} ze 4</span></div>`
  + (st.step ? `<div class="chips">${[[0, SVC[st.svc].t], st.step > 1 && [1, SVC[st.svc].o[st.opt][0]], st.step > 2 && [2, KDE[st.kde] + ', ' + KDY[st.kdy].toLowerCase()]].filter(Boolean).map(([s, t]) => `<button type="button" data-step="${s}">${t}</button>`).join('')}</div>` : '');
const Q = (t, h) => `<p class="g-q" tabindex="-1">${t}</p>${h ? `<p class="g-h">${h}</p>` : ''}`;
const back = () => `<button type="button" class="back" data-step="${st.step - 1}">← Zpět</button>`;

function render(focus){
  let h = head();
  if (st.step === 0) h += Q('S čím vám pomůžeme?', 'Vyberte službu, uvidíte sazbu a rovnou pošlete poptávku.') + `<div class="opts">${Object.entries(SVC).map(([k, s]) => `<button type="button" class="opt" ${pressed(st.svc === k)} data-svc="${k}"><svg viewBox="0 0 32 32" aria-hidden="true">${IC[k]}</svg><span><b>${s.t}</b><small>${s.d}</small></span></button>`).join('')}<a class="opt js-call" href="tel:${CONFIG.tel}" data-place="rozcestnik-havarie"><svg><use href="#tel"/></svg><span><b>Havárie, spěchá to</b><small>${CONFIG.telText}, nonstop</small></span></a></div>`;
  if (st.step === 1) h += Q(SVC[st.svc].q) + `<div class="opts c3">${SVC[st.svc].o.map((o, i) => `<button type="button" class="opt" ${pressed(st.opt === i)} data-opt="${i}"><span><b>${o[0]}</b>${o[1] ? `<small>${o[1]}</small>` : ''}</span></button>`).join('')}</div>` + back();
  if (st.step === 2) h += Q('Kde a kdy nás potřebujete?') + `<div class="duo"><div><h4>Místo</h4><div class="opts">${KDE.map((t, i) => `<button type="button" class="opt" ${pressed(st.kde === i)} data-kde="${i}"><b>${t}</b></button>`).join('')}</div></div><div><h4>Termín</h4><div class="opts">${KDY.map((t, i) => `<button type="button" class="opt" ${pressed(st.kdy === i)} data-kdy="${i}"><b>${t}</b></button>`).join('')}</div></div></div>` + back();
  if (st.step === 3){
    const ms = SVC[st.svc].o[st.opt][2], v = k => esc(st.f[k] || '');
    h += Q('Kam se vám máme ozvat?', 'Poptávka je nezávazná. Stačí telefon nebo e-mail.') + `<div class="fin"><div class="sum">
      <h4>${ms.length > 1 ? 'Sazby strojů, které připadají v úvahu' : 'Sazba podle ceníku'}</h4>${ms.length ? ms.map(sazba).join('') : '<p>Cenu připravíme na míru podle vaší poptávky.</p>'}
      ${st.calc ? `<p><b>Váš výpočet:</b> ${esc(st.calc)}</p>` : ''}
      ${ms.length ? `<p>${esc(CONFIG.dph)} Cena celé práce záleží na rozsahu, terénu a přístupu.</p>` : ''}
      <h4 class="sp">Co bude dál</h4><ol><li>Ozve se vám majitel Josef Jezdinský.</li><li>Upřesníte spolu rozsah, termín a cenu.</li><li>Přijedeme s technikou a uděláme to.</li></ol></div>
    <form class="frm" id="frm" novalidate>
      <div><label for="f-tel">Telefon</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" placeholder="777 123 456" value="${v('telefon')}"></div>
      <div><label for="f-mail">E-mail</label><input id="f-mail" name="email" type="email" autocomplete="email" value="${v('email')}"></div>
      <div><label for="f-jm">Jméno</label><input id="f-jm" name="jmeno" autocomplete="name" value="${v('jmeno')}"></div>
      <div><label for="f-obec">Obec nebo adresa</label><input id="f-obec" name="obec" autocomplete="street-address" value="${v('obec')}"></div>
      <div class="w"><label for="f-txt">Co bychom měli vědět</label><textarea id="f-txt" name="popis" rows="3" placeholder="Rozměry, přístup na pozemek, sítě v zemi…">${v('popis')}</textarea></div>
      <label class="pic w"><input type="file" id="f-pic" accept="image/*" multiple><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2.5"/><circle cx="12" cy="13" r="3.6"/><path d="M8 6l1.6-2.4h4.8L16 6"/></svg><span id="picT"></span></label>
      <div class="hp" aria-hidden="true"><label>Web<input name="web" tabindex="-1" autocomplete="off"></label></div>
      <p class="err w" id="err" role="alert"></p>
      <p class="fine w">Odesláním poptávky berete na vědomí <button type="button" data-gdpr>podmínky ochrany osobních údajů</button>.</p>
      <button class="btn pri w" type="submit" id="send">Odeslat nezávaznou poptávku</button></form></div>` + back();
  }
  box.innerHTML = h;
  if (st.step === 3) picText();
  if (focus){ box.querySelector('.g-q').focus({preventScroll:true}); const y = box.getBoundingClientRect().top; if (y < 80 || y > innerHeight * .45) box.scrollIntoView({behavior:'smooth', block:'start'}); }
}
const picText = () => { $('picT').innerHTML = files.length ? `<b>Přiložené fotky: ${files.length}</b>${files.map(f => esc(f.name)).join(', ')}` : '<b>Přidat fotky místa</b>nepovinné, nejvýše 4 fotky'; };

box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.svc){ if (st.svc !== d.svc){ st.opt = null; st.calc = null; } st.svc = d.svc; st.step = 1; }
  else if (d.opt){ st.opt = +d.opt; st.step = st.kde !== null && st.kdy !== null ? 3 : 2; }
  else if (d.kde || d.kdy){ const k = d.kde ? 'kde' : 'kdy'; st[k] = +d[k]; const both = st.kde !== null && st.kdy !== null; if (both) st.step = 3; render(both); if (!both) box.querySelector(`[data-${k}="${d[k]}"]`).focus({preventScroll:true}); track('rozcestnik', {krok:3}); return; }
  else if (d.step) st.step = +d.step;
  else if ('again' in d){ st = empty(); files = []; }
  else return;
  if (st.svc) track('rozcestnik', {krok:st.step, sluzba:SVC[st.svc].t});
  render(true);
});
box.addEventListener('input', e => { if (e.target.name && e.target.name !== 'web') { st.f[e.target.name] = e.target.value; $('err').textContent = ''; } });
box.addEventListener('change', e => { if (e.target.id === 'f-pic'){ files = [...files, ...e.target.files].filter(f => /^image\//.test(f.type) || /\.hei[cf]$/i.test(f.name)).slice(0, 4); e.target.value = ''; picText(); } });

/* fotky se před odesláním zmenší, aby prošly i z mobilních dat */
async function shrink(f){
  try {
    const im = await createImageBitmap(f, {imageOrientation:'from-image'}), k = Math.min(1, 1600 / Math.max(im.width, im.height));
    const c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); return b ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', {type:'image/jpeg'}) : f;
  } catch (_){ return f; }
}
const summary = () => { const o = SVC[st.svc].o[st.opt]; return {sluzba:SVC[st.svc].t, rozsah:o[0], misto:KDE[st.kde], termin:KDY[st.kdy], vypocet:st.calc || ''}; };
box.addEventListener('submit', async e => {
  e.preventDefault();
  const tel = (st.f.telefon || '').trim(), mail = (st.f.email || '').trim();
  const okT = tel.replace(/\D/g, '').length >= 9, okM = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail);
  const bad = tel && !okT ? ['Telefon musí mít aspoň devět číslic.', 'f-tel'] : mail && !okM ? ['Zkontrolujte prosím e-mail.', 'f-mail'] : !okT && !okM ? ['Doplňte prosím telefon nebo e-mail, ať se vám můžeme ozvat.', 'f-tel'] : null;
  if (bad){ $('err').textContent = bad[0]; $(bad[1]).focus(); return; }
  $('err').textContent = ''; $('send').disabled = true; $('send').textContent = 'Odesíláme…';
  const sum = summary(), fd = new FormData(e.target);
  Object.entries(sum).forEach(([k, v]) => fd.append(k, v));
  for (const f of files) fd.append('fotky[]', await shrink(f));
  let ok = false;
  try { const r = await fetch(CONFIG.endpoint, {method:'POST', body:fd}); ok = r.ok && (await r.json()).ok === true; } catch (_){}
  if (ok) track('poptavka', {sluzba:sum.sluzba});
  finish(ok, {...sum, ...st.f});
});
function finish(ok, d){
  const N = {sluzba:'Služba', rozsah:'Rozsah', misto:'Místo', termin:'Termín', vypocet:'Výpočet', jmeno:'Jméno', telefon:'Telefon', email:'E-mail', obec:'Obec', popis:'Popis'};
  const txt = Object.keys(N).filter(k => d[k]).map(k => N[k] + ': ' + d[k]).join('\n');
  const preview = !/(^|\.)kopuvezu\.cz$/.test(location.hostname);
  const call = `<a class="btn ${ok ? 'secd' : 'pri'} js-call" href="tel:${CONFIG.tel}" data-place="po-odeslani"><svg><use href="#tel"/></svg>Zavolat ${CONFIG.telText}</a>`;
  if (ok) st = empty(), files = [];
  box.innerHTML = `<div class="done">${ok
    ? Q('Děkujeme, poptávka je u nás', 'Ozve se vám Josef Jezdinský. Když to spěchá, rovnou zavolejte.')
    : Q(preview ? 'Náhled webu: poptávka se zatím neodesílá' : 'Poptávku se nepodařilo odeslat', preview ? 'Na ostrém webu by teď do e-mailu firmy přišlo tohle:' : 'Pošlete ji prosím e-mailem, text máme připravený. Nebo zavolejte.')}
    <pre>${esc(txt)}</pre><div class="row">${ok || preview ? '' : `<a class="btn secd js-mail" href="mailto:${CONFIG.mail}?subject=${encodeURIComponent('Poptávka z webu: ' + d.sluzba)}&body=${encodeURIComponent(txt)}">Poslat e-mailem</a>`}${call}</div>
    ${ok ? '<button type="button" class="back" data-again>Poslat další poptávku</button>' : '<button type="button" class="back" data-step="3">← Zpět k poptávce</button>'}</div>`;
  box.querySelector('.g-q').focus({preventScroll:true}); box.scrollIntoView({behavior:'smooth', block:'start'});
}
function openGuide(svc, opt = null, calc = null){
  if (svc && SVC[svc]){ if (st.svc !== svc || opt !== null){ st.svc = svc; st.opt = opt; st.calc = calc; } st.step = st.opt === null ? 1 : st.kde !== null && st.kdy !== null ? 3 : 2; }
  render(); box.querySelector('.g-q').focus({preventScroll:true}); box.scrollIntoView({behavior:'smooth', block:'start'});
}

/* ---------- ochrana osobních údajů: okno s vlastní adresou /#ochrana-osobnich-udaju ---------- */
const GD = $('ochrana-osobnich-udaju');
const privacy = () => { if (!GD.open) GD.showModal(); GD.scrollTop = 0; };
GD.addEventListener('click', e => { if (e.target === GD) GD.close(); });
const byHash = () => { if (location.hash === '#ochrana-osobnich-udaju') privacy(); };
addEventListener('hashchange', byHash); byHash();

/* ---------- společné kliky: poptat, asistent, telefon, údaje ---------- */
document.addEventListener('click', e => {
  const c = e.target.closest('.js-call'); if (c) track('telefon', {misto:c.dataset.place || ''});
  if (e.target.closest('.js-mail')) track('email');
  const g = e.target.closest('[data-go]'); if (g){ if (!$('as').hidden) assistant(false); openGuide(g.dataset.go); }
  if (e.target.closest('[data-gdpr]')) privacy();
  if (e.target.closest('[data-zavrit]')) GD.close();
  if (e.target.closest('[data-cookies]')){ GD.close(); $('ck').hidden = false; }
  if (e.target.closest('[data-ask]')) assistant(true);
});

/* ---------- pro koho ---------- */
const tabs = [0,1,2].map(i => $('t' + i)), pics = document.querySelectorAll('.wimg img');
const tab = n => tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; $('p' + i).hidden = i !== n; pics[i].classList.toggle('on', i === n); });
tabs.forEach((t, i) => { t.onclick = () => tab(i); t.onkeydown = e => { const d = {ArrowRight:1, ArrowLeft:2}[e.key]; if (d){ const n = (i + d) % 3; tab(n); tabs[n].focus(); } }; });

/* ---------- fotogalerie ---------- */
const pic = [...document.querySelectorAll('#gal a')], FIRST = innerWidth < 821 ? 5 : 9;
let gf = '', all = false, set = pic, at = 0;
function gallery(){
  set = pic.filter(a => !gf || a.dataset.k === gf);
  pic.forEach(a => { const i = set.indexOf(a); a.hidden = i < 0 || (!all && i >= FIRST); a.classList.toggle('big', i === 0); });
  $('gm').hidden = all || set.length <= FIRST; $('gm').textContent = `Zobrazit všechny fotky (${set.length})`;
  $('fl').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === gf));
}
function photo(i){
  at = (i + set.length) % set.length; const a = set[at], t = a.querySelector('img').alt;
  $('lbI').src = a.href; $('lbI').alt = t; $('lbT').textContent = t; $('lbN').textContent = `${at + 1} / ${set.length}`;
  new Image().src = set[(at + 1) % set.length].href;
}
$('fl').onclick = e => { const b = e.target.closest('button'); if (b){ gf = b.dataset.f; all = false; gallery(); } };
$('gm').onclick = () => { all = true; gallery(); set[FIRST].focus({preventScroll:true}); };
$('gal').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); photo(set.indexOf(a)); $('lb').showModal(); track('fotogalerie'); };
$('lbP').onclick = () => photo(at - 1); $('lbD').onclick = () => photo(at + 1); $('lbX').onclick = () => $('lb').close();
$('lb').addEventListener('close', () => { if (!set[at].hidden) set[at].focus({preventScroll:true}); });
$('lb').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') photo(at - 1); if (e.key === 'ArrowRight') photo(at + 1); });
{ let x = null; $('st').addEventListener('touchstart', e => { x = e.touches.length === 1 ? e.touches[0].clientX : null; }, {passive:true});
  $('st').addEventListener('touchend', e => { if (x === null) return; const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 45) photo(at + (d < 0 ? 1 : -1)); }); }
$('st').addEventListener('click', e => { if (e.target.id === 'lbI' && matchMedia('(hover:hover)').matches) photo(at + 1); });
gallery();

/* ---------- kalkulačka ---------- */
/* auta (mají km): buď hodiny na stavbě, nebo kilometry s nákladem, sazby se nikdy nesčítají */
let mk = 'r6', poKm = false;
function calc(){
  const m = M[mk], jede = !!m.km && poKm, h = +$('hrs').value, km = +$('km').value, hod = h === 1 ? 'hodina' : h < 5 ? 'hodiny' : 'hodin';
  $('pick').innerHTML = Object.entries(M).map(([k, x]) => `<button type="button" data-m="${k}" ${pressed(k === mk)}>${x.s}</button>`).join('');
  $('uct').hidden = !m.km; $('uct').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.u === 'km') === jede));
  $('hrsO').textContent = `${h} ${hod}`; $('kmO').textContent = km + ' km'; $('hrsR').hidden = jede; $('kmR').hidden = !jede;
  const text = jede ? `${km} km × ${m.km} Kč` : `${h} h × ${kc(m.h)}`, total = (m.od ? 'od ' : '') + kc(jede ? km * m.km : h * m.h);
  $('res').textContent = total; $('how').textContent = text;
  $('note').textContent = m.km ? 'Bez poplatku za uložení odpadu a ceny materiálu. ' : 'Bez dopravy stroje na místo, tu upřesníme podle adresy. ';
  $('calcGo').onclick = () => openGuide(mk in PORADI ? 'stroj' : 'kontejner', PORADI[mk] ?? null, `${m.t}, ${text} = ${total} bez\u00a0DPH`);
}
$('pick').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b){ mk = b.dataset.m; calc(); $('pick').querySelector(`[data-m=${mk}]`).focus(); } });
$('uct').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b){ poKm = b.dataset.u === 'km'; calc(); } });
$('hrs').oninput = $('km').oninput = calc;

/* ---------- asistent ----------
   q dotaz (bez q se jen pozná z psaného textu) · k klíčová slova · a odpověď · n navazující dotazy (id)
   go tlačítka [popisek, cíl]: poptat:služba:volba | calc:stroj:hodiny nebo calc:auto:km:kilometry | foto:skupina | koho:záložka | #sekce | tel */
const FAQ = [
  {id:'zaklady', q:'Na kolik mě vyjde výkop základů?', k:'zaklad desk pasy vykop kopat vykopat plot garaz altan', a:'Na základy obvykle stačí pásové rypadlo do 6 t, sazba je od 1 000 Kč za hodinu. Osm hodin práce tak vyjde od 8 000 Kč bez dopravy stroje a odvozu zeminy.\n\nPřesnou cenu určí rozměry, terén a přístup.', go:[['Spočítat v kalkulačce','calc:r6:8'],['Poptat výkop základů','poptat:vykop:1']], n:['zemina','vjezd','priprava']},
  {id:'kontejner', q:'Jaký kontejner potřebuji na suť?', k:'kontejner sut odpad velikost kub nosnost rekonstrukc koupeln vyvoz', a:'Máme dvě velikosti kontejnerů:\n• 3 m³ s nosností 5 t: 890 Kč za hodinu nebo 39 Kč za km\n• 5 m³ s nosností 8 t: 990 Kč za hodinu nebo 45 Kč za km\n\nHodinová sazba platí, když auto pracuje na stavbě. Když jezdí s nákladem, počítají se jen kilometry.\n\nSuť je těžká, proto nerozhoduje jen objem, ale i váha. Napište, co bouráte, a s velikostí vám poradíme. Na větší množství máme i vůz s nosností 12 t.', go:[['Spočítat cenu odvozu','calc:k5:km:30'],['Objednat kontejner','poptat:kontejner:0']], n:['zemina','demolice','doprava']},
  {id:'vjezd', q:'Dostanete se s bagrem na moji zahradu?', k:'dostane vejde vjezd uzk maly mala prujezd pristup branka zahrad', a:'Na stísněná místa máme pásové rypadlo do 3 t, od 900 Kč za hodinu. Kam se nedostane ani to, tam kopeme ručně.\n\nNejjistější je přiložit k poptávce fotku vjezdu a napsat jeho šířku.', go:[['Poslat fotku vjezdu','poptat:vykop'],['Ukázat stroje','#cenik']], n:['zaklady','pripojka','teren']},
  {id:'pripojka', q:'Uděláte výkop pro přípojku?', k:'pripojk ryh kanaliz vodovod plyn elektr site potrub protlak kabel', a:'Ano, kopeme rýhy pro vodu, kanalizaci, elektřinu i plyn a uložíme potrubí. Pod cestou nebo chodníkem umíme neřízený protlak od 50 mm, takže se povrch nemusí rozkopat.', go:[['Poptat přípojku','poptat:vykop:0'],['Podívat se na výkopy','foto:vykopy']], n:['priprava','zaklady','sachta']},
  {id:'demolice', q:'Zbouráte starou garáž a odvezete suť?', k:'demolic boura zbour garaz kulna stodol zid kladiv objekt barak', a:'Ano. Stavbu zbouráme, suť naložíme do vlastních kontejnerů a zlikvidujeme. Vy nemusíte shánět další firmu.\n\nCena záleží na velikosti a materiálu stavby, pomůže fotka.', go:[['Poptat demolici','poptat:demolice:1'],['Podívat se na odvoz','foto:doprava']], n:['kontejner','teren','termin']},
  {id:'havarie', q:'Prasklo mi potrubí, přijedete hned?', k:'havari praskl tece vytek zaplav propad nonstop noci vikend svatek pohotovost urgent ihned', a:'Hlavně hned zavolejte, pohotovost máme 24 hodin denně, i o svátcích. Po telefonu se hned dozvíte, kdy můžeme být u vás.\n\nPokud to jde, zavřete zatím hlavní uzávěr vody.', go:[['Zavolat 733 291 774','tel']], n:['termin','kam']},
  {id:'bazen', q:'Uděláte jen výkop, nebo celý bazén?', k:'bazen', a:'Obojí. Vykopeme jámu a odvezeme zeminu, nebo bazén uděláme celý na klíč od výkopu po dokončení. V poptávce jen napište, co z toho chcete, a rozměry bazénu.', go:[['Poptat bazén','poptat:vykop:2'],['Spočítat výkop','calc:r6:8']], n:['zemina','vjezd','termin']},
  {id:'sachta', q:'Uděláte čističku nebo nádrž na klíč?', k:'jimk septik cistick nadrz sacht zump studn skruz destov cov', a:'Ano. Čističky odpadních vod a nádrže na dešťovou vodu prodáváme a děláme na klíč: výkop, dovoz i osazení.\n\nDodáme a osadíme také jímky, septiky, šachty a skruže do studny.', go:[['Vybrat, co osadit','poptat:sachty'],['Podívat se na výkopy','foto:vykopy']], n:['pripojka','vjezd','zemina']},
  {id:'zemina', q:'Co bude s vykopanou zeminou?', k:'zemin hlin vykopk odvez odvoz skladk likvid', a:'Necháme ji na pozemku na zásyp a srovnání terénu, nebo ji odvezeme a zlikvidujeme. Odvoz počítáme za kilometry: kontejner 39 nebo 45 Kč za km podle velikosti, na větší množství Tatra za 55 Kč za km. Když auto pracuje přímo na stavbě, platí místo toho hodinová sazba 890 až 1 100 Kč.', go:[['Spočítat cenu odvozu','calc:k8:km:30'],['Poptat odvoz zeminy','poptat:kontejner:1']], n:['kontejner','teren','zaklady']},
  {id:'teren', q:'Srovnáte mi svažitý pozemek?', k:'teren srovna svah svazit kaskad pozemek zahrad prijezd parkova rovin', a:'Ano, do roviny i do kaskád, a připravíme také příjezd nebo parkovací stání. Pracujeme s nakladačem za 800 nebo 1 000 Kč za hodinu, případně s rypadlem od 1 000 Kč za hodinu.', go:[['Poptat úpravu terénu','poptat:teren'],['Spočítat v kalkulačce','calc:nak:8']], n:['zemina','material','vjezd']},
  {id:'doprava', q:'Kolik stojí doprava ke mně?', k:'doprav kilometr km dovoz prijezd cesta', a:'U kontejnerů je to 39 nebo 45 Kč za kilometr podle velikosti, u Tatry 55 Kč za kilometr. Hodinová sazba se k tomu nepřičítá. U rypadel a nakladačů dopravu upřesníme podle adresy, stačí nám obec.', go:[['Zadat místo a poptat','poptat:'],['Spočítat kontejner s dopravou','calc:k5:km:30']], n:['kam','kontejner','bagr']},
  {id:'termin', q:'Kdy byste mohli začít?', k:'kdy termin zacit rychle brzy volno pristi tyden mesic dlouho cekat', a:'Termín domluvíte přímo s majitelem podle toho, kde je zrovna technika. V poptávce zvolte „Co nejdřív“, „Do měsíce“ nebo „Zatím plánuji“ a ozve se vám. Když to spěchá, volejte.', go:[['Poslat poptávku s termínem','poptat:'],['Zavolat','tel']], n:['priprava','postup','havarie']},
  {id:'priprava', q:'Co si mám připravit před poptávkou?', k:'pripravit potreba potrebujete vedet podklad vytyc sit informac', a:'Nejvíc pomůže:\n• přibližné rozměry výkopu nebo množství suti\n• šířka vjezdu a jak se k místu dostat\n• kudy vedou sítě: voda, plyn, elektřina, kanalizace\n• fotka místa a obec\n\nCo nevíte, dořešíme po telefonu.', go:[['Vyplnit poptávku','poptat:']], n:['postup','vjezd','termin']},
  {id:'bagr', q:'Kolik stojí bagr s obsluhou?', k:'bagr rypadl hodin sazb cenik nakladac obsluh stroj tatr unc', a:'Sazby za hodinu:\n• rypadlo do 3 t: od 900 Kč\n• rypadlo do 6 t: od 1 000 Kč\n• kolové rypadlo 22 t: od 1 600 Kč\n• smykový pásový nakladač: 1 000 Kč\n• kolový nakladač UNC 750: 800 Kč\n• nákladní Tatra 815: 1 100 Kč nebo 55 Kč/km\n\nNapište mi třeba „malý bagr na 5 hodin“ a spočítám to.', go:[['Otevřít kalkulačku','calc:r6:8'],['Poptat stroj','poptat:stroj']], n:['doprava','vjezd','zaklady']},
  {id:'ukazky', q:'Mohu vidět vaši práci?', k:'videt fotk fotograf galeri ukazk referenc prace zakazk zkusenost', a:'Ano, v galerii jsou fotky našich strojů přímo ze zakázek: výkopy, odvozy, opravy ulic i technika. V oboru jsme přes 10 let.', go:[['Otevřít fotogalerii','foto:']], n:['kdo','postup','firmy']},
  {id:'firmy', q:'Pracujete i pro firmy a obce?', k:'firm obec obce mest stavebn subdodav chodnik osvetlen hrist zastavk dlazb obrubnik', a:'Ano. Firmám děláme kompletní zemní práce, pažení i ukládání šachet a potrubí. Obcím chodníky, parkoviště, veřejné osvětlení, hřiště a opravy sítí.', go:[['Co děláme pro firmy','koho:1'],['Co děláme pro obce','koho:2']], n:['ukazky','kdo','kam']},
  {id:'kam', q:'Kam až jezdíte?', k:'kam jezdi kraj praha praze benesov stredocesk jihocesk vysocin pardubick hradec oblast okoli daleko', a:'Sídlíme v Praze a u Benešova. Jezdíme po Středočeském, Jihočeském, Královéhradeckém a Pardubickém kraji a na Vysočinu. Jinam po domluvě.', go:[['Zadat místo a poptat','poptat:']], n:['doprava','termin']},
  {id:'postup', q:'Jak to celé probíhá?', k:'probih postup objednat objednav funguje krok', a:'Pošlete poptávku, majitel se vám ozve a upřesníte spolu rozsah, termín a cenu. Pak přijedeme s vlastní technikou a uděláme to. Poptávka vás k ničemu nezavazuje.', go:[['Začít poptávkou','poptat:'],['Ukázat postup','#postup']], n:['priprava','kdo','termin']},
  {id:'kdo', q:'S kým budu jednat?', k:'kdo kym majitel jednat kontakt mail adres ico sidl jezdinsk', a:'S majitelem Josefem Jezdinským, od první konzultace po dokončení.\nTelefon 733 291 774\nE-mail napis@kopuvezu.cz\nSídlo Praha 12 – Modřany a Popovice u Benešova\nIČO 72557354', go:[['Zavolat','tel'],['Zobrazit kontakt','#kontakt']], n:['postup','ukazky']},
  {id:'pujcovna', q:'Půjčujete lešení a techniku?', k:'pujc pronaj leseni zabran lavk hutn vibr pech pazeni', a:'Ano, pronajímáme lešení, zábrany, lávky a hutnicí techniku. Velké stroje jezdí s naší obsluhou.', go:[['Poptat pronájem','poptat:jine']], n:['bagr','material']},
  {id:'material', q:'Prodáváte a dovezete materiál?', k:'material sterk pisek pisk recyklat kompost uhli ornic briket pelet vrat hormann palivo', a:'Ano, prodáme a dovezeme štěrky, recykláty, písky, hlínu, kompost, uhlí i stavební materiál. Nabízíme také dřevěné brikety, pelety a vrata Hörmann s montáží.', go:[['Poptat dovoz materiálu','poptat:kontejner:2'],['Jiné zboží','poptat:jine']], n:['doprava','teren']},
  {id:'dph', k:'dph faktur platba platit zaloh hotov', a:'Ceny na webu jsou orientační a bez\u00a0DPH. Fakturaci a způsob platby vám nejrychleji potvrdí majitel po telefonu. Můžete se zeptat i v poptávce.', go:[['Zavolat','tel'],['Zeptat se v poptávce','poptat:']], n:['bagr','postup']},
  {id:'povoleni', k:'povolen ohlasen urad stavebni zakon', a:'To záleží na konkrétní stavbě a místě, ověřte si to prosím na stavebním úřadě. My pak navážeme se zemními pracemi.', go:[['Poptat práci','poptat:']], n:['priprava','postup']}
];
const TOP = ['zaklady','kontejner','vjezd','pripojka','demolice','havarie'];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const byId = id => FAQ.find(f => f.id === id), asked = new Set();
const scroll = () => { const last = [...$('log').querySelectorAll('.msg')].pop(); $('log').scrollTo({top:last.classList.contains('me') ? $('log').scrollHeight : last.offsetTop - $('log').offsetTop - 60}); };
const say = (t, me, act = '') => { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.textContent = t; if (act) d.insertAdjacentHTML('beforeend', `<div class="row">${act}</div>`); $('log').append(d); };
const btn = ([t, to], i) => to === 'tel' ? `<a class="btn ${i ? 'secd' : 'pri'} js-call" href="tel:${CONFIG.tel}" data-place="asistent"><svg><use href="#tel"/></svg>${t}</a>` : `<button type="button" class="btn ${i ? 'secd' : 'pri'}" data-to="${to}">${t}</button>`;
function chips2(ids, label){
  $('log').querySelectorAll('.qs').forEach(x => x.remove());
  const rest = FAQ.filter(f => f.q && !asked.has(f.id) && !ids.includes(f.id)).length;
  $('log').insertAdjacentHTML('beforeend', `<div class="qs"><small>${label}</small>${ids.map(id => `<button type="button" data-q="${id}">${byId(id).q}</button>`).join('')}${rest ? '<button type="button" class="mo" data-more>Další dotazy</button>' : ''}</div>`);
}
function reply(f, own){
  if (f) asked.add(f.id);
  $('log').querySelectorAll('.qs').forEach(x => x.remove()); scroll();
  setTimeout(() => {
    const r = own || f || {a:'Na tohle nemám připravenou odpověď. Nejrychleji poradí majitel po telefonu, nebo mu to napište do poptávky.', go:[['Zavolat','tel'],['Napsat do poptávky','poptat:']]};
    say(r.a + (/\d\s?Kč/.test(r.a) ? '\n\n' + CONFIG.dph : ''), 0, r.go.map(btn).join(''));
    chips2(((f && f.n) || TOP).filter(id => !asked.has(id)).slice(0, 3), 'Mohlo by vás zajímat');
    scroll();
  }, 350);
}
/* tlačítko v odpovědi dovede na správné místo webu a předvyplní ho */
function jump(to){
  const [w, a, b, c] = to.split(':'); assistant(false); track('asistent_odkaz', {cil:to});
  if (w === 'poptat') return openGuide(a, b ? +b : null);
  let el = null;
  if (w === 'calc'){ mk = a; poKm = b === 'km'; $(poKm ? 'km' : 'hrs').value = poKm ? c : b; calc(); el = $('kalkulacka'); }
  else if (w === 'foto'){ gf = a; all = false; gallery(); el = $('galerie'); }
  else if (w === 'koho'){ tab(+a); el = $('pro-koho'); }
  else el = $(w.slice(1));
  el.scrollIntoView({behavior:'smooth', block:w === 'calc' ? 'center' : 'start'});
  if (w === 'calc' || w === '#postup'){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
}
/* „malý bagr na 5 hodin“ nebo „kontejner na 20 km“ rovnou spočítá */
function count(t){
  const h = +((t.match(/(\d+(?:[.,]\d+)?)\s*(h\b|hod)/) || [])[1] || '').replace(',', '.'), km = +(t.match(/(\d+)\s*(km|kilomet)/) || [])[1] || 0;
  if ((!h && !km) || h > 60 || km > 200) return null;
  const big = /velk|vets/.test(t), kont = /kontejner|odvoz|odvez|sut/.test(t);
  if (!kont && !/bagr|rypadl|nakladac|stroj|tatr|\bunc/.test(t)) return null;
  const m = /tatr/.test(t) ? 'tat' : /\bunc|kolov\w* naklad|modr\w* naklad/.test(t) ? 'unc' : kont ? (big || /\b8\s*t/.test(t) ? 'k8' : 'k5') : /nakladac/.test(t) ? 'nak' : big || /\b22\b|kolov/.test(t) ? 'r22' : /mal[yaeo]|mini|\b3\s*t/.test(t) ? 'r3' : 'r6', x = M[m];
  const jede = x.km && km; if (!jede && !h) return null;
  const hod = h ? `${String(h).replace('.', ',')} h × ${x.od ? 'od ' : ''}${kc(x.h)} = ${x.od ? 'od ' : ''}${kc(h * x.h)}` : '', jizda = jede ? `${km} km × ${x.km} Kč = ${kc(km * x.km)}` : '';
  const vysledek = hod && jizda ? `• na hodiny na stavbě: ${hod}\n• jízda s nákladem: ${jizda}\n\nPlatí vždy jen jedno z toho, sazby se nesčítají.` : hod || jizda;
  return {a:`${x.t}, orientačně bez\u00a0DPH:\n${vysledek}\n\n${x.km ? 'Bez poplatku za uložení odpadu.' : 'Dopravu stroje upřesníme podle adresy.'}`, go:[['Upravit v kalkulačce', jede ? `calc:${m}:km:${km}` : `calc:${m}:${Math.ceil(h)}`], ['Poptat', m in PORADI ? 'poptat:stroj:' + PORADI[m] : 'poptat:kontejner']]};
}
const assistant = on => { $('as').hidden = !on; $('fab').hidden = on; if (on){ track('asistent_otevren'); if (matchMedia('(hover:hover)').matches) $('ai').focus({preventScroll:true}); } };
$('asX').onclick = () => { assistant(false); $('fab').focus({preventScroll:true}); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('as').hidden && !$('lb').open) assistant(false); });
$('log').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.to !== undefined) return jump(b.dataset.to);
  if ('more' in b.dataset) return chips2(FAQ.filter(f => f.q && !asked.has(f.id)).map(f => f.id), 'Na co se můžete zeptat');
  const f = byId(b.dataset.q); if (f){ say(f.q, 1); reply(f); track('asistent', {dotaz:f.q}); }
});
$('af').onsubmit = e => {
  e.preventDefault(); const v = $('ai').value.trim(); if (!v) return; $('ai').value = ''; say(v, 1);
  const t = norm(v), words = t.split(/[^a-z0-9]+/).filter(w => w.length > 1); let best = null, top = 0;
  /* slova, která se hodí k více dotazům, mají menší váhu než název práce */
  const weak = /^(zahrad|pozemek|garaz|stroj|hodin|odvoz|odvez|zemin|praha|praze|prace|cesta|sit|site|prijezd|kdy|firm|dlouho|potreba|vykop|kopat|zakazk|nadrz)$/;
  for (const f of FAQ){ const n = f.k.split(' ').reduce((n, k) => n + (words.some(w => w.startsWith(k)) ? (weak.test(k) ? 2 : 3) : 0), 0); if (n > top){ top = n; best = f; } }
  const own = count(t); reply(own ? byId('bagr') : best, own); track('asistent', {dotaz:own ? 'výpočet' : best ? best.id : 'neznámý dotaz'});
};
say('Dobrý den, poradím s cenou, výběrem stroje i kontejneru a dovedu vás na správné místo na webu. S čím začneme?');
chips2(TOP, 'Nejčastější dotazy');
{ const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.filter(f => f.q).map(f => ({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}); document.head.append(s); }

/* ---------- jemné animace při posouvání (vypnuté, když si je návštěvník v systému nepřeje) ---------- */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0){ e.target.classList.add('in'); show.unobserve(e.target); setTimeout(() => e.target.classList.remove('rv', 'in'), 1200); } }), {rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.facts>div,.sv article,.m,.calc,.gal,.wg>*,.eg>*').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    const i = [...el.parentElement.children].indexOf(el); el.style.setProperty('--d', innerWidth > 600 ? (i % 3) * .09 + 's' : '0s'); el.classList.add('rv'); show.observe(el);
  });
  const how = $('postup'); how.classList.add('wait');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting || es[0].boundingClientRect.top < 0){ how.classList.remove('wait'); o.disconnect(); } }, {threshold:.5}).observe(how);
}

/* ---------- start; odkaz z reklamy ?sluzba=kontejner otevře rovnou správný krok ---------- */
$('yr').textContent = new Date().getFullYear();
calc();
const start = d => { if (d && d.svc !== undefined) st = {...empty(), ...d}; const s = new URLSearchParams(location.search).get('sluzba'); if (!st.svc && SVC[s]){ st.svc = s; st.step = 1; render(true); } else render(); };
window.claude?.hot?.snapshot?.(() => st);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
}
