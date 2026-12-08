// Set the canonical public URL here if the production site moves to a custom domain.
const PUBLIC_APP_URL = '';
const cardComments = [
  '暇から植物が生まれました。',
  '特に生産性はありませんでした。',
  '暇の有効活用に成功しました。',
  '何もしていないのに、育ちました。',
  '本日の主な活動は待機でした。',
  'この栽培に専門的な知識は必要ありませんでした。',
  '暇の一部を緑化に充てました。',
  'これといった努力は確認されませんでした。',
  '待ち時間の再利用事業は無事終了しました。',
  'なお、この植物に市場価値はありません。'
];
const tapRanks = [
  [0,'放任主義'], [1,'控えめな観察者'], [5,'ちょっかい初心者'], [10,'植物愛好家'],
  [30,'過保護'], [50,'暇の使い手'], [100,'植物専属マッサージ師'], [200,'暇を極めし者'],
  [300,'タップ職人'], [500,'暇の人間国宝']
];
function tapRank(count) {
  return tapRanks.filter(([minimum]) => count >= minimum).at(-1)[1];
}
function publicAppUrl() {
  if (PUBLIC_APP_URL) return PUBLIC_APP_URL;
  if (location.protocol === 'https:' && location.hostname.endsWith('.github.io')) {
    return new URL('./', location.href).href;
  }
  return '';
}

async function renderCard(memory, writeTag) {
  const xml = new XMLSerializer();
  const scene = new DOMParser().parseFromString(garden(memory.plant, memory.stage, 'happy'), 'image/svg+xml').documentElement;
  writeTag(scene.querySelector('.tag-label'), memory.name);
  for (const [key,value] of Object.entries({x:48,y:241,width:984,height:544})) scene.setAttribute(key,value);
  const text = (value, y, size, options = '') => {
    const safe = String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    return '<text x="540" y="'+y+'" font-size="'+size+'" '+options+'>'+safe+'</text>';
  };
  const seconds = memory.seconds;
  const duration = Math.floor(seconds/3600)+'時間'+Math.floor(seconds/60)%60+'分'+seconds%60+'秒';
  const date = new Date(memory.endedAt).toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric'});
  const url = publicAppUrl();
  const markup = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">'+
    '<rect width="1080" height="1350" fill="#faf7ed"/><rect x="23" y="23" width="1034" height="1304" rx="22" fill="none" stroke="#d5d6c4" stroke-width="2"/>'+
    '<g text-anchor="middle" fill="#45543d" font-family="serif">'+
    text('花報は寝て待て',86,43,'font-weight="bold"')+
    '<path d="M350 137h106m168 0h106" fill="none" stroke="#c9cfbc" stroke-width="2"/>'+
    text('待ち時間',147,30)+text(duration,212,58,'font-weight="bold"')+
    '<defs><clipPath id="postcard-window"><rect x="48" y="241" width="984" height="544" rx="19"/></clipPath></defs>'+
    '<g clip-path="url(#postcard-window)">'+xml.serializeToString(scene)+'</g>'+
    text(memory.name,863,50,'font-weight="bold"')+
    text('タップ回数　'+memory.taps+'回',920,31)+
    '<rect x="200" y="947" width="680" height="78" rx="39" fill="#e4e9d9"/>'+
    text('今回の称号　'+tapRank(memory.taps),998,35,'font-weight="bold"')+
    text(memory.comment,1092,32,'fill="#594f42"')+
    text('育成終了日　'+date,1154,27,'fill="#6f735e"')+
    '<path d="M110 1194h860" stroke="#c9cfbc" stroke-width="2"/>'+
    text('待てば鉢路の芽吹きあり。',1252,35)+
    (url ? text(url,1297,Math.min(22,1450/url.length),'fill="#727864" font-family="sans-serif"') : '')+
    '</g></svg>';
  const vector = new Blob([markup], {type:'image/svg+xml;charset=utf-8'});
  const source = URL.createObjectURL(vector);
  try {
    const illustration = new Image();
    await new Promise((resolve,reject) => { illustration.onload=resolve; illustration.onerror=reject; illustration.src=source; });
    const canvas = document.createElement('canvas');
    canvas.width=1080;
    canvas.height=1350;
    canvas.getContext('2d').drawImage(illustration,0,0);
    return await new Promise(resolve => canvas.toBlob(resolve,'image/png')) || vector;
  } catch {
    return vector;
  } finally {
    URL.revokeObjectURL(source);
  }
}
