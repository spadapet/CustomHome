'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../assets/js/floor-plan-3d.js'), 'utf8');

class Group {
  constructor() {
    this.children = [];
    this.userData = {};
    this.rotation = { x: 0, y: 0, z: 0 };
    this.position = { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }); } };
  }
  add(...children) { children.forEach((child) => { child.parent = this; this.children.push(child); }); }
}

function build() {
  const context = {
    THREE: {
      Group,
      Mesh: class extends Group { constructor(geometry, material) { super(); Object.assign(this, { geometry, material }); } },
      TorusGeometry: class { constructor(radius, tube) { Object.assign(this, { radius, tube }); } },
      CylinderGeometry: class { constructor(radiusTop, radiusBottom, height) { Object.assign(this, { radiusTop, radiusBottom, height }); } },
      DoubleSide: 2,
      MeshStandardMaterial: class { constructor(options) { Object.assign(this, options); } },
      SpotLight: class extends Group {
        constructor(color, intensity, distance, angle, penumbra, decay) {
          super();
          Object.assign(this, { color, intensity, distance, angle, penumbra, decay, target: new Group() });
          this.shadow = { mapSize: { set() {} }, camera: {} };
        }
      }
    },
    scene: new Group(),
    guestVanity: { children: [{ name: 'Guest bathroom warm vanity light', intensity: 8, visible: true }, { name: 'Guest bathroom warm vanity light', intensity: 8, visible: true }] },
    powderGlow: { emissiveIntensity: 0.45 },
    guestClosetGlow: { emissiveIntensity: 0 },
    upstairs: { group: Object.assign(new Group(), { userData: { ceilingHeightFeet: 9, elevationFeet: 10 } }),
      rooms: [{ name: 'Bedroom 2', x: 31, z: 10, w: 13, d: 12 },
        { name: 'Finished loft', ...require('../assets/js/floor-plan-upstairs.js').getUpstairsLoftGeometry(), ceilingProfile: 'garage-loft' }] },
    HomeRoof: require('../assets/js/floor-plan-roof.js'),
    getGroundFloorDefaultPlan: require('../assets/js/floor-plan-ground.js').getGroundFloorDefaultPlan,
    getUpstairsMeasuredGeometry: require('../assets/js/floor-plan-upstairs.js').getUpstairsMeasuredGeometry,
    cream: {}, brass: {}, windowTrim: {}, black: { clone() { return {}; } }, ceilingHeight: 9, garageFloorY: -1.25,
    nightLighting: true, activeFloor: 'ground', currentView: 'living', groundLayoutPreview: null,
    cylinder(parent, x, y, z, radius, height, material) {
      const mesh = new Group();
      Object.assign(mesh, { radius, height, material });
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    },
    box(parent) { const mesh = new Group(); parent.add(mesh); return mesh; }
  };
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('  function buildHomeLighting()'), source.indexOf('  const upstairsHelpers =')), context);
  context.homeLighting = context.buildHomeLighting();
  return context;
}

test('guest vanity real lights, closet LED strips and night glow restore across Day/Night, plans and floors', () => {
  const model = build();
  for (const [floor, view, night, expected] of [
    ['ground', 'whole', true, true], ['ground', 'whole', false, false],
    ['upstairs', 'upstairs', true, false], ['ground', 'top', true, false],
    ['exterior', 'exterior-front', true, false], ['ground', 'guest-suite', true, true]
  ]) {
    Object.assign(model, { activeFloor: floor, currentView: view, nightLighting: night });
    model.updateHomeLighting();
    for (const rig of model.homeLighting) {
      assert.equal(rig.lamp.visible, rig.group.visible && night);
    }
    for (const lamp of model.guestVanity.children) {
      assert.equal(lamp.visible, expected);
      assert.equal(lamp.intensity, expected ? 8 : 0);
    }
    assert.equal(model.powderGlow.emissiveIntensity, expected ? 0.45 : 0);
    assert.equal(model.guestClosetGlow.emissiveIntensity, expected ? 0.8 : 0, 'Guest closet LED strips follow guest Night lighting');
  }
});

test('no room, hall, loft or garage ceiling fixtures or sources are constructed', () =>
{
  const model = build();
  assert.equal(model.scene.children.length, 0, 'No ground-floor or garage ceiling rigs are added');
  assert.equal(model.homeLighting.length, 5, 'Only the five independent bathroom nightlights remain');
  assert.ok(model.homeLighting.every(rig => rig.lowLevel && rig.floor === 'upstairs' && rig.group.position.y < 1));
  assert.equal(model.upstairs.group.children.length, 5, 'No extra upstairs ceiling hardware is hidden in the scene');
});

