const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
let Card;
const calls=[];
class FakeElement {
  constructor(){this.isConnected=false;}
  attachShadow(){this.shadowRoot={innerHTML:"",addEventListener(){},querySelector(){return null}}}
  dispatchEvent(){return true}
}
const context={HTMLElement:FakeElement,customElements:{get(){return null},define(name,cls){assert.equal(name,"casa-dashboard");Card=cls}},window:{customCards:[],confirm:()=>true},requestAnimationFrame(fn){fn()},console,Intl,Date,setInterval,clearInterval,setTimeout,clearTimeout,CustomEvent:class{}};
vm.runInNewContext(fs.readFileSync("dist/casa-dashboard.js","utf8"),context);
assert.ok(Card);
const card=new Card();
card.setConfig({title:"Test",auto_discover:false,weather:"weather.home",rooms:[{name:"Living",floor:"Ground",lights:[{name:"Main",entity:"light.main"}],cover:"cover.main",temperature:"sensor.temp"}],climate:[{entity:"climate.main",name:"Living",temperature:"sensor.temp"}],energy:{solar_power:"sensor.power",daily_yield:"sensor.daily",battery_level:"sensor.battery"},security:{alarm:"alarm_control_panel.home",sensors:[{entity:"binary_sensor.front",name:"Front door"}]},robots:[{entity:"vacuum.main",name:"Robot",battery:"sensor.battery"}],irrigation:[{entity:"binary_sensor.irrigation",name:"Zone"}],appliances:[{entity:"switch.appliance",name:"Appliance"}],automations:[{entity:"automation.routine",name:"Routine",allow_toggle:true}]});
const st=(state,attributes={})=>({state,attributes});
card.hass={connected:true,config:{unit_system:{temperature:"°C"}},states:{"weather.home":st("sunny",{temperature:7}),"light.main":st("on",{supported_color_modes:["brightness"],brightness:127}),"cover.main":st("open",{current_position:64,supported_features:15}),"sensor.temp":st("21.4"),"climate.main":st("heat",{temperature:21.5,min_temp:16,max_temp:30,target_temp_step:0.5,hvac_modes:["heat","off"]}),"sensor.power":st("1800",{unit_of_measurement:"W"}),"sensor.daily":st("8.6",{unit_of_measurement:"kWh"}),"sensor.battery":st("64",{unit_of_measurement:"%"}),"alarm_control_panel.home":st("disarmed"),"binary_sensor.front":st("off",{device_class:"door"}),"vacuum.main":st("docked"),"binary_sensor.irrigation":st("off"),"switch.appliance":st("unavailable"),"automation.routine":st("on")},
services:{light:{turn_off:{},turn_on:{}},cover:{set_cover_position:{},close_cover:{},open_cover:{}},climate:{set_temperature:{},set_hvac_mode:{}},vacuum:{start:{},pause:{},return_to_base:{}},automation:{turn_off:{},turn_on:{}}},
callService:async(...a)=>calls.push(a),callApi:async()=>[[{state:"1800",last_changed:new Date(Date.now()-3600000).toISOString()}]]};
for(const name of ["_home","_rooms","_energy","_climate","_security","_robotGarden","_appliances","_automations"]){
 const html=card[name]();assert.ok(html.includes("<"),name);assert.ok(!html.includes("NaN"),name);
}
assert.ok(card._home().includes("1,8 kW"));assert.ok(card._home().includes("1 accese"));assert.ok(card._roomDetail(card._c.rooms[0],0).includes("64%"));
assert.ok(card._appliances().includes("Non disponibile"));
(async()=>{
 assert.equal(await card._execute("light","light.main",""),true);
 assert.equal(JSON.stringify(calls[0]),JSON.stringify(["light","turn_off",{entity_id:"light.main"}]));
 assert.equal(await card._execute("temp","climate.main","1"),true);
 assert.equal(calls[1][2].temperature,22);
 assert.equal(await card._execute("cover-pos","cover.main","40"),true);
 assert.equal(calls[2][2].position,40);
 await assert.rejects(card._execute("light","switch.appliance",""),/non configurata/);
 await assert.rejects(card._execute("robot","vacuum.main","delete"),/non supportato/);
 assert.equal(calls.length,3);
 await card._loadHistory();
 assert.equal(card._history.day.status,"ok");
 assert.ok(card._history.day.solar.some(v=>v===1.8));
 console.log("OK: 8 views, actual states, unavailable state, 3 allowed service actions, rejected unconfigured actions, history API.");
})().catch(err=>{console.error(err);process.exit(1)});

