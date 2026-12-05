'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const layout = require('../assets/js/prep-kitchen-layout.js');
const geometry = require('../assets/js/prep-kitchen-geometry.js');

// Dependency-free box-scene harness. Browser checks additionally use real
// Three.js Box3 after updateMatrixWorld, including the rotated south assembly.
class Group {
  updateMatrixWorld() {}
  worldToLocal(p) { return p; }
  traverse(fn) { fn(this); this.children.forEach(c => c.traverse(fn)); }
  constructor() {
    this.children = []; this.userData = {}; this.visible = true;
    this.position = { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }); } };
    this.rotation = { y: 0 };
  }
  add(...children) { children.forEach(child => { child.parent = this; this.children.push(child); }); }
}
class Mesh extends Group {
  constructor(geometry, material) { super(); Object.assign(this, { geometry, material }); }
}
class BoxGeometry {
  constructor(width, height, depth) { Object.assign(this, { width, height, depth }); }
}
class CylinderGeometry extends BoxGeometry {
  constructor(top, bottom, height) { super(Math.max(top,bottom)*2, height, Math.max(top,bottom)*2); }
}
class SpotLight extends Group {
  constructor(color, intensity, distance, angle, penumbra, decay) {
    super(); Object.assign(this, { color, intensity, distance, angle, penumbra, decay, castShadow: false });
    this.target = new Group();
  }
}
class Shape {
  constructor() { this.holes = []; }
  moveTo() {}
  lineTo() {}
  closePath() {}
  absarc(...arc) { this.arc = arc; }
}
class ShapeGeometry extends BoxGeometry {
  constructor(shape) { super(0, 0, 0); this.shape = shape; }
}
const THREE = { Vector3: class {}, Group, Mesh, BoxGeometry, CylinderGeometry, SpotLight, Shape, Path: Shape, ShapeGeometry, FrontSide: 0, MeshStandardMaterial: class { constructor(options) { Object.assign(this, options); } } };
function build() {
  const plan = layout.createPlan(), before = JSON.stringify(plan);
  const model = geometry.build(THREE, layout, plan);
  assert.equal(JSON.stringify(plan), before, '3D must not mutate approved 2D');
  return { ...model, plan, find: name => model.parts.find(part => part.name === name) };
}
test('Camera cutaway restores opposite walls and preserves white backings and lighting', () => {
  const m = build();
  const aim = { x: 7.875, z: 3.75, clone() { return {x:this.x,z:this.z}; } };
  for (const [x,z,wall] of [[-3,3,'west'],[20,3,'east'],[8,-3,'north'],[8,12,'south'],[8,3,null],[8,3.75,null]]) {
    m.updateCutaway({ getWorldPosition() { return {x,z}; } }, aim);
    m.group.traverse(p => {
      if (p.userData.boundaryWall) assert.equal(p.visible,p.userData.boundaryWall!==wall,p.name);
    });
    for (const p of m.parts.filter(p=>p.userData.cabinetBack)) {
      assert.equal(p.visible,true); assert.equal(p.userData.boundaryWall,undefined);
      assert.equal(p.material.color,'#F3EFE6'); assert.equal(p.material.opacity,1);
    }
  }
  for (const enabled of [true,false,true]) {
    m.setCeilingLightsVisible(enabled);
    assert.equal(m.ceilingFixtures.length,3);
    m.ceilingFixtures.forEach(f=>assert.equal(f.visible,enabled));
    m.lights.forEach(l=>assert.equal(l.intensity,0));
    assert.equal(m.find('general-light-1').material.emissiveIntensity,0);
    m.setView('Room');
    m.updateCutaway({getWorldPosition(){return {x:8,z:-3};}},aim);
    m.lights.forEach(l=>assert.equal(l.intensity,0));
    m.ceilingFixtures.forEach(f=>assert.equal(f.visible,enabled));
  }
  for(const [x,z,ax,az,wall] of [[8,14,8,7.5+1e-14,'south'],[20,3,15.75+1e-14,3,'east'],[-3,3,-1e-14,3,'west'],[8,-3,8,-1e-14,'north']]) {
    m.updateCutaway({getWorldPosition(){return {x,z};}},{clone(){return {x:ax,z:az};}});
    m.group.traverse(p=>{if(p.userData.boundaryWall)assert.equal(p.visible,p.userData.boundaryWall!==wall,'boundary roundoff/'+p.name);});
    assert.ok(m.parts.filter(p=>p.userData.cabinetBack).every(p=>p.visible));
  }
});
function bounds(mesh) {
  assert.ok(mesh, 'constituent must exist');
  const g = mesh.geometry, points = [];
  for (const x of [-g.width / 2, g.width / 2])
    for (const y of [-g.height / 2, g.height / 2])
      for (const z of [-g.depth / 2, g.depth / 2]) {
        let p = { x, y, z };
        for (let n = mesh; n; n = n.parent) {
          const c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y);
          p = { x: p.x * c + p.z * s + n.position.x, y: p.y + n.position.y,
            z: -p.x * s + p.z * c + n.position.z };
        }
        points.push(p);
      }
  return Object.fromEntries(['x', 'y', 'z'].map(axis => [axis, [
    Math.min(...points.map(p => p[axis])) * 12,
    Math.max(...points.map(p => p[axis])) * 12
  ]]));
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b} inches`);
test('Entrance has white casing on both wall faces, full30 by96 clear and scribed base ends', () => {
  const m = build(), trim = m.parts.filter(p => p.name.startsWith('entrance-'));
  assert.equal(trim.filter(p => p.name.endsWith('-head') && !p.name.includes('-liner-')).length, 2);
  const liner = id => bounds(m.find(`entrance-liner-${id}`));
  near(liner('left').z[0],32.25); near(liner('left').z[1],33);
  near(liner('right').z[0],63); near(liner('right').z[1],63.75);
  near(liner('right').z[0]-liner('left').z[1],30);
  near(liner('head').y[0],96); near(liner('head').y[1],96.75);
  for (const id of ['left','right','head']) {
    near(liner(id).x[0],-5); near(liner(id).x[1],0);
    assert.equal(m.find(`entrance-liner-${id}`).material.color,'#FFFFFF');
    for (const q of m.parts.filter(p=>/^wall-west-|^passage-head$|^entrance-/.test(p.name) && p.name!==`entrance-liner-${id}`))
      assert.equal(overlap(liner(id),bounds(q)),false,`liner ${id}/${q.name}`);
  }
  assert.equal(trim.filter(p => p.name.includes('-side-')).length, 4);
  assert.equal(trim.filter(p => p.name.endsWith('-cap')).length, 2);
  for (const face of ['interior', 'front']) {
    const b = id => bounds(m.find(`entrance-${face}-${id}`));
    const normal = face === 'interior' ? [0, .75] : [-5.75, -5];
    for (const id of ['side-left', 'side-right', 'head']) {
      b(id).x.forEach((v, i) => near(v, normal[i]));
      assert.equal(m.find(`entrance-${face}-${id}`).material.color, '#FFFFFF');
    }
    near(b('side-left').z[0], 29.5); near(b('side-left').z[1], 33);
    near(b('side-right').z[0], 63); near(b('side-right').z[1], 66.5);
    near(b('side-left').y[0], 0); near(b('side-left').y[1], 96);
    near(b('head').y[0], 96); near(b('head').y[1], 101.5);
    near(b('cap').y[0], 101.5); near(b('cap').y[1], 102.25);
    near(108 - b('cap').y[1], 5.75);
  }
  const runs = m.plan.baseboard.runs.filter(r => r.wall === 'west');
  assert.deepEqual(runs.map(r => [r.y, r.y + r.depth]), [[25.5, 29.5], [66.5, 74]]);
  for (const p of trim) {
    const a = bounds(p);
    assert.ok(a.z[1] <= 33 + 1e-6 || a.z[0] >= 63 - 1e-6 || a.y[0] >= 96 - 1e-6, 'no trim in swept clear passage');
    for (const q of m.parts.filter(q => q.userData.wallBase || m.plan.ceilingLights.some(f=>f.id===q.name))) {
      const b = bounds(q);
      assert.ok(!['x','y','z'].every(axis => Math.min(a[axis][1], b[axis][1]) - Math.max(a[axis][0], b[axis][0]) > 1e-6), 'no positive base/light overlap');
    }
  }
  for (const view of ['Top', 'Room', 'Pantry', 'Room']) {
    m.setView(view); assert.ok(trim.every(p => p.visible));
  }
});
test('Ceiling matches beige walls at108 AFF, downward one-sided with three fixture apertures', () => {
  const m = build(), ceiling = m.find('ceiling-finish');
  assert.equal(m.plan.finishes.ceiling, '#D1C7B8');
  assert.equal(m.plan.finishes.ceilingName, m.plan.finishes.wallName);
  assert.equal(ceiling.material.color, m.find('wall-south').material.color);
  assert.equal(ceiling.material.side, THREE.FrontSide);
  near(ceiling.position.y * 12, 108);
  near(ceiling.rotation.x, Math.PI / 2);
  assert.equal(ceiling.geometry.shape.holes.length, 3);
  ceiling.geometry.shape.holes.forEach((hole, i) => {
    const fixture = m.plan.ceilingLights[i];
    assert.deepEqual(hole.arc, [fixture.x / 12, fixture.y / 12, fixture.diameter / 24, 0, Math.PI * 2, true]);
  });
  assert.equal(m.lights.length, 3);
  assert.equal(m.find('pantry-shelf-back-0-0').material.color, '#F3EFE6');
  for (const view of ['Top', 'Room', 'Pantry', 'Room']) {
    m.setView(view);
    assert.equal(ceiling.visible, true, 'backface culling, not camera callbacks');
  }
});
const overlap = (a, b) => ['x', 'y', 'z'].every(axis =>
  Math.min(a[axis][1], b[axis][1]) - Math.max(a[axis][0], b[axis][0]) > 1e-6);

test('Owner sixteen-inch storage keeps fixed rear plane and full supported appliance footprints', () => {
  const m = build(), shelf = bounds(m.find('pantry-shelf-shelf-32-0'));
  const back = bounds(m.find('pantry-shelf-back-0-0'));
  near(shelf.z[0], 74); near(shelf.z[1], 89.5);
  near(back.z[0], shelf.z[1]); near(back.z[1], 90);
  for (const p of m.parts.filter(p => /^pantry-shelf-shelf-|^cleaning-alcove-(shelf-|top$)/.test(p.name))) {
    near(bounds(p).z[0], 74); near(bounds(p).z[1], back.z[0]);
  }
  for (const p of m.parts.filter(p => /^(pantry-shelf|cleaning-alcove)-(left|right)(-upper)?$/.test(p.name))) {
    near(bounds(p).z[0], 74); near(bounds(p).z[1], 90);
  }
  for (const id of ['coffee-maker', 'crockpot']) {
    const e = m.plan.equipment.find(e => e.id === id);
    assert.ok(e.x >= shelf.x[0] && e.x + e.width <= shelf.x[1], `${id} in one supported bay`);
    assert.ok(e.y >= shelf.z[0] && e.y + e.depth <= shelf.z[1], `${id} fully supported in depth`);
    near(e.bottom, shelf.y[1]);
  }
  const coffee = m.plan.equipment.find(e => e.id === 'coffee-maker');
  near(coffee.y - shelf.z[0], 4.1); near(back.z[0] - coffee.y - coffee.depth, .1);
  near(shelf.z[0] - bounds(m.find('counter-left')).z[1], m.plan.aisle.counterToPantryInches);
});

test('Sideways full-size dock rotates its entrance, with honest robot approach limit', () => {
  const m = build(), mesh = m.find('dreame-dock-proxy'), dock = bounds(mesh);
  near(mesh.geometry.width * 12, 13.4); near(mesh.geometry.depth * 12, 18);
  near(mesh.parent.rotation.y, Math.PI / 2);
  const front = bounds(m.find('dreame-dock-front'));
  near(front.x[0], dock.x[0]); near(front.x[1] - front.x[0], .15);
  near(front.z[0] - dock.z[0], 1);
  near(bounds(m.find('pantry-shelf-back-3-0')).z[0] - dock.z[1], 1.5);
  near(88.75 - dock.z[1], .75);
  const pulls = bounds(m.find('end-drawer-bank-drawer-0-pull'));
  near(71.5 - pulls.z[1], 46.375);
  near(dock.z[0] - pulls.z[1], 49.475);
  const radius = 350 / 25.4 / 2, center = (dock.z[0] + dock.z[1]) / 2;
  near(center - radius - pulls.z[1], 49.28523622047244);
  const approach = { x: [150, dock.x[0]], y: [0, 4], z: [center - radius, center + radius] };
  assert.ok(overlap(approach, bounds(m.find('pantry-shelf-upright-3'))));
  assert.equal(m.plan.storage.robotDock.robotRendered, false);
  assert.match(m.plan.notes, /STORAGE POSE ONLY/);
});

test('Exposed white flat base follows finished floor, passage and host-wall cutaway', () => {
  const m = build(), bases = m.parts.filter(p => p.userData.wallBase && p.userData.wall !== 'south');
  assert.equal(bases.length, 3);
  const expected = [[[0,.75],[25.5,29.5]], [[0,.75],[66.5,74]], [[188.25,189],[25.5,74]]];
  const finish = bounds(m.parts.find(p => p.name.startsWith('hardwood-'))).y[1];
  bases.forEach((p, i) => {
    const b = bounds(p);
    b.x.forEach((v,j) => near(v, expected[i][0][j]));
    b.z.forEach((v,j) => near(v, expected[i][1][j]));
    near(b.y[0], finish); near(b.y[1] - finish, 8);
    near(b.x[1] - b.x[0], .75);
    assert.equal(p.material.color, '#FFFFFF');
    for (const other of m.parts.filter(q => q !== p && !/^(floor|hardwood-|grid-)/.test(q.name)))
      assert.equal(overlap(b, bounds(other)), false, `${p.name}/${other.name}`);
    assert.equal(overlap(b, {x:[0,.75], y:[0,96], z:[33,63]}), false);
  });

  for (const view of ['Top','Pantry','Room','Window','Top','Sink']) {
    m.setView(view);
    bases.forEach(p => assert.equal(p.visible, p.userData.wall !== 'west' || view !== 'Top'));
  }
});

test('Room base is omitted behind all five backed floor bays, including cleaning', () => {
    const m = build();
    assert.equal(m.plan.walls.south.compass, 'west');
    const bases = m.parts.filter(p => p.userData.wallBase && p.userData.wall === 'south');
    assert.equal(bases.length, 0);
    assert.equal(m.plan.baseboard.runs.filter(r=>r.wall==='south').length,0);
    const backs=m.parts.filter(p=>p.userData.cabinetBack);
    assert.equal(backs.length,32);
    for(const p of backs) {
      assert.equal(p.material.color,'#F3EFE6');
      for(const base of m.parts.filter(q=>q.userData.wallBase))
        assert.equal(overlap(bounds(p),bounds(base)),false);
    }
    for (const view of ['Pantry','Top','Room','Top','Pantry','Room']) {
      m.setView(view);
      bases.forEach(p => assert.equal(p.visible, view !== 'Top'));
      assert.equal(m.find('wall-south').visible, view !== 'Top');
    }
});

test('Flat white sill returns meet frame rails and casing without tiers or crossing solids', () => {
  const m = build(), b = name => bounds(m.find(name));
  const sill = b('east-sill-edge');
  for (const id of ['east-casing-left', 'east-casing-right', 'east-shared-mullion-0', 'east-shared-mullion-1']) {
    const side = b(id);
    near(side.y[0], sill.y[1]);
    near(side.z[1], sill.z[1]);
    assert.equal(overlap(side, sill), false, id);
  }
  for (const o of m.plan.openings.filter(o => o.type === 'window')) {
    const south = o.id === 'south-window', normal = south ? 'x' : 'z', tangent = south ? 'z' : 'x';
    const ret = b(`${o.id}-jamb-sill`), rail = b(`${o.id}-frame-bottom`);
    near(ret.y[1], rail.y[1]);
    // South local +z points into the room along world -x.
    near(ret[normal][south ? 1 : 0], rail[normal][south ? 0 : 1]);
    near(ret[tangent][0], o.start);
    near(ret[tangent][1], o.start + o.width);
    const casing = b(south ? 'south-window-casing-left' : 'east-casing-left');
    near(ret[normal][south ? 0 : 1], casing[normal][south ? 0 : 1]);
    const trim = m.parts.filter(p => p.name.startsWith(o.id + '-') && /frame-|jamb-|casing-/.test(p.name));
    for (const p of trim.filter(p => !p.name.endsWith('jamb-sill')))
      assert.equal(overlap(ret, bounds(p)), false, `${o.id} sill/${p.name}: contact only`);
    assert.equal(m.find(`${o.id}-jamb-sill`).material.color, '#FFFFFF');
  }
  for (const tile of m.parts.filter(p => p.name.startsWith('east-tile-backsplash-'))) {
    const tb = bounds(tile);
    near(sill.z[1] - tb.z[1], .25);
    for (const trim of m.parts.filter(p => /^(east-casing|east-shared|east-sill|east-window.*jamb-sill)/.test(p.name)))
      assert.equal(overlap(tb, bounds(trim)), false, `${tile.name}/${trim.name}`);
  }
  near(b('east-tile-backsplash-0').y[1], sill.y[0]);
});

test('Tile grout is a shared procedural running-bond repeat, not individual tile meshes', () => {
  const fills = [], canvases = [];
  class Material {
    constructor(options) { Object.assign(this, options); this.color = { set() {} }; }
    clone() { return new Material({}); }
  }
  class Texture {
    constructor(image) { this.image=image; this.repeat={set(...v){this.value=v;}}; this.offset={set(...v){this.value=v;}}; }
    clone() { return new Texture(this.image); }
  }
  const context = {
    document: { createElement(tag) {
      assert.equal(tag,'canvas');
      const tile=canvases.length===0;
      const canvas={getContext:()=>({fillRect(...rect){if(tile)fills.push(rect);},fillText(){},set fillStyle(value){}})};
      canvases.push(canvas); return canvas;
    }},
    module:{exports:{}}
  };
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../assets/js/prep-kitchen-geometry.js'),'utf8'),context);
  const plan=layout.createPlan();
  const m=context.module.exports.build({...THREE,MeshStandardMaterial:Material,CanvasTexture:Texture},layout,plan);
  const slabs=m.parts.filter(p=>p.name.startsWith('east-tile-backsplash-'));
  assert.equal(slabs.length,plan.backsplash.segments.length);
  assert.equal(new Set(slabs.map(s=>s.material.map.image)).size,1);
  const [background,...grout]=fills;
  const size=canvases[0].width, joint=size*plan.backsplash.groutWidth/plan.backsplash.tileWidth;
  assert.deepEqual(background,[0,0,size,size]);
  // Two horizontal courses per repeat and alternating half-tile vertical joints.
  assert.deepEqual(grout,[[0,0,size,joint],[0,size/2,size,joint],[0,0,joint,size/2],[size/2,size/2,joint,size/2]]);
  for(let i=0;i<slabs.length;i++) {
    assert.equal(slabs[i].material.map.image,canvases[0]);
    near(slabs[i].material.map.repeat.value[0],plan.backsplash.segments[i].width/4);
    near(slabs[i].material.map.repeat.value[1],plan.backsplash.segments[i].height/4);
  }
});

test('Owner equipment has exact counts and full constituent envelopes, shared with 2D', () => {
  const m = build(), svg = require('../assets/js/prep-kitchen-plan.js').renderPlan(m.plan);
  assert.equal(m.plan.equipment.length, 8);
  assert.equal(m.group.children.filter(p => p.userData.equipment).length, 8);
  assert.equal(m.plan.equipment.filter(e => e.kind === 'vacuum').length, 1);
  assert.equal(m.parts.some(p => /dry-vac|wet-vac-reserved/.test(p.name)), false);
  const totalBounds = id => {
    const pieces = m.parts.filter(p => p.parent.name === id).map(bounds);
    return Object.fromEntries(['x','y','z'].map(a => [a,[Math.min(...pieces.map(b=>b[a][0])),Math.max(...pieces.map(b=>b[a][1]))]]));
  };
  for (const e of m.plan.equipment) {
    const b = totalBounds(e.id);
    for (const [a,lo,size] of [['x',e.x,e.width],['y',e.bottom,e.height],['z',e.y,e.depth]]) {
      near(b[a][0],lo); near(b[a][1],lo+size);
    }
    assert.equal((svg.match(new RegExp(`data-equipment="${e.id}"`, 'g'))||[]).length, 1);
    for (const p of m.parts.filter(p=>p.parent.name === e.id))
      for (const q of m.parts.filter(p=>/^(pantry-shelf-|cleaning-alcove-|counter-|east-window|east-casing|east-shared|sink-|faucet-|drinking-water-|soap-)/.test(p.name)))
        assert.equal(overlap(bounds(p), bounds(q)), false, `${p.name}/${q.name}`);
  }
  const vac = totalBounds('bissell-4329f');
  near(vac.x[1]-vac.x[0],10.5); near(vac.z[1]-vac.z[0],10.8); near(vac.y[1],43.5);
  const vacuum = m.plan.equipment.find(e=>e.kind==='vacuum');
  assert.equal(vacuum.weightLb,10);
  assert.equal(vacuum.trayVerified,false);
  assert.equal(m.parts.filter(p=>p.name==='dreame-dock-proxy').length,1);
  assert.equal((svg.match(/data-can="/g)||[]).length,6);
  assert.equal((svg.match(/data-sink-hardware="/g)||[]).length,3);
  const row = m.plan.equipment.filter(e=>e.bottom===37);
  assert.deepEqual(row.map(e=>e.id),['vitamix','air-fryer','toaster','rice-cooker','mixer']);
  row.forEach((e,i)=>{
    assert.ok(svg.includes(`<rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.depth}" class="utility"`), `${e.id} full-size shared 2D footprint`);
    const rear = e.id === 'mixer' ? .75 : .5;
    assert.equal(e.y, rear, `${e.id} canonical wall offset`);
    const b = totalBounds(e.id);
    near(b.z[0], rear);
    near(b.z[0] - .5, e.id === 'mixer' ? .25 : 0);
    assert.ok((['rice-cooker','toaster','air-fryer'].includes(e.id) ? e.x>=.5 && e.x+e.width<80.5 : e.x>=108.5) && e.x+e.width<=188.5);
    assert.ok(e.y>=.5 && e.y+e.depth<=25.5);
  });
  near(row[0].x,165.6);
  near(row.at(-1).x+row.at(-1).width,188.5);
  near(189-row.at(-1).x-row.at(-1).width,.5);
  assert.deepEqual(row.map(e=>[e.x,e.y,e.width,e.depth,e.height,e.bottom]),[
    [165.6,.5,8,11,18,37],
    [.5,.5,12.6,16.3,14.17,37],
    [23.225,.5,11,6.5,7.2,37],
    [13.6,.5,9.125,7.5,7.5,37],
    [174.1,.75,14.4,10.9,14.5,37]
  ]);
  near(totalBounds('air-fryer').x[0],.5);
  near(totalBounds('rice-cooker').x[0]-totalBounds('air-fryer').x[1],.5);
  near(totalBounds('toaster').x[0]-totalBounds('rice-cooker').x[1],.5);
  near(80.5-totalBounds('toaster').x[1],46.275);
  near(totalBounds('vitamix').x[0]-108.5,57.1);
  near(totalBounds('mixer').x[0]-totalBounds('vitamix').x[1],.5);
  near(25.5 - Math.max(...row.map(e => totalBounds(e.id).z[1])), 8.7);
  const all = m.plan.equipment.map(e=>totalBounds(e.id));
  all.forEach((p,i)=>all.slice(i+1).forEach(q=>assert.equal(overlap(p,q),false)));
  for (const e of m.plan.equipment.filter(e=>e.bottom===32.75)) {
    assert.ok(e.y>=74 && e.y+e.depth<=89.5, '15.5 usable board, not nominal16');
    assert.ok(e.bottom+e.height<=46);
  }
  const coffee = m.plan.equipment.find(e=>e.id==='coffee-maker');
  near(89.5-coffee.y-coffee.depth,.1); near(coffee.y-74,4.1);
  near(46-coffee.bottom-coffee.height,1.15);
});

