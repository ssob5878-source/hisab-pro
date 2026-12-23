/* Exact integer arithmetic in halalas; no network calls or stored user data. */
(function (root) {
  'use strict';
  const MAX_MONEY = 100000000000n;
  const MAX_WEIGHT = 1000000000n;
  function parseFixed(value, decimals, max, optional = false) {
    let s = String(value ?? '').trim()
      .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0))
      .replace(/٫/g, '.').replace(/٬/g, ',');
    if (!s && optional) return 0n;
    if (s.length > 40) throw Error('القيمة أكبر من الحد المسموح.');
    if (s.includes(',')) {
      if (!/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) throw Error('تحقق من صيغة الرقم والفواصل.');
      s = s.replace(/,/g, '');
    }
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) throw Error('أدخل رقمًا غير سالب وصحيح الصيغة.');
    let [a, b = ''] = s.split('.');
    if (b.length > decimals) throw Error('الحد الأقصى للمنازل العشرية: ' + decimals + '.');
    let n = BigInt(a || '0') * 10n ** BigInt(decimals) + BigInt(b.padEnd(decimals, '0') || '0');
    if (n > max) throw Error('القيمة أكبر من الحد المسموح.');
    return n;
  }
  const money = (v, optional = false) => parseFixed(v, 2, MAX_MONEY, optional);
  const percent = v => parseFixed(v, 2, 10000n);
  const weight = (v, optional = false) => parseFixed(v, 3, MAX_WEIGHT, optional);
  const roundDiv = (n, d) => { if (d <= 0n) throw Error('قسمة غير صالحة.'); return n < 0n ? -roundDiv(-n, d) : (n + d / 2n) / d; };
  const ceilDiv = (n, d) => (n + d - 1n) / d;
  function vat(amount, mode) {
    if (amount < 0n) throw Error('المبلغ غير صالح.');
    if (mode === 'add') { const tax = roundDiv(amount * 15n, 100n); return { net: amount, tax, total: amount + tax }; }
    if (mode !== 'extract') throw Error('عملية غير صالحة.');
    const net = roundDiv(amount * 100n, 115n);
    return { net, tax: amount - net, total: amount };
  }
  function discount(price, rate) {
    if (price < 0n || rate < 0n || rate > 10000n) throw Error('الخصم يجب أن يكون بين 0 و100%.');
    const saving = roundDiv(price * rate, 10000n);
    return { original: price, saving, final: price - saving, rate };
  }
  function zakat(cash, gramsMilli, karat, pricePerGram, hawl) {
    if (cash < 0n || gramsMilli < 0n || ![24n,22n,21n,18n,14n,10n].includes(karat)) throw Error('تحقق من المدخلات.');
    if (pricePerGram <= 0n) throw Error('أدخل سعرًا فعليًا موجبًا للذهب الخالص.');
    const denominator = 24000n;
    const pureNumerator = gramsMilli * karat;
    const goldNumerator = pureNumerator * pricePerGram;
    const baseNumerator = cash * denominator + goldNumerator;
    const nisab = 85n * pricePerGram;
    const eligible = baseNumerator >= nisab * denominator;
    return {
      nisab, pureMilli: roundDiv(pureNumerator, 24n), goldValue: roundDiv(goldNumerator, denominator),
      base: roundDiv(baseNumerator, denominator), eligible, hawl,
      due: !eligible ? 0n : hawl ? roundDiv(baseNumerator, denominator * 40n) : null
    };
  }
  function margin(cost, fees, value, mode) {
    if (cost < 0n || fees < 0n || value < 0n) throw Error('أدخل قيمًا غير سالبة.');
    const totalCost = cost + fees;
    let sale;
    if (mode === 'target') {
      if (totalCost === 0n) throw Error('أدخل تكلفة إجمالية أكبر من صفر.');
      if (value >= 10000n) throw Error('الهامش المستهدف يجب أن يكون أقل من 100%.');
      sale = ceilDiv(totalCost * 10000n, 10000n - value);
    } else if (mode === 'actual') {
      if (value <= 0n) throw Error('سعر البيع يجب أن يكون أكبر من صفر.');
      sale = value;
    } else throw Error('عملية غير صالحة.');
    const profit = sale - totalCost;
    return { totalCost, sale, profit, marginBps: roundDiv(profit * 10000n, sale) };
  }
  const api = Object.freeze({parseFixed,money,percent,weight,roundDiv,vat,discount,zakat,margin});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HisabMath = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
