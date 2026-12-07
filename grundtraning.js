// Grundträning: huvudräkning, gångertabell och klockan. Gemensam för alla årskurser, inget sparas.
// Varje övning har val (nivåer eller tabeller) och en generator som ger en fråga:
//   {typ:'tal', q, svar, ledtrad}       eleven skriver ett tal
//   {typ:'val', q, alt:[rätt, ...], ledtrad}  eleven väljer bland knappar
//   {typ:'tid', q, svar:[h, m], ledtrad}  eleven skriver en tid (tt:mm)
//   {typ:'langd', q, svar: minuter, ledtrad} eleven skriver timmar och minuter
//   {typ:'stall', q, mal: minuter, steg, ledtrad} eleven ställer visarna
(function () {
  const el = document.getElementById('trana');
  if (!el) return;
  const r = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const val = a => a[r(0, a.length - 1)];
  const blanda = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sv = x => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
  const pad = n => String(n).padStart(2, '0');
  const tt = (h, m) => pad(((h % 24) + 24) % 24) + ':' + pad(m);
  const h12 = h => ((h % 12) + 12) % 12 || 12;
  const tal = s => { s = String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6F0).replace(/[٫،，]/g, ',').replace(/．/g, '.').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-'); return s === '' ? NaN : Number(s); };
  const BRA = ['Rätt! 🎉', 'Snyggt! ✅', 'Precis! 👏', 'Helt rätt! 💪'];
  const RUNDA = 10;

  // ---------- Klockan ----------
  const ORD = {5: 'fem över', 10: 'tio över', 15: 'kvart över', 20: 'tjugo över', 25: 'fem i halv', 30: 'halv', 35: 'fem över halv', 40: 'tjugo i', 45: 'kvart i', 50: 'tio i', 55: 'fem i'};
  const fras = (h, m) => m === 0 ? `klockan ${h12(h)}` : `${ORD[m]} ${h12(m < 25 ? h : h + 1)}`;
  const del = h => h < 5 ? 'på natten' : h < 10 ? 'på morgonen' : h < 12 ? 'på förmiddagen' : h < 18 ? 'på eftermiddagen' : 'på kvällen';
  const fem = m => ((m % 60) + 60) % 60;
  function klocka(h, m, cls = '') {
    let t = '';
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, r1 = i % 5 ? 85 : 79;
      t += `<line x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + 90 * Math.sin(a)).toFixed(1)}" y2="${(100 - 90 * Math.cos(a)).toFixed(1)}" class="${i % 5 ? 'kl-s' : 'kl-t'}"/>`;
    }
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6;
      t += `<text x="${(100 + 64 * Math.sin(a)).toFixed(1)}" y="${(100 - 64 * Math.cos(a) + 6.5).toFixed(1)}">${i}</text>`;
    }
    return `<svg class="klocka ${cls}" viewBox="0 0 200 200" role="img" aria-label="Analog klocka"><circle cx="100" cy="100" r="95" class="kl-y"/>${t}
      <g class="kl-h" transform="rotate(${((h % 12) + m / 60) * 30} 100 100)"><line x1="100" y1="112" x2="100" y2="52"/></g>
      <g class="kl-m" transform="rotate(${m * 6} 100 100)"><line x1="100" y1="116" x2="100" y2="22"/></g><circle cx="100" cy="100" r="6" class="kl-c"/></svg>`;
  }
  // Fyra svarsalternativ: rätt svar först, sedan tre olika felaktiga.
  const fyra = (ratt, kandidater) => [ratt, ...blanda([...new Set(kandidater)].filter(x => x !== ratt)).slice(0, 3)];
  function tidslinje(a, b) {
    const x = t => 40 + (t - a) / (b - a) * 520;
    let s = '';
    for (let t = Math.ceil(a / 60) * 60; t < b; t += 60) if (x(t) - x(a) > 70 && x(b) - x(t) > 70) s += `<line x1="${x(t)}" y1="44" x2="${x(t)}" y2="66" class="tl-h"/><text x="${x(t)}" y="88" class="tl-ht">${tt(t / 60, 0)}</text>`;
    return `<svg class="tidslinje" viewBox="0 0 600 100" aria-hidden="true"><path d="M40 20 Q300 -6 560 20" class="tl-b"/><text x="300" y="16" class="tl-q">?</text>
      <line x1="40" y1="55" x2="560" y2="55" class="tl-l"/>${s}
      <circle cx="40" cy="55" r="8" class="tl-p"/><circle cx="560" cy="55" r="8" class="tl-p"/>
      <text x="40" y="88" class="tl-t">${tt(Math.floor(a / 60), a % 60)}</text><text x="560" y="88" class="tl-t">${tt(Math.floor(b / 60), b % 60)}</text></svg>`;
  }
  function tiorad(a) {  // tioruta med a fyllda prickar
    let s = '';
    for (let i = 0; i < 10; i++) s += `<circle cx="${22 + (i % 5) * 36}" cy="${i < 5 ? 22 : 58}" r="13" class="${i < a ? 'tr-f' : 'tr-t'}"/>`;
    return `<svg class="tioruta" viewBox="0 0 188 80" aria-hidden="true"><rect x="2" y="2" width="184" height="76" rx="10" class="tr-r"/>${s}</svg>`;
  }

  // ---------- Positionssystemet ----------
  const PN = {5: 'hundratusental', 4: 'tiotusental', 3: 'tusental', 2: 'hundratal', 1: 'tiotal', 0: 'ental', '-1': 'tiondel', '-2': 'hundradel', '-3': 'tusendel'};
  const ppl = e => e < 0 ? PN[e] + 'ar' : PN[e];  // plural: tiotal, tiondelar
  const pant = (n, e) => `${n} ${n === 1 ? PN[e] : ppl(e)}`;
  const pplats = e => PN[e] + 'ssiffra';  // bokens ord: tiotalssiffra, tiondelssiffra
  const PV = e => e >= 0 ? Math.pow(10, e) : d1(1 / Math.pow(10, -e));
  function siffror(hel, dec) {  // olika siffror; första (om fler än en heltalssiffra) och sista decimalen är inte 0
    for (;;) {
      const s = blanda([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, hel + dec);
      if ((hel === 1 || s[0]) && (!dec || s[s.length - 1])) return s.map((d, i) => ({s: d, e: hel - 1 - i}));
    }
  }
  const skriv = (D, mark) => {  // talet som text, ev. med en markerad siffra
    const t = d => d.e === mark ? `<mark>${d.s}</mark>` : String(d.s);
    const hel = D.filter(d => d.e >= 0), dec = D.filter(d => d.e < 0);
    const h = hel.map((d, i) => t(d) + ((hel.length - 1 - i) % 3 === 0 && i < hel.length - 1 ? ' ' : '')).join('');
    return h + (dec.length ? ',' + dec.map(t).join('') : '');
  };
  const varde = D => d1(D.reduce((s, d) => s + d.s * PV(d.e), 0));
  function postabell(D, mark) {  // positionstabell med en kolumn per plats
    let th = '', td = '';
    D.forEach(d => {
      if (d.e === -1) { th += '<th class="k"></th>'; td += '<td class="k">,</td>'; }
      th += `<th>${ppl(d.e).replace(/(tusen|hundra|tio)(tal|del)/, '$1&shy;$2')}</th>`; td += `<td${d.e === mark ? ' class="m"' : ''}>${d.s}</td>`;
    });
    return `<table class="gt-pos"><tr>${th}</tr><tr>${td}</tr></table>`;
  }
  const ORD1 = ['', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton'];
  const ORD10 = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];
  const ord100 = n => n < 20 ? ORD1[n] : ORD10[Math.floor(n / 10)] + ORD1[n % 10];
  const ord1000 = n => (n >= 100 ? (n < 200 ? 'etthundra' : ORD1[Math.floor(n / 100)] + 'hundra') : '') + ord100(n % 100);
  const ordTal = n => {  // som i boken: sjutusen tvåhundratolv, tre miljoner fyrahundratusen
    const m = Math.floor(n / 1e6), t = Math.floor(n / 1000) % 1000, rest = n % 1000;
    return [m ? (m === 1 ? 'en miljon' : ord1000(m) + ' miljoner') : '', t ? (t === 1 ? 'ettusen' : ord1000(t) + 'tusen') : '', ord1000(rest)].filter(x => x).join(' ');
  };
  const POSTIPS = 'Till vänster om decimaltecknet heter platserna något med "tal": ental, tiotal, hundratal, tusental (räkna från kommat åt vänster). Till höger heter de något med "del": tiondel, hundradel, tusendel.';

  // ---------- Övningarna ----------
  const NIVA = (a, b, c) => [['1', 'Nivå 1', a], ['2', 'Nivå 2', b], ['3', 'Nivå 3', c]];
  const tus = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const d1 = x => Math.round(x * 1e6) / 1e6;  // undvik avrundningsfel med decimaltal
  // De fyra räknesätten: eleven väljer räknesätt och nivå. Blandat har värdena '1'–'3' (som förut).
  const RS_NAMN = {bland: ['Blandat', ['addition och subtraktion inom 20', 'alla fyra räknesätten inom 100', 'tiotal, hundratal och decimaltal'], ''],
    plus: ['Addition', ['inom 20', 'tvåsiffriga tal', 'hundratal'], '+'], minus: ['Subtraktion', ['inom 20', 'tvåsiffriga tal', 'hundratal och 1000'], '−'],
    ganger: ['Multiplikation', ['tabell 2, 5 och 10', 'hela multiplikationstabellen', 'tiotal och tvåsiffriga tal'], '·'], delat: ['Division', ['dividera med 2, 5 och 10', 'hela multiplikationstabellen baklänges', 'tiotal och tvåsiffriga tal'], '/']};
  const RS_VAL = Object.entries(RS_NAMN).flatMap(([op, [namn, niv]]) => niv.map((t, i) => [op === 'bland' ? String(i + 1) : `${op}-${i + 1}`, `${namn}, nivå ${i + 1}`, t]));
  const RS = {
    plus(n) {
      if (n === '1') { const a = r(3, 12), b = r(2, 20 - a); return {typ: 'tal', q: `${a} + ${b} =`, svar: a + b, ledtrad: a + b > 10 ? `Fyll först upp till 10: ${a} + ${10 - a} = 10. Lägg sedan till resten.` : 'Börja med det största talet och räkna vidare.'}; }
      if (n === '2') { const a = r(12, 68), b = r(12, 99 - a); return {typ: 'tal', q: `${a} + ${b} =`, svar: a + b, ledtrad: `Ta tiotalen först: ${a - a % 10} + ${b - b % 10} = ${a - a % 10 + b - b % 10}. Lägg sedan till entalen ${a % 10} och ${b % 10}.`}; }
      const p = r(1, 6) * 100 + r(1, 9) * 10, q = r(1, 3) * 100 + r(1, 9) * 10;
      return {typ: 'tal', q: `${p} + ${q} =`, svar: p + q, ledtrad: `Ta hundratalen först: ${p - p % 100} + ${q - q % 100} = ${p - p % 100 + q - q % 100}. Lägg sedan till ${p % 100} och ${q % 100}.`};
    },
    minus(n) {
      if (n === '1') { const c = r(11, 20), d = r(2, c - 1); return {typ: 'tal', q: `${c} − ${d} =`, svar: c - d, ledtrad: c - d < d ? `Räkna uppåt från ${d} till ${c}.` : `Ta först bort ner till 10: ${c} − ${c - 10} = 10. Ta sedan bort resten.`}; }
      if (n === '2') { const c = r(41, 99), d = r(11, c - 10); return {typ: 'tal', q: `${c} − ${d} =`, svar: c - d, ledtrad: `Ta bort tiotalen först: ${c} − ${d - d % 10} = ${c - d + d % 10}. Ta sedan bort ${d % 10}.`}; }
      const a = r(2, 8), b = r(1, 9);
      return val([
        {typ: 'tal', q: `1000 − ${a * 100 + b * 10} =`, svar: 1000 - a * 100 - b * 10, ledtrad: `Tänk: ${a * 100 + b * 10} + ? = 1000. Fyll först upp till ${a * 100 + 100}.`},
        (() => { const p = r(4, 9) * 100 + r(1, 9) * 10, q = r(1, 3) * 100 + r(1, 9) * 10; return {typ: 'tal', q: `${p} − ${q} =`, svar: p - q, ledtrad: `Ta bort hundratalen först: ${p} − ${q - q % 100} = ${p - q + q % 100}. Ta sedan bort ${q % 100}.`}; })()]);
    },
    ganger(n) {
      if (n === '1') { const a = val([2, 5, 10]), b = r(1, 10), [x, y] = Math.random() < .5 ? [a, b] : [b, a]; return {typ: 'tal', q: `${x} · ${y} =`, svar: x * y, ledtrad: multTips(x, y)}; }
      if (n === '2') { const x = r(2, 9), y = r(2, 9); return {typ: 'tal', q: `${x} · ${y} =`, svar: x * y, ledtrad: multTips(x, y)}; }
      const a = r(2, 9), b = r(2, 9), t = r(11, 29);
      return val([
        {typ: 'tal', q: `${a * 10} · ${b} =`, svar: a * b * 10, ledtrad: `Räkna ${a} · ${b} och lägg sedan till en nolla.`},
        {typ: 'tal', q: `${a * 10} · ${b * 10} =`, svar: a * b * 100, ledtrad: `Räkna ${a} · ${b} och lägg sedan till två nollor.`},
        {typ: 'tal', q: `${t} · ${b} =`, svar: t * b, ledtrad: `Dela upp ${t} i ${t - t % 10} och ${t % 10}: ${t - t % 10} · ${b} + ${t % 10} · ${b}.`}]);
    },
    delat(n) {
      if (n === '1') { const d = val([2, 5, 10]), k = r(1, 10); return {typ: 'tal', q: `${d * k} / ${d} =`, svar: k, ledtrad: `Tänk: ${d} · ? = ${d * k}.`}; }
      if (n === '2') { const d = r(2, 9), k = r(2, 9); return {typ: 'tal', q: `${d * k} / ${d} =`, svar: k, ledtrad: `Tänk: ${d} · ? = ${d * k}.`}; }
      const a = r(2, 9), b = r(2, 9), d = r(2, 4), k = r(11, 24);
      return val([
        {typ: 'tal', q: `${a * b * 100} / ${a * 10} =`, svar: b * 10, ledtrad: `Stryk en nolla i båda talen: ${a * b * 10} / ${a}.`},
        {typ: 'tal', q: `${a * b * 10} / ${a} =`, svar: b * 10, ledtrad: `Räkna ${a * b} / ${a} och lägg sedan till en nolla.`},
        {typ: 'tal', q: `${d * k} / ${d} =`, svar: k, ledtrad: `Dela upp ${d * k} i ${d * (k - k % 10)} och ${d * (k % 10)}. Dividera båda med ${d}.`}]);
    }};
  const TABELL = [...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => [String(t), '', `${t}:ans tabell`]), ['2-5', 'Blandat', 'tabell 2–5'], ['6-10', 'Blandat', 'tabell 6–10'], ['alla', 'Blandat', 'alla tabeller']];
  const tabeller = v => v === '2-5' ? [2, 3, 4, 5] : v === '6-10' ? [6, 7, 8, 9, 10] : v === 'alla' ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [+v];
  function multTips(a, b) {
    if (b === 2 || a === 2) return `${a === 2 ? b : a} · 2 är dubbelt så mycket som ${a === 2 ? b : a}.`;
    if (b === 10 || a === 10) return 'Multiplikation med 10: lägg till en nolla.';
    if (b === 5 || a === 5) { const x = a === 5 ? b : a; return `${x} · 5 är hälften av ${x} · 10. Vad är ${x} · 10?`; }
    if (b === 9 || a === 9) { const x = a === 9 ? b : a; return `${x} · 9 är en grupp mindre än ${x} · 10. Räkna ${x} · 10 − ${x}.`; }
    if (b === 4 || a === 4) { const x = a === 4 ? b : a; return `${x} · 4: dubbla två gånger. ${x} → ${2 * x} → ?`; }
    if (b === 1 || a === 1) return 'Ett tal multiplicerat med 1 är talet självt.';
    return `${a} · ${b} = ${a} · ${b - 1} + ${a}. Vad är ${a} · ${b - 1}?`;
  }
  // ---------- Enheter (längd, volym, vikt) ----------
  const fmt = x => { const [h, d] = String(Math.round(x * 1e6) / 1e6).split('.'); return tus(h) + (d ? ',' + d : ''); };
  const ENH = {  // enheter från störst till minst, med värdet i grundenheten
    langd: {e: [['km', 1000], ['m', 1], ['dm', .1], ['cm', .01], ['mm', .001]], mest: 'längst', trappa: [['km', 1000], ['m', 10], ['dm', 10], ['cm', 10], ['mm']],
      saker: [['En penna är ungefär 15 ___ lång.', 'cm'], ['Ett rum är ungefär 4 ___ brett.', 'm'], ['Från Malmö till Stockholm är det ungefär 600 ___.', 'km'],
        ['En myra är ungefär 5 ___ lång.', 'mm'], ['En dörr är ungefär 2 ___ hög.', 'm'], ['En linjal är 30 ___ lång.', 'cm'], ['En fotbollsplan är ungefär 100 ___ lång.', 'm'],
        ['Ett mynt är ungefär 2 ___ tjockt.', 'mm'], ['Du går 1 ___ på ungefär 15 minuter.', 'km'], ['Ett A4-papper är ungefär 2 ___ brett.', 'dm'], ['En nagel är ungefär 1 ___ bred.', 'cm']]},
    volym: {e: [['l', 1], ['dl', .1], ['cl', .01], ['ml', .001]], mest: 'mest', trappa: [['l', 10], ['dl', 10], ['cl', 10], ['ml']],
      saker: [['Ett glas mjölk rymmer ungefär 2 ___.', 'dl'], ['En hink rymmer ungefär 10 ___.', 'l'], ['En tesked rymmer ungefär 5 ___.', 'ml'], ['En läskburk rymmer 33 ___.', 'cl'],
        ['Ett badkar rymmer ungefär 200 ___.', 'l'], ['En kopp te är ungefär 2 ___.', 'dl'], ['En mjölkförpackning rymmer 1 ___.', 'l'], ['En droppe är mindre än 1 ___.', 'ml'], ['En vattenflaska rymmer 50 ___.', 'cl']]},
    vikt: {e: [['ton', 1000], ['kg', 1], ['hg', .1], ['g', .001]], mest: 'tyngst', trappa: [['ton', 1000], ['kg', 10], ['hg', 100], ['g']],
      saker: [['Ett paket mjöl väger 2 ___.', 'kg'], ['En bil väger ungefär 1,5 ___.', 'ton'], ['Ett äpple väger ungefär 150 ___.', 'g'], ['En elefant väger ungefär 5 ___.', 'ton'],
        ['En godispåse väger ungefär 2 ___.', 'hg'], ['En vuxen människa väger ungefär 70 ___.', 'kg'], ['Ett brev väger ungefär 20 ___.', 'g'], ['Ett paket smör väger 500 ___.', 'g'], ['En lastbil kan väga 20 ___.', 'ton']]}};
  const trappa = typ => `<span class="gt-trappa">${ENH[typ].trappa.map(([u, f]) => `<b>${u}</b>${f ? `<i>· ${tus(f)} →</i>` : ''}`).join('')}</span>`;
  function byt(typ, dec) {  // n stor enhet = ? liten enhet, eller tvärtom
    const E = ENH[typ].e;
    let i, j, R;
    do { i = r(0, E.length - 2); j = r(i + 1, E.length - 1); R = Math.round(E[i][1] / E[j][1]); } while (R > 1000);
    const [st, sm] = [E[i][0], E[j][0]];
    const tips = `1 ${st} = ${tus(R)} ${sm}.`;
    if (!dec) {
      const n = R >= 100 ? r(2, 9) : r(2, 15);
      return Math.random() < .5 ? {typ: 'tal', q: `${n} ${st} = ? ${sm}`, svar: n * R, ledtrad: `${tips} Räkna ${n} · ${tus(R)}.`}
        : {typ: 'tal', q: `${tus(n * R)} ${sm} = ? ${st}`, svar: n, ledtrad: `${tips} Räkna ${tus(n * R)} / ${tus(R)}.`};
    }
    const n = d1(r(1, 9) + val([.5, .2, .25, .8, .1]));
    return Math.random() < .5 ? {typ: 'tal', q: `${fmt(n)} ${st} = ? ${sm}`, svar: d1(n * R), ledtrad: `${tips} Räkna ${fmt(n)} · ${tus(R)}.`}
      : {typ: 'tal', q: `${fmt(d1(n * R))} ${sm} = ? ${st}`, svar: n, ledtrad: `${tips} Räkna ${fmt(d1(n * R))} / ${tus(R)}.`};
  }
  function enhetOv(typ, ikon, namn, kort) {
    const E = ENH[typ].e;
    return {del: 'enhet', ikon, namn, kort, typ,
      exempel: `Enhetstrappan: ${trappa(typ)}<br>Neråt i trappan multiplicerar du (·). Uppåt dividerar du (/).`,
      val: NIVA('välj rätt enhet', 'byt enhet', 'decimaltal och blandat'),
      gen(v) {
        if (v === '1') { const [t, u] = val(ENH[typ].saker); return {typ: 'val', q: t.replace('___', '<span class="lucka">?</span>'), alt: fyra(u, E.map(e => e[0])), ledtrad: `Tänk på hur stor saken är. ${trappa(typ)}`}; }
        if (v === '2') return byt(typ, false);
        if (typ === 'volym' && Math.random() < .25) { const n = r(2, 9); return val([
          {typ: 'tal', q: `${n} l = ? dm³`, svar: n, ledtrad: '1 dm³ = 1 l.'}, {typ: 'tal', q: `${n * 100} ml = ? cm³`, svar: n * 100, ledtrad: '1 cm³ = 1 ml.'},
          {typ: 'tal', q: `${n} dm³ = ? dl`, svar: n * 10, ledtrad: '1 dm³ = 1 l = 10 dl.'}]); }
        const k = r(0, 2);
        if (k === 0) return byt(typ, true);
        if (k === 1) {  // t.ex. 3 m 40 cm = ? cm
          let i, R; do { i = r(0, E.length - 2); R = Math.round(E[i][1] / E[i + 1][1]); } while (R > 1000);
          const a = r(1, 9), b = r(1, R - 1);
          return {typ: 'tal', q: `${a} ${E[i][0]} ${tus(b)} ${E[i + 1][0]} = ? ${E[i + 1][0]}`, svar: a * R + b, ledtrad: `1 ${E[i][0]} = ${tus(R)} ${E[i + 1][0]}. Gör om ${a} ${E[i][0]} och lägg till ${tus(b)} ${E[i + 1][0]}.`};
        }
        // Vilket är längst/tyngst/mest? Fyra mängder i olika enheter
        let mangder;
        do {
          const T = r(2, 9) * E[r(0, E.length - 2)][1], ok = E.filter(([, w]) => T / w >= .1 && T / w <= 20000);
          mangder = [.5, .8, 1, 1.25, 2, 3].map(m => { const [u, w] = val(ok); const x = d1(T * m / w); return [x, u, x * w]; });
          mangder = blanda(mangder).filter((m, i, a) => a.findIndex(z => Math.abs(z[2] - m[2]) < 1e-9) === i).slice(0, 4);
        } while (mangder.length < 4 || new Set(mangder.map(m => m[1])).size < 2);
        const text = m => `${fmt(m[0])} ${m[1]}`, max = mangder.reduce((a, b) => b[2] > a[2] ? b : a);
        return {typ: 'val', q: `Vilket är ${ENH[typ].mest}?`, alt: [text(max), ...mangder.filter(m => m !== max).map(text)], ledtrad: `Gör om alla till samma enhet först. ${trappa(typ)}`};
      }};
  }
  const OV = {
    platsvarde: {del: 'position', ikon: '🏠', namn: 'Siffrans position', kort: 'Tiotalssiffra, tiondelssiffra …',
      exempel: 'Den plats en siffra har i ett tal kallas <b>position</b>.<br>I talet <b>3 7<u>5</u>2</b> är 5 <b>tiotalssiffran</b>. I talet <b>4,<u>8</u>6</b> är 8 <b>tiondelssiffran</b>.',
      val: NIVA('tal upp till 999', 'tal upp till 99 999', 'decimaltal'),
      gen(v) {
        const D = v === '1' ? siffror(3, 0) : v === '2' ? siffror(r(4, 5), 0) : siffror(r(1, 2), r(2, 3));
        const ok = D.filter(d => d.s), d = val(ok), max = D[0].e, min = D[D.length - 1].e;
        if (Math.random() < .55) {
          const kand = []; for (let e = Math.min(max + 1, 5); e >= Math.max(min - 1, -3); e--) kand.push(pplats(e));
          return {typ: 'val', q: `I talet <b class="gt-tal">${skriv(D, d.e)}</b>: vad kallas siffran <b>${d.s}</b>?`, alt: fyra(pplats(d.e), kand), ledtrad: POSTIPS};
        }
        const x = val(D);
        return {typ: 'tal', q: `Vilken siffra är ${pplats(x.e)}n i <b class="gt-tal">${skriv(D)}</b>?`, svar: x.s, ledtrad: POSTIPS};
      }},
    siffransvarde: {del: 'position', ikon: '💎', namn: 'Siffrans värde', kort: 'Hur mycket är siffran värd?',
      exempel: 'I talet <b>3 <u>7</u>42</b> är 7 hundratalssiffran. Den har <b>platsvärdet</b> 7 · 100 = <b>700</b>.<br>I talet <b>2,3<u>4</u></b> är 4 hundradelssiffran. Den har platsvärdet <b>0,04</b>.',
      val: NIVA('tal upp till 9 999 (med positionstabell)', 'tal upp till 999 999', 'decimaltal'),
      gen(v) {
        const D = v === '1' ? siffror(r(3, 4), 0) : v === '2' ? siffror(r(5, 6), 0) : siffror(r(1, 3), r(2, 3));
        const d = val(D.filter(x => x.s && (v !== '3' || x.e < 1 || Math.random() < .3)));
        if (v !== '1' && Math.random() < .35) {  // som i boken: i vilket tal har siffran 4 värdet 400?
          const andra = []; for (let i = 0; i < 40 && andra.length < 3; i++) {
            const E = v === '2' ? siffror(r(4, 6), 0) : siffror(r(1, 2), r(2, 3)), y = E.find(z => z.s === d.s) || val(E.filter(z => z.s));
            y.s = d.s; if (y.e !== d.e && !E.some(z => z !== y && z.s === d.s) && !andra.includes(skriv(E))) andra.push(skriv(E));
          }
          if (andra.length === 3) return {typ: 'val', q: `I vilket tal har siffran <b>${d.s}</b> värdet <b>${sv(d1(d.s * PV(d.e))).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}</b>?`, alt: [skriv(D), ...andra],
            ledtrad: `Siffran ska stå som ${pplats(d.e)}. ` + POSTIPS};
        }
        return {typ: 'tal', q: `Vilket värde har siffran <b>${d.s}</b> i talet <b class="gt-tal">${skriv(D, d.e)}</b>?`, bild: v === '1' ? postabell(D, d.e) : '', svar: d1(d.s * PV(d.e)),
          ledtrad: 'Ta reda på vilken position siffran har. Till exempel: 4 som tiotalssiffra har värdet 40 och 4 som tiondelssiffra har värdet 0,4.'};
      }},
    byggtal: {del: 'position', ikon: '🧱', namn: 'Utvecklad form', kort: 'Dela upp tal och bygg ihop dem igen',
      exempel: 'Talet skrivet i <b>utvecklad form</b>:<br><b>4 327 = 4 000 + 300 + 20 + 7</b><br><b>74,32 = 70 + 4 + 0,3 + 0,02</b>',
      val: NIVA('hundratal, tiotal och ental', 'tusental och växling', 'decimaltal: tiondelar och hundradelar'),
      gen(v) {
        if (Math.random() < .3) {  // skriv talet i utvecklad form (välj rätt)
          const D = v === '1' ? siffror(3, 0) : v === '2' ? siffror(4, 0) : siffror(2, 2), U = E => E.filter(d => d.s).map(d => sv(d1(d.s * PV(d.e))).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')).join(' + ');
          const fel1 = U(D.map(d => ({s: d.s, e: d.e - 1}))), fel2 = D.filter(d => d.s).map(d => d.s).join(' + '),
            fel3 = U(D.map((d, i) => ({s: d.s, e: i === D.length - 2 ? d.e - 1 : i === D.length - 1 ? d.e + 1 : d.e})));
          return {typ: 'val', q: `Vilket är <b class="gt-tal">${skriv(D)}</b> i utvecklad form?`, alt: fyra(U(D), [fel1, fel2, fel3, U(D.map(d => ({s: d.s, e: d.e + 1})))]),
            ledtrad: 'Varje siffra skrivs med sitt platsvärde. Till exempel: 4 327 = 4 000 + 300 + 20 + 7.'};
        }
        const termer = (P, blandat) => { const t = P.filter(([n]) => n).map(([n, e]) => pant(n, e)); return (blandat ? blanda(t) : t).join(' + ') + ' ='; };
        if (v === '1') {
          const h = r(1, 9), t = r(0, 9), e = r(t ? 0 : 1, 9), s = h * 100 + t * 10 + e;
          return val([
            {typ: 'tal', q: termer([[h, 2], [t, 1], [e, 0]]), svar: s, ledtrad: 'Skriv hundratalen först, sedan tiotalen och sist entalen. Saknas något? Skriv 0 på den platsen.'},
            {typ: 'tal', q: [h * 100, t * 10, e].filter(x => x).join(' + ') + ' =', svar: s, ledtrad: 'Skriv hundratalen först, sedan tiotalen och sist entalen. Saknas något? Skriv 0 på den platsen.'}]);
        }
        if (v === '2') {
          const P = [[r(1, 9), 3], [r(0, 9), 2], [r(0, 9), 1], [r(0, 9), 0]], s = P.reduce((a, [n, e]) => a + n * PV(e), 0), a = r(1, 8), b = r(11, 19), n = r(12, 99);
          return val([
            {typ: 'tal', q: termer(P, true), svar: s, ledtrad: 'Ordningen är blandad. Sortera: tusental, hundratal, tiotal, ental. Skriv 0 där det saknas.'},
            {typ: 'tal', q: termer(P, true), svar: s, ledtrad: 'Ordningen är blandad. Sortera: tusental, hundratal, tiotal, ental. Skriv 0 där det saknas.'},
            {typ: 'tal', q: `${pant(a, 2)} + ${pant(b, 1)} =`, svar: a * 100 + b * 10, ledtrad: `10 tiotal = 1 hundratal. ${b} tiotal = 1 hundratal och ${b - 10} tiotal.`},
            {typ: 'tal', q: `${pant(n, 1)} =`, svar: n * 10, ledtrad: `Ett tiotal är 10. Räkna ${n} · 10.`},
            {typ: 'tal', q: `${pant(n, 2)} =`, svar: n * 100, ledtrad: `Ett hundratal är 100. Räkna ${n} · 100.`}]);
        }
        const e = r(0, 9), t = r(1, 9), h = r(0, 9), n = r(11, 39), m = r(5, 250), B = [[r(1, 9), 1], [r(0, 9), 0], [t, -1], [r(1, 9), -2]];
        return val([
          {typ: 'tal', q: termer([[e, 0], [t, -1], [h, -2]]), svar: d1(e + t / 10 + h / 100), ledtrad: 'Entalen står före kommat. Efter kommat kommer tiondelar och sedan hundradelar.'},
          {typ: 'tal', q: termer(B, true), svar: d1(B.reduce((s, [k, x]) => s + k * PV(x), 0)), ledtrad: 'Ordningen är blandad. Sortera: tiotal, ental, tiondelar, hundradelar. Skriv 0 där det saknas.'},
          {typ: 'tal', q: [e, t / 10, h / 100].filter(x => x).map(sv).join(' + ') + ' =', svar: d1(e + t / 10 + h / 100), ledtrad: '0,1 är en tiondel och 0,01 är en hundradel. Ställ upp talen så att kommatecknen hamnar under varandra.'},
          {typ: 'tal', q: `${pant(n, -1)} =`, svar: d1(n / 10), ledtrad: '10 tiondelar = 1 ental.'},
          {typ: 'tal', q: `${pant(m, -2)} =`, svar: d1(m / 100), ledtrad: '100 hundradelar = 1 ental och 10 hundradelar = 1 tiondel.'}]);
      }},
    talord: {del: 'position', ikon: '✍️', namn: 'Från ord till siffror', kort: 'Skriv talet med siffror',
      exempel: '<b>sjutusen tvåhundratolv</b> = <b>7 212</b><br><b>tolvtusen femton</b> = <b>12 015</b>. Inga hundratal och inga tiotal: skriv 0 där.',
      val: NIVA('tal upp till 9 999', 'tal upp till 999 999', 'miljoner'),
      gen(v) {
        const noll = () => val([0, 0, r(1, 9)]);
        if (v === '1') { const n = r(1, 9) * 1000 + noll() * 100 + r(0, 9) * 10 + r(0, 9); return {typ: 'tal', q: `Skriv med siffror: <b>${ordTal(n)}</b>`, svar: n, ledtrad: 'Skriv tusentalen först, sedan hundratal, tiotal och ental. Skriv 0 där det saknas.'}; }
        if (v === '2') { const n = r(10, 999) * 1000 + noll() * 100 + noll() * 10 + r(0, 9); return {typ: 'tal', q: `Skriv med siffror: <b>${ordTal(n)}</b>`, svar: n, ledtrad: 'Ordet "tusen" delar talet i två delar. Efter tusentalen ska det alltid komma tre siffror: hundratal, tiotal och ental. Skriv 0 där det saknas.'}; }
        if (Math.random() < .3) return val([['en halv miljon', 500000], ['en kvarts miljon', 250000], ['en och en halv miljon', 1500000], ['tre fjärdedels miljon', 750000], ['en miljard', 1e9]].map(([q, svar]) => ({typ: 'tal', q: `Skriv med siffror: <b>${q}</b>`, svar, ledtrad: 'En miljon = 1 000 000 (tusen tusen). En miljard = 1 000 000 000 (tusen miljoner).'})));
        const n = r(1, 99) * 1e6 + val([0, r(1, 999)]) * 1000 + val([0, r(1, 999)]);
        return {typ: 'tal', q: `Skriv med siffror: <b>${ordTal(n)}</b>`, svar: n, ledtrad: 'En miljon = 1 000 000. Efter miljonerna kommer tre siffror för tusentalen och tre siffror för resten. Skriv 0 där det saknas.'};
      }},
    hurmanga: {del: 'position', ikon: '🔟', namn: 'Hur många tiotal?', kort: 'Räkna i tiotal, hundratal, tiondelar och hundradelar',
      exempel: '<b>70</b> är <b>7 tiotal</b>. <b>340</b> är sammanlagt <b>34 tiotal</b>.<br><b>0,7</b> är <b>7 tiondelar</b>. <b>0,25</b> är <b>25 hundradelar</b>.',
      val: NIVA('hela tiotal, hundratal och tusental', 'hur många tiotal eller hundratal sammanlagt', 'tiondelar, hundradelar och tusendelar'),
      gen(v) {
        const a = r(2, 9);
        if (v === '1') { const e = val([1, 1, 2, 2, 3]); return {typ: 'tal', q: `Hur många ${ppl(e)} är ${tus(a * PV(e))}?`, svar: a, ledtrad: `Ett ${PN[e]} är ${tus(PV(e))}. Hur många ${tus(PV(e))} får plats i ${tus(a * PV(e))}?`}; }
        if (v === '2') {
          const n = val([r(12, 99), r(101, 999)]), m = r(12, 99);
          return val([
            {typ: 'tal', q: `Hur många tiotal finns det sammanlagt i ${tus(n * 10)}?`, svar: n, ledtrad: `Ett tiotal är 10. Räkna ${tus(n * 10)} / 10.`},
            {typ: 'tal', q: `Hur många hundratal finns det sammanlagt i ${tus(m * 100)}?`, svar: m, ledtrad: `Ett hundratal är 100. Räkna ${tus(m * 100)} / 100.`},
            {typ: 'tal', q: `Hur många tiotal är 1${' '}000?`, svar: 100, ledtrad: '10 tiotal = 1 hundratal och 10 hundratal = 1 tusental.'}]);
        }
        const b = r(11, 59), c = r(5, 99), x = r(1, 9);
        return val([
          {typ: 'tal', q: `Hur många tiondelar är ${sv(a / 10)}?`, svar: a, ledtrad: 'En tiondel är 0,1. Hur många 0,1 får plats?'},
          {typ: 'tal', q: `Hur många tiondelar är ${sv(b / 10)}?`, svar: b, ledtrad: '1 ental = 10 tiondelar. Räkna entalen som tiondelar och lägg till resten.'},
          {typ: 'tal', q: `Hur många hundradelar är ${sv(c / 100)}?`, svar: c, ledtrad: 'En hundradel är 0,01. Läs siffrorna efter kommat.'},
          {typ: 'tal', q: `Hur många hundradelar är ${sv(x / 10)}?`, svar: x * 10, ledtrad: '1 tiondel = 10 hundradelar.'},
          {typ: 'tal', q: `Hur många tusendelar är ${sv(c / 1000)}?`, svar: c, ledtrad: 'En tusendel är 0,001. Tre siffror efter kommat är tusendelar.'}]);
      }},
    jamfor: {del: 'position', ikon: '🔍', namn: 'Störst och minst', kort: 'Jämför tal och decimaltal',
      exempel: 'Vilket är störst, <b>0,5</b> eller <b>0,45</b>?<br>0,5 = 0,50, alltså 50 hundradelar. 0,45 är 45 hundradelar. <b>0,5 är störst</b>.',
      val: NIVA('heltal med samma siffror', 'decimaltal', 'decimaltal: mellan och lika med'),
      gen(v) {
        if (v === '1') {
          let D; do D = blanda(siffror(4, 0).map(d => d.s)); while (!D[0]);
          const tal4 = new Set(); while (tal4.size < 4) { const p = blanda(D); if (p[0]) tal4.add(+p.join('')); }
          const T = [...tal4].sort((a, b) => b - a), stor = Math.random() < .5;
          return {typ: 'val', q: `Vilket tal är <b>${stor ? 'störst' : 'minst'}</b>?`, alt: (stor ? T : T.reverse()).map(tus), ledtrad: 'Jämför siffrorna från vänster. Den största platsen avgör först: tusentalen, sedan hundratalen och så vidare.'};
        }
        const k = val([0, 0, r(1, 9)]), a = r(2, 8);
        if (v === '2') {
          const T = [k + a / 10, k + ((a - 1) * 10 + r(a + 1, 9)) / 100, k + ((a - 1) * 100 + r(10, 99)) / 1000, k + r(1, 9) / 100].map(d1), stor = Math.random() < .6;
          if (new Set(T.map(sv)).size < 4) return this.gen(v);
          return {typ: 'val', q: `Vilket tal är <b>${stor ? 'störst' : 'minst'}</b>?`, alt: (stor ? T : [T[3], T[0], T[1], T[2]]).map(sv),
            ledtrad: 'Ett längre decimaltal är inte alltid större. Jämför tiondelarna först, sedan hundradelarna. Du kan skriva nollor i slutet: 0,5 = 0,50.'};
        }
        if (Math.random() < .65) {
          const ratt = d1(k + (a * 10 + r(1, 9)) / 100);
          return {typ: 'val', q: `Vilket tal ligger mellan <b>${sv(d1(k + a / 10))}</b> och <b>${sv(d1(k + (a + 1) / 10))}</b>?`,
            alt: fyra(sv(ratt), [sv(d1(k + ((a + 1) * 10 + r(1, 9)) / 100)), sv(d1(k + ((a - 1) * 10 + r(1, 9)) / 100)), sv(d1(k + (a * 10 + 5) / 1000)), sv(d1(k + (a + 2) / 10))]),
            ledtrad: `Skriv talen med hundradelar: ${sv(d1(k + a / 10))}0 och ${sv(d1(k + (a + 1) / 10))}0. Vilket tal ligger mellan dem?`};
        }
        const x = r(1, 9);
        return {typ: 'val', q: `Vilket tal är lika mycket som <b>${sv(d1(k + x / 10))}</b>?`, alt: [`${sv(d1(k + x / 10))}0`, sv(d1(k + x / 100)), sv(d1(k + x / 1000)), sv(d1(k * 10 + x))],
          ledtrad: 'En nolla i slutet av ett decimaltal ändrar inte värdet. En nolla direkt efter kommat flyttar siffrorna till mindre platser.'};
      }},
    mermindre: {del: 'position', ikon: '↕️', namn: 'Mer och mindre', kort: 'Ett ental, tiotal, hundratal eller en tiondel mer eller mindre',
      exempel: '<b>3 452 + 100 = 3 552</b>. Bara hundratalssiffran ändras.<br><b>2 990 + 10 = 3 000</b>. 10 tiotal blir 1 hundratal, och 10 hundratal blir 1 tusental.',
      val: NIVA('utan växling', 'med växling', 'decimaltal'),
      gen(v) {
        const plus = Math.random() < .55;
        if (v === '1' || v === '2') {
          const hel = v === '1' ? 3 : 4, e = r(0, v === '1' ? 2 : 3), D = []; 
          for (let i = hel - 1; i >= 0; i--) D.push(i === hel - 1 ? r(1, 9) : r(0, 9));
          const ix = hel - 1 - e;
          if (v === '1') D[ix] = plus ? r(ix ? 0 : 1, 8) : r(ix ? 1 : 2, 9);
          else { if (!plus && ix === 0) return this.gen(v); D[ix] = plus ? 9 : 0; if (ix && Math.random() < .4) D[ix - 1] = plus ? 9 : 0; D[0] = Math.max(D[0], 1); }
          const n = +D.join(''), s = PV(e), svar = plus ? n + s : n - s;
          if (svar <= 0 || (!plus && v === '2' && n - s < 10)) return this.gen(v);
          return {typ: 'tal', q: `${tus(n)} ${plus ? '+' : '−'} ${tus(s)} =`, svar,
            ledtrad: v === '1' ? `${plus ? 'Ett' : 'Ta bort ett'} ${PN[e]}${plus ? ' mer' : ''}: bara ${pplats(e)}n ändras.` : plus ? `10 ${ppl(e)} blir 1 ${PN[e + 1] || 'tusental'}. Växla och fortsätt åt vänster.` : `Du måste växla: ta 1 från platsen till vänster. 1 ${PN[e + 1]} = 10 ${ppl(e)}.`};
        }
        const e = val([-1, -1, -2, -2, -3]), s = PV(e);
        const n = d1(r(0, 9) + (e === -1 ? val([r(1, 9), 9]) / 10 : e === -2 ? val([r(1, 99), r(9, 9) * 10 + 9, r(1, 9) * 10]) / 100 : val([r(1, 999), 99 + r(0, 9) * 100]) / 1000));
        const svar = d1(plus ? n + s : n - s);
        if (svar <= 0) return this.gen(v);
        return {typ: 'tal', q: `${sv(n)} ${plus ? '+' : '−'} ${sv(s)} =`, svar, ledtrad: `${sv(s)} är en ${PN[e]}. ${plus ? 'Lägg till' : 'Ta bort'} en ${PN[e]}. 10 ${ppl(e)} = 1 ${PN[e + 1]}.`};
      }},
    tiokamrater: {del: 'rakna', ikon: '🔟', namn: 'Tiokamrater och hundrakamrater', kort: 'Fyll upp till 10, 100 och 1000',
      exempel: '<b>7 + 3 = 10</b>. 7 och 3 är tiokamrater.<br><b>60 + 40 = 100</b>. 60 och 40 är hundrakamrater.',
      val: NIVA('upp till 10', 'tiotal upp till 100', 'upp till 100 och 1000'),
      gen(v) {
        if (v === '1') { const a = r(1, 9); return val([
          {typ: 'tal', q: `${a} + ? = 10`, bild: tiorad(a), svar: 10 - a, ledtrad: 'Räkna de tomma rutorna.'},
          {typ: 'tal', q: `10 − ${a} =`, bild: tiorad(10 - a), svar: 10 - a, ledtrad: `Vilket tal ska du lägga till ${a} för att få 10?`}]); }
        if (v === '2') { const a = r(1, 9) * 10; return val([
          {typ: 'tal', q: `${a} + ? = 100`, svar: 100 - a, ledtrad: `Tänk tiokamrater: ${a / 10} + ? = 10.`},
          {typ: 'tal', q: `100 − ${a} =`, svar: 100 - a, ledtrad: `Tänk: ${a} + ? = 100.`}]); }
        const a = r(11, 89); if (a % 10 === 0) return this.gen(v);
        const b = r(1, 9) * 100;
        return val([
          {typ: 'tal', q: `${a} + ? = 100`, svar: 100 - a, ledtrad: `Fyll först upp till närmaste tiotal: ${a} + ${10 - a % 10} = ${a + 10 - a % 10}. Hur mycket är det sedan kvar till 100?`},
          {typ: 'tal', q: `100 − ${a} =`, svar: 100 - a, ledtrad: `Tänk: ${a} + ? = 100. Fyll först upp till ${a + 10 - a % 10}.`},
          {typ: 'tal', q: `${b} + ? = 1000`, svar: 1000 - b, ledtrad: `Tänk tiokamrater: ${b / 100} + ? = 10.`}]);
      }},
    gangertabell: {del: 'rakna', ikon: '✖️', namn: 'Multiplikation', kort: 'Multiplikationstabellen: välj tabell eller blandat',
      exempel: '<b>3 · 4 = 12</b>. Tre grupper med fyra i varje: 4 + 4 + 4 = 12.', valrubrik: 'Välj tabell', val: TABELL,
      lista(v) {  // tio olika uppgifter per runda
        const t = tabeller(v);
        const par = t.length === 1 ? blanda([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(n => [t[0], n]) : blanda(t.flatMap(a => [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [a, n]))).slice(0, RUNDA);
        return par.map(([a, n]) => { const [x, y] = Math.random() < .5 ? [a, n] : [n, a]; return {typ: 'tal', q: `${x} · ${y} =`, svar: x * y, ledtrad: multTips(x, y), fakta: `${x} · ${y} = ${x * y}`}; });
      }},
    division: {del: 'rakna', ikon: '➗', namn: 'Division', kort: 'Division som omvänd multiplikation',
      exempel: '<b>12 / 4 = 3</b> (12 dividerat med 4), eftersom <b>4 · 3 = 12</b>.', valrubrik: 'Välj tabell', val: TABELL,
      lista(v) {
        const t = tabeller(v);
        const par = t.length === 1 ? blanda([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(n => [t[0], n]) : blanda(t.flatMap(a => [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [a, n]))).slice(0, RUNDA);
        return par.map(([d, n]) => ({typ: 'tal', q: `${d * n} / ${d} =`, svar: n, ledtrad: `Tänk: ${d} · ? = ${d * n}.`, fakta: `${d * n} / ${d} = ${n}`}));
      }},
    raknesatt: {del: 'rakna', ikon: '🧮', namn: 'De fyra räknesätten i huvudet', kort: 'Välj räknesätt och nivå',
      exempel: '<b>47 + 28</b>: ta tiotalen först, 40 + 20 = 60. Sedan entalen, 7 + 8 = 15. Till sist 60 + 15 = 75.',
      rs: true, val: RS_VAL,
      gen(v) {
        if (v.includes('-')) { const [op, n] = v.split('-'); return RS[op](n); }
        if (v === '1') {
          const a = r(2, 12), b = r(2, 20 - a), c = r(11, 20), d = r(2, c - 1);
          return val([
            {typ: 'tal', q: `${a} + ${b} =`, svar: a + b, ledtrad: a + b > 10 ? `Fyll först upp till 10: ${a} + ${Math.max(0, 10 - a)} = ${Math.max(a, 10)}. Lägg sedan till resten.` : 'Börja med det största talet och räkna vidare.'},
            {typ: 'tal', q: `${c} − ${d} =`, svar: c - d, ledtrad: c - d < d ? `Räkna uppåt från ${d} till ${c}.` : `Ta först bort ner till 10: ${c} − ${c - 10} = 10. Ta sedan bort resten.`}]);
        }
        if (v === '2') {
          const a = r(12, 68), b = r(12, 99 - a), c = r(41, 99), d = r(11, c - 10), x = r(2, 9), y = r(2, 9);
          return val([
            {typ: 'tal', q: `${a} + ${b} =`, svar: a + b, ledtrad: `Ta tiotalen först: ${a - a % 10} + ${b - b % 10} = ${a - a % 10 + b - b % 10}. Lägg sedan till entalen ${a % 10} och ${b % 10}.`},
            {typ: 'tal', q: `${c} − ${d} =`, svar: c - d, ledtrad: `Ta bort tiotalen först: ${c} − ${d - d % 10} = ${c - d + d % 10}. Ta sedan bort ${d % 10}.`},
            {typ: 'tal', q: `${x} · ${y} =`, svar: x * y, ledtrad: multTips(x, y)},
            {typ: 'tal', q: `${x * y} / ${x} =`, svar: y, ledtrad: `Tänk: ${x} · ? = ${x * y}.`}]);
        }
        const a = r(2, 9), b = r(2, 9), n = r(11, 95) / 10, p = a * 100 + r(1, 9) * 10, q = b * 100 + 50;
        return val([
          {typ: 'tal', q: `${a * 10} · ${b} =`, svar: a * b * 10, ledtrad: `Räkna ${a} · ${b} och lägg sedan till en nolla.`},
          {typ: 'tal', q: `${a * 10} · ${b * 10} =`, svar: a * b * 100, ledtrad: `Räkna ${a} · ${b} och lägg sedan till två nollor.`},
          {typ: 'tal', q: `${a * b * 100} / ${a * 10} =`, svar: b * 10, ledtrad: `Stryk en nolla i båda talen: ${a * b * 10} / ${a}.`},
          {typ: 'tal', q: `${p} + ${q} =`, svar: p + q, ledtrad: `Ta hundratalen först: ${p - p % 100} + ${q - q % 100} = ${p - p % 100 + q - q % 100}. Lägg sedan till ${p % 100} och ${q % 100}.`},
          {typ: 'tal', q: `${sv(n)} · 10 =`, svar: n * 10, ledtrad: 'Multiplikation med 10: varje siffra flyttar ett steg åt vänster. Decimaltecknet (kommat) hamnar ett steg längre åt höger.'},
          {typ: 'tal', q: `${sv(n * 10)} / 10 =`, svar: n, ledtrad: 'Division med 10: decimaltecknet (kommat) flyttar ett steg åt vänster.'},
          {typ: 'tal', q: `1000 − ${a * 100 + b * 10} =`, svar: 1000 - a * 100 - b * 10, ledtrad: `Tänk: ${a * 100 + b * 10} + ? = 1000. Fyll först upp till ${a * 100 + 100}.`}]);
      }},
    dubbelt: {del: 'rakna', ikon: '⚖️', namn: 'Dubbelt och hälften', kort: 'Dubbla och halvera snabbt',
      exempel: 'Dubbelt så mycket som <b>8</b> är <b>16</b> (8 + 8).<br>Hälften av <b>16</b> är <b>8</b>.',
      val: NIVA('tal upp till 20 och 40', 'tvåsiffriga tal', 'stora tal och decimaltal'),
      gen(v) {
        const [a, b] = v === '1' ? [r(2, 20), r(1, 20) * 2] : v === '2' ? [r(13, 49), val([r(12, 99) * 2, r(3, 19) * 10])] : [val([r(11, 49) / 10, r(11, 49) * 10]), val([r(3, 19), r(11, 49) * 20, r(11, 99) / 5])];
        return val([
          {typ: 'tal', q: `Dubbelt så mycket som ${sv(a)} =`, svar: 2 * a, ledtrad: a >= 10 && a % 10 ? `Dela upp talet: dubbla ${sv(a - a % 10)} och dubbla ${sv(Math.round(a % 10 * 10) / 10)}. Lägg ihop.` : `Räkna ${sv(a)} + ${sv(a)}.`},
          {typ: 'tal', q: `Hälften av ${sv(b)} =`, svar: b / 2, ledtrad: b >= 20 && b % 20 ? `Dela upp talet: hälften av ${sv(b - b % 20)} och hälften av ${sv(Math.round(b % 20 * 10) / 10)}. Lägg ihop.` : `Vilket tal + samma tal blir ${sv(b)}?`}]);
      }},

    decimal: {del: 'rakna', ikon: '🔢', namn: 'Decimaltal', kort: 'Räkna med decimaltal i huvudet',
      exempel: '<b>2,5 + 1,8</b>: räkna i tiondelar. 25 + 18 = 43 tiondelar, alltså <b>4,3</b>.<br><b>4 · 0,3</b>: 4 · 3 = 12 tiondelar, alltså <b>1,2</b>.',
      val: NIVA('addition och subtraktion med tiondelar', 'multiplikation och division med heltal', 'multiplikation och division med 10, 100 och 1000'),
      gen(v) {
        if (v === '1') {
          const a = r(11, 59), b = r(11, 39);
          return val([
            {typ: 'tal', q: `${sv(a / 10)} + ${sv(b / 10)} =`, svar: d1((a + b) / 10), ledtrad: `Räkna i tiondelar: ${a} + ${b} tiondelar. Sätt sedan tillbaka kommat.`},
            {typ: 'tal', q: `${sv((a + b) / 10)} − ${sv(b / 10)} =`, svar: d1(a / 10), ledtrad: `Räkna i tiondelar: ${a + b} − ${b} tiondelar. Sätt sedan tillbaka kommat.`},
            {typ: 'tal', q: `${sv(a / 10)} + ? = ${Math.ceil(a / 10)}`, svar: d1(Math.ceil(a / 10) - a / 10), ledtrad: `Hur många tiondelar saknas upp till ${Math.ceil(a / 10)}?`}].filter(f => f.svar > 0));
        }
        if (v === '2') {
          const k = r(2, 9), t = r(2, 9);
          return val([
            {typ: 'tal', q: `${k} · ${sv(t / 10)} =`, svar: d1(k * t / 10), ledtrad: `Räkna ${k} · ${t} = ${k * t}. Det är tiondelar, så svaret blir ${k * t} tiondelar.`},
            {typ: 'tal', q: `${sv(k * t / 10)} / ${k} =`, svar: d1(t / 10), ledtrad: `${sv(k * t / 10)} är ${k * t} tiondelar. Räkna ${k * t} / ${k} tiondelar.`},
            {typ: 'tal', q: `0,5 · ${2 * k} =`, svar: k, ledtrad: `0,5 är en halv. Hälften av ${2 * k}.`},
            {typ: 'tal', q: `${sv(k + .5)} · 2 =`, svar: 2 * k + 1, ledtrad: `Dubbla ${k} och dubbla 0,5. Lägg ihop.`}].filter(f => f.svar !== null));
        }
        const x = r(11, 999) / 100, g = val([10, 100, 1000]);
        return Math.random() < .5
          ? {typ: 'tal', q: `${sv(x)} · ${tus(g)} =`, svar: d1(x * g), ledtrad: `Multiplikation med ${tus(g)}: talet blir ${tus(g)} gånger större. Decimaltecknet flyttar ${String(g).length - 1} steg åt höger.`}
          : {typ: 'tal', q: `${sv(x)} / ${tus(g)} =`, svar: d1(x / g), ledtrad: `Division med ${tus(g)}: talet blir ${tus(g)} gånger mindre. Decimaltecknet flyttar ${String(g).length - 1} steg åt vänster.`};
      }},
    avrundning: {del: 'rakna', ikon: '〰️', namn: 'Avrundning', kort: 'Gör ett tal enklare: till tiotal, hundratal, heltal …', skillnad: true,
      exempel: 'Avrunda <b>348</b> till närmaste tiotal.<br>Titta på siffran till höger om tiotalssiffran: <u>8</u>. Den är 5 eller mer, så avrunda <b>uppåt</b>: 348 ≈ <b>350</b>.<br>Är siffran 0–4 avrundar du <b>nedåt</b>: 343 ≈ 340.',
      val: NIVA('till närmaste tiotal', 'till närmaste hundratal och tusental', 'decimaltal: till heltal och tiondelar'),
      gen(v) {
        // n = talet i minsta enheten (heltal), steg = avrunda till detta antal enheter, skala = enhetens värde
        const fraga = (n, steg, skala, plats, hoger) => {
          const rest = n % steg, svarN = rest * 2 >= steg ? n - rest + steg : n - rest, s = Math.floor(rest / (steg / 10));
          const visa = x => skala < 1 ? sv(d1(x * skala)) : tus(x);
          return {typ: 'tal', q: `Avrunda <b class="gt-tal">${visa(n)}</b> till närmaste ${plats}.`, svar: d1(svarN * skala),
            ledtrad: `Titta på ${hoger}: ${s}. ${s >= 5 ? '5–9 betyder avrunda uppåt.' : '0–4 betyder avrunda nedåt.'}`,
            fakta: `${visa(n)} ≈ ${visa(svarN)} (närmaste ${plats})`};
        };
        const intehel = (a, b, m) => { let n; do n = r(a, b); while (n % m === 0); return n; };
        if (v === '1') {
          const n = val([intehel(11, 99, 10), intehel(101, 999, 10)]);
          if (Math.random() < .7) return fraga(n, 10, 1, 'tiotal', 'entalssiffran');
          if (Math.random() < .5) {
            const ner = n - n % 10, upp = ner + 10;
            return {typ: 'val', q: `Ska <b>${n}</b> avrundas uppåt eller nedåt till närmaste tiotal?`, alt: n % 10 >= 5 ? [`uppåt till ${upp}`, `nedåt till ${ner}`] : [`nedåt till ${ner}`, `uppåt till ${upp}`],
              ledtrad: `Entalssiffran är ${n % 10}. 0–4: nedåt. 5–9: uppåt.`};
          }
          const m = r(3, 9) * 10 + (Math.random() < .5 ? 0 : r(1, 8) * 100);
          return {typ: 'val', q: `Vilket tal blir <b>${m}</b> när du avrundar till närmaste tiotal?`, alt: fyra(String(m + val([-5, -4, -3, -2, -1, 1, 2, 3, 4])), [m + 5, m + 6, m + 7, m - 6, m - 7, m - 8].map(String)),
            ledtrad: `Talen från ${m - 5} till ${m + 4} avrundas till ${m}.`};
        }
        if (v === '2') return Math.random() < .55 ? fraga(intehel(101, 9999, 100), 100, 1, 'hundratal', 'tiotalssiffran') : fraga(intehel(1001, 99999, 1000), 1000, 1, 'tusental', 'hundratalssiffran');
        const k = r(0, 2);
        if (k === 0) return fraga(intehel(11, 199, 10), 10, .1, 'heltal', 'tiondelssiffran');
        if (k === 1) return fraga(intehel(101, 1999, 10), 10, .01, 'tiondel', 'hundradelssiffran');
        const t = intehel(101, 999, 10), sak = val(['En bok', 'En tröja', 'Ett par skor', 'En biljett', 'Ett spel']);
        return Object.assign(fraga(t, 10, .1, 'krona', 'första siffran efter kommat'),
          {q: `${sak} kostar <b class="gt-tal">${sv(t / 10)}0 kr</b>. Avrunda priset till hela kronor.`, enhet: 'kr', fakta: `${sv(t / 10)}0 kr ≈ ${Math.round(t / 10)} kr`});
      }},
    overslag: {del: 'rakna', ikon: '🎯', namn: 'Överslagsräkning', kort: 'Ungefär hur mycket? Välj det rimliga svaret', skillnad: true,
      exempel: 'Ungefär hur mycket är <b>49 · 21</b>?<br>Avrunda: 49 ≈ 50 och 21 ≈ 20. Räkna 50 · 20 = <b>1 000</b>.',
      val: NIVA('addition och subtraktion', 'multiplikation och division', 'pengar och decimaltal'),
      gen(v) {
        const runt = x => { const e = Math.pow(10, Math.floor(Math.log10(x))); return Math.round(x / e) * e; };
        const alt = (ratt, ...fel) => fyra(tus(ratt), [tus(ratt * 10), tus(ratt / 10), ...fel.map(tus)].filter(x => !x.includes('.')));
        if (v === '1') {
          const a = r(2, 9) * 10 + val([-1, -2, 1, 2]), b = r(2, 9) * 10 + val([-1, 1, 2]), ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10;
          if (Math.random() < .5) return {typ: 'val', q: `Ungefär hur mycket är <b>${a} + ${b}</b>?`, alt: alt(ra + rb, ra + rb + 30, Math.abs(ra - rb) || ra + rb - 20), ledtrad: `Avrunda till hela tiotal: ${a} ≈ ${ra} och ${b} ≈ ${rb}.`};
          const [p, q] = ra >= rb ? [a + 100, b] : [b + 100, a], rp = Math.round(p / 10) * 10, rq = Math.round(q / 10) * 10;
          return {typ: 'val', q: `Ungefär hur mycket är <b>${p} − ${q}</b>?`, alt: alt(rp - rq, rp + rq, rp - rq + 40), ledtrad: `Avrunda till hela tiotal: ${p} ≈ ${rp} och ${q} ≈ ${rq}.`};
        }
        if (v === '2') {
          const a = r(2, 9) * 10 + val([-1, -2, 1, 2]), b = val([r(2, 9), r(2, 9) * 10 + val([-1, 1, 2])]), ra = runt(a), rb = runt(b);
          if (Math.random() < .55) return {typ: 'val', q: `Ungefär hur mycket är <b>${a} · ${b}</b>?`, alt: alt(ra * rb, ra * rb * 2, ra + rb), ledtrad: `Avrunda: ${a} ≈ ${ra} och ${b} ≈ ${rb}. Räkna ${ra} · ${rb}.`};
          const d = r(2, 9), k = r(2, 9) * (Math.random() < .5 ? 10 : 100), t = d * k + val([-3, -2, 2, 3, 4]);
          return {typ: 'val', q: `Ungefär hur mycket är <b>${tus(t)} / ${d}</b>?`, alt: alt(k, k * 2, k + k / 2), ledtrad: `${tus(t)} ligger nära ${tus(d * k)}. Räkna ${tus(d * k)} / ${d}.`};
        }
        const pris = d1(r(1, 9) * 10 - val([0.1, 0.5, 0.05])), st = r(2, 6), sak = val(['glassar', 'böcker', 'biljetter', 'tröjor', 'pennor']), rp = Math.round(pris / 10) * 10;
        if (Math.random() < .6) return {typ: 'val', q: `Du köper ${st} ${sak} för <b>${sv(pris)} kr</b> styck. Ungefär hur mycket kostar det?`, alt: fyra(`${tus(rp * st)} kr`, [`${tus(rp * st * 10)} kr`, `${tus(rp * st + rp)} kr`, `${tus(rp + st)} kr`, `${tus(rp * st * 2)} kr`]),
          ledtrad: `${sv(pris)} kr är nästan ${rp} kr. Räkna ${st} · ${rp}.`};
        const ra = r(2, 9), rb = r(2, 9), a = d1(ra + val([-.2, -.1, .1, .2])), b = d1(rb + val([-.1, .1])), p = ra * rb;
        return {typ: 'val', q: `Ungefär hur mycket är <b>${sv(a)} · ${sv(b)}</b>?`, alt: fyra(sv(p), [sv(p * 10), sv(p / 10), sv(p * 100)]),
          ledtrad: `Avrunda till heltal: ${sv(a)} ≈ ${ra} och ${sv(b)} ≈ ${rb}.`};
      }},

    lasklockan: {del: 'tid', ikon: '🕒', namn: 'Läs klockan', kort: 'Titta på klockan och välj rätt tid',
      exempel: '<b>Timvisaren</b> (den korta visaren) visar timmen. <b>Minutvisaren</b> (den långa visaren) visar minuterna.<br><b>Halv 8</b> betyder 7.30, halvvägs till 8.',
      val: NIVA('hel och halv', 'kvart och fem minuter', 'på minuten'),
      gen(v) {
        const h = r(1, 12);
        if (v === '3') {
          const m = r(1, 59); if (m % 5 === 0) return this.gen(v);
          const d = (hh, mm) => `${h12(hh)}.${pad(fem(mm))}`;
          return {typ: 'val', q: 'Vad är klockan?', bild: klocka(h, m), alt: fyra(d(h, m), [d(h + 1, m), d(h - 1, m), d(h, 60 - m), d(h, m + 5), d(h, m - 5), d(Math.round(m / 5) || 12, h * 5)]),
            ledtrad: `Timvisaren (den korta) har passerat ${h12(h)} men inte ${h12(h + 1)}. Räkna minuterna fem i taget: 5, 10, 15 …`};
        }
        const m = v === '1' ? val([0, 30]) : val([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
        const k = v === '1' ? [fras(h + 1, m), fras(h - 1, 30 - m || 30), fras(h, 30 - m), fras(h + 1, 30 - m), fras(h - 1, m)]
          : [fras(h + 1, m), fras(h - 1, m), fras(h, fem(60 - m)), fras(h + 1, fem(60 - m)), fras(h, fem(m + 30))];
        return {typ: 'val', q: 'Vad är klockan?', bild: klocka(h, m), alt: fyra(fras(h, m), k),
          ledtrad: m === 30 ? `Minutvisaren (den långa) pekar på 6. Timvisaren (den korta) är mellan ${h12(h)} och ${h12(h + 1)}. Halv betyder halvvägs till nästa timme.`
            : m === 0 ? 'Minutvisaren (den långa) pekar rakt upp på 12. Då är det hel timme.'
            : m < 30 ? 'Minutvisaren (den långa) är på högra sidan. Då säger vi ”över”.' : 'Minutvisaren (den långa) är på vänstra sidan. Då säger vi ”i” (minuter kvar till nästa timme).'};
      }},
    stallklockan: {del: 'tid', ikon: '👆', namn: 'Ställ klockan', kort: 'Dra visarna till rätt tid',
      exempel: 'Dra <b>minutvisaren</b> (den långa visaren) runt. <b>Timvisaren</b> (den korta) följer med.<br>Du kan också använda knapparna.',
      val: NIVA('hel och halv', 'kvart och fem minuter', 'digital tid, på minuten'),
      gen(v) {
        const h = r(1, 12);
        if (v === '3') { const m = r(1, 59), hh = h === 12 ? 12 : val([h, h + 12]); return {typ: 'stall', q: `Ställ klockan på <b>${tt(hh, m)}</b>`, mal: (h % 12) * 60 + m, steg: 1, ledtrad: hh > 12 ? `${tt(hh, m)} är på eftermiddagen. Dra bort 12 timmar: det blir ${h12(hh)}.${pad(m)}.` : 'Ställ först minutvisaren (den långa) på minuterna. Kolla sedan att timvisaren (den korta) pekar på rätt timme.'}; }
        const m = v === '1' ? val([0, 30]) : val([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
        return {typ: 'stall', q: `Ställ klockan på <b>${fras(h, m)}</b>`, mal: (h % 12) * 60 + m, steg: 5,
          ledtrad: m === 30 ? `Halv ${h12(h + 1)} är 30 minuter innan ${h12(h + 1)}. Minutvisaren (den långa) ska peka på 6.` : m === 0 ? 'Minutvisaren (den långa) ska peka rakt upp på 12.' : m < 30 ? '”Över” betyder minuter efter hel timme. Minutvisaren (den långa) hamnar på högra sidan.' : '”I” betyder minuter kvar till nästa timme. Minutvisaren (den långa) hamnar på vänstra sidan.'};
      }},
    digital: {del: 'tid', ikon: '📱', namn: 'Analog och digital tid', kort: 'Från ord till digital tid, och tillbaka',
      exempel: '<b>Kvart över 3 på eftermiddagen</b> skrivs <b>15:15</b>.<br>På eftermiddagen och kvällen lägger du till 12 på timmen.',
      val: NIVA('morgon och förmiddag', 'eftermiddag och kväll (24 timmar)', 'från digital tid till ord'),
      gen(v) {
        const m = val([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
        if (v === '3') {
          const h = val([6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]), s = (hh, mm) => `${fras(hh, mm)} ${del(hh)}`, mot = h < 12 ? h + 12 : h - 12;
          return {typ: 'val', q: `Hur säger man <b>${tt(h, m)}</b>?`, alt: fyra(s(h, m), [`${fras(h, m)} ${del(mot)}`, s(h + 1, m), s(h - 1, m), s(h, fem(60 - m)), s(h, fem(m + 15)), s(h + 2, m)].filter(x => !x.includes('natten'))),
            ledtrad: h >= 12 ? `${pad(h)} är efter 12. Dra bort 12: ${h} − 12 = ${h - 12}.` : 'Titta först på minuterna. Är det mindre än 30 så säger vi ”över”, annars ”i” eller ”halv”.'};
        }
        const h = v === '1' ? r(6, 11) : r(13, 22);
        const fel = [tt(h, fem(60 - m)), tt(h, fem(m + 15)), tt(h + 1, m), tt(h - 1, m), v === '1' ? tt(h + 12, m) : tt(h - 12, m), tt(h, fem(m + 30))];
        return {typ: 'val', q: `Hur skrivs <b>${fras(h, m)} ${del(h)}</b> digitalt?`, alt: fyra(tt(h, m), fel),
          ledtrad: (m >= 25 ? `”${fras(h, m)}” är före ${h12(h + 1)}, så timmen blir ${h12(h)}. ` : '') + (v === '2' ? 'På eftermiddagen och kvällen lägger du till 12 på timmen.' : '')};
      }},
    tidsskillnad: {del: 'tid', ikon: '⏱️', namn: 'Hur lång tid?', kort: 'Räkna ut tiden mellan två klockslag',
      exempel: 'Från <b>08:40</b> till <b>09:15</b>: först 20 min till 09:00, sedan 15 min till. Totalt <b>35 min</b>.',
      val: NIVA('inom samma timme', 'över en hel timme', 'mer än en timme'),
      gen(v) {
        const vad = val([['Bussen går', 'och kommer fram', 'resan'], ['Lektionen börjar', 'och slutar', 'lektionen'], ['Filmen börjar', 'och slutar', 'filmen'],
          ['Matchen börjar', 'och slutar', 'matchen'], ['Du börjar plugga', 'och slutar', 'det'], ['Tåget går', 'och kommer fram', 'resan']]);
        const h = r(7, 19);
        let a, b;
        if (v === '1') { const m = r(0, 8) * 5; a = h * 60 + m; b = a + r(2, 11 - m / 5) * 5; }
        else if (v === '2') { a = h * 60 + r(7, 11) * 5; b = a + r(2, 11) * 5; if (b % 60 === 0 || b - a < 10 || Math.floor(b / 60) === h) return this.gen(v); }
        else {
          a = h * 60 + r(0, 11) * 5; b = a + r(13, 40) * 5;
          if (Math.random() < .4) { const d = b - a; return {typ: 'tid', q: `${vad[0]} ${tt(h, a % 60)}. Den tar ${Math.floor(d / 60)} h ${d % 60} min. När är ${vad[2]} slut?`, svar: [Math.floor(b / 60) % 24, b % 60],
            ledtrad: `Lägg först till ${Math.floor(d / 60)} h: det blir ${tt(h + Math.floor(d / 60), a % 60)}. Lägg sedan till ${d % 60} min.`}; }
        }
        const tim = Math.ceil(a / 60) * 60;
        return {typ: v === '3' ? 'langd' : 'tal', enhet: 'min', q: `${vad[0]} ${tt(Math.floor(a / 60), a % 60)} ${vad[1]} ${tt(Math.floor(b / 60), b % 60)}. Hur lång tid tar ${vad[2]}?`, bild: tidslinje(a, b), svar: b - a,
          ledtrad: v === '1' ? `Räkna minuterna från ${a % 60} till ${b % 60}.` : `Räkna först till hel timme: från ${tt(Math.floor(a / 60), a % 60)} till ${tt(tim / 60, 0)} är det ${tim - a} min. Hur mycket är det sedan kvar?`};
      }},
    langd: enhetOv('langd', '📏', 'Längd', 'km, m, dm, cm och mm'),
    volym: enhetOv('volym', '🥛', 'Volym', 'l, dl, cl och ml'),
    vikt: enhetOv('vikt', '⚖️', 'Vikt', 'ton, kg, hg och g'),
    enheter: {del: 'enhet', ikon: '⏳', namn: 'Tid', kort: 'Sekunder, minuter, timmar, dygn och år',
      exempel: '<b>1 h = 60 min</b> &nbsp; <b>1 min = 60 s</b> &nbsp; <b>1 dygn = 24 h</b><br>En halvtimme = 30 min, en kvart = 15 min.',
      val: NIVA('hela timmar och minuter', 'halvtimme, kvart och sekunder', 'dygn och blandade enheter'),
      gen(v) {
        const n = r(2, 5);
        if (v === '1') return val([
          {typ: 'tal', q: `${n} h = ? min`, svar: 60 * n, ledtrad: `1 h = 60 min. Räkna ${n} · 60.`},
          {typ: 'tal', q: `${60 * n} min = ? h`, svar: n, ledtrad: 'Hur många gånger får 60 plats?'},
          {typ: 'tal', q: '1 h = ? min', svar: 60, ledtrad: 'En timme har lika många minuter som en minut har sekunder.'}]);
        if (v === '2') return val([
          {typ: 'tal', q: val(['½ h = ? min', 'En halvtimme = ? min']), svar: 30, ledtrad: 'Hälften av 60 min.'},
          {typ: 'tal', q: val(['¼ h = ? min', 'En kvart = ? min']), svar: 15, ledtrad: 'En fjärdedel av 60 min. 60 / 4.'},
          {typ: 'tal', q: '¾ h = ? min', svar: 45, ledtrad: 'Tre kvartar: 15 + 15 + 15.'},
          {typ: 'tal', q: `${n - 1},5 h = ? min`, svar: 60 * (n - 1) + 30, ledtrad: `${n - 1} h = ${60 * (n - 1)} min. Lägg till en halvtimme.`},
          {typ: 'tal', q: `${n} min = ? s`, svar: 60 * n, ledtrad: `1 min = 60 s. Räkna ${n} · 60.`},
          {typ: 'tal', q: `${60 * n} s = ? min`, svar: n, ledtrad: 'Hur många gånger får 60 plats?'}]);
        const t = r(1, 3), mm = r(1, 11) * 5;
        return val([
          {typ: 'tal', q: `${n} dygn = ? h`, svar: 24 * n, ledtrad: `1 dygn = 24 h. Räkna ${n} · 24.`},
          {typ: 'tal', q: `${t} h ${mm} min = ? min`, svar: 60 * t + mm, ledtrad: `${t} h = ${60 * t} min. Lägg till ${mm} min.`},
          {typ: 'langd', q: `${60 * t + mm} min = ? h ? min`, svar: 60 * t + mm, ledtrad: `Hur många hela timmar (60 min) får plats i ${60 * t + mm} min? Resten är minuter.`},
          {typ: 'tal', q: `${n} veckor = ? dygn`, svar: 7 * n, ledtrad: `En vecka har 7 dygn. Räkna ${n} · 7.`},
          {typ: 'tal', q: `${48 * n / 2} h = ? dygn`, svar: n, ledtrad: 'Hur många gånger får 24 plats?'},
          {typ: 'tal', q: `${n} år = ? månader`, svar: 12 * n, ledtrad: `Ett år har 12 månader. Räkna ${n} · 12.`},
          {typ: 'tal', q: 'Ett kvartal = ? månader', svar: 3, ledtrad: 'Ett kvartal är en fjärdedel av ett år. 12 / 4.'},
          {typ: 'tal', q: `${n} kvartal = ? månader`, svar: 3 * n, ledtrad: `Ett kvartal är 3 månader. Räkna ${n} · 3.`},
          {typ: 'tal', q: 'Ett vanligt år har ? dygn', svar: 365, ledtrad: 'Ett skottår har 366 dygn. Ett vanligt år har ett dygn mindre.'},
          {typ: 'tal', q: 'Ett skottår har ? dygn', svar: 366, ledtrad: 'Ett skottår har ett dygn mer än ett vanligt år (29 februari).'}]);
      }},
  };

  // ---------- Negativa tal på tallinjen (2026-12-07) ----------
  // Typ 'hopp': eleven gör uträkningen steg för steg på tallinjen (start, skriv om, riktning, hoppa).
  // Tallinjen ritas i verklig bredd (tlRita) så att texten blir lika stor på Chromebook och mobil.
  const fm = n => n < 0 ? '−' + (-n) : String(n);          // −3 med riktigt minustecken
  const fp = n => n < 0 ? '(−' + (-n) + ')' : String(n);    // andra talet: (−6)
  const uttr = (a, op, b) => `${fm(a)} ${op} ${fp(b)}`;
  const tlD = (a, op, b) => op === '+' ? b : -b;             // förflyttningen med tecken
  const tlNb = t => t.replace(/([=+−]) (?=[\d(−])/g, '$1\u00a0');  // tecken och tal på samma rad
  const tlJson = o => JSON.stringify(o).replace(/'/g, '&#39;');
  const tlHopp = (a, d) => Array.from({length: Math.abs(d)}, (_, i) => a + Math.sign(d) * (i + 1));
  function tlSkala(o, W) {
    const alla = o.tal.filter(t => typeof t === 'number' && isFinite(t));
    let lo, hi;
    if (W >= 560 && alla.every(t => Math.abs(t) <= 10)) { lo = -10; hi = 10; }
    else {
      lo = Math.min(0, ...alla) - 1; hi = Math.max(0, ...alla) + 1;
      const min = W >= 560 ? 14 : 8;
      while (hi - lo < min) { lo--; if (hi - lo < min) hi++; }
    }
    const P = 24, u = (W - 2 * P) / (hi - lo);
    return {lo, hi, P, u, X: t => P + (t - lo) * u};
  }
  function tlSvg(o, W) {
    const {lo, hi, X, u} = tlSkala(o, W), H = o.lag ? 82 : 132, Y = o.lag ? 42 : 92, MK = '#2E3A36';
    const tick = [1, 2, 5, 10, 20].find(k => k * u >= 6) || 50;
    const lw = Math.max(fm(lo).length, fm(hi).length) * 8 + 8;
    const lab = [1, 2, 5, 10, 20, 50, 100].find(k => k % tick === 0 && k * u >= lw) || 100;
    const fh = t => t < 0 ? '#9A4A35' : t > 0 ? '#1E5F68' : MK;
    const viktiga = new Set([o.start, o.slut, o.mark].filter(t => typeof t === 'number'));
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${o.tryck ? ' class="tryck"' : ''} role="img" aria-label="Tallinje från ${fm(lo)} till ${fm(hi)}">
      <defs><marker id="tlpH" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#1E5F68"/></marker>
      <marker id="tlpV" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#D0603F"/></marker></defs>`;
    if (o.tryck) s += `<rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
    s += `<path d="M${X(lo) - 14} ${Y} H${X(hi) + 14}" stroke="${MK}" stroke-width="3"/><path d="M${X(hi) + 18} ${Y} l-11 -6.5 v13z" fill="${MK}"/><path d="M${X(lo) - 18} ${Y} l11 -6.5 v13z" fill="${MK}"/>`;
    for (let t = Math.ceil(lo / tick) * tick; t <= hi; t += tick) {
      const x = X(t), stor = t % lab === 0, h = t === 0 ? 12 : stor ? 8 : 5;
      s += `<path d="M${x} ${Y - h} V${Y + h}" stroke="${MK}" stroke-width="${t === 0 ? 3 : 2}"/>`;
      if (stor && !viktiga.has(t)) s += `<text x="${x}" y="${Y + 31}" text-anchor="middle" font-size="16" font-weight="${t === 0 ? 800 : 600}" fill="${fh(t)}">${fm(t)}</text>`;
    }
    // hoppen
    const p = typeof o.start === 'number' ? [o.start, ...(o.hopp || [])] : [];
    if (p.length > 1) {
      const per = p.length <= 13 && u >= 9;
      const delar = per ? p.slice(1).map((t, i) => [p[i], t]) : [[p[0], p[p.length - 1]]];
      delar.forEach(([a, b], i) => {
        const x1 = X(a), x2 = X(b), hh = Math.min(per ? 30 : 46, Math.abs(x2 - x1) * .5 + 8), c = b > a ? 'H' : 'V';
        s += `<path d="M${x1} ${Y - 5} Q${(x1 + x2) / 2} ${Y - 5 - 2 * hh} ${x2} ${Y - 5}" fill="none" stroke="${b > a ? '#1E5F68' : '#D0603F'}" stroke-width="3" stroke-linecap="round" marker-end="url(#tlp${c})"/>`;
        if (per && u >= 20) s += `<text x="${(x1 + x2) / 2}" y="${Y - 9 - hh}" text-anchor="middle" font-size="12" font-weight="800" fill="${MK}">${i + 1}</text>`;
        if (!per) s += `<text x="${(x1 + x2) / 2}" y="${Y - 12 - hh}" text-anchor="middle" font-size="15" font-weight="800" fill="${MK}">${Math.abs(b - a)} steg</text>`;
      });
    }
    const etikett = (t, bg, ram) => `<rect x="${X(t) - lw / 2 - 4}" y="${Y + 14}" width="${lw + 8}" height="24" rx="8" fill="${bg}" stroke="${ram}" stroke-width="2"/><text x="${X(t)}" y="${Y + 31}" text-anchor="middle" font-size="16" font-weight="800" fill="${MK}">${fm(t)}</text>`;
    if (typeof o.mark === 'number' && o.mark >= lo && o.mark <= hi) s += etikett(o.mark, '#F7E2A8', '#E9B949') + `<circle cx="${X(o.mark)}" cy="${Y}" r="9" fill="#E9B949" stroke="${MK}" stroke-width="2.5"/>`;
    if (typeof o.start === 'number') s += etikett(o.start, '#F7E2A8', '#E9B949') + `<circle cx="${X(o.start)}" cy="${Y}" r="8" fill="#E9B949" stroke="${MK}" stroke-width="2.5"/>`;
    if (p.length > 1 && typeof o.slut !== 'number') s += `<circle cx="${X(p[p.length - 1])}" cy="${Y}" r="7" fill="#fff" stroke="${MK}" stroke-width="3"/>`;
    if (typeof o.slut === 'number') s += etikett(o.slut, '#DDF0E4', '#5FB08A') + `<circle cx="${X(o.slut)}" cy="${Y}" r="9" fill="#5FB08A" stroke="${MK}" stroke-width="2.5"/>`;
    return s + '</svg>';
  }
  const tlW = box => Math.round(Math.max(260, Math.min(980, box.clientWidth || 600)));
  function tlRita(box) {
    if (!box.tl && box.dataset.tl) box.tl = JSON.parse(box.dataset.tl);
    const o = box.tl; if (!o) return;
    const W = tlW(box);
    box.innerHTML = tlSvg(o, W);
    if (o.tryck) {
      const svg = box.querySelector('svg'), sk = tlSkala(o, W);
      svg.onpointerdown = e => {
        const k = svg.getBoundingClientRect(), x = (e.clientX - k.left) / k.width * W, t = Math.round((x - sk.P) / sk.u + sk.lo);
        if (t >= sk.lo && t <= sk.hi) o.tryck(t);
      };
    }
  }
  let tlTimer;
  window.addEventListener('resize', () => { clearTimeout(tlTimer); tlTimer = setTimeout(() => el.querySelectorAll('.tl-box').forEach(b => { if (b.offsetParent) tlRita(b); }), 120); });
  // uppgifter: v = '1' positivt andra tal (förbi noll), '2' addera negativt, '3' subtrahera negativt, '4' blandat, '5' större tal
  function tlGen(v) {
    const M = v === '5' ? 60 : 10;
    for (let i = 0; ; i++) {
      const n = r(2, v === '5' ? 40 : 10), a = r(-M, M);
      let op = val(['+', '−']), b = n;
      if (v === '2') { op = '+'; b = -n; } else if (v === '3') { op = '−'; b = -n; } else if (v !== '1') b = val([n, -n]);
      const e = a + tlD(a, op, b);
      if (Math.abs(e) > M) continue;
      if (a >= 0 && e >= 0 && (v === '1' || (i < 40 && Math.random() < .5))) continue;  // oftast ska start eller svar vara negativt
      if (a === 0 && i < 30 && Math.random() < .8) continue;
      return {a, op, b, e};
    }
  }
  function tlLedtrad(a, op, b) {
    const d = tlD(a, op, b), n = Math.abs(d), at = d > 0 ? 'höger' : 'vänster';
    const om = b < 0 ? (op === '+' ? `Att addera ett negativt tal är samma sak som att subtrahera det motsatta talet: ${fm(a)} + ${fp(b)} = ${fm(a)} − ${-b}. ` : `Att subtrahera ett negativt tal är samma sak som att addera det motsatta talet: ${fm(a)} − ${fp(b)} = ${fm(a)} + ${-b}. `) : '';
    return tlNb(`${om}Börja på ${fm(a)} och gå ${n} steg åt ${at}.`);
  }
  const tlNiva = [['1', 'Nivå 1', 'Addera och subtrahera positiva tal, förbi noll'], ['2', 'Nivå 2', 'Addera ett negativt tal'], ['3', 'Nivå 3', 'Subtrahera ett negativt tal'], ['4', 'Nivå 4', 'Blandat']];
  const tlHoppUpg = (a, op, b) => ({typ: 'hopp', a, op, b, q: uttr(a, op, b), svar: a + tlD(a, op, b), bild: '<div class="tl-box"></div>', ledtrad: tlLedtrad(a, op, b), fakta: `${uttr(a, op, b)} = ${fm(a + tlD(a, op, b))}`});
  function tlLista(v, n, g) { const ut = [], sedda = new Set(); for (let i = 0; ut.length < n && i < 300; i++) { const u = g(v); if (!sedda.has(u.q) || i > 250) { sedda.add(u.q); ut.push(u); } } return ut; }
  const tlTolka = s => { const m = /^(-?\d{1,2})([pm])(-?\d{1,2})$/.exec(s || ''); if (!m) return null; const a = +m[1], b = +m[3]; return Math.abs(a) <= 50 && Math.abs(b) <= 50 ? {a, op: m[2] === 'p' ? '+' : '−', b} : null; };
  const ORTER = ['Kiruna', 'Luleå', 'Östersund', 'Umeå', 'Stockholm', 'Göteborg', 'Malmö', 'Karlstad'];
  Object.assign(OV, {
    tlhopp: {del: 'neg', ikon: '↔️', namn: 'Hoppa på tallinjen', kort: 'Steg för steg: var börjar du, åt vilket håll och hur långt?',
      exempel: 'Börja på det <b>första talet</b>. Addera ett positivt tal: gå åt <b>höger</b>. Subtrahera ett positivt tal: gå åt <b>vänster</b>.<br>Är det andra talet negativt skriver du först om: + (−6) = − 6 och − (−6) = + 6.',
      val: tlNiva, lista: v => tlLista(v, 8, v2 => { const t = tlGen(v2); return tlHoppUpg(t.a, t.op, t.b); })},
    tlvilken: {del: 'neg', ikon: '🔍', namn: 'Vilken uträkning?', kort: 'Titta på hoppen på tallinjen och välj uträkningen som passar.',
      exempel: 'Den gula pricken visar var du <b>börjar</b>. Hoppen åt höger betyder att du adderar, hoppen åt vänster att du subtraherar. Räkna stegen.',
      val: [['1', 'Nivå 1', 'Positiva steg, förbi noll'], ['2', 'Nivå 2', 'Med negativa tal i parentes'], ['3', 'Nivå 3', 'Blandat']],
      gen(v) {
        const t = tlGen(v === '1' ? '1' : v === '2' ? val(['2', '3']) : '4'), d = t.e - t.a, n = Math.abs(d);
        const form = v === '1' ? 'pos' : v === '2' ? 'neg' : val(['pos', 'neg']);
        const skriv = (a, dd, nn) => form === 'pos' ? `${fm(a)} ${dd > 0 ? '+' : '−'} ${nn}` : `${fm(a)} ${dd > 0 ? '−' : '+'} (−${nn})`;
        const ratt = skriv(t.a, d, n), fel = [skriv(t.a, -d, n), skriv(t.e, -d, n), skriv(t.a, d, n + 1), n > 1 ? skriv(t.a, d, n - 1) : null];
        if (t.a !== 0) fel.push(skriv(-t.a, d, n));
        const alt = [ratt, ...blanda([...new Set(fel.filter(x => x && x !== ratt))]).slice(0, 3)];
        return {typ: 'val', q: 'Vilken uträkning visar tallinjen?', alt, bild: `<div class="tl-box" data-tl='${tlJson({tal: [t.a, t.e], start: t.a, hopp: tlHopp(t.a, d)})}'></div>`,
          ledtrad: `Du börjar på ${fm(t.a)} och går ${n} steg åt ${d > 0 ? 'höger' : 'vänster'}. ` + (form === 'pos' ? `Åt ${d > 0 ? 'höger betyder att du adderar' : 'vänster betyder att du subtraherar'} ${n}.` : d > 0 ? `Att subtrahera −${n} är samma sak som att addera ${n}.` : `Att addera −${n} är samma sak som att subtrahera ${n}.`),
          fakta: `Från ${fm(t.a)}, ${n} steg åt ${d > 0 ? 'höger' : 'vänster'}: ${ratt}`};
      }},
    tlutan: {del: 'neg', ikon: '🧮', namn: 'Räkna utan tallinje', kort: 'Räkna själv. Tallinjen kommer fram om du behöver en ledtråd.',
      exempel: 'Tänk dig tallinjen. Börja på det första talet och gå åt höger eller vänster.<br>Skriv minustecken med <b>±</b>-knappen eller tangenten <b>-</b>.',
      val: [...tlNiva, ['5', 'Nivå 5', 'Större tal, blandat']],
      gen(v) {
        const t = tlGen(v);
        return {typ: 'tal', minus: true, q: `${uttr(t.a, t.op, t.b)} = ?`, svar: t.e, ledtrad: tlLedtrad(t.a, t.op, t.b), tlTips: {tal: [t.a, t.e], start: t.a, hopp: tlHopp(t.a, t.e - t.a)}};
      }},
    tltemp: {del: 'neg', ikon: '🌡️', namn: 'Temperatur', kort: 'Temperaturen stiger och sjunker. Hur stor är temperaturskillnaden?',
      exempel: 'Termometern är en tallinje som står upp. <b>Stiger</b> temperaturen går du uppåt (åt höger), <b>sjunker</b> den går du nedåt (åt vänster).<br><b>Temperaturskillnaden</b> är avståndet mellan två temperaturer. Räkna den högsta minus den lägsta: 4 − (−7) = 11 grader.',
      val: [['1', 'Nivå 1', 'Temperaturen stiger eller sjunker'], ['2', 'Nivå 2', 'Temperaturskillnad'], ['3', 'Nivå 3', 'Blandat']],
      gen(v) {
        const typ = v === '1' ? val(['stiger', 'sjunker']) : v === '2' ? val(['skillnad', 'skillnad', 'andring']) : val(['stiger', 'sjunker', 'skillnad', 'andring', 'frys']);
        if (typ === 'stiger' || typ === 'sjunker') {
          const n = r(2, 12); let a;
          do { a = r(-15, 8); } while (typ === 'stiger' ? a >= 0 || a + n > 15 : a - n >= 0 || a - n < -25);
          const e = typ === 'stiger' ? a + n : a - n;
          const q = typ === 'stiger' ? val([`På morgonen var det ${fm(a)} °C. Till eftermiddagen steg temperaturen ${n} grader. Vilken temperatur var det då?`, `En vinterdag var det ${fm(a)} °C klockan 8. Fram till klockan 13 steg temperaturen ${n} grader. Vilken temperatur var det klockan 13?`])
            : val([`På kvällen var det ${fm(a)} °C. Under natten sjönk temperaturen ${n} grader. Vilken temperatur var det på morgonen?`, `Klockan 15 var det ${fm(a)} °C. Till klockan 22 sjönk temperaturen ${n} grader. Vilken temperatur var det klockan 22?`]);
          return {typ: 'tal', minus: true, enhet: '°C', q, svar: e, ledtrad: `Temperaturen ${typ === 'stiger' ? 'steg, alltså går du åt höger (uppåt på termometern)' : 'sjönk, alltså går du åt vänster (nedåt på termometern)'}: ${fm(a)} ${typ === 'stiger' ? '+' : '−'} ${n}.`, tlTips: {tal: [a, e], start: a, hopp: tlHopp(a, e - a)}, fakta: `${fm(a)} °C ${typ === 'stiger' ? '+' : '−'} ${n} grader = ${fm(e)} °C`};
        }
        if (typ === 'frys') { const f = -r(16, 22), k = r(3, 7); return {typ: 'tal', q: `I frysen är det ${fm(f)} °C och i kylskåpet ${k} °C. Hur många grader varmare är det i kylskåpet?`, svar: k - f, enhet: 'grader', ledtrad: `Räkna stegen från ${fm(f)} upp till 0 (${-f} grader) och sedan från 0 upp till ${k} (${k} grader). Eller räkna ${k} − ${fp(f)}.`, tlTips: {tal: [f, k], start: f, mark: k}, fakta: `${k} − ${fp(f)} = ${k - f} grader`}; }
        let lag, hog;
        do { lag = r(-20, 3); hog = r(-8, 12); } while (hog - lag < 3 || !(lag < 0) || hog - lag > 25);
        if (typ === 'andring') return {typ: 'tal', q: `På natten var det ${fm(lag)} °C och på dagen ${fm(hog)} °C. Hur många grader steg temperaturen?`, svar: hog - lag, enhet: 'grader',
          ledtrad: hog > 0 ? `Från ${fm(lag)} upp till 0 är det ${-lag} grader. Från 0 upp till ${hog} är det ${hog} grader. Lägg ihop.` : `Räkna stegen från ${fm(lag)} upp till ${fm(hog)} på tallinjen. Eller räkna ${fm(hog)} − ${fp(lag)}.`, tlTips: {tal: [lag, hog], start: lag, mark: hog}, fakta: `${fm(hog)} − ${fp(lag)} = ${hog - lag} grader`};
        const [o1, o2] = blanda(ORTER);
        return {typ: 'tal', q: `Det är ${fm(hog)} °C i ${o1} och ${fm(lag)} °C i ${o2}. Hur stor är temperaturskillnaden?`, svar: hog - lag, enhet: 'grader',
          ledtrad: `Temperaturskillnaden är avståndet mellan temperaturerna. Räkna den högsta minus den lägsta: ${fm(hog)} − ${fp(lag)}.` + (hog > 0 ? ` Eller: ${-lag} grader upp till 0 och ${hog} grader till.` : ''), tlTips: {tal: [lag, hog], start: lag, mark: hog}, fakta: `${fm(hog)} − ${fp(lag)} = ${hog - lag} grader`};
      }},
    tlegen: {del: 'neg', ikon: '✏️', namn: 'Skriv egen uppgift', kort: 'Skriv egna tal och räkna steg för steg på tallinjen.', egen: true,
      exempel: 'Skriv det första talet, välj <b>+</b> eller <b>−</b> och skriv det andra talet. Talet du skriver markeras direkt på tallinjen. Använd heltal från −50 till 50.',
      val: [], lista: v => { const p = tlTolka(v); return [tlHoppUpg(p.a, p.op, p.b)]; }},
  });
  ['tlvilken', 'tlutan', 'tltemp'].forEach(k => { const g = OV[k].gen; OV[k].gen = v => { const f = g(v); f.ledtrad = tlNb(f.ledtrad); return f; }; });
  const TL_REGLER = `<div class="tl-regler"><ul>
    <li>Talen till <b>höger</b> om 0 är <b>positiva</b>. Talen till <b>vänster</b> om 0 är <b>negativa</b>.</li>
    <li>Ju längre till höger, desto större tal: −2 är större än −5.</li>
    <li><b>Motsatta tal</b> ligger lika långt från 0, på var sin sida: 6 och −6.</li>
    <li>Börja alltid på det <b>första talet</b>.</li>
    <li><b>Addera ett positivt tal</b>: gå åt höger. &nbsp; −3 + 5 = 2</li>
    <li><b>Subtrahera ett positivt tal</b>: gå åt vänster. &nbsp; 2 − 7 = −5</li>
    <li><b>Addera ett negativt tal</b> är samma sak som att subtrahera det motsatta talet: &nbsp; 4 + (−6) = 4 − 6 = −2</li>
    <li><b>Subtrahera ett negativt tal</b> är samma sak som att addera det motsatta talet: &nbsp; −4 − (−6) = −4 + 6 = 2</li></ul>
    <p><b>Varför blir − (−6) samma som + 6?</b> Titta på mönstret: 2 − 2 = 0, &nbsp;2 − 1 = 1, &nbsp;2 − 0 = 2, &nbsp;2 − (−1) = 3, &nbsp;2 − (−2) = 4. Varje gång talet du subtraherar blir 1 mindre, blir svaret 1 större.</p></div>`;
  if (!document.getElementById('tl-css')) document.head.insertAdjacentHTML('beforeend', `<style id="tl-css">
.gt-start a.gs-bred{grid-column:1/-1}
.tl-tips[hidden]{display:none!important}
.kort-t.gt-kort:has(.tl-box){max-width:1000px}
.tl-box{width:100%;margin:0 0 6px;touch-action:manipulation}.tl-box svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;font-family:Inter,system-ui,sans-serif}.tl-box svg.tryck{cursor:pointer}
.gt-bild .tl-box{max-width:980px}
.tl-instr{font-size:18px;line-height:1.45;margin:2px 0 10px;color:#2E3A36}.tl-instr .tl-nr{display:inline-block;background:var(--ink);color:#fff;border-radius:999px;padding:1px 10px;margin-right:6px;font-size:15px;font-weight:800}
.tl-knappar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.tl-knappar button{font:inherit;font-weight:800;font-size:17px;padding:11px 18px;border-radius:14px;border:2px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer;touch-action:manipulation}
.tl-knappar button:hover{background:var(--vl)}.tl-knappar button.knapp2{background:var(--ink);color:#fff}
.tl-knappar .tl-rakn{font-weight:700;color:#4A433C}
.tl-sum{background:var(--vl);border-radius:12px;padding:10px 14px;font-size:17px;margin:4px 0 0}
.tl-regler ul{margin:6px 0 0;padding-left:22px;line-height:1.6;font-size:16px}.tl-regler p{font-size:16px;line-height:1.55;margin:10px 0 4px}
.tl-pm{font:inherit;font-weight:900;font-size:20px;min-width:48px;border-radius:12px;border:2px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer;touch-action:manipulation}
form .tl-pm{margin-right:8px}
.tl-egen{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0 10px}
.tl-egen input{font:inherit;font-size:24px;font-weight:800;width:96px!important;flex:none;padding:10px 12px;border-radius:12px;border:2px solid var(--l);text-align:center}
.tl-egen .tl-falt{display:flex;gap:6px}.tl-egen .gt-op{margin:0}
.tl-egen .tl-pm,.tl-egen .tl-op button{font:inherit;font-weight:900;font-size:22px;min-width:50px;padding:8px 10px;border-radius:12px;background:#fff!important;color:var(--ink)!important;border:2px solid var(--ink)!important;box-shadow:none!important;cursor:pointer}
.tl-egen .tl-op{display:flex;gap:6px}.tl-egen .tl-op button.vald{background:var(--ink)!important;color:#fff!important}
.tl-egen .knapp2{margin-left:6px}
.tl-visa{font-size:22px;font-weight:800;color:var(--ink);margin:6px 0 4px;min-height:30px}
@media (max-width:600px){.tl-instr{font-size:16.5px}.tl-knappar button{font-size:16px;padding:10px 14px}.tl-egen{gap:8px}.tl-egen input{width:62px!important;font-size:20px;padding:8px 4px}.tl-egen .tl-pm,.tl-egen .tl-op button{min-width:40px;font-size:19px;padding:6px 6px}.tl-egen .knapp2{margin-left:0;width:100%}}
</style>`);
  function tlEgenVy(o) {
    el.innerHTML = `<div class="kort-t gt-val"><div class="topp"><span>${o.ikon} ${o.namn}</span></div>
      <div class="gt-ex"><span aria-hidden="true">💡</span><div><b>Så gör du</b><p>${o.exempel}</p></div></div>
      <form class="tl-egen" autocomplete="off"><span class="tl-falt"><button type="button" class="tl-pm" data-pm="0" aria-label="Byt tecken på första talet">±</button><input inputmode="numeric" aria-label="Första talet" placeholder="tal"></span>
      <span class="gt-op tl-op"><button type="button" data-op="+" class="vald" aria-label="plus">+</button><button type="button" data-op="−" aria-label="minus">−</button></span>
      <span class="tl-falt"><button type="button" class="tl-pm" data-pm="1" aria-label="Byt tecken på andra talet">±</button><input inputmode="numeric" aria-label="Andra talet" placeholder="tal"></span>
      <button class="knapp2">Räkna på tallinjen →</button></form>
      <p class="tl-visa" aria-live="polite"></p><div class="tl-box"></div><p class="fb" aria-live="polite"></p></div>`;
    const inp = [...el.querySelectorAll('.tl-egen input')], visa = el.querySelector('.tl-visa'), box = el.querySelector('.tl-box'), fb = el.querySelector('.fb');
    let op = '+';
    const las = i => { const s = inp[i].value.trim(); if (s === '' || s === '-' || s === '−') return null; const t = tal(s); return Number.isInteger(t) ? t : NaN; };
    const uppd = () => {  // talet eleven skriver markeras direkt på tallinjen
      const a = las(0), b = las(1), ok = x => typeof x === 'number' && !isNaN(x) && Math.abs(x) <= 50;
      visa.textContent = ok(a) ? (ok(b) ? `Din uppgift: ${uttr(a, op, b)}` : `Din uppgift: ${fm(a)} ${op} …`) : '';
      box.tl = {tal: ok(a) ? [a] : [0], mark: ok(a) ? a : null, lag: true};
      tlRita(box); fb.textContent = '';
    };
    inp.forEach(i => i.oninput = uppd);
    el.querySelectorAll('[data-pm]').forEach(k => k.onclick = () => { const i = inp[+k.dataset.pm], s = i.value.trim(); i.value = /^[-−]/.test(s) ? s.slice(1) : '-' + s; i.focus(); uppd(); });
    el.querySelectorAll('[data-op]').forEach(k => k.onclick = () => { op = k.dataset.op; el.querySelectorAll('[data-op]').forEach(x => x.classList.toggle('vald', x === k)); uppd(); });
    el.querySelector('.tl-egen').onsubmit = e => {
      e.preventDefault();
      const a = las(0), b = las(1);
      if ([a, b].some(x => x === null || isNaN(x) || Math.abs(x) > 50)) { fb.className = 'fb nej'; fb.textContent = 'Skriv två heltal från −50 till 50, till exempel −4 och −6.'; return; }
      location.hash = `tlegen/${a}${op === '+' ? 'p' : 'm'}${b}`;
    };
    uppd(); inp[0].focus();
  }
  function hoppa(f, fb) {
    const box = el.querySelector('.tl-box'), ctl = el.querySelector('.tl-steg'), fr = el.querySelector('.fraga');
    const {a, op, b} = f, d = tlD(a, op, b), e = a + d, n = Math.abs(d), at = d > 0 ? 'höger' : 'vänster', pil = d > 0 ? '→' : '←';
    const om = `${fm(a)} ${d >= 0 ? '+' : '−'} ${n}`, neg = b < 0, egen = O.egen;
    let steg, snr = 0, forsok = 0, tips = '';
    box.tl = {tal: [a, e], start: null, hopp: []};
    const visaTips = (t, kl) => { fb.className = 'fb ' + (kl || 'tipsrad'); fb.textContent = (kl === 'nej' ? 'Inte riktigt. ' : '') + '💡 ' + tlNb(t); };
    el.querySelector('.tips').onclick = () => visaTips(tips);
    const misslyckat = (t) => { fel++; if (++forsok < 2) { visaTips(t, 'nej'); return false; } return true; };
    const rubrik = t => `<p class="tl-instr"><span class="tl-nr">Steg ${++snr}</span>${t}</p>`;
    function stegStart() {
      steg = 'start'; forsok = 0;
      tips = a < 0 ? `Negativa tal ligger till vänster om 0. ${fm(a)} ligger ${-a} steg till vänster om 0.` : a > 0 ? `Positiva tal ligger till höger om 0. ${a} ligger ${a} steg till höger om 0.` : 'Talet 0 ligger mitt emellan de negativa och de positiva talen.';
      ctl.innerHTML = rubrik(`Var börjar du? Tryck på <b>${fm(a)}</b> på tallinjen.`);
      box.tl.tryck = t => {
        if (t === a) { box.tl.tryck = null; box.tl.start = a; tlRita(box); fb.className = 'fb'; fb.textContent = ''; return neg ? stegOm() : n ? stegRikt() : slut(); }
        box.tl.mark = t; tlRita(box);
        if (misslyckat(`Du tryckte på ${fm(t)}. ${tips}`)) { box.tl.mark = null; box.tl.tryck = null; box.tl.start = a; tlRita(box); fb.className = 'fb nej'; fb.textContent = `Du börjar på ${fm(a)}. Titta var den gula pricken är.`; setTimeout(() => neg ? stegOm() : n ? stegRikt() : slut(), 1400); }
      };
      tlRita(box);
    }
    function stegOm() {
      steg = 'om'; forsok = 0;
      tips = op === '+' ? `Att addera ett negativt tal är samma sak som att subtrahera det motsatta talet: + (−${-b}) = − ${-b}.` : `Att subtrahera ett negativt tal är samma sak som att addera det motsatta talet: − (−${-b}) = + ${-b}.`;
      const alt = [`${fm(a)} + ${-b}`, `${fm(a)} − ${-b}`];
      ctl.innerHTML = rubrik(`Det andra talet är negativt. Skriv om uträkningen utan parentes. Vilken uträkning betyder samma sak som <b>${uttr(a, op, b)}</b>?`) + `<div class="alt">${alt.map(x => `<button class="mb" type="button">${x}</button>`).join('')}</div>`;
      ctl.querySelectorAll('.mb').forEach(k => k.onclick = () => {
        if (k.textContent === om) { k.classList.add('par'); ctl.querySelectorAll('.mb').forEach(x => x.disabled = true); fr.innerHTML = `${uttr(a, op, b)} = ${om}`; fb.className = 'fb'; fb.textContent = ''; return setTimeout(n ? stegRikt : slut, 600); }
        k.disabled = true; k.classList.add('fel', 'kvar');
        if (misslyckat(tips)) { ctl.querySelectorAll('.mb').forEach(x => { x.disabled = true; if (x.textContent === om) x.classList.add('par'); }); fr.innerHTML = `${uttr(a, op, b)} = ${om}`; visaTips(tips, 'tipsrad'); setTimeout(n ? stegRikt : slut, 2600); }
      });
    }
    function stegRikt() {
      steg = 'rikt'; forsok = 0;
      tips = d > 0 ? `Du adderar ${n}. Att addera ett positivt tal betyder att gå åt höger, mot större tal.` : `Du subtraherar ${n}. Att subtrahera ett positivt tal betyder att gå åt vänster, mot mindre tal.`;
      ctl.innerHTML = rubrik(`${neg ? `Räkna nu <b>${om}</b>. ` : ''}Åt vilket håll ska du gå på tallinjen?`) + `<div class="alt"><button class="mb" type="button" data-r="-1">← Åt vänster</button><button class="mb" type="button" data-r="1">Åt höger →</button></div>`;
      ctl.querySelectorAll('.mb').forEach(k => k.onclick = () => {
        if (+k.dataset.r === Math.sign(d)) { k.classList.add('par'); ctl.querySelectorAll('.mb').forEach(x => x.disabled = true); fb.className = 'fb'; fb.textContent = ''; return setTimeout(stegHoppa, 500); }
        k.disabled = true; k.classList.add('fel', 'kvar');
        if (misslyckat(tips)) { ctl.querySelectorAll('.mb').forEach(x => { x.disabled = true; if (+x.dataset.r === Math.sign(d)) x.classList.add('par'); }); visaTips(tips, 'tipsrad'); setTimeout(stegHoppa, 2200); }
      });
    }
    function stegHoppa() {
      steg = 'hoppa'; forsok = 0;
      const sg = Math.sign(d), pos = () => box.tl.hopp.length ? box.tl.hopp[box.tl.hopp.length - 1] : a, sk = tlSkala(box.tl, tlW(box));
      tips = `Du ska gå ${n} steg åt ${at}, från ${fm(a)}. Räkna stegen ett i taget.${a * e < 0 ? ' Stanna inte vid 0, fortsätt förbi.' : ''}`;
      ctl.innerHTML = rubrik(`Gå <b>${n} steg åt ${at}</b>. Tryck på hoppknappen en gång för varje steg, eller tryck på talet där du landar.`) +
        `<div class="tl-knappar">${sg < 0 ? `<button type="button" data-h="${-10}" ${n < 10 ? 'hidden' : ''}>← 10 steg</button><button type="button" data-h="-1">← Hoppa 1 steg</button>` : `<button type="button" data-h="1">Hoppa 1 steg →</button><button type="button" data-h="10" ${n < 10 ? 'hidden' : ''}>10 steg →</button>`}
        <button type="button" data-h="0">Ångra</button><button type="button" class="knapp2" data-klar>Här landar jag</button><span class="tl-rakn" aria-live="polite"></span></div>`;
      const rakn = ctl.querySelector('.tl-rakn');
      const satt = lista => { box.tl.hopp = lista; tlRita(box); rakn.textContent = `Du har gått ${lista.length} steg.`; fb.className = 'fb'; fb.textContent = ''; };
      box.tl.tryck = t => { if (t === a || Math.sign(t - a) === sg) satt(tlHopp(a, t - a)); else { fb.className = 'fb nej'; fb.textContent = `Du ska gå åt ${at} från ${fm(a)}.`; } };
      ctl.querySelectorAll('[data-h]').forEach(k => k.onclick = () => {
        const h = +k.dataset.h;
        if (h === 0) return satt(box.tl.hopp.slice(0, -1));
        let ny = pos() + h; ny = Math.max(sk.lo, Math.min(sk.hi, ny));
        satt(tlHopp(a, ny - a));
      });
      ctl.querySelector('[data-klar]').onclick = () => {
        const c = box.tl.hopp.length;
        if (pos() === e) return slut();
        if (misslyckat(c ? `Du har gått ${c} steg. Du ska gå ${n} steg.` : `Du har inte hoppat än. Tryck på ${pil}-knappen ${n} gånger.`)) { box.tl.hopp = tlHopp(a, d); tlRita(box); visaTips(`Så här blir det: ${n} steg åt ${at} från ${fm(a)}.`, 'tipsrad'); setTimeout(slut, 1800); }
      };
      tlRita(box); rakn.textContent = 'Du har gått 0 steg.';
      try { ctl.querySelector('[data-h]:not([hidden])').focus({preventScroll: true}); } catch (x) {}
    }
    function slut() {
      steg = 'klar'; box.tl.tryck = null; box.tl.start = a; box.tl.hopp = tlHopp(a, d); box.tl.slut = e; tlRita(box);
      fr.innerHTML = `${uttr(a, op, b)} = ${neg ? om + ' = ' : ''}<b>${fm(e)}</b>`;
      ctl.innerHTML = `<p class="tl-sum">Du började på <b>${fm(a)}</b> och gick ${n} steg${n ? ' åt ' + at : ''}. Du landade på <b>${fm(e)}</b>.</p>`;
      el.querySelector('.tips').style.display = 'none';
      if (!fel) { ratt++; svit++; fb.className = 'fb ok'; fb.textContent = val(BRA); }
      else { svit = 0; if (!egen) missar.push(f.fakta); fb.className = 'fb nej'; fb.textContent = 'Titta på hoppen på tallinjen en gång till.'; }
      fb.insertAdjacentHTML('beforeend', ` <button class="lank" type="button">${egen ? 'Skriv en ny uppgift →' : 'Nästa →'}</button>`);
      const k = fb.querySelector('button'); k.onclick = () => { if (egen) location.hash = 'tlegen'; else ny(); }; k.focus({preventScroll: true});
    }
    stegStart();
  }

  // ---------- Visning ----------
  if (window.MK_IK2) Object.entries(OV).forEach(([k, o]) => { o.ikonBild = `<img src="bilder/ikoner/gt-${k}.png" alt="">`; o.ikon = `<img class="gt-ikm" src="bilder/ikoner/gt-${k}.png" alt="">`; });  // enhetliga ikoner (enhetliga_ikoner.py)
  const DELAR = [['position', 'Positionssystemet', 'Förstå ental, tiotal, hundratal, tusental och decimalernas platsvärde.'], ['rakna', 'Huvudräkning', 'Räkna i huvudet. Du får 10 uppgifter med nya tal varje gång.'], ['tid', 'Klocka och tid', 'Läs klockan, ställ visarna och räkna med tid.'], ['enhet', 'Enheter', 'Längd, volym, vikt och tid. Välj rätt enhet och byt mellan enheter.'], ['neg', 'Negativa tal', 'Addera och subtrahera med negativa tal. Se varje steg på tallinjen, räkna med temperaturer och skriv egna uppgifter.']];
  // Avrundning eller överslag? Skillnaden ligger i syftet. Visas i båda övningarna och under Huvudräkning.
  const SKILLNAD = `<div class="gt-skill"><div><b>Avrundning</b><i>Syfte: skriva ett tal enklare</i><p>Du har redan ett tal, till exempel ett svar, ett mätvärde eller ett pris. Du gör talet enklare eller visar det med lagom noggrannhet.</p><p class="gt-ex2">348 elever ≈ <b>350</b> elever<br>2,846 kg ≈ <b>2,8</b> kg<br>24,60 kr ≈ <b>25</b> kr</p></div>
    <div><b>Överslagsräkning</b><i>Syfte: få ett ungefärligt svar på en uträkning</i><p>Du ska räkna något, men vill snabbt veta ungefär vad svaret blir. Då ser du om ditt exakta svar är rimligt. Du avrundar talen först och räknar sedan.</p><p class="gt-ex2">49 · 21 ≈ 50 · 20 = <b>1 000</b><br>Räknade du 49 · 21 = 10&nbsp;290? Överslaget visar att det är fel.</p></div></div>
    <p class="gt-skill-n"><b>Kort sagt:</b> avrundning gör <b>ett tal</b> enklare. Överslagsräkning ger ett ungefärligt <b>svar på en uträkning</b>. Avrundning är verktyget du använder när du gör ett överslag.</p>`;
  const KLOCKORD = [[7, 0, 'klockan 7', '7.00'], [7, 30, 'halv 8', '7.30'], [7, 15, 'kvart över 7', '7.15'], [7, 45, 'kvart i 8', '7.45'], [7, 5, 'fem över 7', '7.05'], [7, 55, 'fem i 8', '7.55']];
  // Startvy (2026-11-22): fyra rutor, en per del, som leder till #del-<del>
  const DELIK = {position: 'position', rakna: 'huvud', tid: 'klocka', enhet: 'enheter', neg: 'negativa'};
  const DELEMO = {position: '🔢', rakna: '🧠', tid: '🕒', enhet: '📏', neg: '➖'};
  if (!document.getElementById('gt-start-css')) document.head.insertAdjacentHTML('beforeend', `<style id="gt-start-css">
.gt-start{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:1150px}
.gt-start a{display:flex;gap:20px;align-items:center;background:#fff;color:var(--ink);border-radius:20px;padding:24px 26px;text-decoration:none;box-shadow:inset 0 0 0 2px var(--l),0 4px 12px #1E2B3A12;transition:transform .15s,box-shadow .15s}
.gt-start a:hover{transform:translateY(-3px);box-shadow:inset 0 0 0 2px var(--mid),0 8px 18px #1E2B3A1C}
.gt-start .gs-ik{width:96px;height:96px;flex:none;display:flex;align-items:center;justify-content:center;font-size:46px;border-radius:50%;background:var(--vl)}
.gt-start .gs-ik.b{background:none;border-radius:0}.gt-start .gs-ik img{width:100%;height:100%;display:block;filter:drop-shadow(0 1px 2px rgba(30,43,58,.12))}
.gt-start b{display:block;font-family:Fraunces,Georgia,serif;font-size:26px;line-height:1.2}.gt-start small{display:block;margin-top:6px;font-size:16px;line-height:1.45;color:#4A433C}
.gt-start em{display:inline-block;margin-top:12px;font-style:normal;font-weight:800;font-size:15px;color:#fff;background:var(--ink);border-radius:999px;padding:6px 14px}
.gt-allad{display:inline-block;margin:0 0 14px;font-weight:700;color:var(--ink)}
.gt-skill{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:4px 0 0}.gt-skill>div{background:var(--vl);border-radius:14px;padding:12px 16px}
.gt-skill>div>b{display:block;font-size:18px;color:var(--ink)}.gt-skill i{display:block;font-style:normal;font-weight:700;font-size:15px;color:#4A433C;margin-top:2px}
.gt-skill p{margin:8px 0 0;font-size:15.5px;line-height:1.55}.gt-skill .gt-ex2{background:#fff;border-radius:10px;padding:8px 12px}
.gt-skill-n{margin:12px 0 0;padding:0 0 14px;font-size:15.5px;line-height:1.55}
.gt-trappor .gt-skill p,.gt-trappor p.gt-skill-n{display:block}.gt-trappor .gt-skill p b,.gt-trappor p.gt-skill-n b{width:auto}
@media (max-width:640px){.gt-skill{grid-template-columns:1fr}}
@media (max-width:800px){.gt-start{grid-template-columns:1fr;gap:12px}.gt-start a{padding:16px 18px;gap:14px}.gt-start .gs-ik{width:68px;height:68px;font-size:34px}.gt-start b{font-size:21px}.gt-start small{font-size:15px}.gt-start em{margin-top:8px}}
</style>`);
  function startvy() {
    el.innerHTML = '<div class="gt-start">' + DELAR.map(([d, rub, txt]) => {
      const n = Object.values(OV).filter(o => o.del === d).length;
      const ik = window.MK_IK2 ? `<span class="gs-ik b" aria-hidden="true"><img src="bilder/ikoner/${DELIK[d]}.png" alt=""></span>` : `<span class="gs-ik" aria-hidden="true">${DELEMO[d]}</span>`;
      return `<a href="#del-${d}"${d === 'neg' ? ' class="gs-bred"' : ''}>${ik}<span><b>${rub}</b><small>${txt}</small><em>${n} övningar →</em></span></a>`;
    }).join('') + '</div>';
  }
  function meny(bara) {  // bara = 'tid' m.fl.: visa bara den delen
    if (!bara) return startvy();
    const delar = DELAR.filter(x => x[0] === bara);
    el.innerHTML = `<a class="gt-allad" href="#alla">← Alla områden</a>` + delar.map(([d, rub, txt]) => `<div class="kapblock gt-del" id="del-${d}"><h2>${rub}</h2><p class="gt-txt">${txt}</p><div class="gt-typer">` +
      Object.entries(OV).filter(([, o]) => o.del === d).map(([k, o]) => `<a class="typ" href="#${k}"><span class="gt-ik${o.ikonBild ? ' gt-ikb' : ''}" aria-hidden="true">${o.ikonBild || o.ikon}</span>${o.namn}<b>${o.kort}</b></a>`).join('') + '</div>' +
      (d === 'position' ? `<details class="gt-ord"><summary>📖 Positionstabellen</summary><div class="gt-trappor">${postabell([3, 7, 5, 2, 4, 8, 6].map((s, i) => ({s, e: 3 - i})))}
        <ul><li>Talet ovan är <b>3 752,486</b>. Siffrans <b>position</b> avgör siffrans <b>platsvärde</b>: 7 har värdet 700 och 8 har värdet 0,08.</li><li>Varje plats är <b>10 gånger större</b> än platsen till höger.</li><li><b>10 ental = 1 tiotal</b>, 10 tiotal = 1 hundratal, 10 hundratal = 1 tusental.</li>
        <li><b>10 tiondelar = 1 ental</b>, 10 hundradelar = 1 tiondel, 10 tusendelar = 1 hundradel.</li><li>Decimaltecknet (<b>kommat</b>) står mellan entalen och tiondelarna. Till vänster om kommat heter platserna något med <b>tal</b>, till höger något med <b>del</b>.</li><li>Ett tal skrivet med sina platsvärden är skrivet i <b>utvecklad form</b>: 4 327 = 4 000 + 300 + 20 + 7.</li><li><b>Nollan</b> håller en plats tom: 305 = 3 hundratal, 0 tiotal och 5 ental.</li></ul></div></details>` : '') +
      (d === 'neg' ? `<details class="gt-ord"><summary>📖 Så fungerar tallinjen</summary>${TL_REGLER}</details>` : '') +
      (d === 'rakna' ? `<details class="gt-ord"><summary>📖 Avrundning eller överslag?</summary><div class="gt-trappor">${SKILLNAD}</div></details>` : '') +
      (d === 'tid' ? `<details class="gt-ord"><summary>📖 Att läsa av klockan</summary><div class="gt-ordgrid">${KLOCKORD.map(([h, m, f, d]) => `<div>${klocka(h, m, 'liten')}<b>${f}</b><span>${d}</span></div>`).join('')}</div>
        <ul><li><b>timvisaren</b> = den korta visaren, <b>minutvisaren</b> = den långa visaren</li><li><b>över</b> = minuter efter hel timme</li><li><b>i</b> = minuter kvar till nästa timme</li><li><b>halv 8</b> = halvvägs till 8, alltså 7.30</li>
        <li><b>morgon</b> ca 05–10, <b>förmiddag</b> 10–12, <b>eftermiddag</b> 12–18, <b>kväll</b> 18–24</li><li><b>1 h</b> (timme) = 60 min, <b>1 min</b> (minut) = 60 s (sekunder), <b>1 dygn</b> = 24 h</li></ul></details>` : '') +
      (d === 'enhet' ? `<details class="gt-ord"><summary>📖 Enhetstrappan</summary><div class="gt-trappor"><p><b>Längd</b>${trappa('langd')}</p><p><b>Volym</b>${trappa('volym')}</p><p><b>Vikt</b>${trappa('vikt')}</p>
        <ul><li>Från stor till liten enhet (neråt i trappan): <b>multiplicera</b> (·).</li><li>Från liten till stor enhet (uppåt): <b>dividera</b> (/).</li><li><b>1 dm³ = 1 l</b> och <b>1 cm³ = 1 ml</b></li></ul></div></details>` : '') + '</div>').join('') +
      '';
  }
  function valmeny(k) {
    const o = OV[k];
    if (o.egen) return tlEgenVy(o);
    el.innerHTML = `<div class="kort-t gt-val"><div class="topp"><span>${o.ikon} ${o.namn}</span></div>
      <div class="gt-ex"><span aria-hidden="true">💡</span><div><b>Så gör du</b><p>${o.exempel}</p></div></div>
      ${o.skillnad ? `<details class="gt-ord"><summary>🤔 Avrundning eller överslag? Vad är skillnaden?</summary><div class="gt-trappor">${SKILLNAD}</div></details>` : ''}
      <h3>${o.valrubrik || 'Välj nivå'}</h3><div class="valj gt-niva">${o.val.map(([v, n, p]) => `<button data-v="${v}">${n ? `<b>${n}</b>` : ''}${p || ''}</button>`).join('')}</div>
</div>`;
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { location.hash = k + '/' + b.dataset.v; });
    if (o.rs) {  // först räknesätt, sedan nivå
      const niva = el.querySelector('.gt-niva'), h3 = el.querySelector('.gt-val h3');
      h3.insertAdjacentHTML('beforebegin', `<h3>Välj räknesätt</h3><div class="gt-op">${Object.entries(RS_NAMN).map(([op, [n, , s]]) => `<button type="button" data-op="${op}">${n}${s ? ` <span aria-hidden="true">(${s})</span>` : ''}</button>`).join('')}</div>`);
      const visa = op => {
        el.querySelectorAll('[data-op]').forEach(b => b.classList.toggle('vald', b.dataset.op === op));
        niva.innerHTML = RS_NAMN[op][1].map((t, i) => `<button data-v="${op === 'bland' ? i + 1 : op + '-' + (i + 1)}"><b>Nivå ${i + 1}</b>${t}</button>`).join('');
        niva.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { location.hash = k + '/' + b.dataset.v; });
      };
      el.querySelectorAll('[data-op]').forEach(b => b.onclick = () => visa(b.dataset.op));
      visa('plus');
    }
  }

  let O, V, lista, nr, ratt, svit, missar, fraga, fel;
  function start(k, v) {
    O = OV[k]; V = v; nr = 0; ratt = 0; svit = 0; missar = [];
    if (O.lista) lista = O.lista(v);
    else {  // tio uppgifter, helst olika
      lista = []; const sedda = new Set();
      for (let i = 0; lista.length < RUNDA && i < 200; i++) { const f = O.gen(v); const nyckel = f.q + (f.bild || ''); if (!sedda.has(nyckel) || i > 150) { sedda.add(nyckel); lista.push(f); } }
    }
    ny();
  }
  const namnVal = () => { const x = O.val.find(a => a[0] === V); return !x ? '' : x[1] === '' ? x[2] : x[1] === 'Blandat' ? 'blandat, ' + x[2] : x[1]; };
  function ny() {
    if (nr === lista.length) return klar();
    fraga = lista[nr++]; fel = 0;
    const f = fraga;
    let svar = '';
    if (f.typ === 'tal') svar = `<form>${f.minus ? '<button type="button" class="tl-pm" aria-label="Byt tecken">±</button>' : ''}<input inputmode="decimal" autocomplete="off" aria-label="Ditt svar" placeholder="Svar">${f.enhet ? `<span class="gt-enh">${f.enhet}</span>` : ''}<button>Svara</button></form>`;
    else if (f.typ === 'tid') svar = '<form class="gt-tid"><input inputmode="numeric" maxlength="2" aria-label="Timmar" placeholder="tt"><span class="gt-kolon">:</span><input inputmode="numeric" maxlength="2" aria-label="Minuter" placeholder="mm"><button>Svara</button></form>';
    else if (f.typ === 'langd') svar = '<form class="gt-tid"><input inputmode="numeric" maxlength="2" aria-label="Timmar"><span class="gt-enh">h</span><input inputmode="numeric" maxlength="2" aria-label="Minuter"><span class="gt-enh">min</span><button>Svara</button></form>';
    else if (f.typ === 'hopp') svar = '<div class="tl-steg"></div>';
    else if (f.typ === 'val') svar = `<div class="alt">${blanda(f.alt).map(a => `<button class="mb" type="button">${a}</button>`).join('')}</div>`;
    else if (f.typ === 'stall') svar = `<div class="gt-stall"><div class="gt-knappar"><button type="button" data-d="-60">− 1 h</button><button type="button" data-d="60">+ 1 h</button>
      <button type="button" data-d="-${f.steg}">− ${f.steg} min</button><button type="button" data-d="${f.steg}">+ ${f.steg} min</button></div><button class="knapp2 gt-klar" type="button">Klar</button></div>`;
    el.innerHTML = `<div class="kort-t gt-kort"><div class="topp"><span>${O.ikon} ${O.namn}${namnVal() ? ' · ' + namnVal() : ''}</span><span>${O.egen ? 'Egen uppgift ·' : `Uppgift ${nr} av ${lista.length} ·`} ⭐ ${ratt}${svit >= 3 ? ' · 🔥 ' + svit + ' i rad' : ''}</span></div>
      <div class="bar"><i style="width:${(nr - 1) / lista.length * 100}%"></i></div>
      <div class="fraga${f.q.length > 40 ? ' liten' : ''}">${f.q}</div>
      ${f.typ === 'stall' ? klocka(0, 0, 'stor drag') : f.bild ? `<div class="gt-bild">${f.bild}</div>` : ''}
      ${f.tlTips ? `<div class="gt-bild tl-tips" hidden><div class="tl-box" data-tl='${tlJson(f.tlTips)}'></div></div>` : ''}${svar}<p class="fb" aria-live="polite"></p><button class="lank tips" type="button">Visa ledtråd</button></div>`;
    const fb = el.querySelector('.fb');
    el.querySelectorAll('.gt-bild .tl-box[data-tl]').forEach(b => { if (!b.closest('[hidden]')) tlRita(b); });
    const visaTl = () => { const t = el.querySelector('.tl-tips'); if (t && t.hidden) { t.hidden = false; tlRita(t.querySelector('.tl-box')); } };
    const pm = el.querySelector('form .tl-pm'); if (pm) pm.onclick = () => { const i = el.querySelector('form input'), s = i.value.trim(); i.value = /^[-−]/.test(s) ? s.slice(1) : '-' + s; i.focus(); };
    el.querySelector('.tips').onclick = () => { fb.className = 'fb tipsrad'; fb.textContent = '💡 ' + f.ledtrad; visaTl(); };
    const ratta = () => { if (!fel) { ratt++; svit++; } else svit = 0; fb.className = 'fb ok'; fb.textContent = val(BRA); setTimeout(ny, 1000); };
    const nasta = (text) => {
      svit = 0;
      const q = f.q.replace(/<[^>]+>/g, '');
      if (!(f.typ === 'val' && f.bild)) missar.push(f.fakta || (/=\s*$/.test(q) ? `${q} ${text}` : f.typ === 'langd' && q.includes('? h') ? q.replace('? h ? min', text) : f.typ === 'tal' && q.includes('?') ? q.replace('?', text) : `${q} → ${text}`));
      fb.className = 'fb nej'; fb.innerHTML = `Rätt svar är <b>${text}</b>. ${f.ledtrad} <button class="lank" type="button">Nästa →</button>`;
      fb.querySelector('button').onclick = ny; fb.querySelector('button').focus(); visaTl();
    };
    const igen = () => { fb.className = 'fb nej'; fb.textContent = 'Inte riktigt. Försök en gång till! 💡 ' + f.ledtrad; visaTl(); };
    if (f.typ === 'hopp') return hoppa(f, fb);
    if (f.typ === 'val') {
      el.querySelectorAll('.alt .mb').forEach(b => b.onclick = () => {
        if (b.textContent === f.alt[0]) { el.querySelectorAll('.alt .mb').forEach(x => x.disabled = true); b.classList.add('par'); ratta(); return; }
        b.disabled = true; b.classList.add('fel', 'kvar');
        if (++fel < 2) return igen();
        el.querySelectorAll('.alt .mb').forEach(x => { x.disabled = true; if (x.textContent === f.alt[0]) x.classList.add('par'); });
        nasta(f.alt[0]);
      });
      return;
    }
    if (f.typ === 'stall') return stall(f, fb, ratta, nasta, igen);
    const inp = [...el.querySelectorAll('form input')];
    inp[0].focus();
    if (inp.length === 2) inp[0].oninput = () => { if (inp[0].value.length === 2) inp[1].focus(); };
    el.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (inp[0].disabled) return;
      let ok, visa;
      if (f.typ === 'tal') {
        const g = tal(inp[0].value);
        if (isNaN(g)) { fb.className = 'fb'; fb.textContent = 'Skriv ett tal, till exempel 12 eller 0,5.'; return; }
        ok = Math.abs(g - f.svar) < 1e-9; visa = sv(f.svar) + (f.enhet ? ' ' + f.enhet : '');
      } else {
        const a = inp[0].value.trim() === '' && f.typ === 'langd' ? 0 : tal(inp[0].value), b = inp[1].value.trim() === '' ? 0 : tal(inp[1].value);
        if (isNaN(a) || isNaN(b) || (f.typ === 'tid' && inp[0].value.trim() === '')) { fb.className = 'fb'; fb.textContent = f.typ === 'tid' ? 'Skriv timmar och minuter, till exempel 14 : 05.' : 'Skriv timmar och minuter.'; return; }
        if (b >= 60) { fb.className = 'fb'; fb.textContent = 'Minuterna ska vara färre än 60. 60 min är 1 h.'; return; }
        if (f.typ === 'tid') { ok = a % 24 === f.svar[0] && b === f.svar[1]; visa = tt(f.svar[0], f.svar[1]); }
        else { ok = a * 60 + b === f.svar; visa = `${Math.floor(f.svar / 60)} h ${f.svar % 60} min`; }
      }
      if (ok) { inp.forEach(i => i.disabled = true); return ratta(); }
      if (++fel < 2) { igen(); inp[0].select(); return; }
      inp.forEach(i => i.disabled = true); nasta(visa);
    };
  }
  function stall(f, fb, ratta, nasta, igen) {
    const svg = el.querySelector('svg.drag'), H = svg.querySelector('.kl-h'), M = svg.querySelector('.kl-m');
    let t = r(0, 11) * 60 + (f.steg === 5 ? r(0, 11) * 5 : r(0, 59)), klart = false;
    if (t === f.mal) t = (t + 180) % 720;
    const rita = () => { H.setAttribute('transform', `rotate(${t / 2} 100 100)`); M.setAttribute('transform', `rotate(${(t % 60) * 6} 100 100)`); };
    rita();
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (!klart) { t = (t + +b.dataset.d + 720) % 720; rita(); } });
    let drar = false;
    const flytta = e => {
      const k = svg.getBoundingClientRect(), x = (e.clientX - k.left) / k.width * 200 - 100, y = (e.clientY - k.top) / k.height * 200 - 100;
      let m = Math.round((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 / 6 / f.steg) * f.steg % 60;
      const gammal = t % 60; let h = Math.floor(t / 60);
      if (gammal > 40 && m < 20) h++; else if (gammal < 20 && m > 40) h--;
      t = ((h * 60 + m) % 720 + 720) % 720; rita();
    };
    svg.onpointerdown = e => { if (klart) return; drar = true; svg.setPointerCapture(e.pointerId); flytta(e); };
    svg.onpointermove = e => { if (drar) flytta(e); };
    svg.onpointerup = svg.onpointercancel = () => { drar = false; };
    el.querySelector('.gt-klar').onclick = () => {
      if (klart) return;
      if (t === f.mal) { klart = true; return ratta(); }
      if (++fel < 2) return igen();
      klart = true; t = f.mal; rita(); svg.classList.add('visad');
      nasta(`${Math.floor(f.mal / 60) || 12}.${pad(f.mal % 60)}`);
    };
  }
  function klar() {
    const n = lista.length, m = ratt >= n * .9 ? 'Fantastiskt! 🏆' : ratt >= n * .6 ? 'Bra jobbat! 🌟' : 'Bra kämpat! Träna en gång till så går det ännu bättre. 💪';
    const k = location.hash.slice(1).split('/')[0];
    el.innerHTML = `<div class="kort-t klar"><p class="fraga">${m}</p><p>Du fick ${ratt} av ${n} rätt på första försöket.</p>
      ${missar.length ? `<div class="gt-missar"><b>Öva lite till på:</b><ul>${missar.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      <button class="knapp2" data-a="om">Träna igen</button> <a class="knapp2 sek" href="#${k}">Byt nivå</a></div>`;
    el.querySelector('[data-a=om]').onclick = () => start(k, V);
  }
  function route() {
    const [k, v] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (OV[k] && v && (OV[k].val.some(a => a[0] === v) || (OV[k].egen && tlTolka(v)))) start(k, v);
    else if (OV[k]) valmeny(k);
    else meny(DELAR.some(x => 'del-' + x[0] === k) ? k.slice(4) : '');
    if (k) el.scrollIntoView({block: 'start', behavior: 'smooth'});
  }
  window.GT_TEST = {tlSkala, tlGen, OV, fras, del, tt, ENH, ordTal};  // för automatiska tester
  window.addEventListener('hashchange', route);
  // Tillbaka: har man bytt vy på sidan går knappen ett steg bakåt här
  let steg = 0;
  window.addEventListener('hashchange', () => { steg++; });
  const tb = document.querySelector('main a.knapp');
  if (tb) { const org = tb.onclick; tb.onclick = function (e) { if (steg > 0) { steg -= 2; history.back(); return false; } return org ? org.call(this, e) : true; }; }
  route();
})();