// v0.2: native registries, no household-specific IDs in configuration.
const automatic=new Card();automatic.setConfig({title:'Auto',energy:{solar_power:'sensor.pv'}});
const base={connected:true,floors:{ground:{floor_id:'ground',name:'Ground',level:0},first:{floor_id:'first',name:'First',level:1}},areas:{living:{area_id:'living',name:'Living',floor_id:'ground',icon:'mdi:sofa-outline'},study:{area_id:'study',name:'Study',floor_id:'first'}},devices:{lamp:{id:'lamp',area_id:'living'},sensor:{id:'sensor',area_id:'study'},robot:{id:'robot',area_id:'living',model:'Example vacuum'}},
entities:{'light.ceiling':{device_id:'lamp'},'light.reading':{device_id:'lamp',area_id:'study'},'light.hidden':{area_id:'living',hidden:true},'sensor.diagnostic':{area_id:'living',entity_category:'diagnostic'},'switch.outlet':{area_id:'living'},'switch.unknown':{area_id:'study'},'cover.shade':{area_id:'living'},'cover.shade2':{area_id:'living'},'cover.gate':{area_id:'living'},'sensor.room_temperature':{device_id:'sensor'},'vacuum.robot':{device_id:'robot'},'sensor.robot_charge':{device_id:'robot'},'automation.routine':{area_id:'study'},'camera.door':{area_id:'living'},'sensor.pv':{area_id:'living'},'binary_sensor.door':{area_id:'living'}},
states:{'light.ceiling':st('on',{friendly_name:'Ceiling'}),'light.reading':st('off'),'light.hidden':st('on'),'sensor.diagnostic':st('12'),'switch.outlet':st('on',{device_class:'outlet'}),'switch.unknown':st('off'),'cover.shade':st('open',{device_class:'blind',current_position:75,supported_features:15}),'cover.shade2':st('closed',{device_class:'shutter'}),'cover.gate':st('closed',{device_class:'gate'}),'sensor.room_temperature':st('20',{device_class:'temperature'}),'vacuum.robot':st('docked'),'sensor.robot_charge':st('80',{device_class:'battery'}),'automation.routine':st('on'),'camera.door':st('idle'),'sensor.pv':st('1500',{device_class:'power',unit_of_measurement:'W'}),'binary_sensor.door':st('off',{device_class:'door'}),'weather.home':st('sunny')},services:{light:{turn_off:{},turn_on:{}},cover:{close_cover:{}},automation:{turn_off:{},turn_on:{}}},callService:async(...a)=>calls.push(a)};
automatic.hass=base;
const room=(name)=>automatic._c.rooms.find(r=>r.name===name);
assert.equal(room('Living').floor,'Ground');assert.equal(room('Study').floor,'First');assert.deepEqual(Array.from(room('Living').lights.map(x=>x.entity)),['light.ceiling']);
assert.deepEqual(Array.from(room('Study').lights.map(x=>x.entity)),['light.reading']);assert.ok(!automatic._ids.has('light.hidden'));assert.ok(!automatic._ids.has('sensor.diagnostic'));
assert.equal(room('Study').temperature,'sensor.room_temperature');assert.equal(automatic._c.weather,'weather.home');assert.equal(automatic._c.energy.solar_power,'sensor.pv');
assert.ok(automatic._covers.has('cover.shade')&&automatic._covers.has('cover.shade2'));assert.ok(!automatic._covers.has('cover.gate'));assert.ok(!automatic._lights.has('switch.outlet')&&!automatic._lights.has('switch.unknown'));
assert.ok(room('Living').devices.some(x=>x.entity==='cover.gate'));assert.ok(room('Living').devices.some(x=>x.entity==='camera.door'));assert.equal(automatic._c.robots[0].battery,'sensor.robot_charge');assert.ok(automatic._c.security.sensors.some(x=>x.entity==='binary_sensor.door'));assert.equal(automatic._c.automations[0].allow_toggle,false);
assert.ok(automatic._roomDetail(room('Living'),0).includes('cover.shade2'));assert.ok(automatic._roomDetail(room('Living'),0).includes('cover.gate'));assert.ok(!automatic._roomDetail(room('Living'),0).includes('data-action="cover" data-entity="cover.gate"'));
// Add and move devices without setConfig; preserve selected area through reorder.
automatic._room=automatic._c.rooms.findIndex(r=>r.name==='Living');
const next={...base,entities:{...base.entities,'light.new':{area_id:'study'},'light.reading':{device_id:'lamp'}},states:{...base.states,'light.new':st('off')}};
automatic.hass=next;assert.ok(room('Study').lights.some(x=>x.entity==='light.new'));assert.ok(room('Living').lights.some(x=>x.entity==='light.reading'));assert.ok(!room('Study').lights.some(x=>x.entity==='light.reading'));
const moved={...next,areas:{...next.areas,living:{...next.areas.living,floor_id:'first',name:'Lounge'}}};automatic.hass=moved;assert.equal(room('Lounge').floor,'First');assert.equal(automatic._c.rooms[automatic._room].area_id,'living');
// Backward-compatible explicit mapping and opt-out; unknown switches stay out of automatic bulk control.
const mixed=new Card();mixed.setConfig({rooms:[{name:'Living',lights:[{entity:'switch.outlet',name:'Manual lamp'}]}],automations:[{entity:'automation.routine',allow_toggle:true}]});mixed.hass=base;
assert.equal(mixed._c.rooms.filter(r=>r.name==='Living').length,1);assert.ok(mixed._lights.has('switch.outlet'));assert.ok(mixed._c.automations[0].allow_toggle);
assert.ok(!mixed._c.rooms.find(r=>r.name==='Living').devices.some(x=>x.entity==='switch.outlet'));
const fallback=new Card();fallback.setConfig({auto_discover:true});fallback.hass={...base,areas:undefined,devices:undefined,entities:undefined};assert.ok(fallback._c.rooms.some(r=>r.name==='Senza area'));assert.ok(fallback._lights.has('light.ceiling'));
Promise.all([assert.rejects(automatic._execute('light','switch.outlet',''),/non configurata/),assert.rejects(automatic._execute('cover','cover.gate','open_cover'),/non supportato/),assert.rejects(automatic._execute('automation','automation.routine',''),/sola lettura/)]).then(()=>console.log('OK: registry discovery, area precedence, floors, live addition/move/rename, hidden & diagnostic filtering, multi-cover, generic devices, safe bulk controls, manual overrides and no-registry fallback.')).catch(err=>{console.error(err);process.exit(1)});

