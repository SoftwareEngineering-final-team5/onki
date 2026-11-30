const presentation = document.querySelector('#presentation');
const slideView = document.querySelector('#slide-view');
const slideFit = document.querySelector('#slide-fit');
const slides = [...document.querySelectorAll('.slide')];
const toc = document.querySelector('#toc');
const tocLinks = document.querySelector('#toc-links');
const next = document.querySelector('#next');
const previous = document.querySelector('#previous');
const contents = document.querySelector('#contents');
const fullscreen = document.querySelector('#fullscreen');
const demo = document.querySelector('#demo');
const frame = document.querySelector('#mvp');
const closeDemo = document.querySelector('#return');
const feedback = document.querySelector('#demo-feedback');
const label = document.querySelector('#chapter-label');
const status = document.querySelector('#status');
const movement = document.querySelector('#movement');
const slideTools = document.querySelector('#slide-tools');
const demoTools = document.querySelector('#demo-tools');
const demoNewTab = demoTools.querySelector('a');
const demoButtons = [...document.querySelectorAll('[data-demo]')];

let page = 0;
let frameRequested = false;
let activeDemo = null;
let demoRun = 0;
let focusBeforeToc = null;

function fitSlide() {
  if (slideView.hidden) return;
  const style = getComputedStyle(slideView);
  const width = slideView.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = slideView.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const scale = Math.max(0, Math.min(width / 1440, height / 810));
  slideFit.style.width = (1440 * scale) + 'px';
  slideFit.style.height = (810 * scale) + 'px';
  slideFit.style.setProperty('--slide-scale', scale);
}
new ResizeObserver(fitSlide).observe(slideView);

const chapterButtons = slides.map((slide, index) => {
  const listItem = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  const number = document.createElement('span');
  number.textContent = String(index + 1).padStart(2, '0');
  button.append(number, slide.dataset.chapter);
  button.addEventListener('click', () => {
    focusBeforeToc = null;
    toc.close();
    goTo(index, { focus: true });
  });
  listItem.append(button);
  tocLinks.append(listItem);
  return button;
});

function goTo(index, { focus = false, syncHash = true } = {}) {
  if (index < 0 || index >= slides.length) return;
  page = index;
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== page;
    if (slideIndex === page) chapterButtons[slideIndex].setAttribute('aria-current', 'page');
    else chapterButtons[slideIndex].removeAttribute('aria-current');
  });
  previous.disabled = page === 0;
  next.disabled = page === slides.length - 1;
  document.querySelector('#page-count').textContent = String(page + 1).padStart(2, '0') + ' / ' + slides.length;
  document.querySelector('#progress').value = page + 1;
  label.textContent = slides[page].dataset.chapter;
  if (syncHash) history.replaceState(null, '', '#' + (page + 1));
  if (focus) slides[page].querySelector('h1').focus({ preventScroll: true });
  fitSlide();
}

contents.addEventListener('click', () => {
  focusBeforeToc = contents;
  toc.showModal();
  chapterButtons[page].focus();
});
toc.addEventListener('close', () => focusBeforeToc?.focus());
previous.addEventListener('click', () => goTo(page - 1, { focus: true }));
next.addEventListener('click', () => goTo(page + 1, { focus: true }));

function showNotice(message) {
  feedback.textContent = message;
  feedback.hidden = !message;
}

function selectDemoView() {
  if (!activeDemo || demo.hidden) return;
  const app = frame.contentDocument;
  const view = app?.querySelector('#viewRoot h1');
  if (!view) {
    showNotice('시연 화면을 열 수 없습니다. MVP 새 탭을 이용해 주세요.');
    return;
  }
  const { demo: viewName, role, section } = activeDemo.dataset;
  app.documentElement.dataset.demoView = viewName;
  app.documentElement.dataset.demoRun = String(demoRun);
  if (role === 'resident' && app.querySelector('#residentNav')?.hidden) {
    app.querySelector('#roleButton')?.click();
    app.querySelector('[data-action="set-role"][data-role="resident"]')?.click();
  }
  app.querySelector('.sidebar [data-view="' + viewName + '"]')?.click();
  if (section) app.getElementById(section)?.scrollIntoView({ block: 'nearest' });
  showNotice('');
}

frame.addEventListener('load', selectDemoView);

function openDemo(button) {
  activeDemo = button;
  demoRun++;
  const mvpUrl = new URL('../mvp/index.html', location.href);
  mvpUrl.searchParams.set('demo', button.dataset.demo);
  demoNewTab.href = mvpUrl.href;
  slideView.hidden = true;
  slideTools.hidden = true;
  movement.hidden = true;
  demo.hidden = false;
  demoTools.hidden = false;
  label.textContent = slides[page].dataset.chapter;
  frame.title = '온기 MVP · ' + label.textContent;
  closeDemo.focus();
  if (!frameRequested) {
    frameRequested = true;
    showNotice('온기 MVP를 여는 중입니다.');
    frame.src = '../mvp/index.html';
  } else if (frame.contentDocument?.querySelector('#viewRoot h1')) {
    selectDemoView();
  }
}

function returnToDeck({ focus = true } = {}) {
  demo.hidden = true;
  demoTools.hidden = true;
  slideView.hidden = false;
  slideTools.hidden = false;
  movement.hidden = false;
  label.textContent = slides[page].dataset.chapter;
  fitSlide();
  if (focus) activeDemo?.focus();
  activeDemo = null;
}
demoButtons.forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();
    history.replaceState(null, '', button.hash);
    openDemo(button);
  });
});
closeDemo.addEventListener('click', () => {
  history.replaceState(null, '', '#' + (page + 1));
  returnToDeck();
});

function readHash() {
  const hash = location.hash.slice(1);
  const launch = demoButtons.find(button => button.hash === location.hash);
  if (launch) {
    goTo(slides.indexOf(launch.closest('.slide')), { syncHash: false });
    openDemo(launch);
    return;
  }
  const index = Number(hash) - 1;
  if (!demo.hidden) returnToDeck({ focus: false });
  goTo(Number.isInteger(index) && index >= 0 && index < slides.length ? index : 0, { syncHash: false });
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await presentation.requestFullscreen();
  } catch {
    status.textContent = '이 브라우저에서 전체 화면을 시작할 수 없습니다.';
  }
}
fullscreen.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  fullscreen.setAttribute('aria-pressed', String(active));
  fullscreen.textContent = active ? '전체 화면 종료' : '전체 화면';
  fitSlide();
});

document.addEventListener('keydown', event => {
  if (toc.open || !demo.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    goTo(page + (event.key === 'ArrowRight' ? 1 : -1), { focus: true });
  }
});
const flowControls = [...document.querySelectorAll('[data-flow]')];
flowControls.forEach(button => {
  button.addEventListener('click', () => {
    const section = button.closest('.slide');
    const current = section.dataset.highlight;
    const selected = current === button.dataset.flow ? '' : button.dataset.flow;
    section.dataset.highlight = selected;
    flowControls.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.flow === selected)));
  });
});

window.addEventListener('hashchange', readHash);
readHash();