test('Six varied front-row cans and three distinct gold sink fixtures clear physical constituents', () => {
  const m = build(), cans = m.parts.filter(p=>/^can-.*-body$/.test(p.name));
  assert.equal(cans.length,6);
  assert.equal(new Set(m.plan.cans.map(c=>c.id)).size,6);
  assert.ok(new Set(m.plan.cans.map(c=>c.height)).size>=4);
  for (const p of cans) {
    const b=bounds(p);
    near(b.y[0],32.75); assert.ok(b.z[0]>=78 && b.z[1]<=89.5);
    for(const q of m.parts.filter(q=>q!==p && /^(pantry-shelf-|can-|crockpot-|coffee-maker-)/.test(q.name)))
      assert.equal(overlap(b,bounds(q)),false,`${p.name}/${q.name}`);
  }
  assert.equal(m.parts.filter(p=>p.userData.sinkFixture).length,3);
  const fixtures = m.parts.filter(p=>/^(faucet-|drinking-water-|soap-)/.test(p.name));
  for(const p of fixtures) {
    assert.equal(p.material.color,'#b18a43');
    for(const q of m.parts.filter(q=>/^(east-window|east-casing|east-shared|sink-|counter-)/.test(q.name)))
      assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`);
    for(const q of fixtures.filter(q=>q.name.split('-')[0]!==p.name.split('-')[0]))
      assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`);
  }
  for(const f of m.plan.sinkHardware) {
    const b=bounds(m.find(`${f.id}-base`));
    assert.ok(b.z[0]>0 && b.z[1]<=4 && b.x[0]>=80.5 && b.x[1]<=108.5);
    near(b.y[0],37);
  }
});

