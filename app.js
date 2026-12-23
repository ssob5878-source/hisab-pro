(() => {
  'use strict';
  const M = window.HisabMath, $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('ar-SA-u-nu-latn');
  function fixed(n, places = 2) {
    if (n === null || n === undefined) return '—';
    const negative = n < 0n, v = negative ? -n : n, scale = 10n ** BigInt(places);
    return (negative ? '−' : '') + nf.format(v / scale) + '.' + String(v % scale).padStart(places, '0');
  }
  function output(id, value, places = 2) { $(id).textContent = fixed(value, places); }
  const value = id => $(id).value;
  const mode = name => document.querySelector('input[name="'+name+'"]:checked').value;
  function clear(tool) { document.querySelectorAll('#'+tool+'-result output').forEach(o => {o.textContent='—';}); }
  function error(tool, message, visible) {
    const p = $(tool+'-error'); p.textContent = message || ''; p.hidden = !message || !visible;
  }
  function vat() {
    const action=mode('vat-mode');
    $('vat-label').textContent=action==='add'?'المبلغ قبل الضريبة':'المبلغ شامل الضريبة';
    const r = M.vat(M.money(value('vat-amount')), action);
    output('vat-total',r.total); output('vat-net',r.net); output('vat-tax',r.tax);
  }
  function zakat() {
    const r = M.zakat(M.money(value('zakat-cash'),true),M.weight(value('zakat-gold'),true),BigInt(value('zakat-karat')),M.money(value('zakat-price')),$('zakat-hawl').checked);
    output('zakat-due',r.due); output('zakat-nisab',r.nisab); output('zakat-pure',r.pureMilli,3); output('zakat-gold-value',r.goldValue); output('zakat-base',r.base);
    $('zakat-note').textContent=!r.eligible?'المبلغ أقل من النصاب وفق هذا المعيار.':!r.hawl?'بلغ النصاب. أكّد تحقق الحول والشروط لعرض مبلغ الزكاة.':'بلغ النصاب وفق المعيار المختار. النتيجة تقديرية بعد تأكيد الحول.';
  }
  function discount() {
    const r=M.discount(M.money(value('discount-price')),M.percent(value('discount-rate')));
    output('discount-final',r.final); output('discount-saving',r.saving); output('discount-original',r.original); output('discount-percent',r.rate);
    $('discount-bar').style.width=(Number(r.rate)/100)+'%';
  }
  let lastMarginMode='target';
  function margin() {
    const action=mode('margin-mode');
    $('margin-label').textContent=action==='target'?'الهامش المستهدف (أقل من 100%)':'سعر البيع الفعلي';
    $('margin-unit').textContent=action==='target'?'%':'ر.س';
    $('margin-result-label').textContent=action==='target'?'سعر البيع المقترح':'سعر البيع الفعلي';
    const r=M.margin(M.money(value('margin-cost')),M.money(value('margin-fees'),true),action==='target'?M.percent(value('margin-value')):M.money(value('margin-value')),action);
    output('margin-sale',r.sale); output('margin-total-cost',r.totalCost); output('margin-profit',r.profit); output('margin-percent',r.marginBps);
  }
  const calc={vat,zakat,discount,margin};
  function calculate(name, showError=true) {
    try {calc[name]();error(name,'',false);return true;}
    catch(e){clear(name);error(name,e.message,showError);
      if(name==='discount')$('discount-bar').style.width='0%';
      if(name==='zakat')$('zakat-note').textContent='أدخل سعر الذهب الفعلي وتحقق من الحول.';
      return false;}
  }
  for(const name of Object.keys(calc)){
    const form=$(name+'-form');
    form.addEventListener('submit',e=>{e.preventDefault();calculate(name);});
    form.addEventListener('input',e=>{
      if(name==='margin'&&mode('margin-mode')!==lastMarginMode){lastMarginMode=mode('margin-mode');$('margin-value').value='';}
      calculate(name,true);
    });
    form.addEventListener('reset',e=>{
      e.preventDefault();
      form.querySelectorAll('input:not([type="radio"]):not([type="checkbox"])').forEach(el=>el.value='');
      form.querySelectorAll('input[type="radio"]').forEach(el=>el.checked=el.defaultChecked);
      form.querySelectorAll('input[type="checkbox"]').forEach(el=>el.checked=false);
      form.querySelectorAll('select').forEach(el=>el.selectedIndex=0);
      if(name==='margin')lastMarginMode='target';
      calculate(name,false);
    });
    calculate(name,false);
  }
  document.querySelectorAll('[data-discount]').forEach(b=>b.addEventListener('click',()=>{$('discount-rate').value=b.dataset.discount;calculate('discount');}));
  const names=Object.keys(calc);
  function activate(name, scroll=false){
    if(!names.includes(name))name='vat';
    document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==name);
    document.querySelectorAll('[data-tool]').forEach(a=>{const on=a.dataset.tool===name;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(scroll) $('calculator').scrollIntoView({block:'start'});
  }
  function fromHash(){const name=location.hash.slice(1);if(names.includes(name))activate(name,true);else if(!name)activate('vat',false);}
  document.querySelectorAll('[data-tool]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();const name=a.dataset.tool;if(location.hash!=='#'+name)history.pushState(null,'','#'+name);activate(name,true);
  }));
  window.addEventListener('popstate',fromHash);window.addEventListener('hashchange',fromHash);activate(names.includes(location.hash.slice(1))?location.hash.slice(1):'vat',false);
})();
