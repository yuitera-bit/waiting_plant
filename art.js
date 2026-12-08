// All artwork is self-contained so the same scene can be exported as a keepsake.
function garden(speciesIndex = 0, stageIndex = 0, expression = 'calm', distant = '', near = '') {
  const kind = Math.max(0, Math.min(7, Math.floor(speciesIndex) || 0));
  const stage = Math.max(0, Math.min(9, Math.floor(stageIndex) || 0));
  const outline = '#65523f', green = '#81986b', light = '#b1bd8a';
  const colors = ['#da9988','#edc66d','#faf2d7','#95ab7d','#90a989','#b2bf86','#cf9986','#b9a9ca'];
  const g = (transform, inner, attrs = '') => '<g transform="' + transform + '" ' + attrs + '>' + inner + '</g>';
  const path = (d, fill, stroke = 'none', width = 1.8) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const line = (d, color = outline, width = 1.8) => path(d, 'none', color, width);
  const oval = (cx, cy, rx, ry, fill) =>
    '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"/>';
  const leaf = (x,y,rotation,scale,color = green,ink = outline) =>
    g('translate('+x+' '+y+') rotate('+rotation+') scale('+scale+')',
      path('M0 0 C-16 -6 -20 -27 -15 -40 C2 -31 13 -12 0 0Z',color,ink,1.7) +
      line('M0 -2 Q-3 -16 -12 -33',ink,1.15));
  const face = (x,y,size=1) => {
    const eye = expression === 'happy' ? line('M-4 0 Q0 -6 4 0',outline,2.7) :
      expression === 'sleepy' ? line('M-4 -1 Q0 2 4 -1',outline,2.6) : oval(0,0,2.9,3.6,'#514333');
    return g('translate('+x+' '+y+') scale('+size+')',
      '<g class="cheeks">'+oval(-24,6,7.2,4.4,'#dfa18c')+oval(24,6,7.2,4.4,'#dfa18c')+'</g>'+
      '<g class="eyes">'+g('translate(-15 0)',eye)+g('translate(15 0)',eye)+'</g>'+
      line(expression==='happy'?'M-5 5 Q0 14 5 5Z':'M-4 6 Q0 10 4 6',outline,2.1));
  };
  const bloom = (k,open=true) => {
    if (!open) return path('M0 2 C-32 -5 -28 -34 -7 -47 C-3 -42 -1 -41 0 -38 Q7 -50 12 -46 C28 -27 27 -4 0 2Z',colors[k],outline,2)+line('M-1 -2 Q-8 -17 -7 -35',outline,1.1);
    if(k===0) return path('M0 4 C-27 5 -46 -21 -42 -52 Q-27 -51 -16 -39 Q-14 -56 -4 -61 Q7 -56 12 -42 Q27 -59 40 -56 C44 -21 26 1 0 4Z',colors[k],outline,2.7)+line('M-39 -48 Q-20 -40 -14 -28 M35 -50 Q17 -38 12 -23','#ad7970',1.8);
    if(k===1||k===2) {
      const count = k===1?13:10;
      let petals='';
      for (let i=0;i<count;i++) petals+=g('rotate('+i*360/count+')',path(k===1?'M-7 -7 Q-19 -29 -6 -45 Q8 -40 10 -15Z':'M-6 -7 C-17 -24 -14 -43 -3 -45 C10 -45 12 -27 6 -8Z',colors[k],outline,1.8));
      return petals+path('M-18 -4 C-18 -24 13 -27 20 -7 C25 14 0 24 -14 12 Q-18 7 -18 -4Z',k===1?'#b38c5f':'#e4c67e',outline,2);
    }
    if(k===3) return [0,90,180,270].map(a=>g('rotate('+a+')',path('M0 0 Q-30 -12 -23 -30 Q-19 -40 -9 -33 Q-2 -48 10 -39 Q24 -23 0 0Z',colors[k],outline,2)+line('M0 -4 Q-5 -18 -10 -26','#708961',1.3))).join('');
    if(k===5) return path('M-42 -15 Q-39 -41 -5 -43 Q23 -45 39 -27 Q25 -11 -1 -11Z','#a4b582',outline,2)+path('M-40 -13 Q-15 -7 37 -26 Q36 7 0 13 Q-26 16 -40 -13Z','#bcc793',outline,2)+line('M-36 -14 Q-10 -3 34 -24','#ac8075',4)+line('M-32 -22 l-7 -6 M-19 -35 l-2 -8 M0 -42 v-6 M22 -38 l4 -7 M36 -29 l7 -4',outline,2);
    return [0,72,144,216,288].map(a=>g('rotate('+a+')',path('M0 3 Q-28 -15 -4 -46 Q20 -30 0 3Z',colors[k],outline,1.8))).join('')+oval(0,0,13,13,'#e5d4a5');
  };
  function plant(k, level) {
    if(!level) return '';
    const tint = colors[k];
    if(k===4 || k===6) {
      const h=[0,34,53,73,96,117,122,128,132,136,145][level];
      let body = '';
      if(k===4) {
        body=path('M-23 3 Q-30 -10 -27 -37 C-47 -31 -56 -48 -53 -66 Q-51 -79 -42 -77 Q-33 -76 -35 -61 Q-35 -51 -26 -52 L-25 '+(-h+20)+' C-24 '+(-h-10)+' 23 '+(-h-10)+' 25 '+(-h+18)+' L26 -35 Q37 -36 36 -49 Q37 -58 44 -58 Q55 -56 52 -40 Q51 -21 25 -19 Q28 -1 16 3Z',tint,outline,2.4);
        if(level<3) body=path('M-20 2 C-35 -11 -24 '+(-h)+' 0 '+(-h)+' C24 '+(-h)+' 31 -13 20 2Z',tint,outline,2.5);
        body+=line('M-13 -5 Q-22 '+(-h*.54)+' -9 '+(-h+8)+' M12 -7 Q20 '+(-h*.55)+' 10 '+(-h+9),'#748c74',1.4);
        if(level>=4) body+=g('translate(2 '+(-h+2)+') scale(.37)',bloom(0));
        if(level>=5) body+=g('translate(-46 -71) scale(.25)',bloom(2));
      } else {
        body=path('M-17 3 Q-23 -11 -13 '+(-h*.69)+' Q0 '+(-h*.78)+' 14 '+(-h*.68)+' Q11 -26 25 -4 Q14 3 -17 3Z','#e5d6b8',outline,2.5)+
        g('translate(0 '+(-h*.62)+') scale('+(.39+Math.min(level,6)*.117)+')',
          path('M-60 0 C-60 -10 -36 -49 -7 -53 C23 -59 50 -26 63 -6 Q67 2 57 5 C17 15 -36 12 -60 3Z',tint,outline,2.8)+
          oval(-27,-24,7,4.5,'#eddebe')+oval(5,-39,8,4,'#eddebe')+oval(26,-19,9,5,'#eddebe')+line('M-49 0 Q1 11 51 1','#a97c6c',1.5));
      }
      body+=face(0,-h*(k===6?.29:.49),level===1?.46:.67);
      if(level>=6) body+=g('translate(26 -16) scale(.5)',k===4?bloom(0):path('M-8 4 Q-14 -16 1 -25 Q16 -20 10 -3Z','#dcc29a',outline,2)+oval(1,-22,19,9,tint));
      return body;
    }
    const h=[0,35,55,78,98,121,129,133,135,138,146][level];
    let body = path('M-5 1 Q2 '+(-h*.57)+' -5 '+(-h)+' L1 '+(-h-2)+' Q11 '+(-h*.55)+' 4 1Z',green,outline,2);
    body+=leaf(0,level<3?-h+5:-h*.43,-33,level===1?.48:.85,light)+leaf(1,-h*.65,74,level===1?.54:.99,green);
    if(level>=2) {
      body+=leaf(0,-8,-39,.64,green);
      const tip = [
        leaf(-2,-h,-7,.52,light),
        leaf(-2,-h,-28,.34,green)+leaf(0,-h,52,.43,light),
        leaf(-1,-h,-14,.41,green)+leaf(0,-h+6,61,.30,light),
        g('translate(0 '+(-h)+') scale(.25)',bloom(3)),
        '',g('translate(0 '+(-h)+') rotate(-15) scale(.29)',bloom(5)),
        '',leaf(0,-h,8,.49,'#b0a9bb')
      ];
      if(level===2) body+=tip[k];
    }
    if(level>=3) body+=leaf(0,-h*.78,-37,.58,light);
    if(level>=5) body+=line('M0 -19 Q30 -38 47 -64',outline,4)+line('M0 -19 Q30 -38 47 -64',green,2)+g('translate(47 -65) scale(.47)',bloom(k))+leaf(25,-43,77,.49,light);
    if(level>=6) body+=line('M-2 -24 Q-29 -47 -42 -39',green,4)+path('M-42 -40 Q-56 -46 -59 -31 Q-59 -19 -47 -21 Q-32 -28 -42 -40Z','#d6a280',outline,1.8);
    if(level>=3) {
      body+=g('translate(0 '+(-h)+')',bloom(k,level>=4));
      body+=face(0,-h+(level===3?-21:k===0?-23:0),level===3?.55:k===0?.8:.49);
    } else body+=g('translate(0 -4) scale(.57 .52)',path('M-37 -8 Q-41 -36 -17 -57 Q-9 -66 -6 -68 Q1 -67 9 -59 Q42 -40 39 -14 Q35 2 1 4 Q-26 5 -37 -8Z','#cda779',outline,3)+face(0,-24,.91));
    return body;
  }
  const daisy=(x,y,s,shade='#fff9e8')=>g('translate('+x+' '+y+') scale('+s+')',
    [0,60,120,180,240,300].map(a=>g('rotate('+a+')',oval(0,-5.3,3.2,5,shade))).join('')+oval(0,0,3.2,3.2,'#d9b375'));
  const twig=(x,y,s,r=0,color='#94a787')=>g('translate('+x+' '+y+') rotate('+r+') scale('+s+')',
    line('M0 1 Q-5 -48 6 -96','#798d72',2.3)+
    [[0,-10,-44],[-2,-23,76],[-1,-40,-38],[0,-53,70],[3,-68,-29],[5,-76,53]].map(([a,b,c],i)=>leaf(a,b,c,.60-i*.036,color,'#819679')).join(''));
  let bg=path('M0 0H760V420H0Z','#edf1e2')+
    path('M0 146 Q99 101 204 142 T398 148 T599 139 Q710 103 760 109 V281 H0Z','#dbe5d1')+
    path('M0 178 Q98 127 221 166 Q314 199 419 161 Q556 111 665 148 Q717 162 760 144 V291 H0Z','#c9d9bc')+
    path('M0 191 Q73 147 165 185 T348 185 T545 179 T760 171 V312 H0Z','#b9cfac')+
    path('M0 227 Q87 185 193 214 T421 204 T621 209 T760 208 V315 H0Z','#adc69e');
  const cloud=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',path('M-43 8 Q-53 -2 -41 -8 Q-36 -11 -31 -9 Q-28 -25 -12 -23 Q3 -35 14 -20 Q29 -23 35 -10 Q52 -10 52 3 Q52 9 39 9Z','#fbfaf0'));
  bg+=cloud(161,67,.92)+cloud(547,61,.77)+cloud(672,110,.48)+oval(606,58,21,21,'#f4e8bb');
  const n=(i)=>{const v=Math.sin(i*78.233+31.8)*43758.5453;return v-Math.floor(v);};
  for(let i=0;i<64;i++){
    const x=n(i+13)*760,y=179+n(i+120)*65;
    bg+=line('M'+x+' '+y+' l-2 -3 m3 3 l2 -4','#a2bc99',1);
  }
  for(const [x,y,s,r] of [[5,223,1.25,-21],[28,226,.96,17],[59,238,.68,38],[728,227,.92,-13],[755,212,1.15,31]]) bg+=twig(x,y,s,r);
  bg+=path('M0 260 Q190 254 380 258 Q626 262 760 251 L760 420 H0Z','#e7d7b8')+
    line('M0 261 Q168 256 338 259 T760 253','#af9878',2)+line('M0 304 Q139 298 296 303 T760 300 M0 368 Q167 358 385 363 T760 365','#c7b28f',2);
  for(let i=0;i<55;i++){
    const x=n(i+260)*760,y=267+n(i+390)*150,w=8+n(i+551)*49;
    bg+=line('M'+x+' '+y+' q'+w/2+' -2 '+w+' -1','#cbb898',.9);
  }
  let fg=twig(25,427,1.03,29,'#8fa37f')+twig(-8,418,1.31,11,'#a6b295')+twig(755,421,1.18,-29,'#99ad8c')+twig(783,408,1.5,-7,'#8c9e7c');
  for(const [x,y,s] of [[46,369,.72],[23,352,.52],[74,394,.52],[712,370,.55],[727,347,.83]])fg+=line('M'+(x-6)+' '+(y+32)+' q8 -18 6 -31','#87986e',1.8)+daisy(x,y,s);
  const pot=path('M-82 -6 Q-81 -62 -105 -106 L103 -107 Q90 -57 80 -6 C77 14 -76 17 -82 -6Z','#d79e7e',outline,3)+
    path('M65 0 Q75 -40 84 -88 L98 -91 L78 -5 Q74 3 62 5Z','#c38e72')+
    line('M-75 -71 Q-70 -43 -67 -31 M-66 -24 l2 7 M61 -15 l6 -25','#e7b798',3)+
    path('M-111 -111 Q-111 -120 -103 -122 C-51 -133 60 -135 105 -121 Q113 -120 112 -111 L109 -93 C106 -78 -82 -75 -106 -90 Q-111 -93 -111 -111Z','#e1ad8f',outline,3)+
    path('M-105 -117 C-79 -135 79 -137 105 -118 C116 -108 70 -100 2 -100 C-67 -99 -114 -107 -105 -117Z','#98735a',outline,2.3)+
    path('M-89 -115 Q-53 -133 4 -128 Q60 -133 89 -116 Q55 -104 5 -105 Q-50 -103 -89 -115Z','#80654e')+
    line('M-96 -94 Q-52 -84 -17 -86 M-4 -85 l19 0','#efc5a8',2.7)+
    g('translate(0 -42)',line('M0 14 Q3 4 2 -5','#f4dbc0',2.5)+path('M1 6 Q-13 7 -15 -6 Q-4 -7 1 6Z','#efd2af')+path('M2 1 Q0 -13 15 -14 Q16 -3 2 1Z','#efd2af'));
  let subject='';
  if(stage>=8) subject+=twig(-76,2,.88,-19)+twig(80,0,.9,20);
  if(stage>=7) subject+=g('translate(-66 -1) rotate(-12) scale(.39)',plant(kind,Math.min(stage-3,5)));
  if(stage>=8) subject+=g('translate(70 -1) rotate(12) scale(.43)',plant(kind,4));
  if(stage>0) subject+='<g class="plant-sway"><g class="breathing">'+plant(kind,stage)+'</g></g>';
  if(stage>=9) subject+=g('translate(94 -117) rotate(12)',oval(-10,-6,10,5,'#f6efdb')+oval(10,-8,10,6,'#f6efdb')+oval(0,0,7,10,'#e1cc93')+face(0,-1,.18)+path('M-16 13 l2 5 4 2 -4 2 -2 5 -1 -5 -4 -2 4 -2Z','#f8edcb'));
  const sign=g('translate(554 277) rotate(8)',path('M-4 -14 H4 L3 49 L-2 54Z','#bc9d76','#876f53',1.8)+
    path('M-27 -30 Q-26 -33 -22 -33 L24 -33 Q28 -32 28 -28 L28 -11 Q27 -8 23 -8 L-23 -8 Q-28 -9 -28 -13Z','#eddec1','#957d60',1.9)+
    '<text class="tag-label" x="0" y="-16" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#826d53">hima</text>');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs><filter id="garden-paper" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".56" numOctaves="3" stitchTiles="stitch"/></filter></defs>'+
    bg+distant+sign+oval(381,354,122,13,'#c6b392')+g('translate(380 345)',pot,'class="plant-target"')+g('translate(380 234)',subject,'class="plant-target"')+near+fg+
    '<rect width="760" height="420" filter="url(#garden-paper)" opacity=".093" style="mix-blend-mode:multiply;pointer-events:none"/></svg>';
}