test('Seven approved bases have full-size carcasses, five triple drawer banks and exposed dishwasher', () => {
  const m = build(), run = m.group.children.filter(p => p.userData.nominalInches);
  assert.deepEqual(run.map(p => p.userData.nominalInches), [
    [159, 0, 30, 24, 35.5], [0, 0, 30, 24, 35.5], [30, 0, 24, 24, 35.5], [54, 0, 24, 24, 35.5],
    [78, 0, 33, 24, 35.5], [111, 0, 24, 24, 35.5],
    [135, 0, 24, 24, 35.5]
  ]);
  for (const id of ['entry-drawer-bank', 'left-drawer-bank', 'right-drawer-bank', 'prep-base-1', 'end-drawer-bank'])
    assert.equal(m.parts.filter(p => new RegExp(`^${id}-drawer-\\d$`).test(p.name)).length, 3);
  assert.equal(m.parts.filter(p => /^sink-base-door-\d$/.test(p.name)).length, 2);
  assert.equal(m.parts.filter(p => /^sink-base-drawer-\d$/.test(p.name)).length, 0);
  for (const id of ['dishwasher']) {
    near(bounds(m.find(`${id}-appliance-front`)).z[1], 24);
    assert.equal(m.find(`${id}-appliance-front`).material.color, '#b9b0a0');
  }
  near(bounds(m.find('end-drawer-bank-right')).x[1], 189);
  near(bounds(m.find('end-drawer-bank-toe')).y[0], 0);
  near(bounds(m.find('dishwasher-pull')).z[1], 25.125);
});

