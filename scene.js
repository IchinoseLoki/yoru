/* Yoru · a deterministic SVG landscape. No remote images, fonts or scripts. */
const Yoru = (() => {
  const palettes = {
    wisteria: ['#090b24','#242159','#7461b2','#cf8cba','#ffcea7','#fff5df','#100f26','#090919','#8e3555'],
    ember:    ['#241225','#5a2344','#bf4d56','#fa865c','#ffda93','#fff4cc','#30122a','#190d20','#db5231'],
    lagoon:   ['#041627','#103554','#187284','#51b9ad','#c4e7bb','#f2ffdf','#062438','#041721','#b7514c'],
    cobalt:   ['#050e20','#112957','#334ba6','#5d95de','#c9d8ff','#f0f8ff','#0e1a38','#040c1e','#494e88']
  };

  function randomSource(seed) {
    let n = 1;
    for (const c of String(seed)) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0;
    return function () {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }

  function xml(text) {
    const codes = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'};
    return String(text).replace(/[&<>"']/g, c => codes[c]);
  }

  function render(options = {}) {
    const {
      theme='wisteria', seed='loki', moon=88, gate=true, stars=true, title='', subtitle=''
    } = options;
    const colors = Object.hasOwn(palettes, theme) ? palettes[theme] : palettes.wisteria;
    const [sky,mid,high,haze,light,ivory,rock,ink,red] = colors;
    let rand = randomSource(seed);
    const roll = (lo,hi) => lo + rand() * (hi-lo);
    const int = Math.round;
    const r = Math.min(119,Math.max(34,Number(moon)||88));
    const cx=1110, cy=162;
    const parts=[];
    const add = s => parts.push(s);
    const path = (d,color,opacity=1) =>
      add(`<path d="${d}" fill="${color}" opacity="${opacity}"/>`);
    function gradient(name, stops, direction='x2="0%" y2="100%"') {
      add(`<linearGradient id="${name}" ${direction}>`);
      for (const [offset,color,opacity=1] of stops)
        add(`<stop offset="${offset}%" stop-color="${color}" stop-opacity="${opacity}"/>`);
      add('</linearGradient>');
    }
    function glint(x,y,size) {
      add(`<use href="#glint" transform="translate(${x} ${y}) scale(${size})"/>`);
    }
    function pine(x,y,height,shade) {
      add(`<use href="#pine" fill="${shade}" transform="translate(${x} ${y}) scale(${(height/100).toFixed(2)})"/>`);
    }
    // Subdivide a contour into short, irregular slopes, keeping the endpoints.
    function rough(points,amt) {
      const out=[];
      function split(x,y,u,v,a) {
        if(u-x<5){ out.push([x,y]); return; }
        const k=int((x+u)/2), m=int((y+v)/2+roll(-a,a));
        split(x,y,k,m,a*.62);
        split(k,m,u,v,a*.62);
      }
      for(let i=1;i<points.length;i++)split(...points[i-1],...points[i],amt);
      out.push(points[points.length-1]);
      return out;
    }
    function ridge(points,color,amt,base=453,trees=0) {
      const contour=rough(points,amt);
      path('M'+contour.map(p=>p.join(' ')).join(' ')+
        ' L'+points[points.length-1][0]+' '+base+' H'+points[0][0]+'Z',color);
      if (trees) for (const [x,y] of contour)
        if(rand()<.40)pine(x,y+2,int(roll(5,trees)),color);
    }
    const heading=Array.from(String(title).trim()).slice(0,36).join('');
    const line=Array.from(String(subtitle).trim()).slice(0,56).join('');
    add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 450" width="1600" height="450" role="img" aria-labelledby="scene-title">`);
    add('<title id="scene-title">'+xml(heading || 'Yoru')+' · Moonlight over a mountain lake</title><defs>');
    gradient('sky',[[0,sky],[25,mid],[46,high],[62,haze],[76,light],[100,high]]);
    gradient('water',[[0,haze],[20,high],[70,mid],[100,sky]]);
    gradient('slope',[[0,mid],[100,high]]);
    gradient('near',[[0,rock],[100,mid]]);
    gradient('veil',[[0,ink,.95],[29,sky,.83],[46,sky,.56],[63,sky,0]],'x2="100%" y2="0%"');
    gradient('beam',[[0,ivory,0],[100,ivory,.91]],'x2="100%" y2="0%"');
    gradient('moonlight',[[0,ivory],[85,light]]);
    add(`<radialGradient id="halo"><stop stop-color="${light}" stop-opacity=".85"/><stop offset=".45" stop-color="${haze}" stop-opacity=".40"/><stop offset="1" stop-color="${high}" stop-opacity="0"/></radialGradient>`);
    add(`<path id="glint" fill="${ivory}" d="M0-1 Q.05-.05 .73 0 Q.05.05 0 1 Q-.05.05-.73 0 Q-.05-.05 0-1Z"/>`);
    add('<path id="pine" d="M-2 0L-1-21 -22-17 -10-26 -15-25 -4-38 -18-33 -9-42 -12-41 -4-53 -14-49 -6-61 -10-59 -3-73 -7-71 0-100 6-75 3-76 11-62 6-63 14-51 6-54 16-40 10-42 20-32 6-36 15-26 10-27 23-18 2-22 2 0Z"/>');
    add('</defs><path fill="url(#sky)" d="M0 0h1600v450H0z"/>');
    add(`<ellipse cx="${cx}" cy="${cy}" rx="430" ry="350" fill="url(#halo)"/>`);
    const noise=randomSource('sky:'+seed);
    const terrain=rand;
    if(stars){
      rand=noise;
      for(let p=1;p<=3;p++){
        let d='';
        for(let i=0;i<90;i++)d+='M'+int(roll(0,1600))+' '+int(roll(0,225))+'h'+p;
        add(`<path d="${d}" stroke="${ivory}" stroke-width="${p/2}" opacity="${p===3?.77:.55}"/>`);
      }
      for(let i=0;i<19;i++)glint(int(roll(0,1600)),int(roll(0,218)),int(roll(2,6)));
      path('M720 142L955 35 725 143Z','url(#beam)',.7);
      path('M824 147L928 100 826 148Z','url(#beam)',.35);
      glint(953,36,5);
    }
    add(`<circle cx="${cx}" cy="${cy}" r="${r+9}" fill="none" stroke="${ivory}" stroke-opacity=".29"/>`);
    add(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#moonlight)"/>`);
    rand=terrain;
    // Wisps straddle the moon. The thin, lit lower edges echo the lake.
    for(let i=0;i<20;i++){
      const x=int(roll(60,1650)),y=int(roll(138,280)),w=int(roll(65,265));
      path(`M${x-w} ${y}l${int(w*.6)} -4 16 -3 55 -2 ${w} 3 -${int(w*.85)} 3 -30 3Z`,i%3?haze:ivory,.16);
    }
    const summit=int(roll(141,187));
    ridge([[0,198],[210,266],[438,202],[572,265],[707,223],[874,summit],[1044,254],[1165,216],[1360,264],[1538,171],[1600,195]],high,12,350);
    path(`M785 ${summit+51}L874 ${summit} 959 ${summit+51} 912 ${summit+31} 929 ${summit+48} 881 ${summit+13} 886 ${summit+33} 868 ${summit+17} 843 ${summit+41} 853 ${summit+22}Z`,haze,.6);
    ridge([[0,165],[155,207],[391,277],[585,239],[745,300],[921,236],[1002,273],[1087,293],[1207,257],[1351,210],[1494,244],[1600,166]],'url(#slope)',14,350);
    ridge([[0,224],[235,266],[398,250],[604,305],[674,289],[845,330],[956,321],[1040,341],[1231,314],[1324,287],[1460,218],[1600,188]],'url(#near)',7,349,14);
    path('M0 346H1600V450H0Z','url(#water)');
    for(let j=0;j<3;j++){
      let water='';
      for(let i=0;i<74;i++){
        const y=int(roll(347,449)),w=int(roll(3,55));
        const x=int(j===0?roll(0,1600):cx+roll(-1,1)*(y-300)-(w/2));
        water+='M'+x+' '+y+'h'+w+'l-6 1Z';
      }
      path(water,j===2?ivory:light,j===0?.18:.48);
    }
    ridge([[0,255],[258,219],[433,279],[608,326],[755,365],[993,386]],rock,7,390,26);
    ridge([[0,320],[250,299],[480,345],[640,414],[783,452]],ink,15,455,45);
    ridge([[1100,452],[1196,371],[1230,350],[1260,340],[1290,340],[1360,341],[1400,338],[1520,282],[1600,255]],ink,5,457,18);
    for(const [x,y,h] of [[1449,335,102],[1490,325,146],[1539,315,128],[1574,292,213],[1598,291,252],[1409,344,62],[115,367,210],[35,368,250]])pine(x,y,h,ink);
    if(gate){
      add('<g transform="translate(1293 330)">');
      // Two tapered pillars, stone footings, lintel, ridge cap and name plate.
      path('M-69 27L-60-145H-46L-52 27ZM52 27L46-145H60L69 27Z',red);
      path('M-69 27L-60-145H-55L-62 27ZM58 27L50-145H60L70 27Z',ink);
      path('M-78 42L-74-7H-48L-46 42ZM46 42L48-7H74L78 42Z',ink);
      path('M-88-111H88V-99H-88ZM-8-148H8V-106H-8Z',rock);
      path('M-85-112H85V-109H-85ZM-69-13H-51V-7H-69ZM51-13H69V-7H51Z',red);
      path('M-101-156Q0-139 101-156L95-139Q0-126-95-139Z',red);
      path('M-114-169Q0-147 114-169L106-154Q0-137-106-154Z',ink);
      path('M-110-169Q0-151 110-169Q0-146-110-169Z',light);
      add(`<path d="M-49-94Q0-74 49-94" fill="none" stroke="${ink}" stroke-width="3"/>`);
      for(const x of [-36,-12,12,36])path(`M${x} ${Math.abs(x)===36?-90:-84}l-3 9 3 1 -3 9 7-7 -3-2 3-8Z`,ivory,.94);
      add('</g>');
    }
    for(const [x,y] of [[948,143],[985,130],[1008,156],[976,167]]){
      path(`M${x} ${y}q8 1 10 6 5-8 14-8-8 2-14 12-4-8-10-10Z`,rock,.9);
    }
    if(heading || line){
      path('M0 0H1600V450H0Z','url(#veil)');
      glint(105,133,15);
      path('M128 132H247V134H128Z',ivory,.54);
      const size=Math.min(110,Math.floor(1340/Math.max(heading.length,1)));
      add(`<text x="88" y="263" fill="#fff9f4" font-family="Georgia,DejaVu Serif,serif" font-size="${size}" letter-spacing="-3">${xml(heading)}</text>`);
      add(`<text x="96" y="327" fill="#f5ebf9" font-family="Verdana,DejaVu Sans,sans-serif" font-size="${line.length>38?17:22}" letter-spacing="${line.length>38?2:4}">${xml(line.toUpperCase())}</text>`);
    }
    add('</svg>');
    return parts.join('');
  }

  return {render, palettes};
})();
if (typeof module !== 'undefined') module.exports=Yoru;
