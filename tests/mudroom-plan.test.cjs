'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const layout=require('../assets/js/mud-room-layout.js'),renderer=require('../assets/js/mud-room-plan.js');
const {close}=require('./mudroom-geometry-helper.cjs');
test('v31 coordinates the approved design with fixed shell and source measurements',()=>{
 const p=layout.createPlan();assert.deepEqual(p,layout.createPlan());
 assert.equal(p.study.version,31);
 assert.deepEqual(p.sourceRoom,{width:72,depth:150.5});assert.deepEqual(p.room,{width:72,depth:156});
 assert.deepEqual(p.dimensionChains,{left:[94.125,30,31.875],right:[116,36,4]});
 assert.deepEqual(Object.values(p.walls).map(w=>w.thickness),[5,7,7,5]);
 assert.deepEqual(p.openings.map(o=>[o.wall,o.start,o.width,o.height]),[['left',94.125,30,96],['right',116,36,96]]);
 assert.deepEqual(p.fixtures.find(f=>f.id==='baskets'),{id:'baskets',x:0,y:135,width:16,depth:21,height:108});
 p.cubbies[0].shelves.push(1);assert.deepEqual(layout.createPlan().cubbies[0].shelves,[76.2,86,96]);
});
test('four 20 plus 8 nominal bays total 88, leave 2.5 raw gap and no leaf/cubby area conflict',()=>{
 const p=layout.createPlan(),b=p.fixtures.find(f=>f.id==='bench');
 assert.equal(p.cubbies.length,5);close(b.depth,88);close(b.y+b.depth,113.5);close(116-b.y-b.depth,2.5);
 for(const [i,c] of p.cubbies.entries()){close(c.depth,i===0?8:20);close(c.width,17);close(c.clearWidth,i===0?6.5:18.5);close(c.y,[25.5,33.5,53.5,73.5,93.5][i]);close(c.x,55);}
 close(p.cubbies[4].y,93.5);close(p.cubbies[4].y+p.cubbies[4].depth,113.5);
 assert.deepEqual(p.cubbies.map(c=>c.name),['light-jacket','child-2','child-3','shared-adults','child-1']);
 assert.deepEqual(p.cubbies.map(c=>c.role),['jacket','child','child','adults','child']);
 assert.equal(p.cubbies.flatMap(c=>c.hookMounts).length,20);
 const fit=layout.studyFit(p);close(fit.availableRun,90.5);close(fit.shortfall,0);close(fit.entryOverlap,0);
 for(const s of fit.sweeps)close(s.area,0);
 const bad=layout.createPlan();bad.fixtures.find(f=>f.id==='bench').depth=110;
 assert.ok(layout.studyFit(bad).entryOverlap>19);assert.ok(layout.studyFit(bad).sweeps.some(s=>s.area>1));
});
test('single flush leaf and exact casing chain agree in plan and depth section',()=>{
 const p=layout.createPlan(),d=p.closetDoors[0],t=layout.closetTrimPieces(p),poly=layout.leafPolygon(d,0);
 assert.equal(p.closetDoors.length,1);close(d.x,7);close(d.y,25.5);close(d.leaf,36);close(50-d.x-d.leaf,d.x);
 close(Math.min(...poly.map(v=>v.y)),23.75);close(Math.max(...poly.map(v=>v.y)),25.5);
 close(p.closetEnclosure.clearDepth,23);close(p.closetEnclosure.clearWidth,70.5);
 close(t[0].x,4.375);close(t[1].x,43.125);close(t[1].x+t[1].width,45.625);
 close(t.find(f=>f.id==='cap').width,42);close(t.find(f=>f.id==='cap').bottom+1,102.625);
 close(p.fixtures.find(f=>f.id==='closet-right-front').width,29);
 const entry=layout.leafPolygon(p.doors[0],0);
 close(Math.min(...entry.map(p=>p.x)),71.125);close(Math.max(...entry.map(p=>p.x)),72.875);
});
test('render and v31 archive coordinate five bays and scoped sage elevations without obsolete conflict claims or names',()=>{
 const p=layout.createPlan(),svg=renderer.renderPlan(p);
 assert.equal((svg.match(/data-elevation-bay=/g)||[]).length,5);
 assert.equal((svg.match(/data-bay-width="20"/g)||[]).length,4);
 assert.equal((svg.match(/data-bay-width="8"/g)||[]).length,1);
 assert.equal((svg.match(/data-hook-height="70"/g)||[]).length,10);
 assert.equal((svg.match(/data-hook-height="50.4"/g)||[]).length,10);
 assert.match(svg,/Wood seat 18/);assert.match(svg,/class="wood-seat"/);
 assert.match(svg,/data-elevation-light-jacket="folded"/);
 assert.equal((svg.match(/<svg\b/g)||[]).length,5);
 assert.match(svg,/48″ coat/);assert.match(svg,/23 D inside/);assert.match(svg,/FLUSH/);
 assert.equal((svg.match(/data-wire-basket=/g)||[]).length,6);
 assert.equal((svg.match(/data-bag-right-divider=/g)||[]).length,1);
 assert.doesNotMatch(svg,/UNRESOLVED 2D STUDY|21.5&quot; short|Entry sweep hits row|Peter|Lila|Jacob|Ada|Lucas/);
 assert.equal((svg.match(/class="storage-elevation painted-storage-elevation"/g)||[]).length,2);
 assert.match(svg,/class="painted-storage" data-fixture="baskets"/);
 const archive=renderer.renderStudySVG(p,fs.readFileSync('assets/css/mud-room.css','utf8'));
 assert.match(archive,/\.cabinet-door\{fill:#FAF9F5/);
 assert.match(archive,/\.wood-seat\{fill:#a67442/);
 assert.match(svg,/Slide mount gap 18 NOMINAL; wire BODY 17 W/);
 assert.match(svg,/CC-A-LB5-18-713HC-CL/);
 assert.match(svg,/Inside 19.5 W × 15.25 D/);
 assert.match(svg,/Front → garage/);
 assert.match(svg,/Case 17 D \/ clear 16.25; seat 22 D \/ lip 5/);
 assert.match(svg,/Hooks x63.125; 8&quot; bay at closet end/);
 const elevations=[...svg.matchAll(/<g data-elevation-bay="bay-(\d)"[\s\S]*?(?=<g data-elevation-bay=|<\/svg>)/g)];
 assert.equal(elevations.length,5);
 for(const [i,m] of elevations.entries()) {
   assert.equal((m[0].match(/data-elevation-boot=/g)||[]).length,i===4?2:0);
   assert.equal(m[0].includes('+ flat bag'),i===4);
   assert.equal(m[0].includes('48″ coat'),i===3);
 }
 assert.match(svg,/<rect x="55.125" y="96.5" width="16" height="6.5" class="approach"/);
 assert.match(svg,/<rect x="52.625" y="27.863" width="18" height="3.275"/);
 assert.equal(fs.readFileSync('assets/images/plans/mud-room-study-v31.svg','utf8'),archive);
 assert.match(svg,/class="room-wall-finish" data-enclosure="left"/);
 assert.match(svg,/class="room-wall-finish" data-enclosure="right"/);
 assert.doesNotMatch(archive,/<div|<foreignObject/);
});
test('all thirty earlier vector studies remain historical artifacts, not rebuilt baselines',()=>{
 for(let i=1;i<=30;i++)assert.ok(fs.statSync(`assets/images/plans/mud-room-study-v${i}.svg`).size>1000);
 const old=fs.readFileSync('assets/images/plans/mud-room-study-v15.svg','utf8');
 assert.match(old,/UNRESOLVED 2D STUDY/);assert.match(old,/21.5/);
 assert.match(fs.readFileSync('assets/images/plans/mud-room-study-v13.svg','utf8'),/80/);
});
test('desktop defaults to coordinated 3D with readable 2D available',()=>{
 const html=fs.readFileSync('mud-room.html','utf8');
 assert.match(html,/<option value="3d" selected>/);assert.match(html,/id="mudroom-3d" class="mudroom-3d">/);
 assert.match(html,/id="mudroom-plan" class="mudroom-plan" hidden>/);
 assert.doesNotMatch(html,/3D remains v25/);
 assert.match(html,/href="https:\/\/customclosets\.com\/accessories\/p\/classic-18in-closet-wire-basket/);
 for(const id of ['mudroom-mode','mudroom-view','mudroom-grid-toggle','mudroom-reset'])assert.match(html,new RegExp(`id="${id}"`));
});

test('one fresh canonical factory supplies approved backing and basket spacing to both views',()=>{
 const baseline=layout.createPlan(), before=JSON.stringify(baseline), p=layout.create2DPlan();
 assert.equal(p.study.version,31);assert.equal(p.study.twoDOnly,undefined);
 assert.deepEqual(p,baseline);
 assert.equal(p.cubbyBacking.addedThickness,0);
 for(const field of ['room','fixtures','cubbies','openings','doors','closetDoors'])assert.deepEqual(p[field],baseline[field]);
 assert.deepEqual(p.baskets.bottoms,[2,12.3,22.6,32.9,43.2,53.5]);
 close(p.baskets.floorClearance,2);
 for(let i=1;i<p.baskets.bottoms.length;i++)close(p.baskets.bottoms[i]-p.baskets.bottoms[i-1]-p.baskets.height,3);
 const top=p.baskets.bottoms.at(-1)+p.baskets.height;
 close(top,60.8);close(p.baskets.shelfBottoms[0],62.8);close(p.baskets.shelfBottoms[0]-top,2);
 assert.deepEqual(p.baskets.shelfBottoms,[62.8,80]);
 assert.ok(p.baskets.shelfBottoms[0]+.75<p.baskets.shelfBottoms[1]);
 const svg=renderer.renderPlan(p);
 assert.equal((svg.match(/data-backing="vertical-v-groove"/g)||[]).length,5);
 assert.equal((svg.match(/class="v-groove"/g)||[]).length,17);
 assert.match(svg,/data-basket-shelf-bottom="62.8"/);
 assert.match(svg,/Bottom basket 2″ above floor/);
 assert.match(svg,/10.3 pitch \/ 3 gap/);assert.match(svg,/2 clear/);
 assert.equal((svg.match(/data-basket-gap="3"/g)||[]).length,5);
 assert.match(svg,/<a href="https:\/\/customclosets\.com/);
 const archive=renderer.renderStudySVG(p,fs.readFileSync('assets/css/mud-room.css','utf8'));
 assert.equal(fs.readFileSync('assets/images/plans/mud-room-study-v31.svg','utf8'),archive);
 p.baskets.bottoms[0]=999;p.cubbies[0].depth=999;
 assert.equal(JSON.stringify(layout.createPlan()),before);
 assert.deepEqual(baseline.baskets.bottoms,[2,12.3,22.6,32.9,43.2,53.5]);
 assert.equal(baseline.cubbyBacking.style,'vertical-v-groove');
});

test('the actual browser mount renders the 2D draft and three-inch vertical gaps, not old 3D data',()=>{
 const target={innerHTML:''};
 vm.runInNewContext(fs.readFileSync('assets/js/mud-room-plan.js','utf8'),{
   MudroomLayout:layout,document:{getElementById:id=>{assert.equal(id,'mudroom-plan');return target;}}
 });

 test('desktop drawing widths scale the smallest text above fourteen pixels and basket case above 180',()=>{
  const css=fs.readFileSync('assets/css/mud-room.css','utf8'),svg=renderer.renderPlan(layout.createPlan());
  assert.match(css,/grid-template-columns:1fr/);
  const minPlan=Number(css.match(/\.mudroom-plan>svg\{min-width:(\d+)px/)[1]);
  const minBasket=Number(css.match(/svg:nth-child\(3\)\{[^}]*min-width:(\d+)px/)[1]);
  const viewWidth=Number(svg.match(/viewBox="-48 -30 (\d+)/)[1]);
  const minFont=Number(css.match(/\.mudroom-plan \.legend\{font-size:([\d.]+)px/)[1]);
  assert.ok(minPlan/viewWidth*minFont>=14);
  assert.ok(minBasket/128*21>=180);
  assert.match(svg,/Spec 01.100/);assert.match(svg,/Front hole 80mm/);
  const p=layout.createPlan(),joints=p.cubbies.flatMap(c=>layout.backingJoints(p,c));
  const lines=[...svg.matchAll(/<line x1="([^"]+)"[^>]*class="v-groove"/g)].map(m=>Number(m[1]));
  assert.equal(lines.length,17);lines.forEach((v,i)=>close(v,joints[i]-25.5));
 });
 assert.match(target.innerHTML,/Mudroom v31/);
 assert.equal((target.innerHTML.match(/data-backing="vertical-v-groove"/g)||[]).length,5);
 const baskets=[...target.innerHTML.matchAll(/<g data-wire-basket="\d"><rect x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"/g)];
 assert.equal(baskets.length,6);
 close(108-Number(baskets[0][1])-Number(baskets[0][2]),2);
 for(let i=1;i<baskets.length;i++)close(Number(baskets[i-1][1])-Number(baskets[i][1])-Number(baskets[i][2]),3);
 assert.doesNotMatch(target.innerHTML,/Top basket nearly 100/);
 assert.equal((target.innerHTML.match(/data-basket-gap="3"/g)||[]).length,5);
});