test('Counter has a real centered sink hole and a recessed five-piece bowl with faucet', () => {
  const m = build(), floor = bounds(m.find('sink-floor'));
  near((floor.x[0] + floor.x[1]) / 2, 94.5);
  near(floor.x[1] - floor.x[0], 28);
  near(floor.y[0], 29);
  near(bounds(m.find('counter-front')).y[1], 37);
  const voidBox = { x: [80.75, 108.25], y: [29.3, 37], z: [4.25, 19.75] };
  for (const part of m.parts.filter(p => /^counter-|^sink-(?:left|right|front|back|floor)$/.test(p.name)))
    assert.equal(overlap(bounds(part), voidBox), false, part.name);
  near(bounds(m.find('faucet-stem')).x.reduce((a, b) => a + b) / 2, 94.5);
  near(bounds(m.find('faucet-base')).y[0], 37);
});

test('Ceiling-high pantry extends over floor dock; broad cleaning alcove has no doors or partitions', () => {
  const m = build();
  assert.equal(m.parts.filter(p => /^pantry-shelf-shelf-/.test(p.name)).length, 28);
  assert.equal(m.parts.filter(p => /^pantry-shelf-upright-/.test(p.name)).length, 3);
  assert.equal(m.find('pantry-shelf'), undefined);
  const openAir = { x: [50, 80], y: [47, 59], z: [79, 89] };
  for (const p of m.parts.filter(p => p.name.startsWith('pantry-shelf-')))
    assert.equal(overlap(bounds(p), openAir), false, p.name);
  near(bounds(m.find('pantry-shelf-shelf-32-0')).z[0] - 25.5, 48.5);
  assert.equal(m.find('cleaning-alcove-left'), undefined, 'wall replaces lower projecting panel');
  near(bounds(m.find('cleaning-alcove-right')).x[0], 47.25);
  assert.equal(m.parts.some(p => /broom-cabinet|wet-vac-cabinet|dry-vac-cabinet|robot-vacuum-bay|cleaning-alcove-(door|pull|upright)/.test(p.name)), false);
  const dock = bounds(m.find('dreame-dock-proxy'));
  near(dock.x[1] - dock.x[0], 18); near(dock.z[1] - dock.z[0], 13.4);
  near(dock.y[0], 0); near(dock.y[1], 23.2);
  near(bounds(m.find('pantry-shelf-shelf-32-0')).y[0] - dock.y[1], 8.8);
  for (const p of m.parts.filter(p => /^(pantry-shelf-|cleaning-alcove-|counter-)/.test(p.name)))
    assert.equal(overlap(bounds(p), dock), false, p.name);
  near(bounds(m.find('pantry-shelf-left')).x[0], 48);
  near(bounds(m.find('pantry-shelf-left')).y[1], 108);
  near(bounds(m.find('pantry-shelf-shelf-107.25-0')).y[0] - bounds(m.find('pantry-shelf-shelf-100-0')).y[1], 6.5);
  near(bounds(m.find('broom-head-proxy')).z[1] - bounds(m.find('broom-head-proxy')).z[0], 17);
  for (const id of ['broom-head-proxy', 'broom-handle-proxy', 'bissell-4329f-head', 'bissell-4329f-body'])
    for (const p of m.parts.filter(p => p.name.startsWith('cleaning-alcove-')))
      assert.equal(overlap(bounds(m.find(id)), bounds(p)), false, `${id}/${p.name}`);
});

