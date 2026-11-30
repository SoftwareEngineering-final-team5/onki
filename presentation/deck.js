const chapters = [
  { kind: 'cover', label: '표지' },
  { kind: 'agenda', label: '전체 흐름' },
  {
    label: '가족과 연결',
    title: '가족이 볼 기록을 정한다',
    agenda: '초대와 공유 범위',
    stories: [
      {
        number: '01', title: '가족 초대와 공유 해제',
        lead: '가족 기억과 건강 기록의 열람 권한을 따로 설정한다.',
        steps: ['가족 초대', '수락 후 권한 선택', '보호자 화면 확인'],
        scope: '초대와 권한 변경은 이 브라우저에 저장된다. 초대 메일은 발송되지 않는다.',
        view: 'family', image: 'family', caption: '가족 공유 · 구성원별 권한',
        alt: '가족 기억과 건강 기록의 열람 권한을 따로 설정하는 가족 구성원 표'
      }
    ]
  },
  {
    label: '기억과 대화',
    title: '가족 이야기를 남기고 다시 찾는다',
    agenda: '기억 저장, 대화, 추억관',
    stories: [
      {
        number: '02', title: '가족 기억 저장과 질문',
        lead: '사진과 이야기를 함께 저장하고, 질문에 해당하는 기록을 연다.',
        steps: ['기억 저장과 공유 범위 선택', '온기에게 질문', '답변에서 원본 기록 열기'],
        scope: '사진은 브라우저에 저장된다. 검색은 제목·장소·이야기 등 텍스트를 사용한다.',
        view: 'memory', image: 'memory', caption: '가족 기억 · 기록과 공유 범위',
        alt: '가족 기억 검색창과 날짜, 장소, 공유 범위가 표시된 기록 목록'
      },
      {
        number: '03', title: '정서 대화와 추억 추천',
        lead: '어르신의 말에 응답하고, 볼 수 있는 가족 기억을 추천한다.',
        steps: ['“요즘 마음이 조금 외로워”', '온기의 답변 확인', '추천 기록 열기'],
        scope: '입력 문구에 맞는 기존 응답을 사용한다. 감정 인식은 목표 설계에 해당한다.',
        view: 'assistant', image: 'dialogue', caption: '온기와 대화 · 추천 기록',
        alt: '어르신이 외롭다고 말한 뒤 저장된 가족 기억을 추천하는 대화 화면'
      },
      {
        number: '04', title: '가족 추억관',
        lead: '공유된 이야기를 모아 기억 프로필로 살펴본다.',
        steps: ['추억관에서 공유 기록 확인', '기억 프로필 열기'],
        scope: '기억 프로필은 공유 기록 목록이다. 디지털 휴먼의 음성·영상 생성은 목표 설계에 해당한다.',
        view: 'remembrance', image: 'remembrance', caption: '추억관 · 공유된 기억',
        alt: '가족이 공유한 기록이 표시된 기억 프로필 대화상자'
      }
    ]
  },
  {
    label: '건강과 돌봄',
    title: '복약 확인이 없으면 다시 묻는다',
    agenda: '복약 확인과 보호자 알림',
    stories: [
      {
        number: '05', title: '건강 기록과 복약 확인',
        lead: '직접 입력한 건강 기록을 확인하고, 복용 여부를 기록한다.',
        steps: ['혈압·기록 시각 확인', '복용 확인', '가족 공유 여부 선택'],
        scope: '건강 값은 직접 입력한다. 웨어러블 데이터 가져오기는 목표 설계에 해당한다.',
        view: 'health', image: 'records', caption: '건강과 복약 · 혈압과 기록 내역',
        alt: '최근 혈압과 측정값, 기록 일시, 입력 방식이 표시된 건강 기록 표'
      },
      {
        number: '06', title: '복약 미확인 시 보호자 알림',
        lead: '재확인에도 응답이 없으면 동의 조건을 확인해 보호자 화면에 알린다.',
        steps: ['복약 확인 시간 경과', '입주민에게 재확인 요청', '무응답 시 사전 동의·수신자 확인', '보호자 화면에 표시'],
        reveal: true,
        scope: '시간 경과를 화면에서 재현한다. 응답하면 알림을 생략하고, 나중에 확인하면 보류한다. 직접 도움 요청도 저장할 수 있다.',
        view: 'health', image: 'health', caption: '건강과 복약 · 복약 안부 확인',
        alt: '복약 확인 및 재확인 요청이 있는 입주민 화면',
        resultImage: 'caregiver', resultCaption: '가족 공유 · 보호자에게 보이는 알림',
        resultAlt: '복약 여부를 확인해 달라는 문구와 도움 요청이 표시된 보호자 화면'
      }
    ]
  },
  {
    label: '병원과 가족 일정',
    title: '병원 갈 날과 가족이 오는 날',
    agenda: '병원 요청과 방문 일정',
    stories: [
      {
        number: '07', title: '병원 예약 요청',
        lead: '희망 병원과 일시를 입력하고 요청 내용을 확인한다.',
        steps: ['병원·진료·희망 일시 입력', '내용 확인', '요청 내역 저장'],
        scope: '요청은 브라우저에 저장된다. 병원으로 전송되지 않는다.',
        view: 'schedule', image: 'hospital', caption: '일정 · 예약 · 병원 요청 내역',
        alt: '다가오는 일정과 병원 예약 요청 내역이 표시된 일정 메뉴',
        followUp: { page: 6, story: 1, label: '이어서 이동 지원' }
      },
      {
        number: '08', title: '가족 방문 일정 확인',
        lead: '보호자가 공유한 일정을 입주민이 확인하고 등록 여부를 고른다.',
        steps: ['가족 방문 일정 공유', '입주민이 일정 확인', '등록 승인 또는 일정만 확인'],
        scope: '외부 캘린더와 연동하지 않는다. 승인 또는 등록 생략 이력을 저장한다.',
        view: 'schedule', image: 'visit', caption: '일정 · 예약 · 방문 일정 확인',
        alt: '일정만 확인과 등록 승인 옵션이 있는 가족 방문 일정 확인 대화상자'
      },
      {
        number: '09', title: '음성·텍스트로 일정 묻기',
        lead: '일정을 묻고, 변환된 문장이나 직접 입력한 질문을 보낸다.',
        steps: ['“가족 방문 일정 알려 줘”', '문장 확인 후 보내기', '일시 확인'],
        scope: '음성 입력은 브라우저 지원과 마이크 권한에 따라 달라진다. 글로 같은 질문을 보낼 수 있다.',
        view: 'assistant', image: 'voice', caption: '온기와 대화 · 일정 질문과 답변',
        alt: '가족 방문 일정에 대한 답변과 음성 입력 버튼이 있는 대화 화면'
      }
    ]
  },
  {
    label: '집과 단지 생활',
    title: '집 안 기기를 확인하고 이동을 요청한다',
    agenda: '가상 조명과 단지 서비스',
    stories: [
      {
        number: '10', title: '조명 제어와 가상 집 상태',
        lead: '거실 조명의 스위치를 바꾸면 가상 기기의 상태와 작동 수가 바뀐다.',
        steps: ['우리 집에서 거실 조명 선택', '전원 끄기', '가상 기기 상태 확인'],
        scope: '전원 변경은 가상 기기에만 반영된다. 실제 기기 제어와 동기화는 목표 설계에 해당한다.',
        view: 'smart-home', image: 'home', caption: '우리 집 · 전원과 가상 상태',
        alt: '거실 조명 등 가상 기기의 전원 스위치와 작동 중인 기기 수'
      },
      {
        number: '11', title: '단지 생활 서비스 요청',
        lead: '병원에 가는 날에 맞춰 단지 이동 지원을 요청한다.',
        steps: ['이동 지원 선택', '희망 날짜·시간 입력', '요청 내역 확인'],
        scope: '이동 지원, 식사 지원, 생활 도움의 요청을 저장할 수 있다. 업체 접수·배정·결제는 연동하지 않는다.',
        view: 'community', image: 'community', caption: '단지 생활 · 지원 항목',
        alt: '식사 지원, 생활 도움, 이동 지원을 선택하는 단지 생활 서비스 목록'
      }
    ]
  },
  { kind: 'implementation', label: '구현 흐름', title: '온기는 요청을 어떻게 처리하나?', agenda: '기억 검색, 외부 연동, 보안' },
  {
    label: '구독',
    title: '가족에게 필요한 구성을 고른다',
    agenda: '구독 비교와 검토',
    stories: [
      {
        number: '12', title: '구독 선택·변경·해지 검토',
        lead: '안심 기본, 가족 연결, 생활 케어의 구성을 비교한다.',
        steps: ['요금제 예시 비교', '선택 저장', '변경·해지 검토 상태 확인'],
        scope: '요금은 미정이며 결제를 지원하지 않는다. 가족 정보의 열람 권한은 가족 공유에서 관리한다.',
        view: 'subscription', image: 'plan', caption: '구독 관리 · 요금제와 검토 상태',
        alt: '가족 연결이 선택된 구독 현황과 요금제 예시 표'
      }
    ],
    closing: '온기는 가족의 기억을 다시 찾고, 정해 둔 조건에 따라 가족에게 안부를 알리는 플랫폼이다.'
  }
];

