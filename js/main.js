// Accordions on the Klecto page: .framer-v-bxipx0 = closed, .framer-v-k0zuxq = open
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.framer-PfyT4.framer-k0zuxq').forEach((item) => {
  const header = item.querySelector('.framer-cxfrcp');
  const body = item.querySelector('.framer-1mv6t94');

  const toggle = () => {
    const open = body.hidden;
    const from = item.offsetHeight;
    item.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel());
    body.hidden = !open;
    item.classList.toggle('framer-v-k0zuxq', open);
    item.classList.toggle('framer-v-bxipx0', !open);
    header.setAttribute('aria-expanded', String(open));
    const to = item.offsetHeight;
    if (!reduceMotion) {
      item.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration: 800,
        easing: 'cubic-bezier(.3,1.25,.5,1)',
      });
    }
  };

  header.addEventListener('click', toggle);
  header.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
});
