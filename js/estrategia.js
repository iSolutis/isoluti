// Progressive enhancement: keep all content visible without JS or with reduced motion.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...document.querySelectorAll('.aime-frente')];
  const steps = [...document.querySelectorAll('.aime-trilha > li')];
  const targets = [...cards, ...steps];
  if (!targets.length || !('IntersectionObserver' in window)) return;
  let observer;
  const clear = () => {
    observer?.disconnect();
    targets.forEach(el => el.classList.remove('aime-animar', 'aime-visivel'));
  };
  const start = () => {
    clear();
    if (reduced.matches) return;
    targets.forEach((el, i) => {
      el.style.setProperty('--entrada', `${(i % 4) * 90}ms`);
      el.classList.add('aime-animar');
    });
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('aime-visivel');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(el => observer.observe(el));
  };
  reduced.addEventListener('change', start);
  start();
})();

// Enhance native disclosures into reversible cards; no-JS keeps the details fallback.
(() => {
  document.querySelectorAll('.aime-frente').forEach((card, index) => {
    const details = card.querySelector('details');
    if (!details) return;
    const area = card.querySelector('.aime-area').textContent;
    const front = document.createElement('div');
    front.className = 'aime-face aime-face-frente';
    const back = document.createElement('div');
    back.className = 'aime-face aime-face-verso';
    back.id = `aime-verso-${index}`;
    const title = document.createElement('h3');
    title.textContent = area;
    back.append(title);
    [...details.children].filter(el => el.tagName !== 'SUMMARY').forEach(el => back.append(el));
    details.remove();
    while (card.firstChild) front.append(card.firstChild);
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'aime-virar';
    open.textContent = 'Ver detalhes';
    open.setAttribute('aria-label', `Ver detalhes: ${area}`);
    open.setAttribute('aria-controls', back.id);
    open.setAttribute('aria-expanded', 'false');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'aime-virar';
    close.textContent = 'Voltar ao resumo';
    close.setAttribute('aria-label', `Voltar ao resumo: ${area}`);
    front.append(open);
    back.append(close);
    back.inert = true;
    back.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('div');
    inner.className = 'aime-flip-interno';
    inner.append(front, back);
    card.append(inner);
    card.classList.add('aime-flip');
    const flip = value => {
      card.classList.toggle('virado', value);
      front.inert = value;
      back.inert = !value;
      front.setAttribute('aria-hidden', String(value));
      back.setAttribute('aria-hidden', String(!value));
      open.setAttribute('aria-expanded', String(value));
      (value ? close : open).focus({ preventScroll: true });
    };
    open.addEventListener('click', () => flip(true));
    close.addEventListener('click', () => flip(false));
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && card.classList.contains('virado')) {
        event.preventDefault();
        flip(false);
      }
    });
  });
})();