const mark = '<svg class="mark" aria-hidden="true"><use href="#onki-mark"></use></svg>';
const slides = document.getElementById('slides');
const slide = document.getElementById('slide');
const demo = document.getElementById('demo');
const frame = document.getElementById('mvp');
const feedback = document.getElementById('demo-feedback');
const fullscreen = document.getElementById('fullscreen');
const previous = document.getElementById('previous');
const next = document.getElementById('next');
const closeDemo = document.getElementById('return');
const demoPath = 'mvp/index.html';
let page = 0;
let story = 0;
let visibleSteps = 1;
let demoOpener = null;
let demoStory = null;
let frameReady = false;
let frameRequested = false;
let lastDemoStory = null;

function renderCover() {
  return `<div class="cover">
    ` + mark + `
    <h1 id="slide-title" tabindex="-1">온기</h1>
    <p lang="en">AI Companion Robot &amp; Platform</p>
  </div>`;
}

function renderAgenda() {
  const items = chapters.slice(2).map((chapter, index) => `
    <li><button class="agenda-link" type="button" data-page="${index + 2}">
      <strong>${chapter.label}</strong><span>${chapter.agenda}</span><span class="page-reference">${String(index + 3).padStart(2, '0')}</span>
    </button></li>`);
  return `<div class="agenda">
    <div class="agenda-intro">
      <h1 id="slide-title" tabindex="-1">어르신은 온기를<br>어떻게 이용할까?</h1>
      <p>복약 확인 요청에 답이 없으면, 온기는 언제 보호자에게 알려야 할까?</p>
    </div>
    <nav aria-label="발표 목차"><ol class="agenda-list">${items.join('')}</ol></nav>
  </div>`;
}