// v0.3: Zigbee relays named as lights get direct individual toggles, not bulk commands.
const relay=new Card();relay.setConfig({auto_discover:true});relay.hass={...base,entities:{...base.entities,'switch.luce_cucina':{area_id:'living'},'switch.luce_presa':{area_id:'living'}},states:{...base.states,'switch.luce_cucina':st('off',{friendly_name:'Luce cucina'}),'switch.luce_presa':st('off',{device_class:'outlet',friendly_name:'Luce presa'})},services:{...base.services,switch:{turn_on:{},turn_off:{}}},callService:async(...a)=>{relay._relayCall=a}};
assert.ok(relay._lights.has('switch.luce_cucina'));assert.ok(!relay._bulkLights.has('switch.luce_cucina'));assert.ok(!relay._lights.has('switch.luce_presa'));
assert.ok(relay._lightingOverview().includes('data-action="light" data-entity="switch.luce_cucina"'));assert.ok(relay._home().includes('light-tile-grid'));
(async()=>{assert.equal(await relay._execute('light','switch.luce_cucina',''),true);assert.equal(relay._relayCall[0],'switch');assert.equal(relay._relayCall[1],'turn_on');await assert.rejects(relay._bulkLight(['switch.luce_cucina'],false),/Nessuna luce/);console.log('OK: direct Zigbee switch light toggle; outlets excluded; inferred relays excluded from bulk actions.')})().catch(err=>{console.error(err);process.exit(1)});
