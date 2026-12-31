(()=>{

const source=id=>document.getElementById(id);
function mount(id,template){
 const root=source(id).attachShadow({mode:'open'});
 for(const key of ['common',template])root.append(source(key).content.cloneNode(true));
 return root;
}
const lib=mount('explain-screen','choose');
const el=id=>lib.getElementById(id);
const demo=source('demo'), frame=demo.querySelector('iframe');
source('begin').onclick=()=>{frame.src='js/practice.html';demo.showModal();frame.focus()};
source('leave').onclick=()=>demo.close();
demo.onclose=()=>{frame.src='about:blank';source('begin').focus()};
const keys=['ddalgi','fruit','reverse','whale','g31','sam69','gongsan','apart','subway'];
const order=[...keys.map(k=>gamesByKey[k]),...GAMES.filter(g=>!keys.includes(g.key))];
const groups={'전체':order,'연습 가능':order.filter(g=>RGAMES[g.key]),'숫자':order.filter(g=>/숫자/.test(g.tg)),'순발력':order.filter(g=>/순발력|반응|방향|체인|매칭|007|릴레이/.test(g.tg)),'복불복':order.filter(g=>/복불복/.test(g.tg))};
const results=el('results'), search=el('search'), filters=lib.querySelector('.filters');
let tab='전체',matches=[],last;
const normalize=s=>s.toLowerCase().replace(/\s+/g,'');
function choose(g,node){last=node;openRules(g.key);source('rule-x').focus()}
for(const name of Object.keys(groups)){
 const filter=document.createElement('button');filter.textContent=name+(name==='전체'?' '+order.length:'');
 filter.onclick=()=>{tab=name;render()};filters.append(filter)
}
function render(){
 [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(groups)[i]===tab));
 matches=groups[tab].filter(g=>normalize(g.nm+' '+g.tg+' '+Balance.info[g.key].slice(0,2).join(' ')+' '+({fruit:'과일',g31:'배스킨라빈스 배라 베라',gongchil:'007빵'}[g.key]||'')).includes(normalize(search.value)));
 results.replaceChildren();results.scrollTop=0;
 el('random').disabled=!matches.length;el('random').style.opacity=matches.length?1:.45;
 if(!matches.length){results.innerHTML='<div class="empty">조건에 맞는 게임이 없어요.<button>전체 게임 보기</button></div>';results.querySelector('button').onclick=()=>{search.value='';tab='전체';render();search.focus()}}
 for(const [i,g] of matches.entries()){
 const b=document.createElement('button');
 b.dataset.tier=Balance.info[g.key][0]; b.dataset.key=g.key; b.className='tile'+(RGAMES[g.key]?' learn':'');
 b.style.setProperty('--wash',['#ffe3e4','#e0f6e9','#ede5ff','#e0eeff','#ffefd1'][i%5]);
 b.innerHTML=gameIcon(g.key)+'<span><span class="name '+(g.nm.length>=9?'long':'')+'">'+esc(g.nm)+'</span><span class="tag">'+('<b>'+Balance.info[g.key][0]+'</b> · '+Balance.info[g.key][1])+'</span></span>';
 b.onclick=()=>choose(g,b);results.append(b)
 }
}
render();search.oninput=render;
el('random').onclick=()=>{if(matches.length)choose(rndOf(matches),el('random'))};
el('back').onclick=()=>{source('explain-screen').querySelector('[data-menu]').click();source('library').focus()};
new MutationObserver(()=>{if(!source('explain-screen').classList.contains('hidden')){
 el('back').textContent=source('explain-screen').querySelector('[data-menu]').textContent;
 el("back").focus()
}}).observe(source('explain-screen'),{attributes:true,attributeFilter:['class']});
const modal=source('rule-modal');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','rule-title');
new MutationObserver(()=>{const visible=!modal.classList.contains('hidden');source('explain-screen').inert=visible;if(!visible&&last)last.focus()}).observe(modal,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{
 if(!modal.classList.contains('hidden')){
 if(e.key==='Escape')source('rule-x').click();
 if(e.key==='Tab'){const buttons=[...modal.querySelectorAll('button')].filter(b=>b.offsetWidth);e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}
 }else if(e.key==='Escape'&&!source('explain-screen').classList.contains('hidden')){
 if(search.value){search.value='';render()}else el('back').click()
 }
});
window.render_game_to_text=()=>JSON.stringify({screen:demo.open?'practice':document.querySelector('.screen:not(.hidden)')?.id,tab,matches:matches.map(g=>g.key),rule:pendingGame});
})();