function renderImplementation(chapter) {
  return `<div class="slide-inner">
    <p class="chapter-name">${chapter.label}</p>
    <h1 id="slide-title" tabindex="-1">${chapter.title}</h1>
    <table class="implementation">
      <thead><tr><th scope="col">주제</th><th scope="col">현재 MVP</th><th scope="col">목표 설계</th></tr></thead>
      <tbody>
        <tr><th scope="row">기억 검색</th><td>역할과 공유 범위를 확인한 뒤 브라우저의 기록을 키워드로 찾고 원본 링크를 표시한다.</td><td>서버에서 접근 권한을 확인하고, RAG로 해당 기록을 찾아 답변과 출처를 제시한다.</td></tr>
        <tr><th scope="row">외부 일정 연동</th><td>입주민이 선택한 등록 승인 또는 등록 생략 상태를 저장한다.</td><td>입주민 승인 → Agent의 MCP 도구 호출 → 캘린더 API 요청 → 결과 확인</td></tr>
        <tr><th scope="row">개인정보와 보안</th><td>선택한 역할과 동의에 따라 웹에서 보이는 항목을 제한한다.</td><td>서버에서 로그인·세대·공유 권한을 검증하고, 데이터를 암호화하며 인증 토큰을 관리한다.</td></tr>
      </tbody>
    </table>
  </div>`;
}