test('All cleaning panel fronts share pantry line, retaining OPEN lower equipment space', () => {
  const m = build(), pantry = bounds(m.find('pantry-shelf-shelf-100-0'));
  for (const level of [72, 90, 100]) {
    const shelf = bounds(m.find(`cleaning-alcove-shelf-${level}`));
    near(shelf.z[0], pantry.z[0]); near(shelf.z[1], pantry.z[1]);
    near(shelf.z[1] - shelf.z[0], 15.5);
    near(shelf.y[0], level); near(shelf.y[1], level + .75);
    near(shelf.x[0], bounds(m.find('cleaning-alcove-left-upper')).x[1]);
    near(shelf.x[1], bounds(m.find('cleaning-alcove-right-upper')).x[0]);
  }
  const cap = bounds(m.find('cleaning-alcove-top'));
  const pantryCap = bounds(m.find('pantry-shelf-shelf-107.25-0'));
  for (const axis of ['z', 'y'])
    cap[axis].forEach((value, i) => near(value, pantryCap[axis][i]));
  for (const side of ['right']) {
    const lower = bounds(m.find(`cleaning-alcove-${side}`));
    const upper = bounds(m.find(`cleaning-alcove-${side}-upper`));
    near(lower.z[0], 74); near(lower.z[1], 90);
    near(lower.y[0], 0); near(lower.y[1], 72);
    near(upper.z[0], 74); near(upper.z[1], 90);
    near(upper.y[0], lower.y[1]); near(upper.y[1], 108);
  }
  const expected = {
    'broom-head-proxy': [[.75, 3.75], [10, 12], [71, 88]],
    'broom-handle-proxy': [[.75, 1.5], [12, 48], [79.125, 79.875]],
    'bissell-4329f-head': [[35.75, 46.25], [0, 3], [77.75, 88.55]],
    'dreame-dock-proxy': [[169, 187], [0, 23.2], [74.6, 88]]
  };
  for (const [name, tuple] of Object.entries(expected)) {
    assert.equal(m.parts.filter(p => p.name === name).length, 1, name);
    const b = bounds(m.find(name));
    ['x', 'y', 'z'].forEach((axis, a) => b[axis].forEach((v, i) => near(v, tuple[a][i])));
  }
});

