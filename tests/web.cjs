const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const url = process.argv[2] || 'http://127.0.0.1:49321/';
const output = process.argv[3] || path.join(__dirname, '..', '.local', 'web-check');
const storeKey = 'ongi-family-care-v1';
const photo = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNY4WkMAALBASUGQBPDAAAAAElFTkSuQmCC', 'base64');
const screens = ['home','health','schedule','family','assistant','memory','remembrance','smart-home','community','subscription','settings'];
const passed = [];

async function main() {
  await fs.mkdir(output, { recursive:true });
  const browser = await chromium.launch({ executablePath:process.env.ONKI_CHROMIUM_PATH || undefined, headless:true });
  const context = await browser.newContext({
    viewport:{width:1440,height:900}, deviceScaleFactor:1, locale:'ko-KR', timezoneId:'Asia/Seoul',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const action = (name, root = page) => root.locator(`[data-action="${name}"]`);
  const view = async name => {
    await page.locator(`.sidebar [data-view="${name}"]`).click();
    await page.locator(`.sidebar [data-view="${name}"][aria-current="page"]`).waitFor();
  };
  const role = async (kind, member = '') => {
    await page.locator('#roleButton').click();
    await page.locator(`[data-action="set-role"][data-role="${kind}"]${member ? '[data-id="'+member+'"]' : ''}`).click();
    await page.locator('#roleLabel').getByText(kind === 'resident' ? '입주민 화면' : '보호자 화면', {exact:true}).waitFor();
  };
  const dialog = () => page.getByRole('dialog');
  const found = async (root, query) => root.getByText(query).first().waitFor({state:'visible'});
  const missing = async (root, query) => assert.equal(await root.getByText(query).count(), 0);
  const snapshot = async name => {
    await page.locator('#toast').waitFor({state:'hidden',timeout:5000});
    await page.evaluate(async () => {
      window.scrollTo(0,0);
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    await page.screenshot({path:path.join(output,name + '.png'),animations:'disabled',scale:'css'});
  };
  const chat = async question => {
    const form = page.locator('#assistantForm');
    await form.locator('[name="message"]').fill(question);
    await form.getByRole('button',{name:'보내기',exact:true}).click();
    await found(page.locator('#chatHistory'),question);
  };
  const scenario = async (label, run) => {
    try {
      await run();
      passed.push(label);
      console.log('PASS',label);
    } catch(error) {
      await snapshot('failed-' + label.slice(0,2));
      throw new Error(label + ' failed', {cause:error});
    }
  };
  try {
    assert.equal((await page.goto(url,{waitUntil:'load'})).status(),200);
    await scenario('01 가족 기억 저장·검색·대화 연결', async () => {
      await view('memory');
      await action('open-memory').click();
      await dialog().locator('[name="title"]').fill('수원 능소화 산책');
      await dialog().locator('[name="place"]').fill('수원화성');
      await dialog().locator('[name="text"]').fill('수원화성 성곽길에서 가족과 능소화를 같이 봤어요.');
      await dialog().locator('[name="share"]').selectOption('가족과 공유');
      await dialog().locator('[name="photo"]').setInputFiles({name:'sample.png', mimeType:'image/png', buffer:photo});
      await dialog().getByRole('button',{name:'저장'}).click();
      await found(page.locator('#memorySearchResult'),'수원 능소화 산책');
      const search = page.locator('#memorySearch');
      await search.locator('input').fill('능소화');
      await search.getByRole('button',{name:'검색'}).click();
      await found(page.locator('#memoryCount'),'1개의 기억');
      await action('open-memory-detail').click();
      await dialog().locator('img.memory-photo').waitFor();
      assert.equal(await dialog().locator('img').evaluate(img=>img.naturalWidth),1);
      await page.keyboard.press('Escape');
      await search.locator('input').fill('존재하지않는제목');
      await search.getByRole('button',{name:'검색'}).click();
      await found(page.locator('#memorySearchResult'),'검색 결과가 없습니다.');
      await view('assistant');
      await chat('능소화 기억 찾아줘');
      await found(page.locator('#chatHistory'),/수원화성 성곽길/);
      await page.getByRole('button',{name:'수원 능소화 산책 열기'}).waitFor();
    });
    await scenario('02 정서 대화와 공유 추억 열기', async () => {
      await page.locator('[data-fill="요즘 마음이 조금 외로워"]').click();
      assert.equal(await page.locator('#assistantForm input').inputValue(),'요즘 마음이 조금 외로워');
      await chat('요즘 마음이 조금 외로워');
      const reply = page.locator('.chat-entry').last();
      await found(reply,/가족과 함께한 사진이나 이야기를 같이 볼까요/);
      await reply.getByRole('button',{name:/열기/}).click();
      await found(dialog(),/수원화성 성곽길/);
      await page.keyboard.press('Escape');
      await snapshot('assistant-conversation');
    });
    await scenario('03 건강 기록 추가와 복용 확인', async () => {
      await view('health');
      await action('open-health').click();
      assert.equal(await page.evaluate(()=>document.activeElement.name),'kind');
      await dialog().locator('[name="value"]').fill('126 / 77');
      await dialog().locator('[name="unit"]').fill('mmHg');
      await dialog().getByRole('button',{name:'저장'}).click();
      await found(page.locator('table'),'126 / 77 mmHg');
      await action('open-med').click();
      await dialog().locator('[name="name"]').fill('아침 약');
      await dialog().getByRole('button',{name:'저장'}).click();
      const row = page.locator('#medications li').filter({hasText:'아침 약'});
      await action('toggle-med',row).click();
      await found(row,'확인 완료');
      assert.equal(await action('toggle-med',row).getAttribute('aria-pressed'),'true');
      await action('toggle-med',row).click();
      await found(row,'확인 대기');
    });
    await scenario('04 병원 예약 검토·취소·저장', async () => {
      await view('assistant');
      await chat('병원 예약 부탁해');
      await action('open-appointment',page.locator('#chatHistory')).last().click();
      const prepare = async () => {
        await dialog().locator('[name="place"]').fill('동네 의원');
        await dialog().locator('[name="title"]').fill('정기 진료');
        await dialog().locator('[name="date"]').fill('2026-12-08');
        await dialog().locator('[name="time"]').fill('10:30');
        await dialog().getByRole('button',{name:'내용 확인'}).click();
        await found(dialog(),/동네 의원 · 정기 진료/);
      };
      await prepare();
      await dialog().getByRole('button',{name:'취소'}).click();
      await view('schedule');
      await missing(page.locator('#viewRoot'),'정기 진료');
      await action('open-appointment').click();
      await prepare();
      await dialog().getByRole('button',{name:'요청 저장'}).click();
      await found(page.locator('#viewRoot'),/요청 저장됨 · 병원 미전송/);
    });
    await scenario('05 방문 일정 공유와 승인·등록 생략', async () => {
      await role('family','f1');
      await view('schedule');
      await action('open-visit').click();
      await dialog().locator('[name="title"]').fill('주말 가족 방문');
      await dialog().getByRole('button',{name:'일정 공유'}).click();
      await found(page.locator('#viewRoot'),'주말 가족 방문');
      assert.equal(await action('approve-visit').count(),0);
      await role('resident');
      await view('schedule');
      const row = page.locator('.event-row').filter({hasText:'주말 가족 방문'});
      await action('approve-visit',row).click();
      await snapshot('schedule-approval');
      await dialog().getByRole('button',{name:'등록 승인'}).click();
      await found(row,'캘린더 등록 승인 · 모의 처리');
      await action('approve-visit').click();
      await dialog().getByRole('button',{name:'일정만 확인'}).click();
      await found(page.locator('#viewRoot'),'일정 확인 · 캘린더 등록 생략');
    });
    await scenario('06 복약 재확인·사전 동의·보호자 알림·도움 요청', async () => {
      await view('health');
      await action('care-start').click();
      await action('care-advance').click();
      await found(page.locator('#care-check'),/보호자 알림 미표시 · 조건 미충족/);
      await action('open-care-consent').click();
      await dialog().locator('[name="memberId"]').selectOption('f1');
      await dialog().locator('[name="minutes"]').selectOption('15');
      await dialog().locator('[name="allow"]').check();
      await dialog().getByRole('button',{name:'저장'}).click();
      await action('care-start').click();
      await action('care-defer').click();
      await found(page.locator('#care-check'),/보호자 알림 보류/);
      await action('care-advance').click();
      await found(page.locator('#care-check'),/복약 재확인 요청/);
      await action('care-advance').click();
      await found(page.locator('#care-check'),/보호자 화면에 알림 표시/);
      await snapshot('health-notified');
      await view('family');
      await action('open-help').click();
      await dialog().locator('[name="note"]').fill('저녁에 연락 부탁해요.');
      await dialog().getByRole('button',{name:'요청 저장'}).click();
      await role('family','f1');
      await found(page.locator('#viewRoot'),'확인 요청 1건');
      await view('family');
      await found(page.locator('#family-alerts'),/아직 복약 확인을 받지 못했습니다/);
      await found(page.locator('#family-alerts'),'저녁에 연락 부탁해요.');
      await snapshot('family-caregiver-alert');
      await role('resident');
    });
    await scenario('07 가상 기기 제어와 집 상태 반영', async () => {
      await view('smart-home');
      const control = action('toggle-device').first();
      assert.equal(await control.isChecked(),true);
      await control.uncheck();
      await found(page.getByRole('row').filter({hasText:'거실 조명'}),'꺼짐');
      await found(page.locator('#viewRoot'),/1개 기기 작동 중/);
      await page.reload();
      await view('smart-home');
      assert.equal(await control.isChecked(),false);
    });
    await scenario('08 추억관·기억 프로필·음성 사용 검토', async () => {
      await view('remembrance');
      await missing(page.locator('#viewRoot'),'내가 좋아하는 된장국');
      await action('open-digital-human').click();
      await found(dialog(),'수원 능소화 산책');
      await missing(dialog(),'내가 좋아하는 된장국');
      await page.keyboard.press('Escape');
      await action('memorial-consent').check();
      await page.reload();
      await view('remembrance');
      assert.equal(await action('memorial-consent').isChecked(),true);
    });
    await scenario('09 가족 초대·권한 적용·공유 해제', async () => {
      await view('family');
      await action('open-invite').click();
      await dialog().locator('[name="name"]').fill('보호자 테스트');
      await dialog().locator('[name="email"]').fill('care-test@example.com');
      await dialog().locator('[name="health"]').check();
      await dialog().getByRole('button',{name:'초대 저장'}).click();
      const member = page.getByRole('row').filter({hasText:'care-test@example.com'});
      await found(member,'초대 대기');
      const id = await action('accept-invite',member).getAttribute('data-id');
      await role('family',id);
      await view('memory');
      await found(page.locator('#viewRoot'),'열람 가능한 기억이 없습니다.');
      await role('resident');
      await view('family');
      await action('accept-invite',member).click();
      await found(member,'연결됨');
      await role('family',id);
      await view('memory');
      await found(page.locator('#viewRoot'),'수원 능소화 산책');
      await missing(page.locator('#viewRoot'),'내가 좋아하는 된장국');
      await view('health');
      await found(page.locator('#viewRoot'),'열람 가능한 건강 기록이 없습니다.');
      await view('family');
      await missing(page.locator('#family-alerts'),'저녁에 연락 부탁해요.');
      await role('resident');
      await view('family');
      await action('health-share').check();
      await role('family',id);
      await view('health');
      await found(page.locator('table'),'126 / 77 mmHg');
      await role('resident');
      await view('family');
      await action('revoke-member',member).click();
      await found(member,'공유 해제됨');
      await role('family',id);
      await view('memory');
      await found(page.locator('#viewRoot'),'열람 가능한 기억이 없습니다.');
      await role('resident');
    });
    await scenario('10 단지 생활 서비스 요청 확인·저장', async () => {
      await view('community');
      await page.getByRole('button',{name:'이동 지원 요청'}).click();
      await dialog().locator('[name="note"]').fill('오전에 단지 입구에서 도움 부탁해요.');
      await dialog().getByRole('button',{name:'내용 확인'}).click();
      await found(dialog(),'오전에 단지 입구에서 도움 부탁해요.');
      await dialog().getByRole('button',{name:'요청 저장'}).click();
      await found(page.locator('#viewRoot'),/요청 저장됨 · 업체 미접수/);
    });
    await scenario('11 구독 구성과 변경·해지 검토 상태', async () => {
      await view('subscription');
      assert.equal(await page.getByRole('button',{name:'변경 검토'}).isEnabled(),false);
      await page.getByRole('button',{name:'가족 연결 선택'}).click();
      await dialog().getByRole('button',{name:'선택'}).click();
      await found(page.locator('#viewRoot'),'선택 저장됨');
      await page.getByRole('button',{name:'변경 검토'}).click();
      await found(page.locator('#viewRoot'),'변경 검토 중');
      await page.getByRole('button',{name:'해지 검토'}).click();
      await found(page.locator('#viewRoot'),'해지 검토 중');
      await page.reload();
      await view('subscription');
      await found(page.locator('#viewRoot'),'해지 검토 중');
      await snapshot('subscription-selected');
    });
    await scenario('12 음성 입력 결과·실패 안내·텍스트 대체', async () => {
      const audio = await browser.newPage();
      try {
        audio.setDefaultTimeout(5000);
        await audio.addInitScript(() => {
          window.SpeechRecognition = class {
            start() {
              this.onresult({results:[[{transcript:'오늘 일정 알려 줘'}]]});
              this.onend();
            }
          };
        });
        await audio.goto(url);
        await audio.locator('.sidebar [data-view="assistant"]').click();
        await audio.getByRole('button',{name:'음성 입력'}).click();
        assert.equal(await audio.locator('#assistantForm input').inputValue(),'오늘 일정 알려 줘');
        await audio.getByRole('button',{name:'보내기'}).click();
        await found(audio.locator('#chatHistory'),/혈압 기록/);
      } finally {
        await audio.close();
      }
      const fallback = await browser.newPage();
      try {
        fallback.setDefaultTimeout(5000);
        await fallback.addInitScript(() => {
          delete window.SpeechRecognition;
          delete window.webkitSpeechRecognition;
        });
        await fallback.goto(url);
        await fallback.locator('.sidebar [data-view="assistant"]').click();
        await fallback.getByRole('button',{name:'음성 입력'}).click();
        await found(fallback.locator('#toast'),/메시지를 직접 입력해 주세요/);
        await fallback.locator('#assistantForm input').fill('오늘 일정 알려 줘');
        await fallback.getByRole('button',{name:'보내기'}).click();
        await found(fallback.locator('#chatHistory'),/혈압 기록/);
      } finally {
        await fallback.close();
      }
    });
    await view('family');
    await action('open-invite').click();
    assert.ok(await dialog().isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'open-invite');
    const stored = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storeKey);
    assert.equal(stored.plan,'family');
    assert.equal(stored.consents.healthShare,true);
    assert.equal(stored.memories[0].title,'수원 능소화 산책');

    for (const preview of [
      {name:'1280×800', width:1280, height:800},
      {name:'125% at 1280×800', width:1024, height:640},
    ]) {
      await page.setViewportSize({width:preview.width,height:preview.height});
      for (const screen of screens) {
        await view(screen);
        const widths = await page.evaluate(()=>[document.documentElement.scrollWidth, innerWidth]);
        assert.equal(widths[0],widths[1],preview.name + ' ' + screen);
      }
      console.log('PASS desktop layout',preview.name);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS keyboard Escape restores focus; persisted data; no uncaught page errors.');
    console.log('SUMMARY',passed.length + '/12 scenarios');
  } finally {
    await context.close();
    await browser.close();
  }
}
main().catch(error=>{ console.error(error); process.exitCode=1; });
