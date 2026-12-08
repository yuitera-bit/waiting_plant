// Set to false to disable the developer view, even with ?debug=1 or the legacy ?preview=1.
const PREVIEW_ENABLED = true;

(() => {
  'use strict';
  const plants = ['チューリップ', 'ひまわり', 'マーガレット', 'クローバー', 'サボテン', '食虫植物', '謎のきのこ', '正体不明の幻の植物'];
  const names = 'しげる みのり 葉子 芽衣 美花 美咲 穂乃香 つぼみ たね蔵 陽鞠 みどり わかば 葉月 はな 菜々子 土屋 種田 日向 翔陽 植田 草野 花田'.split(' ');
  const emptyPotLines = [
    'まだ誰も住んでいません。', '入居者募集中です。', 'ただいま空室です。', '土ですが、何か？',
    'まだ業務開始前です。', 'まずは種を植えてください。', '鉢にもプライバシーがあります。',
    '現時点ではただの土です。', '植物はまだ出勤していません。', 'お待ちしております。植物も。'
  ];
  const renameLines = [
    '今日からその名前でいきます。', 'まあ、名前なんて何でもいいけどね。', '改名の手続き、簡単だね。',
    '前の名前も嫌いじゃなかったよ。', '名付け親ってこと？', '履歴書、書き直しだな。',
    '植物にしては立派な名前だね。', '承知しました。', '関係各所に連絡しておきます。',
    '新しい名刺が必要ですね。', 'そう呼ばれることになりました。', '本人の同意は特に必要ないんだね。',
    'では、その方向で。', '名前だけは立派になりました。', '以後、お見知りおきを。'
  ];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja', {granularity:'grapheme'}) : null;
  function characters(name) {
    return segmenter ? Array.from(segmenter.segment(name), part => part.segment) : Array.from(name);
  }
  function writeTag(label, name) {
    label.textContent = name;
    label.setAttribute('font-size', Math.min(14, 45 / characters(name).length));
  }
  const cumulativeOdds = [25, 50, 70, 85, 93, 98, 99.5, 100];
  const minutes = [0, 5, 20, 30, 60, 120, 150, 180, 240, 300];
  const stages = ['種', '発芽', '若葉', '成長', '開花', '満開', '結実・変化', '仲間が誕生', '小さな森', '妖精が誕生'];
  const expressions = ['calm', 'sleepy', 'happy'];
  const key = 'machinome.garden.v1';
  const query = new URLSearchParams(location.search);
  const dev = PREVIEW_ENABLED && (query.get('debug') === '1' || query.get('preview') === '1');
  const $ = id => document.getElementById(id);
  const pick = values => values[Math.floor(Math.random() * values.length)];
  const now = () => Date.now();
  const localDay = time => new Date(time).toDateString();
  const randomPlant = () => {
    const roll = Math.random() * 100;
    return cumulativeOdds.findIndex(edge => roll < edge);
  };
  const stageAt = seconds => minutes.filter(minute => minute * 60 <= seconds).length - 1;
  const pad = n => String(n).padStart(2, '0');
  const clock = seconds => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
  let session = null, result = null, stage = 0, expression = 'calm';
  let tickTimer, artTimer, expressionTimer;
  let offset = 0, unavailable = false, cardPromise = null;
  const elapsed = () => Math.max(0, Math.floor((now() - session.started + offset) / 1000));

  function persist(value) {
    if (dev || unavailable) return;
    try {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
    } catch { unavailable = true; }
  }

  let letter = null, nextNapTrial = 0, farewellTimer;
  const asleep = () => Boolean(session?.napUntil);

  function startNap() {
    session.napUntil = now() + 30000 + Math.floor(Math.random() * 60001);
    persist(session);
    draw();
  }

  function wake(at = now()) {
    if (!asleep()) return;
    delete session.napUntil;
    session.napAfter = at + 180000;
    persist(session);
    draw();
  }

  function checkNap() {
    if (asleep()) {
      if (now() >= session.napUntil) wake(session.napUntil);
      return;
    }
    const protectedLine = ['growth','ufo','rename','wake'].includes(speech.category) && now() - speech.shownAt < 10000;
    if (!stage || visitor || protectedLine || now() < nextNapTrial ||
        now() < Math.max(session.napAfter || 0, (session.lastTap || session.started) + 180000)) return;
    nextNapTrial = now() + 30000;
    if (Math.random() < .1) startNap();
  }

  function showLetter(record) {
    startScreen();
    letter = record;
    $('letterBody').textContent = record.body.split('\n').join('\n\n');
    $('signature').textContent = record.name + 'より';
    if (!$('letterDialog').open) $('letterDialog').showModal();
  }

  function leaveLetter(previous, body = pick(letterBodies)) {
    const record = {kind:'letter', name:previous.name || pick(names), body};
    persist(record);
    showLetter(record);
  }

  function restore() {
    if (dev || unavailable) return letter || session;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const candidate = JSON.parse(raw);
      // An unread letter from v1.0 keeps its original template and signature.
      if (candidate?.kind === 'letter' && typeof candidate.body === 'string') {
        candidate.body = candidate.body.replace('\u307c\u304fも予定がありますので', '次の予定がありますので');
      }
      if (candidate?.kind === 'letter' && typeof candidate.name === 'string' && letterBodies.includes(candidate.body)) return candidate;
      if (Number.isSafeInteger(candidate?.started) && candidate.started > 0 &&
          Number.isInteger(candidate.plant) && candidate.plant >= 0 && candidate.plant < plants.length) return candidate;
    } catch { /* Malformed or inaccessible storage never prevents play. */ }
    persist(null);
    return null;
  }

  let visitor = null, visitorStarted = 0, visitorTimer, nextTrial = 0;

  function stopVisitor() {
    clearTimeout(visitorTimer);
    visitor = null;
    $('scene').querySelector('.visitor')?.remove();
  }

  function visit(choice) {
    stopVisitor();
    if (choice.id === 'ufo') wake();
    visitor = choice;
    visitorStarted = now();
    session.cooldownUntil = visitorStarted + choice.duration + 60000;
    if (choice.once) (session.visitorsSeen ||= {})[choice.id] = true;
    persist(session);
    draw();
    visitorTimer = setTimeout(() => {
      stopVisitor();
      if (!session || document.hidden) return;
      session.cooldownUntil = now() + 60000;
      if (choice.id === 'ufo') {
        if (['rename','wake'].includes(speech.category) && now() - speech.shownAt < 10000) {
          session.pendingUfoLine = true;
          persist(session);
        } else displayLine('今の見た？', 'ufo');
      }
      else persist(session);
    }, choice.duration);
  }

  function tryVisit(seconds) {
    if (document.hidden || seconds < 120 || now() < nextTrial) return;
    nextTrial = now() + 30000;
    if (visitor || now() < (session.cooldownUntil || 0) || Math.random() >= .1) return;
    const pool = visitors.filter(item => !item.once || !session.visitorsSeen?.[item.id]);
    let roll = Math.random() * pool.reduce((sum, item) => sum + item.weight, 0);
    for (const item of pool) {
      roll -= item.weight;
      if (roll >= 0) continue;
      // Delay the flight, not the weighted choice, while a growth line is protected.
      const hold = speech.shownAt + 10000 - now();
      if (item.id === 'ufo' && ['growth','wake','rename'].includes(speech.category) && hold > 0) {
        visitorTimer = setTimeout(() => { if (session && !document.hidden) visit(item); }, hold);
      } else visit(item);
      break;
    }
  }

  function clearTimers() {
    stopVisitor();
    clearInterval(tickTimer);
    clearTimeout(artTimer);
    clearTimeout(expressionTimer);
    $('scene').classList.remove('is-grown', 'is-tapped');
    $('scene').querySelector('.plant-spark')?.remove();
  }

  function draw() {
    document.body.classList.toggle('napping', asleep());
    const art = visitorArt(visitor, now() - visitorStarted);
    const near = visitor?.id === 'ladybird';
    $('scene').innerHTML = garden(session?.plant ?? result?.plant ?? 0, stage, asleep() ? 'sleepy' : expression, near ? '' : art, near ? art : '');
    const label = $('scene').querySelector('.tag-label');
    const name = session?.name ?? result?.name;
    if (label && name) writeTag(label, name);
  }

  function speak(line) {
    $('speech').hidden = !line;
    $('speech').textContent = line;
  }

  function reaction(className, spark) {
    clearTimeout(artTimer);
    const scene = $('scene');
    scene.classList.remove('is-grown', 'is-tapped');
    scene.querySelector('.plant-spark')?.remove();
    void scene.offsetWidth;
    scene.classList.add(className);
    if (spark) {
      const mark = document.createElement('span');
      mark.className = 'plant-spark';
      mark.setAttribute('aria-hidden','true');
      mark.textContent = spark;
      scene.append(mark);
    }
    artTimer = setTimeout(() => {
      scene.classList.remove(className);
      scene.querySelector('.plant-spark')?.remove();
    }, 1500);
  }

  function nextExpression() {
    expression = pick(expressions.filter(value => value !== expression));
    draw();
  }

  function queueExpression() {
    clearTimeout(expressionTimer);
    if (!session || document.hidden) return;
    expressionTimer = setTimeout(() => { nextExpression(); queueExpression(); }, 12000 + Math.random() * 18000);
  }

  // Keep the unused cards, not just the last line, across a reload.
  let speech = { decks: {} };

  function showLine(category) {
    if (session && ['idle','long','tap'].includes(category) && Math.random() < .01) {
      const seen = session.candidSeen ||= [];
      const available = candidLines.filter(line => !seen.includes(line));
      if (available.length) {
        const line = pick(available);
        seen.push(line);
        displayLine(line, category);
        return;
      }
    }
    const group = category === 'tap' ? chooseTapGroup(Math.random()) : null;
    const deckKey = group ? 'tap-' + group : category;
    let lines = group ? tapGroups[group] : LINES[category];
    let eligible = (category === 'growth' ? growthLinesFor(stage) : lines)
      .filter(line => suitableLine(line,session.plant,stage,elapsed()));
    if (!eligible.length) {
      lines = tapGroups.A;
      eligible = lines.filter(line => suitableLine(line,session.plant,stage,elapsed()));
    }
    let deck = speech.decks[deckKey] || [];
    if (!deck.some(index => eligible.includes(lines[index]))) {
      deck = lines.map((_, index) => index);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      speech.decks[deckKey] = deck;
    }
    const last = (speech.lastByDeck ||= {})[deckKey];
    let position = deck.findIndex(i => eligible.includes(lines[i]) && lines[i] !== last && lines[i] !== speech.line);
    if (position < 0) position = deck.findIndex(i => eligible.includes(lines[i]));
    const [index] = deck.splice(position, 1);
    speech.lastByDeck[deckKey] = lines[index];
    displayLine(lines[index], category);
  }

  function displayLine(line, category) {
    speech.line = line;
    speech.category = category;
    speech.shownAt = now();
    speak(speech.line);
    if (session) {
      session.speech = speech;
      persist(session);
    }
  }

  function ambientCategory() {
    return elapsed() >= 3600 ? 'long' : 'idle';
  }

  function startScreen() {
    clearTimers();
    clearTimeout(farewellTimer);
    document.body.classList.remove('sending-off');
    $('end').disabled = false;
    if ($('nameDialog').open) $('nameDialog').close();
    session = result = cardPromise = null;
    stage = offset = 0;
    expression = 'calm';
    document.body.dataset.screen = 'start';
    draw();
    speech = { decks: {}, line: '' };
    speak('');
  }

  function tick(animate = true) {
    if (!session) return;
    if (localDay(now()) !== localDay(session.started)) {
      leaveLetter(session);
      return;
    }
    const seconds = elapsed();
    if (animate && session.pendingUfoLine && now() - speech.shownAt >= 10000) {
      wake();
      delete session.pendingUfoLine;
      displayLine('今の見た？', 'ufo');
    }
    const current = stageAt(seconds);
    if (current !== stage) {
      wake();
      stage = current;
      draw();
      if (animate) {
        session.stage = stage;
        if (visitor?.id === 'ufo' || (['ufo','rename','wake'].includes(speech.category) && now() - speech.shownAt < 10000)) session.pendingGrowth = true;
        else showLine(stage > 0 ? 'growth' : 'idle');
        reaction('is-grown', '✧');
      }
    } else if (animate && !asleep()) {
      const category = ambientCategory();
      const interval = category === 'long' ? 300000 : 180000;
      if (session.pendingGrowth && visitor?.id !== 'ufo' && now() - speech.shownAt >= 10000) {
        delete session.pendingGrowth;
        showLine(stage > 0 ? 'growth' : 'idle');
      } else if (now() - speech.shownAt >= interval) showLine(category);
    }
    if (session.stage !== stage) {
      session.stage = stage;
      persist(session);
    }
    if (animate && !document.hidden) { tryVisit(seconds); checkNap(); }
    const last = stage === minutes.length - 1;
    const remaining = last ? 0 : minutes[stage + 1] * 60 - seconds;
    $('elapsed').textContent = clock(seconds);
    $('stage').textContent = stages[stage];
    $('next').textContent = last ? '最終形態に育ちました' : '次の成長まで ' + clock(remaining);
    const percent = last ? 100 : 100 * (seconds - minutes[stage] * 60) / ((minutes[stage + 1] - minutes[stage]) * 60);
    $('progress').value = percent;
    $('progress').style.setProperty('--progress', percent + '%');
    if (dev) $('dev-stage').value = stage;
  }

  function run(plantSession, returning = false) {
    clearTimers();
    session = plantSession;
    clearTimeout(farewellTimer);
    document.body.classList.remove('sending-off');
    $('end').disabled = false;
    nextNapTrial = now() + (returning ? 30000 : 0);
    if (typeof session.name !== 'string' || !session.name.trim()) {
      session.name = pick(names);
      persist(session);
    }
    result = cardPromise = null;
    document.body.dataset.screen = 'grow';
    nextTrial = now() + (returning ? 30000 : 0);
    const previousStage = session.stage;
    stage = stageAt(elapsed());
    if (stage !== previousStage) wake();
    else if (asleep() && now() >= session.napUntil) wake(session.napUntil);
    session.stage = stage;
    speech = session.speech || { decks: {} };
    if (speech.line && (/\u307c\u304f|\u50d5|\u30dc\u30af/.test(speech.line) ||
        !suitableLine(speech.line,session.plant,stage,elapsed()))) speech.line = '';
    if (session.candidSeen) session.candidSeen = session.candidSeen.map(line =>
      line.replace('実は\u307c\u304f、','実は、').replace('\u307c\u304fを育てる','この鉢を育てる'));
    if (returning) nextExpression(); else { expression = 'calm'; draw(); }
    if (!document.hidden) {
      if (stage !== previousStage && ['ufo','rename','wake'].includes(speech.category) && now() - speech.shownAt < 10000) {
        session.pendingGrowth = true;
        speak(speech.line);
        persist(session);
      } else if (stage !== previousStage) showLine(stage > 0 ? 'growth' : 'idle');
      else if (!speech.line || now() - speech.shownAt >= 60000) showLine(ambientCategory());
      else speak(speech.line);
    }
    tick(false);
    if (!session || document.hidden) return;
    tickTimer = setInterval(tick, 1000);
    queueExpression();
    if (dev) $('dev-plant').value = session.plant;
  }

  function begin(plant = randomPlant()) {
    offset = 0;
    const fresh = {started: now(), plant, name: pick(names), taps: 0, stage: 0, speech: { decks: speech.decks }};
    persist(fresh);
    run(fresh);
  }

  function finish() {
    if (!session) return;
    tick(false);
    if (!session) return;
    const seconds = elapsed();
    const finalStage = stageAt(seconds);
    const goodbye = farewellFor(session.plant, finalStage);
    result = {name: session.name, plant: session.plant, seconds, stage: finalStage, goodbye, taps: session.taps || 0, endedAt: now(), comment: pick(cardComments)};
    clearTimers();
    persist(null);
    session = null;
    stage = result.stage;
    expression = 'happy';
    document.body.classList.add('sending-off');
    document.body.dataset.farewell = ['pot','sprout','sprout','bow'][stage] || 'bloom';
    $('end').disabled = true;
    $('resultName').textContent = result.name + '（' + plants[result.plant] + '）';
    $('resultTime').textContent = clock(seconds);
    $('resultStage').textContent = stages[stage];
    draw();
    speak(goodbye);
    prepareCard(result);
    farewellTimer = setTimeout(() => {
      document.body.classList.remove('sending-off');
      document.body.dataset.screen = 'end';
    }, 1500);
  }

  function prepareCard(memory) {
    $('share').disabled = true;
    cardPromise = renderCard(memory, writeTag).catch(() => null);
    cardPromise.then(() => {
      if (result === memory) $('share').disabled = false;
    });
  }

  async function shareResult() {
    if (!result) return;
    const which = result;
    const blob = await cardPromise;
    if (which !== result) return;
    if (!blob) { speak('画像を作れませんでした。もう一度お試しください。'); prepareCard(result); return; }
    await exportCard(blob, which, true);
  }

  async function exportCard(blob, memory, share) {
    const extension = blob.type === 'image/png' ? '.png' : '.svg';
    const name = '花報は寝て待て-' + plants[memory.plant] + extension;
    if (share && typeof File !== 'undefined') {
      const files = [new File([blob], name, {type:blob.type})];
      if (navigator.canShare?.({files})) {
        try { await navigator.share({files,title:'花報は寝て待て', text:['花報は寝て待て', publicAppUrl()].filter(Boolean).join(' ')}); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    const sheet = $('savedCard');
    const image = $('savedImage');
    image.src = url;
    sheet.onclose = () => {
      image.removeAttribute('src');
      URL.revokeObjectURL(url);
    };
    sheet.showModal();
    if (share) speak('この端末では、記念画像を保存してから共有できます。');
  }

  function preview() {
    const panel = $('dev');
    panel.hidden = false;
    const select = (id,label,options) => '<label>' + label + ' <select id="dev-' + id + '">' +
      options.map((text,i) => '<option value="' + i + '">' + text + '</option>').join('') + '</select></label>';
    panel.innerHTML = '<details open><summary>開発プレビュー</summary><div>' +
      select('plant','植物',plants) + select('stage','段階',stages) +
      select('expression','表情',['ぼんやり','眠そう','にっこり']) +
      '<button id="dev-tap">なでてみる</button><div id="dev-fast">' +
      [1, 10, 30, 60].map(step => '<button data-minutes="' + step + '">' + step + '分進める</button>').join('') + '</div>' +
      select('category','ひとこと',['通常','タップ','成長','長時間','お別れ']) +
      select('visitor','背景イベント',visitors.map(item => item.name)) + '<button id="dev-visit">再生</button>' +
      select('candid','本音',candidLines) + '<button id="dev-confess">表示</button>' +
      '<select aria-label="セリフ" id="dev-line"></select><button id="dev-finish">終了画面</button></div><details id="dev-gallery"><summary>成長ギャラリー（8種 × 10段階）</summary></details></details>';
    const cardPanel = document.createElement('details');
    cardPanel.innerHTML = '<summary>共有画像の確認</summary>' +
      '<label>タップ回数 <input id="dev-count" type="number" min="0" step="1" value="0"></label>' +
      select('rank','称号の境界',tapRanks.map(([count,title]) => count+'回・'+title)) +
      select('comment','コメント',cardComments) +
      '<label>育成時間（秒） <input id="dev-seconds" type="number" min="0" placeholder="現在の経過時間"></label>' +
      '<label>名前 <input id="dev-name" placeholder="現在の名前"></label>' +
      '<button id="dev-render">画像をプレビュー</button><div id="dev-output" hidden>' +
      '<img id="dev-image" alt="共有画像のプレビュー" style="width:100%;max-width:432px;height:auto;display:block;margin:auto">' +
      '<button id="dev-save">画像保存</button><button id="dev-share">共有</button></div>';
    panel.append(cardPanel);
    let previewBlob, previewMemory, previewUrl;
    $('dev-rank').onchange = () => { $('dev-count').value = tapRanks[Number($('dev-rank').value)][0]; };
    $('dev-render').onclick = async () => {
      const sample = {
        plant:Number($('dev-plant').value), stage:Number($('dev-stage').value),
        name:characters($('dev-name').value.trim()).slice(0,10).join('') || session?.name || result?.name || names[0],
        taps:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number($('dev-count').value) || 0))),
        comment:cardComments[Number($('dev-comment').value)], endedAt:now(),
        seconds:$('dev-seconds').value === '' ? (session ? elapsed() : result?.seconds || 0) :
          Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number($('dev-seconds').value) || 0)))
      };
      previewMemory = sample;
      $('dev-output').hidden = true;
      const blob = await renderCard(sample, writeTag);
      if (previewMemory !== sample) return;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewBlob = blob;
      previewUrl = URL.createObjectURL(blob);
      $('dev-image').src = previewUrl;
      $('dev-output').hidden = false;
    };
    $('dev-save').onclick = () => exportCard(previewBlob, previewMemory, false);
    $('dev-share').onclick = () => exportCard(previewBlob, previewMemory, true);
    const moments = document.createElement('div');
    moments.innerHTML = '<button id="dev-nap">居眠り</button>' + select('wake-line','目覚めのひとこと',wakeLines) +
      '<button id="dev-wake">タップで起こす</button>' + select('letter','置き手紙',letterBodies.map((_,i) => 'パターン' + (i+1))) +
      '<button id="dev-tomorrow">翌日を再現</button>';
    panel.append(moments);
    function previewNap() {
      ensure();
      if (!stage) { offset = 300000 - (now() - session.started); tick(); }
      startNap();
    }
    $('dev-nap').onclick = previewNap;
    $('dev-wake').onclick = () => { previewNap(); tapPlant(true, wakeLines[Number($('dev-wake-line').value)]); };
    $('dev-tomorrow').onclick = () => { ensure(); leaveLetter(session, letterBodies[Number($('dev-letter').value)]); };
    const ensure = () => { if (!session) begin(Number($('dev-plant').value)); };
    $('dev-visit').onclick = () => { ensure(); visit(visitors[Number($('dev-visitor').value)]); };
    $('dev-confess').onclick = () => { ensure(); displayLine(candidLines[Number($('dev-candid').value)], 'tap'); };
    $('dev-plant').onchange = () => {
      const value = Number($('dev-plant').value);
      ensure(); session.plant = value; draw();
    };
    $('dev-stage').onchange = () => {
      const value = Number($('dev-stage').value);
      ensure(); offset = minutes[value] * 60000 - (now() - session.started); tick();
    };
    $('dev-expression').onchange = () => { ensure(); expression = expressions[Number($('dev-expression').value)]; draw(); };
    $('dev-fast').onclick = event => {
      const step = event.target.closest('button')?.dataset.minutes;
      if (!step) return;
      ensure();
      offset += Number(step) * 60000;
      tick();
    };
    $('dev-tap').onclick = () => { ensure(); $('scene').click(); };
    const gallery = $('dev-gallery');
    gallery.addEventListener('toggle', () => {
      if (!gallery.open || gallery.querySelector('section')) return;
      plants.forEach((name, plantIndex) => {
        const row = document.createElement('section');
        const title = document.createElement('h3');
        title.textContent = name;
        row.append(title);
        const grid = document.createElement('div');
        grid.className = 'gallery-grid';
        stages.forEach((label, stageIndex) => {
          const card = document.createElement('figure');
          const image = document.createElement('img');
          image.loading = 'lazy';
          image.width = 190;
          image.height = 105;
          image.alt = name + '・' + label;
          const svg = garden(plantIndex, stageIndex, 'calm');
          image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
          const caption = document.createElement('figcaption');
          caption.textContent = label;
          card.append(image, caption);
          grid.append(card);
        });
        row.append(grid);
        gallery.append(row);
      });
    });
    const showLines = () => {
      const group = LINES[Object.keys(LINES)[Number($('dev-category').value)]];
      $('dev-line').replaceChildren(...group.map(line => new Option(line,line)));
      speak(group[0]);
    };
    $('dev-category').onchange = showLines;
    $('dev-line').onchange = () => speak($('dev-line').value);
    $('dev-finish').onclick = () => {ensure(); finish();};
    showLines();
    begin();
  }

  let editingSession;
  const dialog = $('nameDialog');
  const input = $('nameInput');
  $('nameTag').onclick = () => {
    if (!session) return;
    editingSession = session.started;
    input.value = session.name;
    dialog.showModal();
    input.focus();
    input.select();
  };
  function limitInput() {
    const parts = characters(input.value);
    if (parts.length > 10) input.value = parts.slice(0, 10).join('');
  }
  input.oninput = event => { if (!event.isComposing) limitInput(); };
  input.oncompositionend = limitInput;
  $('randomName').onclick = () => { input.value = pick(names.filter(name => name !== input.value.trim())); };
  $('cancelName').onclick = () => dialog.close();
  $('nameForm').onsubmit = event => {
    event.preventDefault();
    const name = characters(input.value.trim()).slice(0, 10).join('');
    if (!name) { input.value = ''; input.reportValidity(); return; }
    dialog.close();
    if (!session || session.started !== editingSession || name === session.name) return;
    wake();
    session.name = name;
    expression = 'happy';
    draw();
    displayLine(pick(renameLines), 'rename');
    reaction('is-tapped', '♡');
    queueExpression();
  };
  $('start').onclick = () => begin();
  $('end').onclick = finish;
  $('restart').onclick = startScreen;
  $('share').onclick = shareResult;
  $('scene').onclick = event => tapPlant(Boolean(event?.target?.closest('.plant-target') ||
    (event?.detail === 0 && event.target === $('scene'))));

  function tapPlant(onPlant, wakeLine) {
    if (result || letter) return;
    if (!session) {
      if (onPlant) {
        speech.line = pick(emptyPotLines.filter(line => line !== speech.line));
        speak(speech.line);
      }
      return;
    }
    if (asleep() && !onPlant) return;
    if (session && onPlant) {
      session.lastTap = now();
      session.taps = (session.taps || 0) + 1;
      if (asleep()) {
        expression = 'happy';
        wake();
        const available = wakeLines.filter(line => suitableLine(line,session.plant,stage,elapsed()));
        displayLine(available.includes(wakeLine) ? wakeLine : pick(available.filter(line => line !== speech.line)), 'wake');
        reaction('is-tapped', '');
        queueExpression();
        return;
      }
    }
    expression = 'happy';
    draw();
    showLine('tap');
    reaction('is-tapped', Math.random() < 0.4 ? pick(['♡','✧']) : '');
    queueExpression();
  }

  $('fileLetter').onclick = () => {
    persist(null);
    letter = null;
    $('letterDialog').close();
    startScreen();
  };
  $('letterDialog').oncancel = event => { event.preventDefault(); $('fileLetter').click(); };

  function resume() {
    document.body.classList.toggle('is-hidden', document.hidden);
    if (document.hidden) { clearTimers(); return; }
    const stored = restore();
    if (stored?.kind === 'letter') { showLetter(stored); return; }
    if (letter) { letter = null; $('letterDialog').close(); }
    if (stored && localDay(stored.started) !== localDay(now())) leaveLetter(stored);
    else if (stored) run(stored,true);
    else if (!result && (session || speech.line === undefined)) startScreen();
  }

  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',event => { if (event.persisted) resume(); });
  window.addEventListener('pagehide',clearTimers);
  window.addEventListener('storage',event => { if (!dev && (event.key === key || event.key === null)) resume(); });
  if (dev) preview(); else resume();
})();