test('five independent upstairs bathroom nightlights retain their low mounting and Night behavior', () => {
  const model = build(), lights = model.homeLighting.filter(r => r.lowLevel);
  assert.equal(lights.length, 5, 'Four bathrooms plus separately enclosed primary WC');
  for (const r of lights) {
    assert.equal(r.group.position.y, .9);
    assert.equal(r.group.userData.independentNightlight, true);
    assert.equal(r.group.userData.colorTemperatureKelvin, 2700);
    assert.equal(r.group.userData.wetRatingApproved, false);
    assert.equal(r.lamp.target.parent, r.group);
    assert.ok(r.lamp.target.position.y < r.lamp.position.y);
    assert.ok(r.lamp.distance > 0 && r.intensity > 0);
    assert.ok(Math.abs(r.group.position.y+r.lamp.position.y-.82)<1e-8);
    assert.equal(r.lamp.castShadow,true);
    assert.equal(r.lamp.angle,Math.PI/6,'Narrow low downward wash, not a room-leaking 120-degree cone');
  }
  for (const [floor,view,night,on] of [
    ['upstairs','upstairs-primary-bath',true,true],['upstairs','upstairs',false,false],
    ['upstairs','upstairs-top',true,false],['ground','whole',true,false],
    ['exterior','exterior-front',true,false],['upstairs','upstairs-bedroom-2-bath',true,true],
    ['upstairs','upstairs',true,true]
  ]) {
    Object.assign(model,{activeFloor:floor,currentView:view,nightLighting:night});
    model.updateHomeLighting();
      for (const r of lights) {
        assert.equal(r.lamp.visible,on);assert.equal(r.lamp.intensity,on?1.2:0);
        assert.equal(r.diffuser.emissiveIntensity,on?.4:0);
        assert.ok(r.group.children.filter(p=>p!==r.lamp&&p!==r.lamp.target).every(p=>p.visible!==false),
          'Ceiling-light removal must not remove low-level sources');
    }
  }
});

test('Night/Day, floor changes, plans and inspection views correctly gate and restore home fixtures', () => {
  const model = build();
  for (const floor of ['ground', 'upstairs', 'exterior']) {
    for (const night of [true, false]) {
      Object.assign(model, { activeFloor: floor, nightLighting: night, currentView: 'whole' });
      model.updateHomeLighting();
      for (const rig of model.homeLighting) assert.equal(rig.lamp.intensity > 0, night && rig.floor === floor);
    }
  }
  Object.assign(model, { activeFloor: 'ground', nightLighting: true });
  for (const view of ['top', 'upstairs-top', 'basement']) {
    model.currentView = view;
    model.updateHomeLighting();
    assert.ok(model.homeLighting.every((rig) => !rig.group.visible && rig.lamp.intensity === 0));
  }
  model.currentView = 'cooktop';
  model.updateHomeLighting();
  assert.ok(model.homeLighting.filter((rig) => !rig.task).every((rig) => !rig.group.visible));
  model.currentView = 'living';
  model.updateHomeLighting();
  assert.ok(model.homeLighting.filter((rig) => rig.floor === 'ground').every((rig) => rig.group.visible));
  model.groundLayoutPreview = {};
  model.updateHomeLighting();
  assert.ok(model.homeLighting.every((rig) => !rig.group.visible && rig.lamp.intensity === 0));
});

test('stair LED strips and tread washes turn on in Night and restore after floor and plan changes', () => {
  const washes = [{ name: 'Interior stair LED tread wash', intensity: 0 }, { name: 'Interior stair LED tread wash', intensity: 0 }];
  const context = {
    nightLighting: true, activeFloor: 'ground', currentView: 'stairs', groundLayoutPreview: null,
    stairStepGlow: { emissiveIntensity: 0 },
    stairs: { traverse(callback) { washes.forEach(callback); } }
  };
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('  function updateStairLighting()'), source.indexOf('  const upstairsHelpers =')), context);
  for (const [floor, view, night, preview, expected] of [
    ['ground', 'stairs', true, null, true], ['upstairs', 'upstairs', true, null, true],
    ['ground', 'stairs', false, null, false], ['ground', 'top', true, null, false],
    ['upstairs', 'upstairs-top', true, null, false], ['ground', 'basement', true, null, false],
    ['exterior', 'exterior', true, null, false], ['ground', 'whole', true, {}, false],
    ['ground', 'stairs', true, null, true]
  ]) {
    Object.assign(context, { activeFloor: floor, currentView: view, nightLighting: night, groundLayoutPreview: preview });
    context.updateStairLighting();
    assert.equal(context.stairStepGlow.emissiveIntensity, expected ? 0.8 : 0);
    washes.forEach((light) => {
      assert.equal(light.visible, expected);
      assert.equal(light.intensity, expected ? 0.8 : 0);
    });
  }
  assert.match(source, /updateHomeLighting\(\);\s+updateStairLighting\(\);/);
});
