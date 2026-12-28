// 게임 선택, 규칙, 기록에서 공유하는 32 × 32 선화.
const gameIcon = (() => {
  const pink="#ff8190", gold="#ffcf62", mint="#81dfb9", blue="#9dc6ff", lilac="#c7adff", white="#fffdf4";
  const p=(d,fill="none")=>`<path d="${d}" fill="${fill}"/>`;
  const dot=(x,y,r=1.6,fill="currentColor")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
  const round=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const leaf=p("M16 10Q15 2 26 3Q24 11 16 10Z",mint);
  const wave=p("M2 22Q7 23 10 13Q14 2 26 10Q17 10 20 17Q22 22 30 20Q29 28 20 28H8Q3 28 2 22Z",blue)+p("M8 22Q14 20 15 15");
  const loop=p("M4 14Q6 3 17 4Q23 4 27 10M27 4V11H20M28 18Q26 29 15 28Q9 28 5 22M5 28V21H12");
  const icons={
    ddalgi:p("M16 29Q11 29 5 17Q1 7 16 7Q31 7 27 17Q21 29 16 29Z",pink)+p("M16 6L10 3L11 7L5 10L13 11L16 14L19 11L27 10L21 7L22 3Z",mint)+dot(11,16,1)+dot(21,16,1)+dot(16,21,1),
    fruit:p("M2 10H30A14 16 0 0 1 2 10Z",mint)+p("M5 10H27A11 12 0 0 1 5 10Z",pink)+dot(11,14,1)+dot(21,14,1)+dot(16,18,1),
    reverse:loop+round(16,16,5,pink),
    whale:p("M3 19Q3 9 12 9Q20 9 22 18Q27 17 23 11L27 13L30 10Q32 27 13 27Q3 27 3 19Z",blue)+dot(10,17)+p("M3 21Q7 22 9 21M14 6L17 3M10 6L8 3"),
    g31:p("M7 14H25L16 30Z",gold)+p("M5 13A11 11 0 0 1 27 13Q27 20 21 16Q17 21 12 16Q5 19 5 13Z",pink)+p("M10 10L12 8M19 7L21 9"),
    eomok:p("M3 16Q11 3 23 13L29 9V23L23 19Q12 29 3 16Z",blue)+dot(10,15)+p("M16 11Q21 16 16 21"),
    gongsan:p("M5 24L2 9L10 15L16 5L22 15L30 9L27 24Z",gold)+p("M6 27H26")+dot(16,18),
    hoppang:p("M2 20Q2 9 16 8Q30 9 30 20Q30 27 16 27Q2 27 2 20Z",white)+p("M11 14L14 10M20 14L18 10M11 5V3M20 5V3"),
    shoot:round(16,16,13,white)+p("M16 9L23 14L20 21H12L9 14Z",mint)+p("M16 4V9M9 14L4 12M23 14L28 12M12 21L9 26M20 21L23 26"),
    subway:p("M6 25V9Q6 3 16 3T26 9V25ZM10 25L6 29M22 25L26 29",mint)+p("M10 8H22V16H10Z",white)+dot(11,21)+dot(21,21),
    hunmin:p("M4 5H28V27H4Z",lilac)+p("M9 12H16V21M22 10V22M22 15H25"),
    apart:p("M4 28V5H19V12H28V28Z",gold)+p("M9 11H13M9 16H13M9 21H13M22 17H23M22 22H23"),
    gongchil:round(15,17,12,pink)+round(15,17,7,white)+p("M15 17L28 4M23 9V4M23 9H29"),
    banny:p("M8 14Q2 1 9 2Q13 2 14 12H18Q19 2 23 2Q30 1 24 14Q34 29 16 29Q-2 29 8 14Z",white)+dot(11,20)+dot(21,20)+p("M15 23H17"),
    orange:round(16,18,11,"#ffa354")+leaf+p("M9 18Q9 15 12 14"),
    chulseok:p("M6 6H26V29H6Z",white)+p("M11 3H21V9H11Z",gold)+p("M11 18L15 22L22 14"),
    janchigi:p("M6 6H26L23 28H9Z",white)+p("M8 15Q12 13 16 15T25 15L23 28H9Z",blue),
    janchigi2:p("M19 2L5 19H14L12 30L27 12H18Z",gold),
    pado:wave,pado2:wave+dot(6,7,3,gold)+dot(28,14,2,blue),
    namu:p("M13 18H19V29H13Z",gold)+p("M8 22Q-2 20 6 12Q6 7 11 7Q16 -1 21 7Q27 7 26 13Q34 22 21 22Z",mint),
    sam69:round(16,16,13,gold)+p("M11 10Q20 6 20 13Q20 16 15 16Q21 15 21 20Q21 26 11 22"),
    ultra69:p("M29 16A13 13 0 1 0 16 29Q27 29 26 17Q25 8 16 8Q8 8 8 16Q8 24 16 24Q22 24 21 17Q20 12 15 14Q12 15 15 18",lilac),
    mecanderv:p("M4 10H28V27H4ZM16 5V10",blue)+round(16,5,3,pink)+dot(11,17,2)+dot(21,17,2)+p("M13 22H19"),
    egamyeon:p("M2 5H6L10 22H26L30 10H8",gold)+dot(12,27,2.5)+dot(24,27,2.5)+p("M14 14L15 18M22 14L21 18"),
    hongsam:p("M16 28Q2 24 4 13Q7 6 16 10Q25 6 28 13Q30 24 16 28Z",pink)+leaf+p("M16 10Q21 14 19 19"),
    doublemotion:loop+p("M12 12L20 20M12 20L20 12"),
    deathgame:p("M10 28V23C-2 18 4 3 16 3S34 18 22 23V28Z",white)+dot(11,15,3)+dot(21,15,3)+p("M14 25V28M18 25V28"),
    record:round(16,16,13,lilac)+round(16,16,6,white)+dot(16,16)+p("M7 14Q8 9 13 7M25 18Q24 23 19 25")
  };
  return key=>`<svg class="game-icon" viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${icons[key] || ""}</svg>`;
})();