function renderStory(chapter, item) {
  const choice = chapter.stories.length > 1
    ? `<ul class="story-options" aria-label="이 장의 시나리오">
      ${chapter.stories.map((option, index) => `<li><button type="button" class="story-option" data-story="${index}" aria-pressed="${index === story}">
        <span>${option.number}</span><strong>${option.title}</strong>
      </button></li>`).join('')}</ul>`
    : `<p class="story-single"><span>${item.number}</span><strong>${item.title}</strong></p>`;
  const resultVisible = item.reveal && visibleSteps === item.steps.length;
  const picture = resultVisible ? item.resultImage : item.image;
  const caption = resultVisible ? item.resultCaption : item.caption;
  const alt = resultVisible ? item.resultAlt : item.alt;
  const steps = item.reveal ? item.steps.slice(0, visibleSteps) : item.steps;
  return `<div class="slide-inner">
    <p class="chapter-name">${chapter.label}</p>
    <h1 id="slide-title" tabindex="-1">${chapter.title}</h1>
    <div class="story-spread">
      <div class="story-reading">
        ${choice}
        <p class="story-lead">${item.lead}</p>
        <ol class="story-steps" aria-label="진행 흐름" ${item.reveal ? 'aria-live="polite"' : ''}>
          ${steps.map(step => `<li>${step}</li>`).join('')}
        </ol>
        ${item.reveal ? `<div class="reveal-controls">
          <button class="slide-control text-action" type="button" id="reveal" data-reveal>${resultVisible ? '처음부터' : '다음 단계'}</button>
          <span aria-label="단계 진행">${visibleSteps} / ${item.steps.length}</span>
        </div>` : ''}
      </div>
      <div class="story-display">
        <figure>
          <div class="capture"><img src="assets/${picture}.webp" alt="${alt}"></div>
          <figcaption>${caption}</figcaption>
        </figure>
        <p class="scope">${item.scope}</p>
        <div class="story-actions">
          <button class="slide-control primary" id="open-demo" type="button" data-demo>MVP 시연</button>
          ${item.followUp ? `<button class="slide-control text-action" type="button" data-page="${item.followUp.page}" data-target-story="${item.followUp.story}">${item.followUp.label}</button>` : ''}
        </div>
      </div>
    </div>
    ${chapter.closing ? `<p class="closing">${chapter.closing}</p>` : ''}
  </div>`;
}

function render() {
  const chapter = chapters[page];
  const current = (page + 1).toString().padStart(2, '0');
  slide.className = 'slide slide-' + (chapter.kind || 'story');
  if (chapter.kind === 'cover') slide.innerHTML = renderCover();
  else if (chapter.kind === 'agenda') slide.innerHTML = renderAgenda();
  else if (chapter.kind === 'implementation') slide.innerHTML = renderImplementation(chapter);
  else slide.innerHTML = renderStory(chapter, chapter.stories[story]);
  previous.disabled = page === 0;
  next.disabled = page === chapters.length - 1;
  document.getElementById('page-count').textContent = current + ' / ' + String(chapters.length).padStart(2, '0');
  document.getElementById('progress').value = page + 1;
  document.getElementById('chapter-label').textContent = chapter.label;
}

function goTo(newPage, targetStory) {
  if (newPage < 0 || newPage >= chapters.length || (newPage === page && targetStory === undefined)) return;
  page = newPage;
  story = targetStory ?? 0;
  visibleSteps = 1;
  render();
  document.getElementById('slide-title').focus();
}