test('Retained constituent geometry: DW contact, standard end drawers, back-panel broom, far-end dock, paint and shell', () => {
  const m = build(), b = name => bounds(m.find(name));
  // Intentional cabinet carcass contact, no extra strip between DW and sink.
  near(b('dishwasher-right').x[1], b('sink-base-left').x[0]);
  near(b('left-drawer-bank-right').x[1], b('dishwasher-left').x[0]);
  near(b('end-drawer-bank-left').y[1], 35.5);
  assert.equal(m.parts.filter(p => /^end-drawer-bank-drawer-\d$/.test(p.name)).length, 3);
  assert.equal(m.parts.some(p => /speed-oven|microwave|tower/i.test(p.name)), false);
  const head = b('broom-head-proxy'), shaft = b('broom-handle-proxy');
  near(head.y[0], 10); near(shaft.y[1] - head.y[0], 38);
  near(head.z[1] - head.z[0], 17);
  near(b('broom-hook-mount').x[0], .75);
  near(b('broom-hook-arm').y[0], 47);
  near(shaft.x[0], .75);
  near(head.x[0], .75);
  near((head.z[0]+head.z[1])/2, (shaft.z[0]+shaft.z[1])/2);
  near(b('cleaning-alcove-right').z[0]-head.z[0],3);
  near(b('bissell-4329f-head').x[0]-head.x[1],32);
  for (const p of m.parts.filter(p => p.name !== 'cleaning-alcove-left-return-backing' && /^cleaning-alcove-(left|right)|^pantry-shelf-(left|right|upright)/.test(p.name)))
    near(bounds(p).z[0], 74);
  const dock = b('dreame-dock-proxy');
  assert.ok(dock.x[0] > b('pantry-shelf-upright-3').x[1], 'in far-end bay, not entry bay');
  near(b('pantry-shelf-right').x[0] - dock.x[1], 1.25);
  near(dock.z[0] - b('end-drawer-bank-drawer-0-pull').z[1], 49.475);
  const window = m.plan.openings.find(o => o.id === 'south-window');
  assert.deepEqual([window.catalogSize, window.frameWidth, window.frameHeight, window.width, window.height, window.sill], ['3060',35.5,71.5,36,72,25]);
  near(b('south-window-frame-top').y[1], 96.75);
  near(b('south-window-casing-head').y[1], 100.5);
  near(108 - b('south-window-casing-head').y[1], 7.5);
  for (const p of m.parts.filter(p => /^south-window-/.test(p.name)))
    for (const fixture of m.parts.filter(p => /^(?:pantry-shelf-|counter-)/.test(p.name)))
      assert.equal(overlap(bounds(p), bounds(fixture)), false, `${p.name}/${fixture.name}`);
  assert.equal(m.find('wall-east-south').material.color, '#D1C7B8');
  assert.equal(m.find('south-window-casing-head').material.color, '#FFFFFF');
  assert.notEqual(m.find('end-drawer-bank-left').material, m.find('south-window-casing-head').material);
  for (const side of ['east','west']) near(b(`wall-${side}-south`).z[1], 90);
  near(b('wall-south').x[0], -5); near(b('wall-south').x[1], 196);
  // Disjoint shell constituent volumes: corner tails are not duplicate walls.
  const shell = m.parts.filter(p => /^wall-|^passage-head$/.test(p.name));
  shell.forEach((p,i) => shell.slice(i+1).forEach(q => assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`)));
});

test('East sill rises above counter with ceiling-safe heads, clear trim and two crank proxies', () => {
  const m = build();
  assert.equal(m.parts.filter(p => /-glass$/.test(p.name)).length, 4);
  assert.equal(m.parts.filter(p => /-crank-grip$/.test(p.name)).length, 2);
  assert.equal(m.parts.filter(p => /^east-shared-mullion-/.test(p.name)).length, 2);
  near(bounds(m.find('east-window-2-frame-bottom')).y[0],49);
  near(bounds(m.find('east-sill-edge')).y[0]-bounds(m.find('counter-left')).y[1],11);
  near(bounds(m.find('east-window-2-frame-top')).y[1], 97);
  near(bounds(m.find('east-casing-head')).y[1], 100.5);
  near(bounds(m.find('east-shared-mullion-0')).x[1] - bounds(m.find('east-shared-mullion-0')).x[0], 3);
  const south = bounds(m.find('south-window-casing-left'));
  near(south.x[0], 188.25); near(south.x[1], 189);
  near(south.z[0] - 25.5, 1);
  near(74 - bounds(m.find('south-window-casing-right')).z[1], 4.5);
  for (const windowPart of m.parts.filter(p => /^(east-casing|east-shared|east-window)/.test(p.name)))
    for (const slab of m.parts.filter(p => p.name.startsWith('counter-')))
      assert.equal(overlap(bounds(windowPart), bounds(slab)), false, windowPart.name);
  for (const crank of m.parts.filter(p => /^east-window-2-(operator|crank-)/.test(p.name)))
    for (const faucet of m.parts.filter(p => p.name.startsWith('faucet-')))
      assert.equal(overlap(bounds(crank), bounds(faucet)), false, `${crank.name}/${faucet.name}`);
  near(bounds(m.find('south-window-frame-bottom')).y[0], 25.25);
  near(bounds(m.find('south-window-frame-top')).y[1], 96.75);
});

test('Physical staggered hardwood planks and grid sit at finished floor; inspection shell visibility restores', () => {
  const m = build();
  const planks = m.parts.filter(p => p.name.startsWith('hardwood-'));
  assert.equal(planks.length, 84);
  planks.forEach(p => near(bounds(p).y[1], 0));
  assert.equal(m.grid.visible, false);
  near(bounds(m.find('grid-x-12')).y[0], .025);
  for (const view of ['Room', 'Sink', 'Top', 'Pantry', 'Window', 'Room']) {
    m.setView(view);
    assert.equal(m.find('wall-south').visible, view !== 'Top');
    for (const id of ['wall-west-north','wall-west-south','passage-head'])
      assert.equal(m.find(id).visible, view !== 'Top', `${view}/${id}`);
    assert.equal(m.find('east-window-2-crank-grip').visible, true);
    assert.equal(m.find('cleaning-alcove-shelf-72').visible, view !== 'Top');
    assert.ok(m.parts.filter(p=>p.userData.cabinetBack).every(p=>p.visible));
    assert.equal(m.find('pantry-shelf-shelf-46-0').visible, view !== 'Top');
    assert.equal(m.find('pantry-shelf-shelf-32-0').visible, true);
    for (const e of m.plan.equipment)
      assert.equal(m.group.children.find(p=>p.name===e.id).visible, true);
  }
  near(bounds(m.find('passage-head')).y[0], 96.75);
  near(bounds(m.find('passage-head')).y[1], 108);
  for (const [id, span] of [['wall-west-north',[-7,32.25]],['wall-west-south',[63.75,90]]]) {
    const b=bounds(m.find(id));
    near(b.x[0],-5); near(b.x[1],0);
    b.z.forEach((v,i)=>near(v,span[i]));
  }
});

test('Entire south tower is replaced by a standard thirty-inch drawer base and clear volume above', () => {
  const m = build(), b = name => bounds(m.find(name));
  assert.equal(Object.keys(m.plan.appliances).some(key => /oven|micro/i.test(key)), false);
  assert.equal(m.plan.ovenTower, undefined);
  const nodes = node => [node, ...node.children.flatMap(nodes)];
  assert.equal(nodes(m.group).some(p => /oven|micro|tower/i.test(p.name || '')), false);
  const cabinet = m.group.children.find(p => p.name === 'end-drawer-bank');
  assert.deepEqual(cabinet.userData.nominalInches, [159,0,30,24,35.5]);
  for (const p of cabinet.children) assert.ok(bounds(p).y[1] <= 35.5 + 1e-6, p.name);
  for (let i=0;i<3;i++) {
    const end=b(`end-drawer-bank-drawer-${i}`), entry=b(`entry-drawer-bank-drawer-${i}`);
    for (const axis of ['y','z']) end[axis].forEach((v,j)=>near(v,entry[axis][j]));
    near(end.x[1]-end.x[0],29.75);
    assert.ok(m.find(`end-drawer-bank-drawer-${i}-pull`));
  }
  // Every physical mesh, not a component label: no carcass, cap, wall or
  // inspection-only mask survives in the former upper volume.
  const clear = { x:[159,188.5], y:[37.001,108], z:[.501,25.5] };
  for (const p of m.parts.filter(p=>!m.plan.equipment.some(e=>e.bottom===37 && e.id===p.parent.name) && !/^backsplash-outlet-/.test(p.name)))
    assert.equal(overlap(clear,bounds(p)),false,p.name);
  near(b('counter-left').x[0],0); near(b('counter-right').x[1],189);
  near(b('counter-right').y[1],37);
  for (let x=.25;x<189;x+=.5)
    assert.equal(m.parts.filter(p=>p.name.startsWith('counter-') && x>bounds(p).x[0] && x<bounds(p).x[1] && bounds(p).z[1]>=25.5-1e-6).length,1,`continuous front at ${x}`);
  near(b('south-window-casing-left').z[0]-b('counter-right').z[1],1);
  for (const p of cabinet.children)
    for (const q of m.parts.filter(q=>/^(south-window-|counter-|east-tile)/.test(q.name)))
      assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`);
});

test('2D mode can hide 3D controls without an overriding inline display', () => {
  const fs = require('node:fs'), path = require('node:path');
  const page = fs.readFileSync(path.join(__dirname, '../prep-kitchen.html'), 'utf8');
  assert.match(page, /<div id="prep-kitchen-controls">/);
  assert.doesNotMatch(page, /<select[^>]*id=["']prep-kitchen-camera["']|>Camera</);
  const viewer = fs.readFileSync(path.join(__dirname, '../assets/js/prep-kitchen-3d.js'), 'utf8');
  assert.doesNotMatch(viewer, /getElementById\(['"]prep-kitchen-camera['"]\)/);
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/prep-kitchen.css'), 'utf8');
  assert.match(css, /#prep-kitchen-controls\[hidden\]\s*\{\s*display: none;/);
});

test('Half-wall east tile and south appliance pair retain clear constituent bounds', () => {
  const m = build(), b = name => bounds(m.find(name));
  const slabs=m.parts.filter(p=>p.name.startsWith('east-tile-backsplash-'));
  const splash=b('east-tile-backsplash-0');
  near(splash.x[0],0); near(splash.x[1],189);
  near(splash.y[0],37); near(splash.y[1],48);
  near(splash.z[0],0); near(splash.z[1],.5);
  assert.notEqual(slabs[0].material,m.find('counter-left').material);
  assert.equal(slabs.length,3);
  near(m.plan.backsplash.bottom + m.plan.backsplash.height,m.plan.room.height / 2);
  near(m.plan.backsplash.height,17);
  // Sample the complete wall: continuous lower band, side piers, no upper tile.
  const trim=b('east-casing-head'), sill=b('east-sill-edge');
  for(let x=.25;x<189;x+=.5) for(let y=37.25;y<108;y+=.5) {
    const excluded=y>=54 || (x>trim.x[0]&&x<trim.x[1]&&y>sill.y[0]&&y<trim.y[1]);
    assert.equal(slabs.filter(p=>{const q=bounds(p);return x>q.x[0]&&x<q.x[1]&&y>q.y[0]&&y<q.y[1];}).length,excluded?0:1,`${x}/${y}`);
  }
  for(const slab of slabs) {
    assert.ok(bounds(slab).y[1]<=54);
    assert.deepEqual(slab.userData.tile,{width:4,height:2,grout:.0625});
    for(const p of m.parts.filter(p=>/^(east-window|east-casing|east-shared|east-sill|backsplash-outlet|faucet-|drinking-water-|soap-)/.test(p.name)))
      assert.equal(overlap(bounds(slab),bounds(p)),false,`${slab.name}/${p.name}`);
  }
  for(const p of m.parts.filter(p=>/^(east-window|east-casing|east-shared|east-sill|faucet-|drinking-water-|soap-)/.test(p.name)))
    assert.equal(overlap(splash,bounds(p)),false,p.name);
  for(const p of m.parts.filter(p=>['air-fryer','rice-cooker','toaster'].includes(p.parent.name))) {
    assert.equal(overlap(splash,bounds(p)),false,p.name);
    for(const base of m.parts.filter(p=>/^end-drawer-bank-/.test(p.name)))
      assert.equal(overlap(bounds(p),bounds(base)),false,`${p.name}/${base.name}`);
  }
  const fryer=m.plan.equipment.find(e=>e.id==='air-fryer');
  near(fryer.x,.5); near(fryer.x+fryer.width,13.1);
  near(fryer.y-splash.z[1],0);
  near(fryer.x-b('north-tile-backsplash-0').x[1],0);
  const row = m.plan.equipment.filter(e=>e.bottom===37);
  const windowParts = m.parts.filter(p=>/^south-window-/.test(p.name));
  for (const e of row)
    for (const part of m.parts.filter(p=>p.parent.name===e.id))
      for (const trim of windowParts)
        assert.equal(overlap(bounds(part),bounds(trim)),false,`${part.name}/${trim.name}`);
  const outlets = m.parts.filter(p=>/^backsplash-outlet-\d$/.test(p.name));
  assert.equal(outlets.length,3);
  for (const outlet of outlets) {
    const o=bounds(outlet);
    near((o.y[0]+o.y[1])/2,43);
    near(o.y[0]-37,3.75);
    near(b('east-sill-edge').y[0]-o.y[1],2.75);
    near(o.z[0],.5); near(o.z[1],.75);
    assert.ok(o.y[1]<49, 'mounted on continuous solid wall below openings');
    for (const other of m.parts.filter(p=>/^(east-window|east-casing|east-shared|east-sill|faucet-|drinking-water-|soap-)/.test(p.name) || row.some(e=>p.parent.name===e.id)))
      assert.equal(overlap(o,bounds(other)),false,`${outlet.name}/${other.name}`);
  }
  near(b('wall-south').z[0],90); near(b('wall-south').z[1],97);
  near(b('wall-south').y[1],108);
  const shelves=m.parts.filter(p=>/^(pantry-shelf-|cleaning-alcove-)/.test(p.name));
  assert.ok(shelves.length>40);
  for (const p of shelves) {
    assert.equal(p.material.color,'#F3EFE6',p.name);
    assert.notEqual(p.material,m.find('end-drawer-bank-left').material);
  }
  assert.equal(m.find('end-drawer-bank-left').material.color,'#E6DECE');
  assert.equal(m.find('wall-south').material.color,'#D1C7B8');
  const broomParts=m.parts.filter(p=>/^broom-/.test(p.name));
  for (const p of broomParts)
    for(const back of m.parts.filter(p=>p.userData.cabinetBack))
      assert.equal(overlap(bounds(p),bounds(back)),false,p.name);
  near(b('broom-hook-tip').x[0],b('broom-handle-proxy').x[1]);
});

test('South return shares its 2D footprint and restores visible tile through camera changes', () => {
  const m=build(), svg=require('../assets/js/prep-kitchen-plan.js').renderPlan(m.plan);
  assert.match(svg,/data-finish="south-tile-backsplash"/);
  for(const s of m.plan.backsplash.south.segments.filter(s=>s.bottom===37))
    assert.ok(svg.includes(`<rect x="188.5" y="${s.y}" width="0.5" height="${s.depth}"`));
  for(const view of ['Top','Window','Sink','Room']) {
    m.setView(view);
    for(const p of m.parts.filter(p=>/^south-tile-|^air-fryer-/.test(p.name)))
      assert.equal(p.visible,true,`${view}/${p.name}`);
  }
});

test('Latest5: full seating stool, yawed foods, opposite wall hook, accessible power and north return', () => {
  const m=build(), b=name=>bounds(m.find(name));
  const union=id=>{
    const pieces=m.parts.filter(p=>p.parent.name===id).map(bounds);
    return Object.fromEntries(['x','y','z'].map(a=>[a,[Math.min(...pieces.map(p=>p[a][0])),Math.max(...pieces.map(p=>p[a][1]))]]));
  };
  const stool=union('bolmen');
  near(stool.x[1]-stool.x[0],17.25); near(stool.z[1]-stool.z[0],13.75);
  near((stool.x[0]+stool.x[1])/2,106.875);
  near(m.find('bolmen-tread-core').parent.rotation.y,Math.PI/2);
  near(stool.y[1],9.75); near(stool.y[0],0);
  near(32-stool.y[1],22.25);
  near(stool.z[0]-74,.75);
  near(stool.z[0]-25.125,49.625);
  near(stool.z[1],88.5); near(88.75-74,14.75);
  assert.ok(stool.x[0]>b('pantry-shelf-upright-1').x[1] && stool.x[1]<b('pantry-shelf-upright-2').x[0]);
  assert.equal(m.parts.filter(p=>/^bolmen-foot-/.test(p.name)).length,4);
  assert.equal(m.parts.filter(p=>p.name==='bolmen-tread-core').length,1);
  assert.equal(m.group.children.filter(p=>p.name==='bolmen').length,1);
  assert.equal(m.find('bolmen-tread-core').material.color,'#81cbd2');
  assert.equal(m.parts.some(p=>/bekvam|kyrre/i.test(p.name)),false);
  const foods=m.plan.foodContainers;
  assert.equal(foods.filter(f=>f.kind==='cereal').length,3);
  for(const f of foods) {
    const a=union(f.id);
    for(const [axis,low,size] of [['x',f.x,f.footprintWidth || f.width],['y',f.bottom,f.height],['z',f.y,f.footprintDepth || f.depth]]) {
      near(a[axis][0],low); near(a[axis][1]-a[axis][0],size);
    }
    near(60-a.y[1],f.kind==='cereal'?1.25:.25);
    if(f.kind==='cereal') near(m.find(`${f.id}-body`).parent.rotation.y,Math.PI/2);
  }
  const changed=m.parts.filter(p=>/^(bolmen-|cereal-|oxo-spaghetti-|broom-|bissell-4329f-|north-tile-)/.test(p.name));
  for(const p of changed) for(const q of m.parts.filter(q=>q!==p &&
    q.parent!==p.parent && !/^(floor|hardwood-|grid-)/.test(q.name)))
    assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`);
  const tile=b('north-tile-backsplash-0');
  assert.deepEqual(Object.keys(tile),['x','y','z']);
  tile.x.forEach((v,i)=>near(v,[0,.5][i]));
  tile.y.forEach((v,i)=>near(v,[37,54][i]));
  tile.z.forEach((v,i)=>near(v,[.5,25.5][i]));
  near(b('entrance-interior-side-left').z[0]-tile.z[1],4);
  near(b('broom-hook-mount').x[0],.75);
  near(b('broom-hook-tip').x[0],b('broom-handle-proxy').x[1]);
  near(b('bissell-4329f-head').x[0]-b('vacuum-charging-outlet').x[1],15);
  near(88.75-b('bissell-4329f-head').z[1],.2);
  near(b('bissell-4329f-head').x[0]-b('broom-head-proxy').x[1],32);
  for(const o of m.parts.filter(p=>/outlet/.test(p.name))) for(const e of m.parts.filter(p=>m.plan.equipment.some(e=>p.parent.name===e.id)))
    assert.equal(overlap(bounds(o),bounds(e)),false,`${o.name}/${e.name}`);
  near(b('mixer-column').z[0],.75);
  near(b('vitamix-base').z[0],.5); near(b('vitamix-jar').z[0]-.75,.75);
  const svg=require('../assets/js/prep-kitchen-plan.js').renderPlan(m.plan);
  for(const id of ['bolmen',...foods.map(f=>f.id)]) assert.equal((svg.match(new RegExp(`data-stored-item="${id}"`,'g'))||[]).length,1);
  for(const view of ['Top','Room','Pantry','Sink','Room']) {
    m.setView(view);
    changed.forEach(p=>assert.equal(p.visible,true));
  }
});

test('South tile covers only the half-wall counter return without burying trim or equipment', () => {
  const m=build(), slabs=m.parts.filter(p=>/^south-tile-backsplash-/.test(p.name));
  assert.equal(slabs.length,1);
  near(bounds(slabs[0]).z[1],25.5);
  near(bounds(slabs[0]).y[0],37); near(bounds(slabs[0]).y[1],54);
  for(let z=.75;z<90;z+=.5) for(let y=37.25;y<108;y+=.5) {
    const excluded=z>=25.5 || y>=54;
    assert.equal(slabs.filter(p=>{const q=bounds(p); return z>q.z[0]&&z<q.z[1]&&y>q.y[0]&&y<q.y[1];}).length,excluded?0:1,`${z}/${y}`);
  }
  for(const slab of slabs) {
    const b=bounds(slab); near(b.x[0],188.5); near(b.x[1],189);
    for(const p of m.parts.filter(p=>/^(south-window-|east-tile-|pantry-shelf-)/.test(p.name)))
      assert.equal(overlap(b,bounds(p)),false,`${slab.name}/${p.name}`);
  }
  near(bounds(slabs[0]).z[0],bounds(m.find('east-tile-backsplash-0')).z[1]);
  const row=m.plan.equipment.filter(e=>e.bottom===37);
  assert.equal(row.length,5);
  const obstacles=m.parts.filter(p=>/^(south-window-|east-window-|east-casing|east-shared|east-sill|backsplash-outlet-|east-tile-|south-tile-|faucet-|soap-|drinking-water-)/.test(p.name));
  for(const e of row) {
    near(e.y,e.id==='mixer'?.75:.5);
    assert.ok(e.y+e.depth<=25.5);
    for(const p of m.parts.filter(p=>p.parent.name===e.id))
      for(const q of obstacles) assert.equal(overlap(bounds(p),bounds(q)),false,`${p.name}/${q.name}`);
  }
  near(25.5-(.5+16.3),8.7);
  const column=bounds(m.find('mixer-column')), sill=bounds(m.find('east-window-3-jamb-sill'));
  assert.ok(column.x[0]>sill.x[1], 'latest right end group no longer under window trim');
  near(sill.z[1],.75);
  near(column.z[0]-sill.z[1],0);
  assert.ok(column.z[0]>=sill.z[1]-1e-6, 'display contact without positive overlap');
});

test('Cleaning return closes the bare perpendicular wall without burying the broom or base', () => {
  const m = build(), panel = m.find('cleaning-alcove-left-return-backing');
  const b = bounds(panel);
  assert.deepEqual(b.x, [0, .75]);
  b.z.forEach((value, i) => near(value, [74, 90][i]));
  bounds(m.find('cleaning-alcove-left-upper')).z.forEach((value, i) => near(value, b.z[i]));
  b.y.forEach((value, i) => near(value, [0, 72][i]));
  assert.equal(panel.material.color, '#F3EFE6');
  near(b.y[1], bounds(m.find('cleaning-alcove-left-upper')).y[0]);
  near(bounds(m.find('broom-hook-mount')).x[0], b.x[1]);
  for (const p of m.parts.filter(p => /^broom-|wall-base-/.test(p.name)))
    assert.equal(overlap(b, bounds(p)), false, p.name);
  for (const view of ['Room', 'Top', 'Pantry']) {
    m.setView(view);
    assert.equal(panel.visible, true);
  }
});

test('32 joined compartment backs cover all heights, with no global skin or cutaway tags', () => {
  const m=build(), backs=m.parts.filter(p=>p.userData.cabinetBack);
  assert.equal(backs.length,32);
  assert.equal(m.parts.filter(p=>/^(pantry-shelf|cleaning-alcove)-back$/.test(p.name)).length,0);
  for(const back of backs) {
    const b=bounds(back);
    near(b.z[0],89.5); near(b.z[1],90);
    assert.equal(back.userData.boundaryWall,undefined);
    assert.equal(back.material.color,'#F3EFE6');
    assert.equal(back.material.opacity,1); assert.equal(back.material.transparent,false);
    for(const other of backs.filter(p=>p!==back)) assert.equal(overlap(b,bounds(other)),false);
    for(const view of ['Room','Top','Pantry','Sink','Top','Window','Room']) {
      m.setView(view);
      for(let p=back;p;p=p.parent) assert.equal(p.visible,true,`${view}/${p.name}`);
    }
  }
  for(const f of m.plan.fixtures.filter(f=>f.y>=70)) {
    const bays=f.id==='pantry-shelf'?4:1;
    for(let bay=0;bay<bays;bay++) {
      const panels=backs.filter(p=>p.parent.name===f.id && p.userData.bay===bay).sort((a,b)=>a.userData.cell-b.userData.cell);
      const x=bay===0?f.x+.75:f.x+f.width*bay/bays+.375;
      const end=bay===bays-1?f.x+f.width-.75:f.x+f.width*(bay+1)/bays-.375;
      let top=0;
      for(const p of panels) {
        const b=bounds(p); near(b.x[0],x); near(b.x[1],end); near(b.y[0],top); top=b.y[1];
      }
      near(top,108);
      for(let y=.125;y<108;y+=.25) for(const sx of [x+.01,(x+end)/2,end-.01]) {
        assert.equal(panels.filter(p=>{const b=bounds(p);return sx>b.x[0]&&sx<b.x[1]&&y>b.y[0]&&y<b.y[1];}).length,1,`${f.id}/${bay}/${sx}/${y}`);
      }
    }
  }
  near(bounds(m.find('wall-south')).z[0],90);
  near(bounds(m.find('wall-south')).z[1],97);
  assert.equal(m.find('wall-south').material.color,'#D1C7B8');
});

test('Only wet vac changes placement; all other constituent geometry and service poses stay identical', () => {
  const plan=layout.createPlan(), old=structuredClone(plan);
  old.equipment.find(e=>e.id==='bissell-4329f').x=4.5;
  const before=geometry.build(THREE,layout,old), after=geometry.build(THREE,layout,plan);
  for(const p of before.parts) {
    const q=after.parts.find(q=>q.name===p.name);
    assert.ok(q);
    const a=bounds(p), b=bounds(q);
    for(const axis of ['x','y','z']) for(let i=0;i<2;i++)
      near(b[axis][i]-a[axis][i],axis==='x'&&p.parent.name==='bissell-4329f'?31.25:0);
  }
  const vac=bounds(after.parts.find(p=>p.name==='bissell-4329f-head'));
  near(47.25-vac.x[1],1); near(88.75-vac.z[1],.2);
  assert.deepEqual(plan.outlets,old.outlets); assert.deepEqual(plan.storage,old.storage);
});

test('Five faceplates meet finished tile or backing and charging sockets face into the room', () => {
  const m=build();
  assert.equal(m.plan.outlets.length,5);
  assert.deepEqual(m.plan.outlets.map(o=>[o.x,o.y,o.bottom,o.width,o.depth,o.height]),[
    [40,.5,40.75,2.75,.25,4.5],[125,.5,40.75,2.75,.25,4.5],[160,.5,40.75,2.75,.25,4.5],
    [18,89.25,15.75,2.75,.25,4.5],[163,89.25,11.75,2.75,.25,4.5]
  ]);
  for(const o of m.plan.outlets) {
    const plate=bounds(m.find(o.id)), sockets=m.parts.filter(p=>p.name.startsWith(`${o.id}-socket-`));
    assert.equal(sockets.length,2);
    plate.x.forEach((v,i)=>near(v,o.x+i*o.width));
    plate.y.forEach((v,i)=>near(v,o.bottom+i*o.height));
    plate.z.forEach((v,i)=>near(v,o.y+i*o.depth));
    for(const socket of sockets) {
      const b=bounds(socket);
      near(o.wall==='south' ? b.z[1] : b.z[0],o.wall==='south' ? plate.z[0] : plate.z[1]);
      near(b.z[1]-b.z[0],.04);
    }
    if(o.wall!=='south') continue;
    near(plate.z[1],bounds(m.find(o.id==='vacuum-charging-outlet'?'cleaning-alcove-back-0-0':'pantry-shelf-back-3-0')).z[0]);
    for(const part of [m.find(o.id),...sockets])
      for(const obstacle of m.parts.filter(p=>/^(pantry-shelf-|cleaning-alcove-|bissell-|dreame-|broom-|wall-|wall-base-)/.test(p.name)))
        assert.equal(overlap(bounds(part),bounds(obstacle)),false,`${part.name}/${obstacle.name}`);
  }
});

test('Two general ceiling discs and one sink task disc have real downward light sources', () => {
  const m=build();
  const expected=[
    ['general-light-1',48,48,4,48,48,0,0],
    ['general-light-2',141,48,4,141,48,0,0],
    ['sink-task-light',94.5,18,3,94.5,12,37,0]
  ];
  assert.equal(m.plan.ceilingLights.length,3);
  assert.equal(m.lights.length,3);
  assert.equal(m.group.children.filter(p=>p instanceof SpotLight).length,3);
  expected.forEach(([id,x,z,diameter,tx,tz,ty,intensity],i)=>{
    const disc=bounds(m.find(id)), light=m.lights[i];
    near((disc.x[0]+disc.x[1])/2,x); near((disc.z[0]+disc.z[1])/2,z);
    near(disc.x[1]-disc.x[0],diameter); near(disc.z[1]-disc.z[0],diameter);
    near(disc.y[0],107.875); near(disc.y[1],108);
    assert.ok(light instanceof SpotLight); assert.equal(light.name,`${id}-illumination`);
    assert.equal(light.intensity,intensity); assert.equal(light.castShadow,false);
    near(light.position.x*12,x); near(light.position.z*12,z);
    assert.ok(light.position.y*12<disc.y[0]);
    near(light.target.position.x*12,tx); near(light.target.position.z*12,tz); near(light.target.position.y*12,ty);
    assert.equal(light.target.parent,m.group);
    for(const part of m.parts.filter(p=>p!==m.find(id)))
      assert.equal(overlap(disc,bounds(part)),false,`${id}/${part.name}`);
  });
  for(const view of ['Room','Top','Room']) {
    m.setView(view);
    for(const [id] of expected) {
      assert.equal(m.find(id).visible,false);
      assert.equal(m.find(id).material.emissiveIntensity,0);
    }
    m.lights.forEach(light=>assert.equal(light.intensity,0));
  }
});
