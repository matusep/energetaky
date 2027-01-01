// Animácie stránky. Nič nesleduje a nikam nič neposiela. Bez tohto skriptu je všetok obsah normálne viditeľný.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const czech = root.lang === 'cs'; // stránka /cz/
  const locale = czech ? 'cs-CZ' : 'sk-SK';
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: czech ? 'CZK' : 'EUR' });
  const T = czech
    ? {
        today: 'dnes', yesterday: 'včera', at: ' ', over: 'Akce skončila', startsTomorrow: 'Začíná zítra', starts: 'Začíná', lastDay: 'Dnes poslední den',
        tomorrow: 'Končí zítra', still: 'Ještě', few: 'dny', answerOver: 'Akce skončila.', recheck: ' Letáky brzy znovu zkontrolujeme.',
      }
    : {
        today: 'dnes', yesterday: 'včera', at: ' o ', over: 'Akcia skončila', startsTomorrow: 'Začína zajtra', starts: 'Začína', lastDay: 'Dnes posledný deň',
        tomorrow: 'Končí zajtra', still: 'Ešte', few: 'dni', answerOver: 'Akcia skončila.', recheck: ' Letáky čoskoro znova skontrolujeme.',
      };

  /**
   * Slovenské alebo české obchody. Klik na vlajku (?trh=cz) si prehliadač zapamätá. Kto ešte neklikol, tomu úvodnú
   * stránku vyberieme podľa časového pásma a jazyka prehliadača. Nikam sa nič neposiela, polohu ani IP nezisťujeme.
   */
  function pickMarket() {
    const url = new URL(location.href);
    const chosen = url.searchParams.get('trh');
    if (chosen === 'sk' || chosen === 'cz') {
      try {
        localStorage.setItem('trh', chosen);
        url.searchParams.delete('trh');
        history.replaceState(null, '', url);
      } catch {
        // Bez úložiska necháme výber v adrese, aby platil aj po obnovení stránky.
      }
      return;
    }
    if (url.pathname !== '/') return; // priamy odkaz na /cz/ alebo podstránku necháme tak
    let saved = null;
    try {
      saved = localStorage.getItem('trh');
    } catch {
      // úložisko je zakázané
    }
    if ((saved ?? guessMarket()) === 'cz') location.replace(`/cz/${url.search}${url.hash}`);
  }

  function guessMarket() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const language = navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'cs' || l === 'sk');
    if (zone === 'Europe/Bratislava') return 'sk';
    // Niektoré systémy hlásia aj na Slovensku pásmo Prahy, preto slovenčina v prehliadači znamená slovenské obchody.
    if (zone === 'Europe/Prague') return language === 'sk' ? 'sk' : 'cz';
    return language === 'cs' ? 'cz' : 'sk';
  }

  pickMarket();

  /** Nadpis rozdelíme na slová, aby sa mohli vysúvať jedno po druhom. */
  function split(el) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/\s+/).forEach((word, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      inner.textContent = word;
      inner.style.setProperty('--i', i); // cez CSSOM, inline style v HTML by CSP zablokovala
      outer.append(inner);
      el.append(outer, ' ');
    });
  }

  /** Cena „zbehne“ z bežnej ceny na akciovú. */
  function countDown(el) {
    const from = Number(el.dataset.countFrom);
    const to = Number(el.dataset.countTo);
    if (!from || from <= to || reduce) return;
    const start = performance.now();
    const duration = 1400;
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = money.format(Math.round(from + (to - from) * eased) / 100);
      if (t < 1) requestAnimationFrame(frame);
    };
    el.textContent = money.format(from / 100);
    requestAnimationFrame(frame);
  }

  function enter(el) {
    el.style.setProperty('--d', `${Number(el.dataset.delay || 0) * 110}ms`);
    el.classList.add('is-in');
    el.querySelectorAll('[data-count-to]').forEach(countDown);
  }

  /** Plechovka sa nakláňa za kurzorom. */
  function tilt(stage) {
    const can = stage.querySelector('.can');
    if (!can) return;
    stage.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      can.style.setProperty('--ry', `${x * 22}deg`);
      can.style.setProperty('--rx', `${y * -10}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      can.style.setProperty('--ry', '0deg');
      can.style.setProperty('--rx', '0deg');
    });
  }

  /** „dnes o 14:31“, „včera o 20:42“ podľa času návštevníka – stránka sa zostavuje len dvakrát denne. */
  function relative(el) {
    const d = new Date(el.dateTime);
    if (Number.isNaN(d.getTime())) return;
    const midnight = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const days = Math.round((midnight(new Date()) - midnight(d)) / 86_400_000);
    const day = days === 0 ? T.today : days === 1 ? T.yesterday : d.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' });
    el.title = d.toLocaleString(locale);
    el.textContent = `${day}${T.at}${d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}`;
  }

  const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Bratislava' });
  const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
  const shortDate = (iso) => {
    const [, m, d] = iso.split('-').map(Number);
    return `${d}. ${m}.`;
  };

  /** Stránka sa zostavuje len pri kontrole, „Končí zajtra“ preto počítame podľa dnešného dátumu návštevníka. */
  function dealTime(el) {
    const { from, to } = el.dataset;
    const now = today();
    if (to < now) {
      el.textContent = T.over;
      el.closest('.deal').classList.add('deal--over');
      return;
    }
    if (from > now) {
      el.textContent = daysBetween(now, from) === 1 ? T.startsTomorrow : `${T.starts} ${shortDate(from)}`;
      return;
    }
    const days = daysBetween(now, to);
    const until = `do ${shortDate(to)}`;
    if (days === 0) el.textContent = T.lastDay;
    else if (days === 1) el.textContent = `${T.tomorrow} · ${until}`;
    else el.textContent = `${T.still} ${days} ${days < 5 ? T.few : 'dní'} · ${until}`;
  }

  /** Akcia z úvodu mohla od poslednej kontroly skončiť. */
  function heroAnswer(el) {
    if (el.dataset.validTo >= today()) return;
    el.querySelector('strong').textContent = T.answerOver;
    el.lastChild.textContent = T.recheck;
  }

  /**
   * Časté otázky: plynulé otváranie a zatváranie. Pri prepnutí z jednej otázky na druhú sa stará odpoveď
   * zatvára, kým sa nová otvára, a celá stránka pod nimi sa posúva plynule, nie skokom.
   * Skript to robí sám (aj pre prehliadače, ktoré CSS animáciu <details> nepodporujú); atribút `name`
   * (zatvorenie ostatných) preto odoberie a stará sa o to sám.
   */
  function accordion() {
    const items = [...document.querySelectorAll('details.qa')];
    const DURATION = 450;
    const EASING = 'cubic-bezier(.22, 1, .36, 1)';
    const isClosing = (item) => item.classList.contains('is-closing');

    function run(item, from, to, done) {
      const body = item.querySelector('.qa__body');
      if (item._anim) {
        item._anim.onfinish = null;
        item._anim.cancel();
      }
      body.classList.add('is-animating');
      const anim = body.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASING });
      item._anim = anim;
      anim.onfinish = () => {
        item._anim = null;
        body.classList.remove('is-animating');
        done?.();
      };
    }

    function open(item) {
      const body = item.querySelector('.qa__body');
      const from = item._anim ? body.getBoundingClientRect().height : 0;
      item.classList.remove('is-closing');
      if (item._anim) {
        item._anim.onfinish = null;
        item._anim.cancel();
        item._anim = null;
      }
      item.open = true;
      run(item, from, body.offsetHeight);
    }

    function close(item) {
      const body = item.querySelector('.qa__body');
      const from = body.getBoundingClientRect().height;
      item.classList.add('is-closing');
      run(item, from, 0, () => {
        item.open = false;
        item.classList.remove('is-closing');
      });
    }

    for (const item of items) {
      item.removeAttribute('name');
      item.querySelector('summary').addEventListener('click', (ev) => {
        ev.preventDefault();
        if (item.open && !isClosing(item)) return close(item);
        for (const other of items) if (other !== item && other.open && !isClosing(other)) close(other);
        open(item);
      });
    }
  }

  function init() {
    document.querySelectorAll('time[data-relative]').forEach(relative);
    document.querySelectorAll('.deal__when[data-to]').forEach(dealTime);
    document.querySelectorAll('.panel__answer[data-valid-to]').forEach(heroAnswer);
    if (reduce) {
      document.querySelectorAll('.reveal, [data-split]').forEach(enter);
      return;
    }
    accordion();
    document.querySelectorAll('[data-split]').forEach(split);
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        enter(entry.target);
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    document.querySelectorAll('.reveal, [data-split]').forEach((el) => io.observe(el));
    document.querySelectorAll('[data-tilt]').forEach(tilt);
  }

  document.addEventListener('DOMContentLoaded', () => {
    try {
      init();
    } catch (err) {
      // Keby čokoľvek zlyhalo, radšej ukážeme obsah bez animácií.
      root.classList.remove('js');
      throw err;
    }
  });
})();