function showDemoNotice(message) {
  feedback.textContent = message;
  feedback.hidden = !message;
}

function navigateDemo() {
  if (!demoStory || lastDemoStory === demoStory.number) return;
  const appDocument = frame.contentDocument;
  if (!appDocument?.querySelector('#viewRoot h1')) {
    showDemoNotice('시연 화면에 접근할 수 없습니다. 새 탭에서 열거나 로컬 서버로 실행해 주세요.');
    return;
  }
  const selector = `.sidebar [data-view="${demoStory.view}"]`;
  let entry = appDocument.querySelector(selector);
  if (appDocument.querySelector('#residentNav')?.hidden) {
    appDocument.getElementById('roleButton').click();
    appDocument.querySelector('[data-action="set-role"][data-role="resident"]')?.click();
    entry = appDocument.querySelector(selector);
  }
  entry?.click();
  if (!entry || entry.getAttribute('aria-current') !== 'page') {
    showDemoNotice('시연 화면의 왼쪽 메뉴에서 해당 기능을 열어 주세요.');
    return;
  }
  showDemoNotice('');
  lastDemoStory = demoStory.number;
}

frame.addEventListener('load', () => {
  if (!frameRequested) return;
  frameReady = true;
  navigateDemo();
});

function openDemo(button) {
  demoOpener = button;
  demoStory = chapters[page].stories[story];
  slides.hidden = true;
  demo.hidden = false;
  document.getElementById('slide-tools').hidden = true;
  document.getElementById('demo-tools').hidden = false;
  document.getElementById('movement').hidden = true;
  document.getElementById('chapter-label').textContent = demoStory.title;
  closeDemo.focus();
  if (!frameRequested) {
    frameRequested = true;
    showDemoNotice('온기 MVP를 여는 중입니다.');
    frame.src = demoPath;
  } else if (frameReady) {
    navigateDemo();
  }
}

closeDemo.addEventListener('click', () => {
  demo.hidden = true;
  slides.hidden = false;
  document.getElementById('slide-tools').hidden = false;
  document.getElementById('demo-tools').hidden = true;
  document.getElementById('movement').hidden = false;
  document.getElementById('chapter-label').textContent = chapters[page].label;
  demoOpener?.focus({preventScroll: true});
});

slide.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { dataset } = button;
  if (dataset.page !== undefined) {
    goTo(Number(dataset.page), dataset.targetStory === undefined ? undefined : Number(dataset.targetStory));
  } else if (dataset.story !== undefined) {
    const selected = Number(dataset.story);
    if (selected === story) return;
    story = selected;
    visibleSteps = 1;
    render();
    slide.querySelector(`[data-story="${story}"]`).focus();
  } else if (dataset.reveal !== undefined) {
    const steps = chapters[page].stories[story].steps.length;
    visibleSteps = visibleSteps === steps ? 1 : visibleSteps + 1;
    render();
    document.getElementById('reveal').focus();
  } else if (dataset.demo !== undefined) {
    openDemo(button);
  }
});

previous.addEventListener('click', () => goTo(page - 1));
next.addEventListener('click', () => goTo(page + 1));
document.getElementById('contents').addEventListener('click', () => goTo(1));

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.getElementById('presentation').requestFullscreen();
  } catch {
    document.getElementById('status').textContent = '이 브라우저에서 전체 화면을 시작할 수 없습니다.';
  }
}
fullscreen.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  fullscreen.setAttribute('aria-pressed', String(active));
  fullscreen.textContent = active ? '전체 화면 종료' : '전체 화면';
});

document.addEventListener('keydown', event => {
  if (!demo.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest('input, textarea, select, [contenteditable]')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    goTo(page + (event.key === 'ArrowRight' ? 1 : -1));
  } else if (event.key === 'f' || event.key === 'F') {
    event.preventDefault();
    toggleFullscreen();
  }
});

render();
