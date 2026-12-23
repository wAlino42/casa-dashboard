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
card.setConfig({title:"Test",weather:"weather.home",rooms:[{name:"Living",floor:"Ground",lights:[{name:"Main",entity:"light.main"}],cover:"cover.main",temperature:"sensor.temp"}],climate:[{entity:"climate.main",name:"Living",temperature:"sensor.temp"}],energy:{solar_power:"sensor.power",daily_yield:"sensor.daily",battery_level:"sensor.battery"},security:{alarm:"alarm_control_panel.home",sensors:[{entity:"binary_sensor.front",name:"Front door"}]},robots:[{entity:"vacuum.main",name:"Robot",battery:"sensor.battery"}],irrigation:[{entity:"binary_sensor.irrigation",name:"Zone"}],appliances:[{entity:"switch.appliance",name:"Appliance"}],automations:[{entity:"automation.routine",name:"Routine",allow_toggle:true}]});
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
 assert.ok(card._history.day.bars.some(v=>v===1800));
 console.log("OK: 8 views, actual states, unavailable state, 3 allowed service actions, rejected unconfigured actions, history API.");
})().catch(err=>{console.error(err);process.exit(1)});
