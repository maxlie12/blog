import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium, webkit } from 'playwright';

const port = 3400 + (process.pid % 1000);
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  env: process.env,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
for (const s of [server.stdout, server.stderr]) s.on('data', data => {serverOutput += data.toString();});
let browser;
async function waitForServer() {
  const start = Date.now();
  while (Date.now() - start < 90000) {
    if (server.exitCode !== null) throw Error('Next server exited: ' + serverOutput.slice(-1800));
    try {
      const response = await fetch(base + '/learning/level-en-a2-writing');
      if (response.status === 200) return;
    } catch { /* Retry until boot and migrations settle. */ }
    await new Promise(resolve => setTimeout(resolve, 800));
  }
  throw Error('Next server did not serve lesson route: ' + serverOutput.slice(-1800));
}
async function study(browser, width, lessonId) {
  // A fresh context prevents production/private profile writes and avoids cross-test contamination.
  const context = await browser.newContext({viewport: {width,height: 844},isMobile: true,hasTouch: true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const route = base + '/learning/' + lessonId;
  const synthetic = 'QA synthetic ' + lessonId + ': I would change the meeting to Sunday because I am busy.';
  try {
    const response = await page.goto(route, {waitUntil: 'domcontentloaded'});
    assert.equal(response?.status(),200,'Lesson page must load');
    const textBox = page.locator('#' + lessonId + '-response');
    await textBox.waitFor({state:'visible',timeout:20000});
    const saveDraft = page.getByRole('button', { name: 'Lưu nháp · học sau' });
    // WebKit can render SSR markup before hydration; do not mistake pre-hydration typing for a saved draft.
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await textBox.fill('');
      await textBox.fill(synthetic);
      if (await saveDraft.isEnabled()) break;
      await page.waitForTimeout(300);
    }
    assert.ok(await saveDraft.isEnabled(), 'The draft button must become enabled after typing');
    await saveDraft.click();
    await page.getByText('Đã lưu nháp trên thiết bị, chưa ghi Done.',{exact:false}).waitFor({timeout:10000});

    await page.goto(base + '/learning',{waitUntil:'domcontentloaded'});
    await page.goto(route,{waitUntil:'domcontentloaded'});
    await textBox.waitFor({state:'visible',timeout:20000});
    await page.waitForFunction(
      ({ selector, expected }) => document.querySelector(selector)?.value === expected,
      { selector: '#' + lessonId + '-response', expected: synthetic },
      { timeout: 12000 },
    );
    assert.equal(await textBox.inputValue(), synthetic, 'Draft must persist after navigating and reloading');
    const saved = await page.locator('p[role="status"]').allTextContents();
    assert.ok(saved.some(x=>x.includes('khôi phục bài đang dở')),'Must clearly say draft is restored, not Done');

    const overflow = await page.evaluate(()=>document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow<=2,`Horizontal overflow ${overflow}px at ${width}px`);
    const save = page.getByRole('button',{name:'Lưu nháp · học sau'});
    assert.ok((await save.boundingBox())?.height >= 44,'Save must have 44px touch target');

    await page.getByRole('button',{name:'Hoàn thành bài · lưu Done'}).click();
    await page.getByText('ĐÃ GHI DONE · CHƯA TỰ CHẤM NĂNG LỰC').waitFor({timeout:10000});
    await page.getByRole('button',{name:'Đã tự nhớ lại · mở phần đối chiếu'}).click();
    await page.getByRole('button',{name:'Nhớ và dùng lại được'}).click();
    await page.getByText(/Lần tự kiểm tra/).waitFor({ timeout: 10000 });

    await page.reload({waitUntil:'domcontentloaded'});
    await textBox.waitFor({state:'visible',timeout:20000});
    await page.waitForFunction(
      ({ selector, expected }) => document.querySelector(selector)?.value === expected,
      { selector: '#' + lessonId + '-response', expected: synthetic },
      { timeout: 12000 },
    );
    assert.equal(await textBox.inputValue(), synthetic, 'Completed answer must remain on this device');
    await page.getByText('ĐÃ GHI DONE · CHƯA TỰ CHẤM NĂNG LỰC').waitFor();
    await page.getByText(/Lần tự kiểm tra/).waitFor();
    assert.deepEqual(errors,[],'No client JS errors');
    console.log(`PASS ${lessonId} at ${width}px: save/resume/Done/recall/reload; no overflow`);
  } finally {
    await context.close();
  }
}
async function assessmentEvidence(browser, engine) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    const response = await page.goto(base + '/learning/listening/e1-coffee-shop', { waitUntil: 'domcontentloaded' });
    assert.equal(response?.status(), 200);
    await page.locator('.ll-steps button').last().click();
    const table = page.locator('.ll-results');
    await table.waitFor({ state: 'visible' });
    assert.equal(await table.locator('tbody tr').count(), 4);
    const rendered = await table.innerText();
    for (const source of ['Máy chấm đáp án', 'Chính tả máy chấm + tự kiểm tra', 'Người học tự chấm']) {
      assert.ok(rendered.includes(source), engine + ' missing evidence source: ' + source);
    }
    assert.ok(rendered.includes('Chưa có điểm'), 'No score must not masquerade as graded');
    await page.getByText('Điều kiện Done:', { exact: false }).waitFor();
    await page.locator('.ll-steps button').nth(3).click();
    const essay = page.locator('#ll-essay');
    await essay.waitFor({state:'visible'});
    await essay.fill('I want coffee');
    const rubricButton = page.getByRole('button', {name: 'Xem rubric & gợi ý sửa'});
    await rubricButton.waitFor({state:'visible'});
    await rubricButton.click();
    const rubric = page.getByRole('region', {name: 'Rubric bản nháp'});
    await rubric.waitFor({state:'visible'});
    await rubric.getByText(/Sửa một điểm trước:/).waitFor();
    assert.match(await rubric.innerText(), /Cần sửa — Độ dài theo đề/);
    await rubric.getByRole('button',{name:'Sửa bài và thử lại'}).click();
    await essay.fill("Can I have a medium coffee, please? I'd also like a muffin to go.");
    await rubric.getByText(/Đạt mục tiêu — Độ dài theo đề/).waitFor();
    await rubric.getByText(/Đạt mục tiêu — Từ vựng trong bài/).waitFor();
    assert.match(await rubric.innerText(), /Tự kiểm tra — Đúng đề và ngữ pháp/);
    assert.equal(await page.evaluate(() => localStorage.getItem('ll-essay')), null, 'Do not persist private essay');
    await page.locator('.ll-steps button').nth(4).click();
    const speaking = page.locator('.ll-speak').first();
    await speaking.waitFor({ state: 'visible' });
    await speaking.getByRole('button', { name: 'Xem gợi ý luyện lại' }).click();
    const guide = speaking.getByRole('region', { name: 'Gợi ý luyện nói câu 1' });
    await guide.getByText(/Cần làm tiếp:/).waitFor();
    assert.match(await guide.innerText(), /Nghe câu mẫu một lần/);
    assert.match(await guide.innerText(), /không tự thay đổi điểm đã lưu/);
    await guide.getByRole('button', { name: 'Luyện lại câu này' }).click();
    await speaking.getByText('Lần luyện 2.', { exact: false }).waitFor();
    await speaking.getByRole('button', { name: 'Ẩn gợi ý luyện lại' }).click();
    console.log('PASS ' + engine + ' 390px: honest speaking guidance, local-only retry and no auto-grade');
    console.log('PASS ' + engine + ' 390px: observable writing rubric, actionable retry and no invented grammar grade');
  } finally {
    await context.close();
  }
}
async function progressReview(browser, engine) {
  const context = await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true});
  try {
    const localDay = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const p = Object.fromEntries(localDay.map(x=>[x.type,x.value]));
    const today = p.year+'-'+p.month+'-'+p.day;
    const offset = n => {
      const [y,m,d]=today.split('-').map(Number);
      return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);
    };
    const time = new Date().toISOString();
    const rows = [
      {id:'lesson:progress-smoke-en-new',lessonId:'progress-smoke-en-new',language:'en',skill:'listening',minutes:5,date:today,completedAt:time},
      {id:'review:1:progress-smoke-en-new',lessonId:'progress-smoke-en-new',language:'en',skill:'listening',minutes:3,date:today,completedAt:time},
      {id:'lesson:progress-smoke-en-old',lessonId:'progress-smoke-en-old',language:'en',skill:'speaking',minutes:5,date:offset(-10),completedAt:time},
      {id:'lesson:progress-smoke-zh',lessonId:'progress-smoke-zh',language:'zh',skill:'writing',minutes:5,date:offset(-1),completedAt:time},
    ];
    await context.addInitScript((events)=>{
      localStorage.setItem('learning-profile:luan:learning-completions-v1',JSON.stringify({version:1,completions:events}));
      localStorage.setItem('learning-active-profile-v1','luan');
    },rows);
    const page = await context.newPage();
    const response = await page.goto(base+'/learning',{waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200);
    await page.getByRole('heading',{name:'Tổng kết 7/28 ngày theo kỹ năng'}).waitFor();
    const en = page.locator('[data-language="en"]');
    const zh = page.locator('[data-language="zh"]');
    await page.getByRole('button',{name:'7 ngày'}).click();
    assert.match(await en.innerText(),/1 lượt Done · 1 lượt ôn/);
    assert.match(await zh.innerText(),/1 lượt Done · 0 lượt ôn/);
    await page.getByRole('button',{name:'28 ngày'}).click();
    assert.match(await en.innerText(),/2 lượt Done · 1 lượt ôn/);
    assert.match(await zh.innerText(),/1 lượt Done · 0 lượt ôn/);
    assert.ok((await page.getByRole('button',{name:'28 ngày'}).boundingBox())?.height>=44);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)<=2,'Progress UI overflow on 320px');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.getByRole('heading',{name:'Tổng kết 7/28 ngày theo kỹ năng'}).waitFor();
    await page.getByRole('button',{name:'28 ngày'}).click();
    assert.match(await en.innerText(),/2 lượt Done · 1 lượt ôn/);
    assert.match(await page.locator('[class*="periodReview"]').innerText(),/không suy ra điểm năng lực/);
    console.log('PASS '+engine+' 320px: seven/28-day Done and review separation, languages, reload and overflow');
  } finally { await context.close(); }
}
async function dailyListeningFlow(browser, engine) {
  // LEARN-019: English daily is a Phòng nghe lesson; the old start card is Chinese-only; accent choice persists.
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try {
    const page = await context.newPage();
    assert.equal((await page.goto(base+'/learning',{waitUntil:'domcontentloaded'}))?.status(),200);
    assert.equal(await page.getByRole('heading',{name:'Tiếp tục từ việc quan trọng nhất'}).count(),0,'old English start card is gone');
    const daily = page.getByRole('link',{name:/Học bài (hôm nay|mới nhất)/});
    await daily.waitFor({timeout:15000});
    assert.ok((await daily.boundingBox())?.height>=44);
    await daily.click();
    await page.waitForURL(/\/learning\/listening\/d-\d{4}-\d{2}-\d{2}$/);
    await page.getByRole('navigation',{name:'Các bước của bài'}).waitFor();
    const british = page.getByRole('radio',{name:'Anh-Anh'});
    if (await british.count()) {
      await british.click();
      assert.equal(await page.evaluate(()=>localStorage.getItem('english-voice-accent-v1')),'en-GB');
      await page.reload({waitUntil:'domcontentloaded'});
      await page.getByRole('radio',{name:'Anh-Anh',checked:true}).waitFor();
    } else console.log('INFO '+engine+': no speech synthesis, accent picker hidden');
    assert.equal((await page.goto(base+'/learning/listening',{waitUntil:'domcontentloaded'}))?.status(),200);
    await page.getByRole('heading',{name:'Bài mới mỗi ngày'}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)<=2,'Daily list overflow on 390px');
    console.log('PASS '+engine+' 390px: daily Phòng nghe lesson opens from /learning; accent choice persists');
  } finally { await context.close(); }
}
async function studyBriefFlow(browser, engine) {
  // LEARN-018: daily ChatGPT brief carries yesterday's plan; a pasted plan persists across reload.
  const context = await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true});
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
    const today = parts.year+'-'+parts.month+'-'+parts.day;
    const [y,m,d] = today.split('-').map(Number);
    const yesterday = new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);
    await context.addInitScript((day)=>{
      if (localStorage.getItem('learning-active-profile-v1')) return;
      localStorage.setItem('learning-active-profile-v1','luan');
      localStorage.setItem('learning-profile:luan:chatgpt-plan-v1',JSON.stringify([{date:day,text:'QA synthetic plan: listening lesson 2'}]));
    },yesterday);
    const page = await context.newPage();
    const response = await page.goto(base+'/learning',{waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200);
    await page.getByRole('heading',{name:'Kế hoạch mỗi ngày với ChatGPT'}).waitFor();
    await page.getByText('Xem trước nội dung sẽ sao chép').click();
    await page.waitForFunction(()=>document.querySelector('#sb-preview-text')?.value.startsWith('PHIẾU HỌC'),null,{timeout:15000});
    const preview = await page.locator('#sb-preview-text').inputValue();
    assert.match(preview,new RegExp('PHIẾU HỌC TIẾNG ANH — '+today));
    assert.ok(preview.includes('KẾ HOẠCH LẦN TRƯỚC (bạn giao ngày '+yesterday+'):\nQA synthetic plan: listening lesson 2'),'brief carries yesterday plan');
    await page.getByLabel('Kế hoạch ChatGPT giao hôm nay').fill('QA synthetic plan for today');
    await page.getByRole('button',{name:'Lưu kế hoạch hôm nay'}).click();
    await page.getByRole('region',{name:'Kế hoạch hôm nay từ ChatGPT'}).waitFor();
    await page.reload({waitUntil:'domcontentloaded'});
    assert.match(await page.getByRole('region',{name:'Kế hoạch hôm nay từ ChatGPT'}).innerText(),/QA synthetic plan for today/);
    assert.ok((await page.getByRole('button',{name:'Sao chép phiếu hôm nay'}).boundingBox())?.height>=44);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)<=2,'Study brief overflow on 320px');
    console.log('PASS '+engine+' 320px: ChatGPT brief carries previous plan; pasted plan persists after reload');
  } finally { await context.close(); }
}
async function catCursorFlow(browser) {
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    assert.equal((await page.goto(base+'/learning'))?.status(),200);
    const cat=page.locator('canvas.max-cat-cursor'),setting=page.locator('.pixel-cursor-settings select');
    await cat.waitFor({state:'attached'});await page.locator('.retro-brand').hover();await cat.waitFor({state:'visible'});
    assert.equal(await cat.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
    await page.waitForFunction(()=>document.querySelector('.max-cat-cursor')?.dataset.state==='sit');
    await setting.selectOption('role');await cat.waitFor({state:'detached'});
    await page.locator('.retro-brand').hover();
    await page.locator('.pixel-character-cursor').waitFor({state:'visible'});
    await setting.selectOption('off');await page.reload();
    await page.waitForFunction(()=>document.querySelector('.pixel-cursor-settings select')?.value==='off');
    assert.equal(await cat.count(),0);
    await setting.selectOption('cat');await cat.waitFor({state:'attached'});await page.locator('.retro-brand').hover();await cat.waitFor({state:'visible'});
    await page.getByRole('button',{name:'Focus · tập trung'}).click();await cat.waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('PASS desktop cat: animation, RPG fallback, saved choice and Focus suppression');
  }finally{await context.close();}
}
try {
  await waitForServer();
  for (const [engine, launcher] of [['Chromium', chromium], ['WebKit', webkit]]) {
    browser = await launcher.launch({ headless: true });
    try {
      if(engine==='Chromium')await catCursorFlow(browser);
      await study(browser,390,'level-en-a2-writing');
      await study(browser,320,'level-zh-beginner-writing');
      await assessmentEvidence(browser, engine);
      await progressReview(browser, engine);
      await studyBriefFlow(browser, engine);
      await dailyListeningFlow(browser, engine);
    } finally {
      await browser.close();
      browser = undefined;
    }
  }
  console.log('Mobile viewport smoke: Chromium + WebKit synthetic bilingual flows PASS; real iOS Safari/audio NOT TESTED');
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
