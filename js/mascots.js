// 같은 몸통 좌표에 표정과 팔을 따로 그려 모든 화면에서 네 박자 동작을 공유한다.
function doodleSVG(face="scary",look=0){
  const ink="#332339", cream="#fff9e9";
  const bunny=face==="funny", cat=face==="sad";
  const fur=bunny?"#fff8ed":cat?"#acbefb":"#ffbb52";
  const shirt=bunny?"#ff7798":cat?"#70d8c0":"#ff5947";
  const path=(d,fill="none",w=4)=>`<path d="${d}" fill="${fill}" stroke-width="${w}"/>`;
  const oval=(x,y,rx,ry,fill,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke-width="${w}"/>`;
  const pair=part=>part+`<g transform="translate(140) scale(-1 1)">${part}</g>`;
  const ears=bunny ? pair(path("M40 45C14 4 43 -19 56 9Q62 22 61 42Z",fur)+path("M46 32L41 13","#ff99ad",0)+
    oval(46,20,5,14,"#ffb1be")) :
    cat ? pair(path("M23 62Q15 8 26 12L58 33Z",fur)+path("M28 44L27 23L45 35Z","#ffabb5",0)) :
    pair(oval(32,39,19,19,fur,4)+oval(32,39,10,10,"#ca6b3d"));
  const head=path("M19 67C19 38 41 25 70 25S121 38 121 67C134 112 94 114 70 114S6 112 19 67Z",fur);
  const detail=bunny ? path("M82 30Q96 7 101 24Q119 17 114 33Q122 49 102 45Q86 55 82 38Z","#ff7386",3)+oval(99,34,6,6,"#ffdb62",3) :
    cat ? pair(path("M21 81L6 78M23 89L10 94","none",3))+
    path("M56 29L60 38M70 28V40M84 29L80 38","none",3) :
    path("M13 70C6 -5 134 -5 127 70","none",11)+
    `<path d="M13 70C6 -5 134 -5 127 70" fill="none" stroke="#ff604b" stroke-width="5"/>`+
    pair(path("M18 56Q3 55 3 75Q3 94 19 93Q28 93 26 77L26 67Q26 56 18 56Z","#ff6754")+path("M12 65Q9 72 11 80",cream,0)+oval(12,70,2,6,cream));
  const eyes=bunny ? pair(path("M38 71Q45 58 52 71","none",5)) :
    pair(oval(46,71,5,7,ink)+oval(47,69,1.5,2,cream)+
      path(cat?"M37 56Q45 56 49 51":"M38 53L53 59","none",4));
  const mouth=bunny ? path("M58 79Q70 83 82 79Q81 97 70 97Q59 97 58 79Z","#ee536a",3)+oval(70,91,6,3,"#ffabb6") :
    cat ? path("M60 86Q66 89 70 82Q75 89 80 86M66 79L74 79L70 83Z",ink,3)+path("M96 78Q86 93 97 93Q107 93 96 78Z","#60dcff",2.5) :
    oval(70,85,21,16,"#fff1c9")+oval(70,79,7,5,ink)+path("M70 80V86Q76 94 83 85M70 86Q64 94 57 85","none",3);
  const body=path("M33 146Q26 99 70 99Q114 99 107 146Q70 159 33 146Z",shirt)+
    path("M55 110Q70 137 85 110",cream,3)+oval(70,135,5,5,cream);
  const delighted = pair(path("M38 70L51 65L40 59","none",4))+
    path("M55 79Q70 84 85 79Q83 99 70 99T55 79Z","#b73f57",3)+oval(70,93,7,3,"#ff9992");
  const startled = pair(oval(46,68,8,10,cream,3)+oval(46,69,3,5,ink)+path("M38 51L49 48","none",3))+
    oval(70,89,7,9,"#ab4050",3)+path("M101 47Q88 64 102 65Q114 63 101 47Z","#7edef3",2);
  const arm=d=>path(d,"none",22)+`<path d="${d}" fill="none" stroke="${shirt}" stroke-width="14"/>`;
  // 양쪽 어깨를 회전축으로 유지하고 소매 길이와 손목 각도만 바꾼다.
  const limb=side=>`<g transform="${side==="left"?"translate(42 121)":"translate(98 121) scale(-1 1)"}">
    <g class="limb ${side}">
      <g class="sleeve">${arm("M0 0Q6 13 0 26")}</g>
      <g class="wrist">
        <g class="paw">
          <g class="mitten">${oval(0,0,13,10,fur,4)}</g>
          <g class="thumb">${path("M-9 10Q-16 5 -12 -9Q-10 -14 -3 -12Q-4 -30 4 -29Q10 -28 10 -9Q19 5 8 11Z",fur)}
            ${path("M-12 -4H-5M-12 3H-6","none",2.5)}</g>
        </g>
      </g>
    </g>
  </g>`;
  return `<svg class="mascot" aria-hidden="true" viewBox="-10 -7 160 167" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(${look*4} 70 133)">${body}<g class="nod">${ears}${head}${detail}
      <g transform="translate(${look*4} 0)"><g class="gaze">
        ${pair(oval(39,84,9,5,"#ff918c"))}
        <g class="resting"><g class="eyes">${eyes}</g><g class="mouth">${mouth}</g></g>
        <g class="delighted">${delighted}</g><g class="startled">${startled}</g>
        <ellipse class="voice" cx="70" cy="87" rx="8" ry="7" fill="#db5364" stroke-width="3"/>
      </g>
      </g></g>
      ${limb("left")}${limb("right")}
      <g class="impact">${pair(path("M9 137L2 131M5 145H-3","none",3))}</g>
      <g class="clap-lines">${pair(path("M51 106L44 98","none",3))}</g>
    </g>
  </svg>`;
}
