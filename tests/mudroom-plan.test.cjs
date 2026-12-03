'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const layout=require('../assets/js/mud-room-layout.js'),renderer=require('../assets/js/mud-room-plan.js');
const {close}=require('./mudroom-geometry-helper.cjs');
test('v18 is one cumulative fresh source for both modes, with fixed shell and source measurements',()=>{
 const p=layout.createPlan();assert.deepEqual(p,layout.create2DPlan());
 assert.deepEqual(p.sourceRoom,{width:72,depth:150.5});assert.deepEqual(p.room,{width:72,depth:156});
 assert.deepEqual(p.dimensionChains,{left:[94.125,30,31.875],right:[116,36,4]});
 assert.deepEqual(Object.values(p.walls).map(w=>w.thickness),[5,7,7,5]);
 assert.deepEqual(p.openings.map(o=>[o.wall,o.start,o.width,o.height]),[['left',94.125,30,96],['right',116,36,96]]);
 assert.deepEqual(p.fixtures.find(f=>f.id==='baskets'),{id:'baskets',x:0,y:140,width:21,depth:16,height:108});
 p.cubbies[0].shelves.push(1);assert.deepEqual(layout.createPlan().cubbies[0].shelves,[76.2,86,96]);
});
test('four 22 nominal bays total 88, leave 2.5 raw gap and no leaf/cubby area conflict',()=>{
 const p=layout.createPlan(),b=p.fixtures.find(f=>f.id==='bench');
 assert.equal(p.cubbies.length,4);close(b.depth,88);close(b.y+b.depth,113.5);close(116-b.y-b.depth,2.5);
 for(const [i,c] of p.cubbies.entries()){close(c.depth,22);close(c.width,22);close(c.clearWidth,20.5);close(c.y,25.5+i*22);close(c.x,50);}
 assert.deepEqual(p.cubbies.map(c=>c.role),['child','child','child','adults']);
 assert.equal(p.cubbies.flatMap(c=>c.hookMounts).length,15);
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
test('render and v18 archive coordinate four roles without obsolete red conflict claims or names',()=>{
 const p=layout.createPlan(),svg=renderer.renderPlan(p);
 assert.equal((svg.match(/data-elevation-bay=/g)||[]).length,4);
 assert.equal((svg.match(/data-bay-width="22"/g)||[]).length,4);
 assert.equal((svg.match(/<svg\b/g)||[]).length,5);
 assert.match(svg,/48″ coat/);assert.match(svg,/23 D inside/);assert.match(svg,/FLUSH/);
 assert.equal((svg.match(/data-wire-basket=/g)||[]).length,6);
 assert.equal((svg.match(/data-bag-right-divider=/g)||[]).length,1);
 assert.doesNotMatch(svg,/UNRESOLVED 2D STUDY|21.5&quot; short|Entry sweep hits row|Peter|Lila|Jacob|Ada|Lucas/);
 const archive=renderer.renderStudySVG(p,fs.readFileSync('assets/css/mud-room.css','utf8'));
 assert.equal(fs.readFileSync('assets/images/plans/mud-room-study-v18.svg','utf8'),archive);
 assert.doesNotMatch(archive,/<div|<foreignObject/);
});
test('all seventeen earlier vector studies remain historical artifacts, not rebuilt baselines',()=>{
 for(let i=1;i<=17;i++)assert.ok(fs.statSync(`assets/images/plans/mud-room-study-v${i}.svg`).size>1000);
 const old=fs.readFileSync('assets/images/plans/mud-room-study-v15.svg','utf8');
 assert.match(old,/UNRESOLVED 2D STUDY/);assert.match(old,/21.5/);
 assert.match(fs.readFileSync('assets/images/plans/mud-room-study-v13.svg','utf8'),/80/);
});
test('desktop defaults to 3D with optional plan and minimal toolbar',()=>{
 const html=fs.readFileSync('mud-room.html','utf8');
 assert.match(html,/<option value="3d" selected>/);assert.match(html,/id="mudroom-plan" class="mudroom-plan" hidden/);
 assert.doesNotMatch(html,/NEEDS REVISION|3D remains v13/);
 for(const id of ['mudroom-mode','mudroom-view','mudroom-grid-toggle','mudroom-reset'])assert.match(html,new RegExp(`id="${id}"`));
});
