(() => {
const canvas=document.getElementById('gameCanvas'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const COLORS=[{name:'Cyan',hex:'#54d9df'},{name:'Amber',hex:'#ffbd55'},{name:'Violet',hex:'#b58bff'},{name:'Lime',hex:'#c4ef6d'}];
const levels=[
 {title:'The Forest Trail',subtitle:'→ Trail · Practice tuning the pigment nodes.',target:[3],lanes:1,nodes:3,time:75,alertRate:2.5,heat:5,desc:'Follow the forest trail to learn node tuning. Raise the node heights until the rail reaches 3 elevation steps. Keep all three pigments unique.'},
 {title:'The Quiet Canopy',subtitle:'Level 1 · Learn to tune the pigment nodes.',target:[4],lanes:1,nodes:3,time:90,alertRate:3.0,heat:6,desc:'A calm stretch of vine. Tune three nodes until their heights add up to the target. Every node on this rail must have a different pigment.'},
 {title:'The Split Canopy',subtitle:'Level 2 · Balance two shafts at once.',target:[5,4],lanes:2,nodes:3,time:105,alertRate:4.1,heat:8,desc:'Two shafts now run side by side. Match both elevation targets, keep all pigments unique on each rail, and watch the quicker predator eyes.'}
];
let level=0,gameState='intro',nodes=[],selected=0,heat=6,alert=0,timeLeft=90,elapsed=0,last=0,sound=true,score=0,particles=[],trailNodeSelected=false;
function setupLevel(n){level=n;const L=levels[level];nodes=[];for(let lane=0;lane<L.lanes;lane++){let arr=[];for(let i=0;i<L.nodes;i++){const startingHeights=level===0?[1,1,0]:level===1?[1,1,0]:[1,2,0];arr.push({lane,index:i,height:startingHeights[i],color:(i+lane)%4,x:0,y:0,phase:Math.random()*6});}nodes.push(...arr)}selected=0;trailNodeSelected=false;heat=L.heat;alert=0;timeLeft=L.time;elapsed=0;score=0;gameState='playing';$('levelTitle').textContent=L.title;$('levelSubtitle').textContent=L.subtitle;$('levelBadge').innerHTML=(level===0?'→ Trail':String(level).padStart(2,'0'))+' <small>/ 03</small>';$('objectiveText').textContent=level===0?'TARGET: 3 ELEVATION STEPS • RAIL A':level===1?'TARGET: 4 ELEVATION STEPS • RAIL A':'TARGET: 5 STEPS • RAIL A   /   4 STEPS • RAIL B';$('overlay').classList.add('hidden');updateTrailHint();updateHUD();}
function showOverlay(kind){gameState=kind;$('overlay').classList.remove('hidden');let title='',text='',icon='🦎',button='';if(kind==='intro'){title=level===0?'Welcome to the Trail':level===1?'Welcome to the Canopy':'The Split Canopy Awaits';text=level===0?'1. Click a glowing node to select it.\n2. Press ↑ to raise or ↓ to lower it until the reading is 3/3.\n3. Keep each node a different pigment; press Space to change its pigment.':levels[level].desc;button=level===0?'Start Trail':level===1?'Start Level 1':'Start Level 2';}else if(kind==='win'){title=level===0?'Trail Cleared!':level===1?'Reading Confirmed!':'Canopy Mastered!';text=level===0?'The trail is clear. Level 1 is opening ahead.':level===1?'Your first elevation reading is stable. The deeper canopy is opening.':'Both shafts are calibrated. You outsmarted the camouflage eyes and completed the field study!';icon='🌿';button=level===0?'Continue to Level 1':level===1?'Continue to Level 2':'Play Again';}else{title=kind==='lose'?'Predator Spotted You':'Time Ran Out';text=kind==='lose'?'The camouflage eyes locked onto your activity. Restart and keep your adjustments controlled.':'The canopy window closed before the reading was complete. Try a faster, cleaner calibration.';icon='👁️';button='Try Again';}
$('overlayIcon').textContent=icon;$('overlayEyebrow').textContent=kind==='win'?'FIELD REPORT • SUCCESS':level===0?'FIELD MANUAL • TRAIL':`FIELD MANUAL • LEVEL ${level}`;$('overlayTitle').textContent=title;$('overlayText').textContent=text;$('overlayText').classList.toggle('trail-steps',kind==='intro'&&level===0);$('mainBtn').innerHTML=button+' <span>→</span>';$('canvasHint').textContent=kind==='win'?'Calibration complete.':'Select a glowing node, then tune its pigment and height.';if(kind==='intro'&&level===0)updateTrailHint();}
function laneNodes(lane){return nodes.filter(n=>n.lane===lane)}
function railConflict(lane){const ns=laneNodes(lane);return ns.some((a,i)=>ns.some((b,j)=>i!==j&&a.color===b.color))}
function laneSum(lane){return laneNodes(lane).reduce((s,n)=>s+n.height,0)}
function complete(){return levels[level].target.every((t,i)=>laneSum(i)===t&&!railConflict(i))}
function updateHUD(){$('heatText').textContent=heat+' / '+levels[level].heat;$('heatBar').style.width=(heat/levels[level].heat*100)+'%';$('alertText').textContent=Math.round(alert)+'%';$('alertBar').style.width=alert+'%';$('timeText').textContent=Math.ceil(timeLeft)+'s';let sum=laneSum(0);$('measureText').textContent=level===0?sum+' / 3':level===1?sum+' / 4':laneSum(0)+' / 5  •  '+laneSum(1)+' / 4';}
function updateTrailHint(){if(level!==0)return;if(!trailNodeSelected){$('canvasHint').textContent='Step 1/3: Click a glowing node to select it.';}else if(laneSum(0)!==3){$('canvasHint').textContent='Step 2/3: Use ↑ or ↓ to reach 3/3 elevation steps.';}else{$('canvasHint').textContent='Step 3/3: Keep each node a different pigment. Use Space to change a pigment.';}}
function shiftColor(){if(gameState!=='playing'||heat<1)return;let n=nodes[selected];n.color=(n.color+1)%4;heat--;alert=Math.min(100,alert+7);burst(n.x,n.y,COLORS[n.color].hex);check();}
function adjustHeight(d){if(gameState!=='playing')return;let n=nodes[selected],next=n.height+d;if(next<0||next>3)return;n.height=next;alert=Math.min(100,alert+4);burst(n.x,n.y,'#d9f39b',5);check();}
function check(){updateHUD();updateTrailHint();if(complete()){score+=Math.ceil(timeLeft)*10+heat*50;showOverlay('win');}else if(nodes.some(n=>false)){}}
function burst(x,y,color,count=12){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,life:1,color});}
function selectNodeAt(x,y){let best=-1,dist=35;nodes.forEach((n,i)=>{let d=Math.hypot(x-n.x,y-n.y);if(d<dist){dist=d;best=i}});if(best>=0){selected=best;if(level===0)trailNodeSelected=true;updateTrailHint();updateHUD();}}
function pointer(e){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;selectNodeAt(x,y)}
canvas.addEventListener('click',pointer);
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='r'){setupLevel(level);return;}if(gameState!=='playing')return;if(e.key===' '){shiftColor()}else if(e.key==='ArrowUp')adjustHeight(1);else if(e.key==='ArrowDown')adjustHeight(-1);else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){selected=(selected+(e.key==='ArrowRight'?1:nodes.length-1))%nodes.length;}});

