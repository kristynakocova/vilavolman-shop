/* Vánoční kvíz z Volmanovy vily – vilavolman.cz/vanocni-kviz
   Verze 3 (podle zadání z 16. 12. 2026): 12 otázek, slosování od 8 správných, nativní formulář Webflow.

   VE WEBFLOW (stránka /vanocni-kviz):
   1) Code Embed:   <div id="vv-kviz"></div>
                    <script src="https://cdn.jsdelivr.net/gh/kristynakocova/vilavolman-shop@SHA/vila-kviz.js" defer></script>
   2) Pod ním nativní Form Block s ID  vv-kviz-form  (display: none), pole:
      Email (povinné), Souhlas (checkbox, povinné), skrytá pole Skore a Zdroj (Embed s <input type="hidden" name="Skore"> a name="Zdroj").
   Skript formulář zobrazí uvnitř karty až při dosažení hranice a skrytá pole sám vyplní.

   Co se upravuje: jen blok NASTAVENÍ a blok OTÁZKY níže. */
(function () {
  'use strict';

  /* ===== NASTAVENÍ ===== */
  var CONFIG = {
    PASS: 8,                                   // kolik správných odpovědí je potřeba do slosování
    DEADLINE: '2027-01-03T23:59:59+01:00',     // uzávěrka slosování (jediná hodnota; po ní se formulář nezobrazí)
    FORM_ID: 'vv-kviz-form',                   // ID Form Blocku ve Webflow
    FIELD_SKORE: 'Skore',                      // name skrytého pole se skóre
    FIELD_ZDROJ: 'Zdroj',                      // name skrytého pole se zdrojem (?nl=...)
    SCROLL_OFFSET: 80,                         // kolik px nechat nad kartou (výška hlavičky webu)
    HOME_URL: 'https://www.vilavolman.cz/',
    INVITE_TITLE: 'Nedělní čaj u Volmanů',
    INVITE_TEXT: 'Zážitková komentovaná prohlídka vily spojená s odpoledním čajem v obývacím pokoji. Servírujeme občerstvení podle dobových receptů a z klavírního křídla Petrof zní melodie 30. let.',
    INVITE_LEAD: 'Nechcete čekat na slosování?',   // jen u hráčů s 8–12 správnými
    INVITE_BUTTON: 'Koupit vstupenky',
    INVITE_URL: 'https://shop.vilavolman.cz/kulturni-akce/'
  };

  var TEXT = {
    title: 'Vánoční kvíz',
    intro: 'Jak dobře znáte Volmanovu vilu a Vánoce za první republiky? Prověřte to během 5 minut a vyhrajte vstupenky na Nedělní čaj u Volmanů.',
    start: 'Začít kvíz',
    question: 'Otázka',
    of: 'z',
    next: 'Další otázka',
    finish: 'Ukázat výsledek',
    right: 'Správně!',
    wrong: 'Tentokrát ne.',
    retry: 'Zkusit znovu',
    home: 'Zpět na hlavní stránku',
    passed: 'Gratulujeme! Chcete se zapojit do slosování o 3×\u00a02 vstupenky na Nedělní čaj u Volmanů? Nechte nám svůj e-mail.',
    failed: 'Do slosování chybí jen kousek. Zkusíte to znovu?',
    closed: 'Slosování už proběhlo, kvíz si ale můžete zahrát kdykoli znovu.',
    formMissing: 'Formulář se nepodařilo načíst. Zkuste prosím stránku obnovit.',
    errEmailEmpty: 'Vyplňte prosím svůj e-mail.',
    errEmailBad: 'Zadejte prosím e-mail ve správném tvaru, např. jmeno@domena.cz.',
    errConsent: 'Pro zapojení do slosování je potřeba souhlas s pravidly soutěže.'
  };

  /* ===== OTÁZKY (finální znění z 16. 12. 2026; první možnost je správná, na webu se míchá) ===== */
  /* QUESTIONS_START */
  var QUESTIONS = [
    { q: 'Volmanova vila patří k proudu, kterému se říká pocitový funkcionalismus. Čím se liší od toho přísného?',
      a: ['kromě účelu si hraje i s barvami, tvary a materiály', 'barvy pokojů vybírá architekt podle povahy obyvatel', 'navazuje na romantismus a jeho pohádkové zámky'],
      why: 'Janů a Štursa původně hlásali „vědecký“ funkcionalismus: architektura měla být věda, ne umění. Ve Volmanově vile ale nakonec vytvořili hlavně umělecké dílo, se sochařsky tvarovanými prostory a odvážnými barvami.' },
    { q: 'Koupelny v soukromém patře vily jsou obložené takzvaným sešívaným mramorem. Co to znamená?',
      a: ['kresba kamene na sebe navazuje jako dýha na nábytku', 'mramor je slepený z drobných úlomků', 'každá deska je z jiného kamene'],
      why: 'Kameníci rozřezali kamenné bloky na desky a skládali je zrcadlově vedle sebe, aby kresba kamene plynule navazovala do stran i nahoru. Stejně se skládá dýha na nábytku. Takové řemeslo má v Čechách obdobu jen ve stavbách Adolfa Loose a Miese van der Rohe.' },
    { q: 'Čemu patřilo nejvyšší patro vily?',
      a: ['kulečníku a karetnímu salonku', 'domácí posilovně', 'zimní zahradě'],
      why: 'Josef Volman byl vášnivý karetní hráč a stejnou vášeň čekal od svých hostů.' },
    { q: 'Perličkové vánoční ozdoby se dodnes ručně vyrábějí v jediné vesnici na světě. Ve které?',
      a: ['v Poniklé', 'v Jablonci nad Nisou', 'v Harrachově'],
      why: 'Perlaři z Podkrkonoší je vyrábějí přes sto let. Perličky se foukají ze skleněných trubiček, pak se stříbří, barví, řežou a montují do hvězdiček, andílků nebo lokomotiv. Než je ozdoba hotová, projde aspoň šesti páry rukou. Od roku 2020 je tahle výroba zapsaná na seznamu UNESCO. A právě takové ozdoby zdobí i náš stromeček ve vile.' },
    { q: 'Perličkové ozdoby z Poniklé zdobily stromečky už za první republiky. Z čeho podle tradice vznikla ta úplně první?',
      a: ['z nepovedených perliček na šperky', 'z korálků z rozbitého lustru', 'ze skleněných knoflíků'],
      why: 'Foukané perličky se původně vyráběly na náhrdelníky, brože nebo jehlice do klobouků. Kdo jako první navlékl nepovedené kousky na drátek, už se nedozvíme, ale tak nějak to začalo. Perlaři si tehdy vydělali víc než tkalci a na začátku 20. století se tím kolem Poniklé živilo přes 400 rodin.' },
    { q: 'Recept na smaženého kapra zná už Magdalena Dobromila Rettigová. Kdy se ale kapr stal běžnou štědrovečerní večeří?',
      a: ['za první republiky', 'už za Rettigové, v 19. století', 'až po válce, v 50. letech'],
      why: 'Kapr se na vánočních stolech objevoval už v 19. století, ale štědrovečerní tradicí se stal až za první republiky. Bramborový salát k němu přibyl teprve v 50. letech.' },
    { q: 'Který z těchto přístrojů se za první republiky nemohl objevit pod vánočním stromečkem?',
      a: ['televizor', 'horské sluníčko', 'elektrický vysavač'],
      why: 'První československé televizory se prodávaly až v roce 1953 a stály pětinásobek průměrného platu. Horské sluníčko, domácí lampa s ultrafialovým světlem na opalování, i elektrický vysavač naopak patřily k oblíbeným nákladným dárkům. Stejně jako gramofon, který měla ve vile i slečna Luďa.' },
    { q: 'Víme, že Luďa Volmanová si nechávala sváteční šaty šít u Hedviky Vlkové. Kde se její salon nacházel?',
      a: ['ve Vodičkově ulici v Praze', 'v Paříži', 've Vídni'],
      why: 'V archivu se dochoval šekový lístek za bledě modré šaty ze salonu Hedviky Vlkové. Do Paříže ovšem jezdila sama Vlková: začínala jako kreslířka u Hany Podolské a jezdila s ní na tamní přehlídky. Kreslit se tam nesmělo, takže si modely musela zapamatovat a zakreslit je až večer. V roce 1938 si otevřela vlastní salon ve Vodičkově ulici, kam chodila nejzvučnější jména doby, herečky nevyjímaje.' },
    { q: 'Které československé auto vzbudilo ve 30. letech senzaci aerodynamickým tvarem?',
      a: ['Tatra 77', 'Aero 30', 'Škoda Popular'],
      why: 'Představili ji v březnu 1934 jako první sériově vyráběné auto s aerodynamickou karoserií. Na tvaru se podílel Paul Jaray, konstruktér vzducholodí Zeppelin.' },
    { q: 'Mladým fanouškům swingu se dříve přezdívalo potápky. Jak se říkalo dívkám z jejich party?',
      a: ['bedly', 'pěnkavy', 'lasičky'],
      why: 'Podle pamětníků nosila Hana Benešová klobouk podobný houbě bedle a dívky napodobovaly její styl. Říkalo se jim ale i hvězdy nebo kristýnky. Potápky se v Praze objevily v roce 1940 a jméno prý dostaly podle taneční figury, při které páry šly do podřepu, jako by se potápěly.' },
    { q: 'Odkud pochází tradice čaje o páté?',
      a: ['z Anglie', 'z Ruska', 'z Vídně'],
      why: 'Zvyk vznikl v 19. století a spojuje se s Annou, vévodkyní z Bedfordu.' },
    { q: 'Proč se za první republiky chodilo na čaj o páté?',
      a: ['popovídat si, zatančit a seznámit se', 'číst noviny a časopisy', 'poslouchat přednášky'],
      why: 'Čaje o páté přišly do módy ve druhé polovině 20. let. Kavárny a restaurace na ně vyhrazovaly salonek k tanci.' }
  ];
  /* QUESTIONS_END */

  /* ===== STYLY ===== */
  var CSS = [
    '.vvq,.vvq *{box-sizing:border-box}',
    '.vvq{--ink:#1a1b1f;--accent:#d1664f;--soft:#f5f7fa;--line:#cccccc;font-family:"Twkeverett web","TWK Everett",Arial,sans-serif;color:var(--ink);background:#fff;border:1px solid #e2e2e2;max-width:640px;margin:24px auto;text-align:left;line-height:1.5}',
    '.vvq *{text-align:left}',
    '.vvq p{color:var(--ink)}',
    '.vvq__in{padding:clamp(20px,5vw,40px)}',
    '.vvq__title{font-size:clamp(28px,6vw,40px);line-height:1.1;font-weight:700;letter-spacing:.02em;margin:0 0 16px;color:var(--ink)}',
    '.vvq__lead{font-size:18px;margin:0 0 28px}',
    '.vvq__meta{font-size:14px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;margin:0 0 10px}',
    '.vvq__bar{height:6px;background:#ececec;margin:0 0 28px}',
    '.vvq__bar>i{display:block;height:100%;background:var(--accent);transition:width .3s ease}',
    '.vvq__q{font-size:clamp(20px,4.6vw,24px);line-height:1.3;font-weight:600;margin:0 0 22px;color:var(--ink)}',
    '.vvq__q:focus{outline:none}',
    '.vvq__opts{list-style:none;margin:0;padding:0}',
    '.vvq__opts li{margin:0 0 10px;padding:0}',
    '.vvq .vvq__opt{display:flex;gap:12px;align-items:center;width:100%;min-height:56px;margin:0;padding:14px 16px;text-align:left;font:inherit;font-size:17px;font-weight:300;line-height:1.35;color:var(--ink);background:#fff;border:1px solid var(--ink);border-radius:0;cursor:pointer;transition:background .15s,border-color .15s}',
    '.vvq .vvq__opt:hover{background:var(--soft);border-color:var(--ink)}',
    '.vvq .vvq__opt:focus-visible,.vvq .vvq__btn:focus-visible,.vvq a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}',
    '.vvq__txt{flex:1}',
    '.vvq__ico{flex:none;width:26px;text-align:center;font-weight:700;font-size:20px;line-height:1}',
    '.vvq .vvq__opt.is-locked{cursor:default}',
    '.vvq .vvq__opt.is-locked:hover{background:#fff;border-color:var(--ink)}',
    '.vvq .vvq__opt.is-ok,.vvq .vvq__opt.is-ok:hover{background:#dde9da;border-color:#4d7a47;color:#1a1b1f}',
    '.vvq .vvq__opt.is-ok .vvq__ico{color:#2f5a2b}',
    '.vvq .vvq__opt.is-no,.vvq .vvq__opt.is-no:hover{background:#fbe9e5;border-color:#d1664f;color:#1a1b1f}',
    '.vvq .vvq__opt.is-no .vvq__ico{color:#a8442f}',
    '.vvq .vvq__opt.is-no .vvq__txt{text-decoration:line-through}',
    '.vvq .vvq__opt.is-other,.vvq .vvq__opt.is-other:hover{background:#fff;border-color:#cccccc;color:#595959}',
    '.vvq__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
    '.vvq__fb{margin:22px 0 0;padding:18px 20px;background:var(--soft);border-left:4px solid #4d7a47}',
    '.vvq__fb.is-no{border-left-color:#d1664f}',
    '.vvq__verdict{font-size:18px;font-weight:700;margin:0 0 8px}',
    '.vvq__fb p{margin:0;font-size:17px}',
    '.vvq__act{margin:24px 0 0;display:flex;flex-wrap:wrap;gap:12px}',
    '.vvq .vvq__btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:14px 28px;font:inherit;font-size:14px;font-weight:600;letter-spacing:2px;text-transform:uppercase;text-decoration:none;text-align:center;color:#fff;background:var(--ink);border:1px solid var(--ink);border-radius:0;cursor:pointer;transition:background .15s,color .15s}',
    '.vvq .vvq__btn:hover{background:#fff;color:var(--ink)}',
    '.vvq .vvq__btn--ghost{background:#fff;color:var(--ink)}',
    '.vvq .vvq__btn--ghost:hover{background:var(--ink);color:#fff}',
    '.vvq .vvq__btn--full{width:100%}',
    '.vvq__score{font-size:clamp(30px,7vw,40px);line-height:1.1;font-weight:700;margin:0 0 14px}',
    '.vvq__score:focus{outline:none}',
    '.vvq__score b{color:var(--accent)}',
    '.vvq__res{font-size:18px;margin:0}',
    '.vvq__slot{margin:24px 0 0}',
    /* formulář (nativní Webflow) uvnitř karty */
    '.vvq #vv-kviz-form{margin:0}',
    '.vvq #vv-kviz-form form{margin:0}',
    '.vvq #vv-kviz-form .w-input,.vvq #vv-kviz-form input[type=email]{min-height:52px;font-size:17px}',
    '.vvq #vv-kviz-form .w-checkbox{display:flex;align-items:flex-start;gap:12px;margin:28px 0 24px;padding:0;min-height:44px}',
    '.vvq #vv-kviz-form .w-checkbox::before,.vvq #vv-kviz-form .w-checkbox::after{display:none;content:none}',
    '.vvq #vv-kviz-form .w-checkbox-input.w--redirected-checked{background-color:#1a1b1f;border-color:#1a1b1f}',
    '.vvq #vv-kviz-form input[type=submit],.vvq #vv-kviz-form .w-button{display:flex;text-align:center;align-items:center;justify-content:center;width:100%;min-height:52px;margin:0;padding:14px 28px;font:inherit;font-size:14px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#fff;background:#1a1b1f;border:1px solid #1a1b1f;border-radius:0;cursor:pointer;-webkit-appearance:none;appearance:none}',
    '.vvq #vv-kviz-form input[type=submit]:hover,.vvq #vv-kviz-form .w-button:hover{background:#fff;color:#1a1b1f}',
    '.vvq #vv-kviz-form input:focus-visible{outline:2px solid #1a1b1f;outline-offset:3px}',
    '.vvq #vv-kviz-form .w-input,.vvq #vv-kviz-form input[type=email]{border:1px solid #cccccc;border-radius:0}',
    '.vvq #vv-kviz-form .w-checkbox-input{flex:none;float:none;margin:3px 0 0;width:22px;height:22px;border-radius:0;border:1px solid #1a1b1f}',
    '.vvq #vv-kviz-form .w-form-label{margin:0;font-size:16px;line-height:1.45;color:#1a1b1f}',
    '.vvq #vv-kviz-form .w-form-label a{color:#1a1b1f;text-decoration:underline;text-underline-offset:3px;font-weight:600}',
    '.vvq #vv-kviz-form .w-form-label a:hover{color:#d1664f}',
    '.vvq__err{margin:8px 0 0;font-size:15px;line-height:1.4;font-weight:600;color:#d1664f}',
    '.vvq__err--chk{margin:-12px 0 20px}',
    '.vvq #vv-kviz-form input[aria-invalid=true]{border-color:#d1664f}',
    '.vvq__invite{margin:32px 0 0;padding-top:24px;border-top:1px solid var(--line)}',
    '.vvq__invite .vvq__lead2{font-size:15px;font-weight:600;margin:0 0 6px}',
    '.vvq__invite h3{font-size:20px;font-weight:700;margin:0 0 8px}',
    '.vvq__invite p{font-size:17px;margin:0 0 4px}',
    '.vvq__home{display:inline-block;margin:24px 0 0;font-size:16px;color:var(--ink);text-decoration:underline;text-underline-offset:3px}',
    '.vvq__warn{margin:16px 0 0;padding:14px 16px;border:1px solid var(--ink);font-size:16px}',
    '@media (max-width:767px){.vvq .vvq__ico{display:none}.vvq .vvq__opt{gap:0}}',
    '@media (max-width:479px){.vvq{margin:12px 0}.vvq .vvq__btn{width:100%}}',
    '@media (prefers-reduced-motion:reduce){.vvq *{transition:none!important}}'
  ].join('');

  /* ===== POMOCNÉ ===== */
  function cap(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function track(name) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name);
      else if (window.dataLayer && window.dataLayer.push) window.dataLayer.push({ event: name });
      if (typeof window.plausible === 'function') window.plausible(name);
    } catch (e) { /* analytika nesmí shodit kvíz */ }
  }
  var params = new URLSearchParams(window.location.search);
  function nowMs() {
    var t = params.get('testdatum');            // jen pro test uzávěrky; před spuštěním lze řádek smazat
    var p = t ? Date.parse(t) : NaN;
    return isNaN(p) ? Date.now() : p;
  }
  function isClosed() { return nowMs() > Date.parse(CONFIG.DEADLINE); }

  function init() {
    var root = document.getElementById('vv-kviz');
    if (!root || root.getAttribute('data-ready')) return;
    root.setAttribute('data-ready', '1');

    if (!document.getElementById('vvq-style')) {
      var st = document.createElement('style');
      st.id = 'vvq-style';
      st.appendChild(document.createTextNode(CSS));
      document.head.appendChild(st);
    }

    var box = document.createElement('section');
    box.className = 'vvq';
    box.setAttribute('aria-label', TEXT.title);
    root.appendChild(box);

    /* Webflow formulář: původní místo si pamatujeme, abychom ho mohli vrátit zpět */
    var formWrap = document.getElementById(CONFIG.FORM_ID);
    var formHome = formWrap ? { parent: formWrap.parentNode, next: formWrap.nextSibling } : null;
    var formTracked = false;
    if (formWrap) formWrap.style.display = 'none';

    function parkForm() {
      if (!formWrap || !formHome) return;
      formWrap.style.display = 'none';
      if (formWrap.parentNode !== formHome.parent) formHome.parent.insertBefore(formWrap, formHome.next);
    }
    function setHidden(name, value) {
      var el = formWrap && formWrap.querySelector('[name="' + name + '"]');
      if (!el) return false;
      el.value = value;
      try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { /* starší prohlížeč */ }
      return true;
    }

    var idx = 0, score = 0, order = [];

    function toCard() {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var y = box.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - CONFIG.SCROLL_OFFSET;
      try { window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
    }
    function show(html, focusSel, scroll) {
      parkForm();
      box.innerHTML = '<div class="vvq__in">' + html + '</div>';
      var f = focusSel && box.querySelector(focusSel);
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
      if (scroll) toCard();
    }

    function intro() {
      show('<h2 class="vvq__title">' + esc(TEXT.title) + '</h2>' +
        '<p class="vvq__lead">' + esc(TEXT.intro) + '</p>' +
        '<div class="vvq__act" style="margin-top:0"><button type="button" class="vvq__btn vvq__btn--full" id="vvq-start">' + esc(TEXT.start) + '</button></div>');
      box.querySelector('#vvq-start').addEventListener('click', function () { track('kviz_zahajen'); begin(true); });
    }

    function begin(scroll) {
      idx = 0; score = 0;
      order = QUESTIONS.map(function (_, i) { return i; });   // pořadí otázek je pevné podle přílohy
      question(scroll);
    }

    function question(scroll) {
      var item = QUESTIONS[order[idx]];
      var total = QUESTIONS.length;
      var opts = shuffle(item.a.map(function (t, i) { return { t: t, ok: i === 0 }; }));
      var html = '<p class="vvq__meta">' + esc(TEXT.question) + ' ' + (idx + 1) + ' ' + esc(TEXT.of) + ' ' + total + '</p>' +
        '<div class="vvq__bar" role="progressbar" aria-label="' + esc(TEXT.question) + '" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + (idx + 1) + '"><i style="width:' + Math.round(((idx + 1) / total) * 100) + '%"></i></div>' +
        '<h2 class="vvq__q" id="vvq-q" tabindex="-1">' + esc(item.q) + '</h2>' +
        '<ul class="vvq__opts" aria-labelledby="vvq-q">' +
        opts.map(function (o, i) {
          return '<li><button type="button" class="vvq__opt" data-i="' + i + '"><span class="vvq__ico" aria-hidden="true"></span><span class="vvq__txt">' + esc(cap(o.t)) + '</span></button></li>';
        }).join('') + '</ul>' +
        '<div class="vvq__live" aria-live="polite"></div>';
      show(html, '#vvq-q', scroll);

      var buttons = [].slice.call(box.querySelectorAll('.vvq__opt'));
      var live = box.querySelector('.vvq__live');
      var locked = false;
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          if (locked) return;
          locked = true;
          var picked = opts[+b.getAttribute('data-i')];
          if (picked.ok) score++;
          buttons.forEach(function (x, k) {
            x.setAttribute('aria-disabled', 'true');
            x.classList.add('is-locked');
            var ico = x.querySelector('.vvq__ico');
            var sr = document.createElement('span');
            sr.className = 'vvq__sr';
            if (opts[k].ok) { x.classList.add('is-ok'); ico.textContent = '✓'; sr.textContent = ' Správná odpověď.'; }
            else if (x === b) { x.classList.add('is-no'); ico.textContent = '✗'; sr.textContent = ' Vaše odpověď, špatně.'; }
            else { x.classList.add('is-other'); }
            if (sr.textContent) x.appendChild(sr);
          });
          var last = idx === QUESTIONS.length - 1;
          live.innerHTML = '<div class="vvq__fb' + (picked.ok ? '' : ' is-no') + '"><p class="vvq__verdict">' + (picked.ok ? '✓ ' + esc(TEXT.right) : '✗ ' + esc(TEXT.wrong)) + '</p><p>' + esc(item.why) + '</p></div>' +
            '<div class="vvq__act"><button type="button" class="vvq__btn vvq__btn--full" id="vvq-next">' + esc(last ? TEXT.finish : TEXT.next) + '</button></div>';
          var fb = live.querySelector('.vvq__fb');
          try { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fb.scrollIntoView(); }
          live.querySelector('#vvq-next').addEventListener('click', function () {
            idx++;
            if (idx < QUESTIONS.length) question(true); else result();
          });
        });
      });
    }

    /* Vlastní validace formuláře: česky, v písmu a barvě webu (nativní bublina prohlížeče jde stylovat jen omezeně) */
    var validationReady = false;
    function setupValidation() {
      if (validationReady || !formWrap) return;
      var f = formWrap.querySelector('form');
      var em = formWrap.querySelector('input[type="email"]');
      var ck = formWrap.querySelector('input[type="checkbox"]');
      if (!f || !em || !ck) return;
      validationReady = true;
      f.noValidate = true;
      function clear(el) {
        el.removeAttribute('aria-invalid');
        var n = el.__vvErr;
        if (n && n.parentNode) n.parentNode.removeChild(n);
        el.__vvErr = null;
      }
      function fail(el, msg, after, extra) {
        clear(el);
        var n = document.createElement('div');
        n.className = 'vvq__err' + (extra ? ' ' + extra : '');
        n.setAttribute('role', 'alert');
        n.textContent = msg;
        after.parentNode.insertBefore(n, after.nextSibling);
        el.__vvErr = n;
        el.setAttribute('aria-invalid', 'true');
      }
      em.addEventListener('input', function () { clear(em); });
      ck.addEventListener('change', function () { clear(ck); });
      function validate(e) {
        var bad = null, v = (em.value || '').replace(/^\s+|\s+$/g, '');
        clear(em); clear(ck);
        if (!v) { fail(em, TEXT.errEmailEmpty, em); bad = em; }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { fail(em, TEXT.errEmailBad, em); bad = em; }
        if (!ck.checked) {
          var lab = ck.closest ? (ck.closest('label') || ck.parentNode) : ck.parentNode;
          fail(ck, TEXT.errConsent, lab, 'vvq__err--chk');
          bad = bad || ck;
        }
        if (bad) {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          try { bad.focus(); } catch (x) { /* nic */ }
        }
      }
      /* kontrola už při kliknutí na tlačítko (dřív než Webflow tlačítko zablokuje a čeká na ověření proti robotům) i při samotném odeslání */
      formWrap.addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('input[type="submit"], button[type="submit"], .w-button')) validate(e);
      }, true);
      formWrap.addEventListener('submit', validate, true);
    }

    function result() {
      var total = QUESTIONS.length;
      var closed = isClosed();
      var pass = !closed && score >= CONFIG.PASS;
      var msg = closed ? TEXT.closed : (pass ? TEXT.passed : TEXT.failed);
      track('kviz_dokoncen');

      var html = '<h2 class="vvq__score" id="vvq-score" tabindex="-1">Správně: <b>' + score + '</b> z ' + total + '</h2>' +
        '<p class="vvq__res">' + esc(msg) + '</p>';
      if (pass) html += '<div class="vvq__slot" id="vvq-slot"></div>';
      else html += '<div class="vvq__act"><button type="button" class="vvq__btn vvq__btn--full" id="vvq-retry">' + esc(TEXT.retry) + '</button></div>';
      html += '<div class="vvq__invite">' + (pass ? '<p class="vvq__lead2">' + esc(CONFIG.INVITE_LEAD) + '</p>' : '') + '<h3>' + esc(CONFIG.INVITE_TITLE) + '</h3><p>' + esc(CONFIG.INVITE_TEXT) + '</p>' +
        '<div class="vvq__act"><a class="vvq__btn vvq__btn--ghost vvq__btn--full" href="' + esc(CONFIG.INVITE_URL) + '">' + esc(CONFIG.INVITE_BUTTON) + '</a></div></div>' +
        '<a class="vvq__home" href="' + esc(CONFIG.HOME_URL) + '">' + esc(TEXT.home) + '</a>';
      show(html, '#vvq-score', true);

      var retry = box.querySelector('#vvq-retry');
      if (retry) retry.addEventListener('click', function () { begin(true); });

      if (pass) {
        var slot = box.querySelector('#vvq-slot');
        if (!formWrap) {
          slot.innerHTML = '<p class="vvq__warn">' + esc(TEXT.formMissing) + '</p>';
          if (window.console) console.warn('Vánoční kvíz: na stránce chybí formulář s ID ' + CONFIG.FORM_ID);
        } else {
          slot.appendChild(formWrap);
          formWrap.style.display = 'block';
          setHidden(CONFIG.FIELD_SKORE, String(score));
          setHidden(CONFIG.FIELD_ZDROJ, params.get('nl') || '');
          setupValidation();
          var f = formWrap.querySelector('form');
          if (f && !formTracked) {
            formTracked = true;
            f.addEventListener('submit', function () { track('formular_odeslan'); });
          }
        }
      }
    }

    intro();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