$('mainBtn').addEventListener('click',()=>{if(gameState==='win'&&level===0)setupLevel(1);else if(gameState==='win'&&level===1)setupLevel(2);else if(gameState==='win'&&level===2)setupLevel(0);else setupLevel(level)});
$('restartBtn').addEventListener('click',()=>setupLevel(level));
$('soundBtn').addEventListener('click',()=>{sound=!sound;$('soundBtn').textContent=sound?'♫ Sound: On':'♫ Sound: Off'});
function drawBackground(t){let g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#153b2d');g.addColorStop(.55,'#0b281f');g.addColorStop(1,'#061710');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
 // distant foliage
 for(let i=0;i<18;i++){let x=(i*73+Math.sin(t*.0003+i)*20)%1000;ctx.fillStyle=i%2?'#1c5038':'#17432f';ctx.beginPath();ctx.ellipse(x,110+(i%4)*65,55,130,Math.sin(i)*.3,0,Math.PI*2);ctx.fill();}
 // vines
 for(let i=0;i<9;i++){let x=35+i*115;ctx.strokeStyle='#39734b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-20,0);ctx.bezierCurveTo(x+50,130,x-55,280,x+15,540);ctx.stroke();ctx.strokeStyle='#79a95b';ctx.lineWidth=2;ctx.stroke();}
 // ground mist
 for(let i=0;i<5;i++){ctx.fillStyle='rgba(100,183,125,.035)';ctx.beginPath();ctx.ellipse(100+i*190,480,180,30,0,0,Math.PI*2);ctx.fill();}
}
function draw(t){ctx.clearRect(0,0,960,540);drawBackground(t);
 const L=levels[level],railX=L.lanes===1?[480]:[315,645];
 // shafts and rail labels
 for(let lane=0;lane<L.lanes;lane++){let x=railX[lane];ctx.fillStyle='rgba(2,13,10,.45)';ctx.fillRect(x-115,65,230,405);ctx.strokeStyle='#527c53';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,82);ctx.lineTo(x,455);ctx.stroke();ctx.strokeStyle='rgba(191,232,132,.45)';ctx.lineWidth=1;ctx.setLineDash([4,9]);ctx.beginPath();ctx.moveTo(x-85,100);ctx.lineTo(x+85,100);ctx.moveTo(x-85,430);ctx.lineTo(x+85,430);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#c6e7b4';ctx.font='11px DM Mono';ctx.textAlign='center';ctx.fillText('RAIL '+(lane===0?'A':'B'),x,48);ctx.fillStyle='#9ab89c';ctx.font='10px DM Mono';ctx.fillText('TARGET  '+L.target[lane]+' STEPS',x,493);
 // target marker
 let targetY=430-L.target[lane]*65;ctx.strokeStyle='#c5f36b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-72,targetY);ctx.lineTo(x+72,targetY);ctx.stroke();ctx.fillStyle='#c5f36b';ctx.fillText('▲',x+85,targetY+4);
 }
 nodes.forEach((n,i)=>{let x=railX[n.lane],y=430-n.height*65;n.x=x+(n.index-1)*58;n.y=y;let c=COLORS[n.color].hex;ctx.strokeStyle='rgba(171,224,143,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(n.x,n.y+19);ctx.lineTo(n.x,n.y+48);ctx.stroke();ctx.fillStyle='rgba(5,17,12,.7)';ctx.beginPath();ctx.arc(n.x,n.y,22,0,Math.PI*2);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(n.x,n.y,17,0,Math.PI*2);ctx.stroke();ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=18;ctx.beginPath();ctx.arc(n.x,n.y,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 if(i===selected&&gameState==='playing'){ctx.strokeStyle='#f1ffb9';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(n.x,n.y,29,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#f2ffc2';ctx.font='10px DM Mono';ctx.textAlign='center';ctx.fillText('SELECTED',n.x,n.y-36);}
 ctx.fillStyle='#d7ebd4';ctx.font='10px DM Mono';ctx.textAlign='center';ctx.fillText('H'+n.height,n.x,n.y+38);
 });
 // conflict indicators
 for(let lane=0;lane<L.lanes;lane++)if(railConflict(lane)){let x=railX[lane];ctx.fillStyle='#ff777d';ctx.font='bold 12px DM Mono';ctx.textAlign='center';ctx.fillText('PIGMENT CLASH!',x,520);}
 // predator eyes, retreat as alert rises
 let eyeX=120+Math.sin(t*.0013)*40,eyeY=130+Math.cos(t*.0017)*30;let eyeAlpha=.25+alert/140;ctx.globalAlpha=eyeAlpha;for(let j=0;j<2;j++){ctx.fillStyle='#18251b';ctx.beginPath();ctx.ellipse(eyeX+j*40,eyeY,19,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffb0a0';ctx.beginPath();ctx.arc(eyeX+6+j*40,eyeY,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#180e0e';ctx.beginPath();ctx.arc(eyeX+7+j*40,eyeY,2,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=.025;ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3)});ctx.globalAlpha=1;
 // boil bubbles
 for(let i=0;i<12;i++){let bx=35+i*82,by=490-((t*.035+i*37)%75);ctx.strokeStyle='rgba(178,231,151,.22)';ctx.beginPath();ctx.arc(bx,by,2+(i%3),0,Math.PI*2);ctx.stroke();}
}
function tick(ts){if(!last)last=ts;let dt=Math.min((ts-last)/1000,.05);last=ts;if(gameState==='playing'){elapsed+=dt;timeLeft-=dt;alert+=levels[level].alertRate*dt;heat=Math.min(levels[level].heat,heat+dt*.38);if(alert>=100)showOverlay('lose');else if(timeLeft<=0)showOverlay('timeout');updateHUD();}draw(ts);requestAnimationFrame(tick);}
setupLevel(0);showOverlay('intro');requestAnimationFrame(tick);
})();