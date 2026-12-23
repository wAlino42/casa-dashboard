/* Casa Dashboard. User-specific entity mapping belongs to Lovelace configuration. */
(() => {
"use strict";
const NAV=[
 ["home","Panoramica","home-variant-outline"],["rooms","Ambienti","view-grid-outline"],
 ["energy","Energia","lightning-bolt-outline"],["climate","Clima","thermostat"],
 ["security","Sicurezza","shield-check-outline"],["robots","Robot e giardino","robot-vacuum"],
 ["appliances","Elettrodomestici","dishwasher"],["automations","Automazioni","calendar-clock"]
];
const EID=/^[a-z0-9_]+\.[a-z0-9_]+$/;
const arr=v=>Array.isArray(v)?v:[];
const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
const clean=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const id=v=>typeof v==="string"&&EID.test(v)?v:"";
const dom=v=>String(v??"").split(".")[0];
const number=v=>v===null||v===undefined||v===""?null:Number.isFinite(Number(v))?Number(v):null;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const format=(v,d=1)=>number(v)===null?"—":new Intl.NumberFormat("it-IT",{maximumFractionDigits:d}).format(Number(v));
const item=v=>typeof v==="string"?{entity:v}:obj(v);
const icon=(i,extra="")=>`<ha-icon class="ic ${clean(extra)}" icon="mdi:${/^[a-z0-9-]+$/.test(i||"")?i:"circle-outline"}" aria-hidden="true"></ha-icon>`;
const HEAD=(title,sub="",extra="")=>`<div class="panel-heading"><div><h2>${clean(title)}</h2>${sub?`<p>${clean(sub)}</p>`:""}</div>${extra}</div>`;
const SECTION=(title,link="",target="")=>`<div class="section-head"><h2>${clean(title)}</h2>${link?`<button data-page="${target}">${clean(link)}${icon("chevron-right")}</button>`:""}</div>`;
const TITLE=(title,sub="",extra="")=>`<div class="page-title"><div><h1>${clean(title)}</h1>${sub?`<p>${clean(sub)}</p>`:""}</div>${extra}</div>`;
const CHIP=(title,warn=false)=>`<span class="status-chip ${warn?"warn":""}">${clean(title)}</span>`;
const EMPTY=(t="Nessuna entità disponibile")=>`<div class="empty">${clean(t)}</div>`;
const B=(text,action,entity="",value="",cls="",disabled=false,i="")=>`<button class="btn ${cls}" data-action="${action}" data-entity="${clean(entity)}" data-value="${clean(value)}" ${disabled?"disabled":""}>${i?icon(i):""}${clean(text)}</button>`;
const SW=(active,action,entity,name,disabled)=>`<button class="switch ${active?"on":""}" role="switch" aria-checked="${active}" aria-label="${clean(name)}" data-action="${action}" data-entity="${clean(entity)}" ${disabled?"disabled":""}></button>`;
const STATE_LABELS={on:"Acceso",off:"Spento",unavailable:"Non disponibile",unknown:"Sconosciuto",home:"A casa",not_home:"Fuori casa",open:"Aperto",closed:"Chiuso",opening:"In apertura",closing:"In chiusura",docked:"In base",cleaning:"Pulizia",mowing:"Taglio",returning:"Ritorno alla base",paused:"In pausa",idle:"Inattivo",error:"Errore",heat:"Riscaldamento",cool:"Raffreddamento",heat_cool:"Automatico",auto:"Automatico",dry:"Deumidificazione",fan_only:"Ventilazione",disarmed:"Disarmato",armed_home:"Armato in casa",armed_away:"Armato fuori casa",armed_night:"Armato notte",armed_vacation:"Armato vacanza",armed_custom_bypass:"Armato",pending:"In attesa",triggered:"Allarme",arming:"Inserimento",disarming:"Disinserimento",playing:"In riproduzione",standby:"Standby",paused:"In pausa",partlycloudy:"Parzialmente nuvoloso",sunny:"Soleggiato",cloudy:"Nuvoloso",rainy:"Pioggia",pouring:"Pioggia intensa",snowy:"Neve",fog:"Nebbia",clear_night:"Sereno",windy:"Ventoso"};
const LABELS={heat:"Caldo",cool:"Freddo",heat_cool:"Automatico",auto:"Automatico",off:"Spento",dry:"Deumidifica",fan_only:"Ventilazione"};
const weatherIcon=s=>({sunny:"weather-sunny",clear_night:"weather-night",cloudy:"weather-cloudy",partlycloudy:"weather-partly-cloudy",rainy:"weather-rainy",pouring:"weather-pouring",snowy:"weather-snowy",fog:"weather-fog",windy:"weather-windy",lightning:"weather-lightning"}[s]||"weather-partly-cloudy");
// Read only the registries and state snapshot already delivered to this Lovelace card.
// Hidden, disabled and config/diagnostic entities are not auto-exposed.
const ROOM_DOMAINS=new Set(['light','switch','cover','climate','fan','humidifier','dehumidifier','water_heater','sensor','binary_sensor','media_player','vacuum','lawn_mower','lock','camera','alarm_control_panel','valve','button','number','select','input_boolean','input_number','input_select','input_button','scene','script','remote','event','siren','image','date','time','datetime','text','update']);
const SECURITY_CLASSES=new Set(['door','window','opening','garage_door','smoke','moisture','gas','carbon_monoxide','safety','problem','tamper','motion','occupancy','presence','vibration','sound']);
// Strong, display-oriented clues for switches that physically control lamps.
// These inferred lights get an individual toggle but never join automated bulk actions.
const switchLooksLikeLight=(e,a)=>{if(a?.device_class==='outlet')return false;const name=norm(a?.friendly_name),key=String(e).split('.')[1]||'',ico=String(a?.icon||'');return /^(luce|luci|light|lights|lamp|lampada|lampade|lighting)(?:_|$)/.test(key)||/^(luce|luci|light|lights|lamp|lampada|lampade|lighting)(?:\s|$)/.test(name)||/^mdi:(lightbulb|ceiling-light|floor-lamp|wall-sconce|lamp)(?:-|$)/.test(ico)};
const SHADE_CLASSES=new Set(['blind','shutter','shade','curtain']);
const ordinaryIcon={light:'lightbulb-outline',switch:'toggle-switch-outline',cover:'window-shutter',climate:'thermostat',fan:'fan',humidifier:'air-humidifier',water_heater:'water-boiler',sensor:'chart-line',binary_sensor:'radiobox-marked',media_player:'television-play',vacuum:'robot-vacuum',lawn_mower:'robot-mower-outline',lock:'lock-outline',camera:'cctv',alarm_control_panel:'shield-check-outline',valve:'valve',button:'gesture-tap-button',number:'numeric',select:'format-list-bulleted',input_boolean:'toggle-switch-outline',scene:'palette-outline',script:'script-text-outline',remote:'remote',siren:'alarm-light-outline',automation:'calendar-clock'};
const classIcon={temperature:'thermometer',humidity:'water-percent',door:'door-open',window:'window-open-variant',opening:'door-open',garage_door:'garage-open-variant',smoke:'smoke-detector-variant',moisture:'water-alert-outline',gas:'gas-cylinder',carbon_monoxide:'smoke-detector-alert-outline',battery:'battery',motion:'motion-sensor',occupancy:'motion-sensor',presence:'motion-sensor',power:'lightning-bolt-outline',energy:'lightning-bolt-outline',illuminance:'brightness-5',outlet:'power-socket-eu'};
const toIcon=i=>typeof i==='string'&&/^mdi:[a-z0-9-]+$/.test(i)?i.slice(4):undefined;
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const mergeItems=(...lists)=>{const m=new Map();for(const list of lists)for(const raw of arr(list)){const a=item(raw),e=id(a.entity);if(e)m.set(e,{...m.get(e),...a,entity:e})}return [...m.values()]};
const mergeIds=(...lists)=>[...new Set(lists.flatMap(x=>Array.isArray(x)?x:[x]).map(x=>id(typeof x==='string'?x:x?.entity)).filter(Boolean))];
const roomKey=r=>r?.area_id||r?.name||'';
const visibleEntry=e=>!e?.hidden&&!e?.hidden_by&&!e?.disabled_by&&!e?.entity_category;
const unique=a=>a.length===1?a[0]:undefined;
function discover(hass){
 const areas=obj(hass?.areas),floors=obj(hass?.floors),devices=obj(hass?.devices),entities=obj(hass?.entities),states=obj(hass?.states);
 const rooms=new Map(),climate=[],robots=[],security=[],automations=[],appliances=[],alarms=[],weather=[];
 const sortedAreas=Object.entries(areas).filter(([,a])=>a?.name).sort(([,a],[,b])=>{const f=(floors[a.floor_id]?.level??999)-(floors[b.floor_id]?.level??999);return f||String(a.name).localeCompare(String(b.name),'it')});
 for(const [key,a] of sortedAreas){const k=a.area_id||key;rooms.set(k,{area_id:k,name:a.name,floor:floors[a.floor_id]?.name||'Senza piano',icon:toIcon(a.icon)||'home-floor-0',lights:[],covers:[],climates:[],devices:[]})}
 const unassigned='__casa_unassigned__';
 const roomFor=k=>{if(rooms.has(k))return rooms.get(k);if(!rooms.has(unassigned))rooms.set(unassigned,{area_id:unassigned,name:'Senza area',floor:'Senza piano',icon:'help-circle-outline',favorite:false,lights:[],covers:[],climates:[],devices:[]});return rooms.get(unassigned)};
 const clsFor=e=>states[e]?.attributes?.device_class;
 const records=Object.keys(states).filter(e=>id(e)&&visibleEntry(entities[e])).sort((a,b)=>String(states[a]?.attributes?.friendly_name||a).localeCompare(String(states[b]?.attributes?.friendly_name||b),'it'));
 const roomForEntity=e=>{const entry=entities[e],device=devices[entry?.device_id];return entry?.area_id||device?.area_id||null};
 const recordItem=e=>({entity:e,icon:toIcon(entities[e]?.icon)||toIcon(states[e]?.attributes?.icon)||classIcon[clsFor(e)]||ordinaryIcon[dom(e)]||'circle-outline'});
 const sameDevice=(e,cls)=>{const d=entities[e]?.device_id;if(!d)return undefined;return unique(records.filter(x=>entities[x]?.device_id===d&&dom(x)==='sensor'&&clsFor(x)===cls))};
 for(const e of records){const d=dom(e),cls=clsFor(e),entry=entities[e],device=devices[entry?.device_id],a=roomForEntity(e),r=rooms.get(a),data=recordItem(e);
  if(d==='weather'){weather.push(e);continue}
  if(d==='automation'){automations.push({...data,group:r?.name||'Casa',allow_toggle:false});continue}
  if(d==='alarm_control_panel')alarms.push(data);
  if(d==='binary_sensor'&&SECURITY_CLASSES.has(cls))security.push(data);
  if(d==='climate')climate.push({...data,temperature:sameDevice(e,'temperature'),humidity:sameDevice(e,'humidity')});
  if(d==='vacuum'||d==='lawn_mower')robots.push({...data,model:device?.model||'',battery:sameDevice(e,'battery')});
  if((d==='switch'&&cls==='outlet')||['media_player','fan','humidifier','water_heater'].includes(d))appliances.push({...data,area:r?.name||'Senza area',detail:sameDevice(e,'power')});
  if(!ROOM_DOMAINS.has(d))continue;
  // Avoid filling the unassigned room with virtual system/debug sensors. Real
  // registered devices without an area, and directly controllable entities, remain visible.
  if(!r&&['sensor','binary_sensor','event','update','image','date','time','datetime','text'].includes(d)&&!entry?.device_id)continue;
  const room=r||roomFor(a);
  if(d==='light')room.lights.push(data);
  else if(d==='switch'&&switchLooksLikeLight(e,states[e]?.attributes))room.lights.push({...data,bulk:false});
  else if(d==='cover'&&SHADE_CLASSES.has(cls))room.covers.push(e);
  else if(d==='climate')room.climates.push(e);
  else room.devices.push(data);
 }
 for(const r of rooms.values()){
  const sensors=r.devices.map(x=>x.entity).filter(e=>dom(e)==='sensor');
  r.temperature=unique(sensors.filter(e=>clsFor(e)==='temperature'));
  r.humidity=unique(sensors.filter(e=>clsFor(e)==='humidity'));
  r.cover=r.covers[0];r.climate=r.climates[0];
 }
 return {rooms:[...rooms.values()],climate,robots,security:{alarm:alarms.length===1?alarms[0].entity:undefined,alarms,sensors:security},automations,appliances,weather:unique(weather)};
}
function mergedConfig(manual,auto){
 const a=auto||{},rooms=arr(a.rooms).map(r=>({...r}));
 for(const raw of arr(manual.rooms)){
  const r=obj(raw),index=rooms.findIndex(x=>r.area_id?x.area_id===r.area_id:norm(x.name)===norm(r.name));
  if(index<0){rooms.push({...r});continue}
  const old=rooms[index];rooms[index]={...old,...r,area_id:old.area_id,name:r.name||old.name,floor:old.floor!=='Senza piano'?old.floor:r.floor||old.floor,lights:mergeItems(old.lights,arr(r.lights).map(x=>({...item(x),bulk:item(x).bulk!==false}))),covers:mergeIds(old.covers,old.cover,r.covers,r.cover),climates:mergeIds(old.climates,old.climate,r.climates,r.climate),devices:mergeItems(old.devices,r.devices)};
 }
 const normalized=rooms.map(raw=>{const r=obj(raw),lights=mergeItems(r.lights),covers=mergeIds(r.covers,r.cover),climates=mergeIds(r.climates,r.climate);const dedicated=new Set([...lights.map(x=>x.entity),...covers,...climates,r.contact]);return {...r,lights,covers,climates,cover:id(r.cover)||covers[0],climate:id(r.climate)||climates[0],devices:mergeItems(r.devices).filter(x=>!dedicated.has(x.entity))}});
 const sec=obj(manual.security),asc=obj(a.security);
 return {...manual,weather:manual.weather||a.weather,rooms:normalized,climate:mergeItems(a.climate,manual.climate),robots:mergeItems(a.robots,manual.robots),irrigation:mergeItems(manual.irrigation),appliances:mergeItems(a.appliances,manual.appliances),automations:mergeItems(a.automations,manual.automations),energy:obj(manual.energy),security:{...asc,...sec,alarm:sec.alarm||asc.alarm,alarms:mergeItems(asc.alarms,sec.alarms,sec.alarm?[sec.alarm]:[]),sensors:mergeItems(asc.sensors,sec.sensors)},quick:mergeItems(manual.quick)};
}
class CasaDashboardCard extends HTMLElement {
 constructor(){
  super();this.attachShadow({mode:"open"});this._page="home";this._room=-1;this._floor="Tutti";this._query="";this._period="day";this._more=false;this._ids=new Set();this._history={};this._renderQueued=false;this._busy=false;
  this.shadowRoot.innerHTML=`<style>${CASA_DASHBOARD_STYLE}</style><div class="root"><div class="shell"><aside class="sidebar"><div class="brand"><div class="brandmark">${icon("home-variant-outline")}</div><div>casa.</div></div><nav id="nav" aria-label="Navigazione della dashboard"></nav><div class="sidebottom"><button class="reset" data-action="home" aria-label="Torna alla panoramica">${icon("home-variant-outline")}</button></div></aside><main><header class="topbar"><div class="mobilebrand"><span class="brandmark">${icon("home-variant-outline")}</span>casa<span>.</span></div><div class="breadcrumb">Home Assistant <span>/</span> <b id="crumb">Panoramica</b></div><div class="topright"><span class="demo-pill" id="live"><i></i><span>Stato reale</span></span><div class="topclock"><strong id="clock">--:--</strong><small id="date"></small></div></div></header><div id="content"></div><footer><span>${icon("information-outline")} Casa Dashboard · Home Assistant</span></footer></main></div><nav id="mobile-nav" aria-label="Navigazione mobile"></nav><div id="more" class="more" hidden></div><div class="toast" id="toast" role="status" aria-live="polite"></div></div>`;
  this.shadowRoot.addEventListener("click",e=>this._click(e));
  this.shadowRoot.addEventListener("input",e=>this._input(e));
  this.shadowRoot.addEventListener("change",e=>this._change(e));
  this.shadowRoot.addEventListener("pointerdown",e=>{if(e.target instanceof HTMLInputElement&&e.target.type==="range")this._rangeActive=true});
  this.shadowRoot.addEventListener("pointerup",()=>{this._rangeActive=false});
  this.shadowRoot.addEventListener("pointercancel",()=>{this._rangeActive=false;this._schedule()});
 }
 connectedCallback(){this._clock();clearInterval(this._clockTimer);this._clockTimer=setInterval(()=>this._clock(),15000);this._schedule()}
 disconnectedCallback(){clearInterval(this._clockTimer);clearTimeout(this._toastTimer)}
 static getStubConfig(){return {title:"Casa",auto_discover:true}}
 getCardSize(){return 9}
 getLayoutOptions(){return {grid_columns:12,grid_rows:8,min_columns:4}}
 setConfig(config){
  if(!config||typeof config!=="object")throw new Error("Configurazione Casa Dashboard non valida");
  this._manual={...config};this._auto=config.auto_discover!==false;this._discoverySignature=null;
  this._page="home";this._room=-1;this._floor="Tutti";this._query="";this._period="day";this._focusRoomKey="";this._history={};
  this._refreshConfig();this._schedule();
 }
 _refreshConfig(){
  if(!this._manual)return;
  const oldRoom=this._c?.rooms?.[this._room],oldSolar=this._c?.energy?.solar_power;
  const auto=this._auto?discover(this._hass):null;
  this._c=mergedConfig(this._manual,auto);
  const rooms=this._c.rooms;
  if(oldRoom)this._room=rooms.findIndex(r=>roomKey(r)===roomKey(oldRoom));
  if(this._floor!=="Tutti"&&!rooms.some(r=>(r.floor||"Senza piano")===this._floor))this._floor="Tutti";
  if(oldSolar!==this._c.energy.solar_power)this._history={};
  this._ids=new Set();const collect=v=>{if(id(v))this._ids.add(v);else if(Array.isArray(v))v.forEach(collect);else if(v&&typeof v==="object")Object.values(v).forEach(collect)};collect(this._c);
  this._lights=new Set(rooms.flatMap(r=>r.lights.map(l=>id(l.entity))).filter(e=>["light","switch"].includes(dom(e))));
  this._bulkLights=new Set(rooms.flatMap(r=>r.lights.filter(l=>l.bulk!==false).map(l=>id(l.entity))).filter(e=>this._lights.has(e)));
  this._covers=new Set(rooms.flatMap(r=>r.covers).filter(e=>dom(e)==="cover"));
  this._climates=new Set(this._c.climate.map(r=>id(r.entity)).filter(e=>dom(e)==="climate"));this._robots=new Set(this._c.robots.map(r=>id(r.entity)).filter(e=>["vacuum","lawn_mower"].includes(dom(e))));this._autos=new Set(this._c.automations.map(a=>id(a.entity)).filter(e=>dom(e)==="automation"));this._quick=new Set(this._c.quick.map(a=>id(a.entity)).filter(e=>["scene","script"].includes(dom(e))));
 }
 set hass(hass){
  const old=this._hass;this._hass=hass;
  let changed=false;
  if(this._auto&&this._manual){
   const signature=Object.keys(hass?.states||{}).map(e=>`${e}:${hass.states[e]?.attributes?.device_class||''}:${dom(e)==="switch"?hass.states[e]?.attributes?.friendly_name||'':''}`).join('|');
   if(!old||signature!==this._discoverySignature||['areas','floors','devices','entities'].some(k=>old[k]!==hass?.[k])){
    this._discoverySignature=signature;this._refreshConfig();changed=true;
   }
  }
  // Custom cards receive a new hass snapshot on state changes; only rerender displayed entities.
  if(changed||!old||old.connected!==hass?.connected||[...this._ids].some(e=>old.states?.[e]!==hass?.states?.[e]))this._schedule();
 }
 _q(s){return this.shadowRoot.querySelector(s)}
 _state(e){return id(e)?this._hass?.states?.[e]:undefined}
 _available(e){const s=this._state(e);return !!s&&s.state!=="unavailable"&&s.state!=="unknown"}
 _status(e){const s=this._state(e);return s?STATE_LABELS[s.state]||s.state:"Non configurato"}
 _name(e,fallback){return fallback||this._state(e)?.attributes?.friendly_name||e||"Entità"}
 _val(e){const s=this._state(e);return this._available(e)?number(s.state):null}
 _unit(e){return this._state(e)?.attributes?.unit_of_measurement||""}
 _pretty(e,d=1){if(!this._available(e))return "—";const s=this._state(e),n=number(s.state);return n===null?this._status(e):format(n,d)+(this._unit(e)?" "+this._unit(e):"")}
 _power(e){const n=this._val(e),u=this._unit(e);return n===null?"—":u==="W"?format(n/1000,2)+" kW":format(n,2)+(u?" "+u:"")}
 _numTemp(e,attr){return this._val(e)??number(attr)}
 _on(e){return this._state(e)?.state==="on"}
 _countLights(){return [...this._lights].filter(e=>this._on(e)).length}
 _alarm(){return this._c.security.alarm}
 _authState(){return !!this._hass&&this._hass.connected!==false}
 _schedule(){if(this._renderQueued)return;this._renderQueued=true;requestAnimationFrame(()=>{this._renderQueued=false;if(!this.isConnected||!this._c||this._rangeActive)return;let a=this.shadowRoot.activeElement;if(a?.id==="room-search"||a?.tagName==="SELECT")return;this._render()})}
 _clock(){const d=new Date();let opts={};const tz=this._hass?.config?.time_zone;if(tz){try{new Intl.DateTimeFormat("it-IT",{timeZone:tz}).format(d);opts.timeZone=tz}catch(_){}}let t=new Intl.DateTimeFormat("it-IT",{...opts,hour:"2-digit",minute:"2-digit"}).format(d),day=new Intl.DateTimeFormat("it-IT",{...opts,weekday:"long",day:"numeric",month:"long"}).format(d);let c=this._q("#clock"),date=this._q("#date"),hero=this._q("#hero-date");if(c)c.textContent=t;if(date)date.textContent=day;if(hero)hero.textContent=day}
 _toast(text,error=false){let t=this._q("#toast");t.textContent=text;t.style.background=error?"#f0a8a4":"#dcebb3";t.classList.add("show");clearTimeout(this._toastTimer);this._toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
 _info(entity){if(!id(entity)||!this._state(entity))return;this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:entity},bubbles:true,composed:true}))}
 _infoBtn(entity,text="Dettagli"){return `<button class="info-btn" data-action="info" data-entity="${clean(entity)}" ${!this._state(entity)?"disabled":""}>${clean(text)}</button>`}
 _nav(){
  this._q("#nav").innerHTML=NAV.map(([p,n,i])=>`<button class="nav-button ${this._page===p?"active":""}" data-page="${p}" title="${n}" aria-label="${n}" aria-current="${this._page===p?"page":"false"}">${icon(i)}<span class="label">${n}</span></button>`).join("");
  const mob=["home","rooms","energy","robots"];
  this._q("#mobile-nav").innerHTML=NAV.filter(n=>mob.includes(n[0])).map(([p,n,i])=>`<button class="mobile-nav-button ${this._page===p?"active":""}" data-page="${p}">${icon(i)}${p==="robots"?"Robot":n}</button>`).join("")+`<button class="mobile-nav-button ${!mob.includes(this._page)?"active":""}" data-action="more" aria-expanded="${this._more}">${icon("dots-horizontal")}Altro</button>`;
  this._q("#more").hidden=!this._more;this._q("#more").innerHTML=NAV.filter(n=>!mob.includes(n[0])).map(([p,n,i])=>`<button data-page="${p}">${icon(i)}${n}</button>`).join("");
  this._q("#crumb").textContent=NAV.find(n=>n[0]===this._page)?.[1]||"Panoramica";
  const l=this._q("#live");l.classList.toggle("notlive",!this._authState());l.querySelector("span").textContent=this._authState()?"Stato reale":"Disconnesso";
 }
 _render(){
  this._nav();
  try{let html=({"home":()=>this._home(),"rooms":()=>this._rooms(),"energy":()=>this._energy(),"climate":()=>this._climate(),"security":()=>this._security(),"robots":()=>this._robotGarden(),"appliances":()=>this._appliances(),"automations":()=>this._automations()}[this._page]||(()=>this._home()))();this._q("#content").innerHTML=html;this._clock()}
  catch(e){this._q("#content").innerHTML=TITLE("Casa","Errore di configurazione")+EMPTY("Verifica la configurazione delle entità nella plancia.");console.warn("Casa Dashboard render:",e)}
 }
 _go(p){if(!NAV.some(n=>n[0]===p))return;this._page=p;this._room=-1;this._more=false;this._render();this._q(".topbar")?.scrollIntoView({block:"start",behavior:"auto"});if(p==="energy")this._loadHistory()}
 _hero(){
  const w=this._c.weather,s=this._state(w),temp=number(s?.attributes?.temperature),weatherText=this._available(w)?this._status(w):"Meteo non disponibile";
  return `<article class="panel hero"><div><div class="date" id="hero-date"></div><h1>${clean(this._c.title||"La tua casa.")}</h1><div class="weather-row">${icon(weatherIcon(s?.state))}<div><b>${this._available(w)&&temp!==null?format(temp)+"°":"—"}</b><small>${clean(weatherText)}</small></div></div></div><div class="stat-row"><button class="hero-stat" data-page="rooms">${icon("lightbulb-on-outline")}<span><b>${this._countLights()} accese</b><small>Illuminazione</small></span></button><button class="hero-stat" data-page="security">${icon("shield-check-outline")}<span><b>${clean(this._status(this._alarm()))}</b><small>Sicurezza</small></span></button></div></article>`
 }
 _energyFlow(){
  const e=this._c.energy,node=(i,label,value,key,cls="")=>`<button class="flow-node ${cls}" data-action="info" data-entity="${clean(key)}" ${!this._state(key)?"disabled":""}>${icon(i)}<div><small>${label}</small><strong>${clean(value)}</strong></div></button>`;
  return `<div class="energy-flow">${node("solar-power-variant-outline","Solare",this._power(e.solar_power),e.solar_power)}<div class="flow-line"></div>${node("home-lightning-bolt-outline","Casa",this._power(e.consumption),e.consumption,"home")}<div class="flow-line down"></div><div></div><div class="flow-line down"></div>${node("battery-charging-high","Accumulo",this._power(e.battery_power),e.battery_power)}<div class="flow-line"></div>${node("transmission-tower","Scambio rete",this._power(e.grid_power),e.grid_power,"grid")}</div>`
 }
 _energyPanel(full=false){
  const e=this._c.energy,n=this._val(e.daily_yield),b=this._val(e.battery_level);
  return `<article class="panel energy-panel">${HEAD("Fotovoltaico",e.label||(e.solar_power?"Flussi energetici":"Configura i sensori energetici"),`<span class="chip ${this._available(e.solar_power)?"":"muted"}">${this._available(e.solar_power)?'<i class="ic-live"></i>':' '}${this._available(e.solar_power)?"Connesso":"Non disponibile"}</span>`)}<div class="energy-kpi"><div><strong>${format(n)} <small>${clean(this._unit(e.daily_yield))}</small></strong><div class="mini-label">Prodotti oggi</div></div>${full?"":`<button class="viewall" data-page="energy" aria-label="Vai a Energia">${icon("chevron-right")}</button>`}</div>${this._energyFlow()}<div class="battery-meter">${icon("battery-charging-high")}<span>Batteria</span><div class="meter"><i style="width:${b===null?0:clamp(b,0,100)}%"></i></div><strong style="color:var(--sage)">${b===null?"—":format(b,0)+"%"}</strong></div></article>`
 }
 _climateCard(c,compact=false){
  if(!c)return `<article class="panel">${HEAD("Comfort","Nessun climatizzatore configurato")}${EMPTY()}</article>`;
  const e=c.entity,s=this._state(e),a=s?.attributes||{},temp=this._numTemp(c.temperature,a.current_temperature),hum=this._numTemp(c.humidity,a.current_humidity),target=number(a.temperature),min=number(a.min_temp)??16,max=number(a.max_temp)??30,step=number(a.target_temp_step)??0.5,modes=arr(a.hvac_modes),available=this._authState()&&this._available(e),stateLabel=this._status(e),arc=target===null?0:clamp((target-min)/Math.max(1,max-min)*280,0,280),name=this._name(e,c.name),off=s?.state==="off",unit=this._hass?.config?.unit_system?.temperature||"°C";
  return `<article class="panel climate-panel">${HEAD(compact?"Comfort":name,compact?name:stateLabel,compact?`<button class="viewall" data-page="climate" aria-label="Vai a Clima">${icon("chevron-right")}</button>`:this._infoBtn(e))}<div class="dial" style="--arc:${off?0:arc}deg"><div class="dial-center"><small>Temperatura</small><strong>${temp===null?"—":format(temp)+"°"}</strong><small>${hum===null?"":format(hum,0)+"% umidità"}</small></div></div><div class="thermostat-controls"><button class="circle-btn" aria-label="Diminuisci temperatura ${clean(name)}" data-action="temp" data-entity="${clean(e)}" data-value="-1" ${!available||target===null||target<=min?"disabled":""}>${icon("minus")}</button><b>${target===null?"—":format(target)+clean(unit)}</b><button class="circle-btn" aria-label="Aumenta temperatura ${clean(name)}" data-action="temp" data-entity="${clean(e)}" data-value="1" ${!available||target===null||target>=max?"disabled":""}>${icon("plus")}</button></div><div class="climate-footer"><div>Modalità<b>${clean(stateLabel)}</b></div>${modes.length?`<select class="select-mode" aria-label="Modalità ${clean(name)}" data-action="mode" data-entity="${clean(e)}" ${!available?"disabled":""}>${modes.map(m=>`<option value="${clean(m)}" ${s?.state===m?"selected":""}>${clean(LABELS[m]||m)}</option>`).join("")}</select>`:this._infoBtn(e)}</div></article>`
 }
 _roomTile(r,index){
  const ls=r.lights,n=ls.filter(l=>this._on(l.entity)).length,t=this._val(r.temperature),pos=number(this._state(r.cover)?.attributes?.current_position),meta=[t===null?null:format(t)+"°",ls.length?`${n}/${ls.length} luci`:null,pos===null?null:`Tapp. ${format(pos,0)}%`].filter(Boolean).join(" · ");
  return `<button class="room-tile" data-room="${index}" aria-label="Apri ${clean(r.name||"Ambiente")}"><span class="tile-icon">${icon(r.icon||"home-floor-0")}</span>${ls.length?`<span class="room-status ${!n?"off":""}">${icon(n?"lightbulb-on-outline":"lightbulb-outline")} ${n}</span>`:""}<b>${clean(r.name||"Ambiente")}</b><span class="room-meta">${clean(meta||r.floor||"Ambiente")}</span></button>`
 }
 _quickGrid(){
  const built=[{name:"Spegni luci",icon:"power",sub:"Luci compatibili",action:"lights-off",active:this._bulkLights.size>0},{name:"Tapparelle",icon:"window-shutter",sub:"Chiudi tutte",action:"covers-close",active:this._covers.size>0}];
  const configured=this._c.quick.filter(q=>this._quick.has(q.entity)).slice(0,4-built.length).map(q=>({name:this._name(q.entity,q.name),icon:q.icon||"auto-fix",sub:q.subtitle||"Scenario",action:"quick",entity:q.entity,active:this._available(q.entity)}));
  return `<div class="quick-grid">${[...built,...configured].map(q=>`<button class="quick" data-action="${q.action}" data-entity="${clean(q.entity||"")}" ${!q.active||!this._authState()?"disabled":""}><span class="tile-icon">${icon(q.icon)}</span><div><b>${clean(q.name)}</b><small>${clean(q.sub)}</small></div></button>`).join("")}</div>`
 }
 _statusCard(i,name,sub,p){return `<button class="status-card" data-page="${p}"><span class="tile-icon">${icon(i)}</span><span><b>${clean(name)}</b><small>${clean(sub)}</small></span>${icon("chevron-right","chevron")}</button>`}
 _home(){
  const c=this._c,rooms=c.rooms.map((r,i)=>[r,i]).filter(([r])=>r.favorite!==false).slice(0,4);
  return `<div class="overview-top">${this._hero()}${this._energyPanel()}${this._climateCard(c.climate[0],true)}</div>${this._lightingOverview()}${SECTION("Comandi rapidi")}${this._quickGrid()}${SECTION("Ambienti","Tutti gli ambienti","rooms")}<div class="room-overview">${rooms.map(([r,i])=>this._roomTile(r,i)).join("")||EMPTY()}</div>${SECTION("Dispositivi e servizi")}<div class="status-widgets">${c.robots.slice(0,2).map(r=>this._statusCard(r.icon|| (dom(r.entity)==="lawn_mower"?"robot-mower-outline":"robot-vacuum"),this._name(r.entity,r.name),this._status(r.entity),"robots")).join("")}${c.irrigation.length?this._statusCard("water-pump","Irrigazione","Zone e controller","robots"):""}${this._statusCard("shield-check-outline","Sicurezza",this._status(c.security.alarm),"security")}${this._statusCard("dishwasher","Elettrodomestici",c.appliances.length+" dispositivi","appliances")}${this._statusCard("calendar-clock","Automazioni",c.automations.length+" routine","automations")}</div>`
 }
 _filteredRooms(){return this._c.rooms.map((r,i)=>[r,i]).filter(([r])=>(this._floor==="Tutti"||(r.floor||"Senza piano")===this._floor)&&String(r.name||"").toLowerCase().includes(this._query.toLowerCase()))}
 _rooms(){
  if(this._room>=0&&this._c.rooms[this._room])return this._roomDetail(this._c.rooms[this._room],this._room);
  let floors=["Tutti",...new Set(this._c.rooms.map(r=>r.floor||"Senza piano"))];
  return TITLE("Ambienti",this._c.rooms.length+" aree",`<label class="search">${icon("magnify")}<input type="search" aria-label="Cerca ambiente" id="room-search" placeholder="Cerca ambiente" value="${clean(this._query)}"></label>`)+`<div class="tabs">${floors.map(f=>`<button data-action="floor" data-value="${clean(f)}" class="${this._floor===f?"active":""}">${clean(f)}</button>`).join("")}</div><div class="room-grid" id="room-grid">${this._filteredRooms().map(([r,i])=>this._roomTile(r,i)).join("")||EMPTY("Nessun ambiente corrispondente")}</div>`
 }
 _lightTile(l){
  const e=l.entity,s=this._state(e),on=this._on(e),name=this._name(e,l.name),b=number(s?.attributes?.brightness),pct=b===null?null:Math.round(b/255*100),supported=arr(s?.attributes?.supported_color_modes).some(m=>m!=="onoff"&&m!=="unknown"),avail=this._authState()&&this._available(e)&&this._lights.has(e);
  return `<div class="light-tile ${on?"lit":""}"><div class="light-tile-top"><span class="light-emblem">${icon(on?"lightbulb-on-outline":"lightbulb-outline")}</span>${SW(on,"light",e,name,!avail)}</div><div class="light-tile-name"><b>${clean(name)}</b><small>${clean(this._status(e))}${on&&pct!==null?" · "+pct+"%":""}</small></div>${avail&&on&&dom(e)==="light"&&pct!==null&&supported?`<div class="light-slider"><input aria-label="Luminosità ${clean(name)}" class="range" type="range" min="1" max="100" value="${clamp(pct,1,100)}" data-action="brightness" data-entity="${clean(e)}"><span>${pct}%</span></div>`:""}</div>`;
 }
 _lightingOverview(){
  const rooms=this._c.rooms.filter(r=>r.lights.length),r=rooms.find(x=>roomKey(x)===this._focusRoomKey)||rooms[0];
  if(!r)return `<article class="panel light-overview">${HEAD("Illuminazione","")}${EMPTY("Nessuna luce associata a un ambiente")}</article>`;
  return `<article class="panel light-overview"><div class="lighting-head">${HEAD("Illuminazione",r.lights.filter(l=>this._on(l.entity)).length+" di "+r.lights.length+" accese")}<button class="info-btn" data-page="rooms">Tutti gli ambienti</button></div><div class="light-room-tabs" aria-label="Ambiente illuminazione">${rooms.map(x=>`<button data-action="focus-room" data-value="${clean(roomKey(x))}" class="${x===r?"active":""}" aria-pressed="${x===r}">${icon(x.icon||"home-floor-0")}${clean(x.name)}</button>`).join("")}</div><div class="light-tile-grid">${r.lights.map(l=>this._lightTile(l)).join("")}</div></article>`;
 }
 _lightRow(l){
  const e=l.entity,s=this._state(e),on=this._on(e),name=this._name(e,l.name),b=number(s?.attributes?.brightness),pct=b===null?null:Math.round(b/255*100),supported=arr(s?.attributes?.supported_color_modes).some(m=>m!=="onoff"&&m!=="unknown"),avail=this._authState()&&this._available(e)&&this._lights.has(e);
  return `<div class="device-row"><div><span class="tile-icon">${icon(on?"lightbulb-on-outline":"lightbulb-outline")}</span><div><b>${clean(name)}</b><small>${clean(this._status(e))}${on&&pct!==null?" · "+pct+"%":""}</small></div></div>${SW(on,"light",e,name,!avail)}</div>${avail&&on&&dom(e)==="light"&&pct!==null&&supported?`<div class="range-wrap"><span>Luminosità</span><input aria-label="Luminosità ${clean(name)}" class="range" type="range" min="1" max="100" value="${clamp(pct,1,100)}" data-action="brightness" data-entity="${clean(e)}"><span>${pct}%</span></div>`:""}`
 }
 _coverPanel(e){
  const s=this._state(e),p=number(s?.attributes?.current_position),features=number(s?.attributes?.supported_features)||0,avail=this._authState()&&this._available(e);
  return `<article class="panel">${HEAD(this._name(e),this._status(e),this._infoBtn(e))}<div style="font-size:36px;font-weight:540;letter-spacing:-1px;margin:12px 0">${p===null?"—":format(p,0)+"%"} <small style="font-size:13px;color:var(--muted)">apertura</small></div>${avail&&p!==null&&(features&4)?`<div class="range-wrap"><span>0%</span><input class="range" type="range" min="0" max="100" value="${clamp(p,0,100)}" data-action="cover-pos" data-entity="${clean(e)}" aria-label="Posizione tapparella"><span>100%</span></div>`:""}<div class="action-row">${B("Apri","cover",e,"open_cover","primary",!avail||!(features&1))}${B("Chiudi","cover",e,"close_cover","",!avail||!(features&2))}${features&8?B("Stop","cover",e,"stop_cover","",!avail):""}</div></article>`
 }
 _sensorRow(a){
  const e=a.entity,s=this._state(e),name=this._name(e,a.name),value=s?.state,cls=s?.attributes?.device_class,notok=!this._available(e),alarm=value==="on"&&["door","window","opening","smoke","moisture","gas","safety","problem"].includes(cls),text=notok?"Non disponibile":value==="on"&&["door","window","opening"].includes(cls)?"Aperto":value==="off"&&["door","window","opening"].includes(cls)?"Chiuso":value==="on"&&["smoke","moisture","gas","safety","problem"].includes(cls)?"Allarme":value==="off"&&["smoke","moisture","gas","safety","problem"].includes(cls)?"Regolare":this._pretty(e);
  return `<div class="device-row"><div><span class="tile-icon">${icon(a.icon||"circle-outline")}</span><div><b>${clean(name)}</b><small>${clean(text)}</small></div></div>${CHIP(text,alarm||notok)}</div>`
 }
 _deviceRow(a){
  const e=a.entity,name=this._name(e,a.name),value=this._available(e)?this._pretty(e):"Non disponibile";
  return `<div class="device-row"><div><span class="tile-icon">${icon(a.icon||ordinaryIcon[dom(e)]||"circle-outline")}</span><div><b>${clean(name)}</b><small>${clean(value)}</small></div></div>${this._infoBtn(e,"Apri")}</div>`;
 }
 _roomDetail(r,index){
  const n=r.lights.filter(l=>this._on(l.entity)).length,climates=this._c.climate.filter(c=>r.climates.includes(c.entity)||r.temperature&&c.temperature===r.temperature||c.name===r.name);
  const sensors=mergeItems(r.contact?[{entity:r.contact,icon:"door-open"}]:[],r.devices.filter(x=>["sensor","binary_sensor"].includes(dom(x.entity)))),devices=r.devices.filter(x=>!["sensor","binary_sensor"].includes(dom(x.entity)));
  const eligible=r.lights.filter(l=>this._bulkLights.has(l.entity)).length;
  const lights=r.lights.length?`<article class="panel light-room-panel">${HEAD("Illuminazione",`${n} di ${r.lights.length} luci accese`,icon("lightbulb-outline"))}<div class="light-tile-grid">${r.lights.map(l=>this._lightTile(l)).join("")}</div>${eligible?`<div class="action-row">${B(eligible===r.lights.length?"Spegni tutte":"Spegni luci compatibili","room-lights",roomKey(r),"off","",!this._authState())}${B(eligible===r.lights.length?"Accendi tutte":"Accendi luci compatibili","room-lights",roomKey(r),"on","primary",!this._authState())}</div>`:""}</article>`:"";
  const layout=lights+r.covers.map(e=>this._coverPanel(e)).join("")+climates.map(c=>this._climateCard(c)).join("")+(devices.length?`<article class="panel">${HEAD("Dispositivi",devices.length+" entità")}${devices.map(a=>this._deviceRow(a)).join("")}</article>`:"")+(sensors.length?`<article class="panel">${HEAD("Sensori",sensors.length+" entità")}${sensors.map(a=>this._deviceRow(a)).join("")}</article>`:"");
  return `<button class="backbtn" data-action="back-room">${icon("chevron-left")} Tutti gli ambienti</button>`+TITLE(r.name||"Ambiente",r.floor||"")+`<div class="detail-layout">${layout||EMPTY("Nessun dispositivo visibile in quest’ambiente. Assegna un dispositivo all’area in Home Assistant.")}</div>`;
 }
 _metric(i,n,e){const value=this._val(e);return `<article class="panel metric">${icon(i)}<small>${clean(n)}</small><strong>${format(value)} <span>${clean(this._unit(e))}</span></strong></article>`}
 _energyKpi(label,value,subtitle,i,tone,e){return `<button class="energy-kpi-tile ${tone}" data-action="info" data-entity="${clean(e||'')}" ${!this._state(e)?'disabled':''}><span class="energy-kpi-label">${icon(i)}${clean(label)}</span><strong>${clean(value)}</strong><small>${clean(subtitle)}</small></button>`}
 _chart(){
  const entry=this._history[this._period],labels=this._period==='day'?['−24 h','−18 h','−12 h','−6 h','Ora']:this._period==='week'?['−7 g','−5 g','−3 g','−1 g','Ora']:['−30 g','−21 g','−14 g','−7 g','Ora'];
  const used=entry?.used||[],solar=entry?.solar||[],count=Math.max(used.length,solar.length),max=entry?.max||1;
  const bars=count&&entry.status==='ok'?`<div class="comparison-plot"><div class="axis-y"><span>${format(max,1)}</span><span>${format(max/2,1)}</span><span>0</span></div><div class="comparison-bars" role="img" aria-label="Potenza media rilevata, consumo e produzione in kW">${Array.from({length:count},(_,i)=>`<span class="bar-pair" title="Consumo: ${used[i]===null||used[i]===undefined?'—':format(used[i],2)+' kW'} · FV: ${solar[i]===null||solar[i]===undefined?'—':format(solar[i],2)+' kW'}"><i class="used ${used[i]==null?'missing':''}" style="height:${used[i]==null?0:Math.max(1,clamp(used[i]/max*100,0,100))}%"></i><i class="solar ${solar[i]==null?'missing':''}" style="height:${solar[i]==null?0:Math.max(1,clamp(solar[i]/max*100,0,100))}%"></i></span>`).join('')}</div></div><div class="comparison-axis">${labels.map(l=>`<span>${l}</span>`).join('')}</div>`:`<div class="chart-empty">${entry?.status==='loading'?'Caricamento storico…':entry?.status==='error'?'Storico non disponibile':!this._c.energy.solar_power&&!this._c.energy.consumption?'Collega i sensori della produzione e del consumo':'Nessun dato storico disponibile'}</div>`;
  return `<article class="panel comparison-panel"><div class="comparison-head">${HEAD('Consumo e produzione','Potenza media rilevata · kW')}<div class="chart-controls" aria-label="Periodo">${[['day','24 h'],['week','7 gg'],['month','30 gg']].map(([p,label])=>`<button class="${this._period===p?'active':''}" data-action="period" data-value="${p}" aria-pressed="${this._period===p}">${label}</button>`).join('')}</div></div><div class="energy-legend"><span><i class="legend-used"></i>Consumo</span><span><i class="legend-solar"></i>Produzione FV</span></div>${bars}<p class="energy-caption">${entry?.status==='ok'?'Valori medi dalle statistiche o dallo storico di Home Assistant. Dati mancanti non stimati.':'I dati vengono letti dallo storico di Home Assistant.'}</p></article>`;
 }
 _energyBreakdown(){
  const seen=new Set(),rows=[];for(const a of this._c.appliances){const e=id(a.detail);if(!e||seen.has(e)||!['W','kW'].includes(this._unit(e)))continue;const n=this._val(e);if(n===null||n<0)continue;seen.add(e);rows.push({name:this._name(a.entity,a.name),area:a.area||'Senza area',entity:e,watts:n*(this._unit(e)==='kW'?1000:1)})}
  rows.sort((a,b)=>b.watts-a.watts);const total=rows.reduce((n,x)=>n+x.watts,0),max=Math.max(1,...rows.map(x=>x.watts));
  return `<article class="panel energy-breakdown">${HEAD('Consumi misurati per dispositivo',rows.length?'Potenza istantanea · solo utenze con misuratore':'Nessun misuratore associato ai dispositivi')}${rows.length?rows.slice(0,10).map(a=>`<button class="energy-device-line" data-action="info" data-entity="${clean(a.entity)}"><span><b>${clean(a.name)}</b><small>${clean(a.area)}</small></span><i class="reading-bar"><i style="width:${clamp(a.watts/max*100,0,100)}%"></i></i><strong>${format(a.watts,0)} W</strong></button>`).join('')+`<div class="energy-caption">Totale delle misure mostrate: ${format(rows.slice(0,10).reduce((n,x)=>n+x.watts,0),0)} W. Non equivale necessariamente al consumo totale della casa.</div>`:EMPTY('Le prese e gli elettrodomestici con sensori di potenza compatibili compariranno qui.')}</article>`;
 }
 _energy(){
  const e=this._c.energy,b=this._val(e.battery_level);
  return TITLE('Energia','Produzione, consumi e accumulo')+`<div class="energy-kpi-grid">${this._energyKpi('Consumo adesso',this._power(e.consumption),'Potenza istantanea','home-lightning-bolt-outline','kpi-teal',e.consumption)}${this._energyKpi('Prodotto oggi',this._pretty(e.daily_yield),'Impianto fotovoltaico','solar-power-variant-outline','kpi-amber',e.daily_yield)}${this._energyKpi('Prelevato oggi',this._pretty(e.imported_today),'Energia dalla rete','transmission-tower','kpi-blue',e.imported_today)}${this._energyKpi('Accumulo',b===null?'—':format(b,0)+'%',this._power(e.battery_power),'battery-charging-high','kpi-mint',e.battery_level)}</div><div class="energy-analysis">${this._chart()}${this._energyPanel(true)}</div><div class="energy-secondary">${this._energyBreakdown()}<article class="panel energy-balance">${HEAD('Bilancio giornaliero','Dati dai sensori configurati')}${[["home-lightning-bolt-outline","Consumo oggi",e.consumption_today],["arrow-down-left","Prelievo dalla rete",e.imported_today],["arrow-top-right","Immissione in rete",e.exported_today],["solar-power-variant-outline","Produzione FV",e.daily_yield]].map(([i,n,id])=>`<div class="balance-line"><span>${icon(i)}${clean(n)}</span><strong>${clean(this._pretty(id))}</strong></div>`).join('')}</article></div>`;
 }
 async _loadHistory(){
  const key=this._period,e=this._c?.energy||{},h=this._hass,ids=[e.consumption,e.solar_power].map(q=>id(q)&&['W','kW'].includes(this._unit(q))?q:undefined);
  if(!ids.some(Boolean)||!h)return;
  const cached=this._history[key];if(cached?.status==='loading'||(cached?.status==='ok'&&Date.now()-cached.time<120000))return;
  this._history[key]={status:'loading'};this._schedule();
  const end=Date.now(),bins=key==='day'?24:key==='week'?7:30,step=key==='day'?3600000:86400000,start=end-bins*step,period=key==='day'?'hour':'day';
  const empty=()=>Array.from({length:bins},()=>null),bucket=t=>Math.max(0,Math.min(bins-1,Math.floor((t-start)/step)));
  try{
   let stat={};if(h.callWS){try{stat=await h.callWS({type:'recorder/statistics_during_period',start_time:new Date(start).toISOString(),end_time:new Date(end).toISOString(),statistic_ids:[...new Set(ids.filter(Boolean))],period,types:['mean']})||{}}catch(_){}}
   const series=await Promise.all(ids.map(async q=>{
    const out=empty();if(!q)return out;const toKW=n=>this._unit(q)==='W'?n/1000:n;
    for(const row of arr(stat[q])){let n=number(row.mean),t=typeof row.start==='number'?row.start:Date.parse(row.start);if(n!==null&&Number.isFinite(t)&&t>=start-step&&t<end)out[bucket(t)]=toKW(n)}
    if(out.some(v=>v!==null)||key==='month'||!h.callApi)return out;
    try{const response=await h.callApi('GET',`history/period/${encodeURIComponent(new Date(start).toISOString())}?filter_entity_id=${encodeURIComponent(q)}&end_time=${encodeURIComponent(new Date(end).toISOString())}&minimal_response&no_attributes`);const buckets=Array.from({length:bins},()=>[]);for(const r of arr(response?.[0])){const t=Date.parse(r.last_updated||r.last_changed),n=number(r.state);if(Number.isFinite(t)&&n!==null&&t>=start&&t<=end)buckets[bucket(t)].push(toKW(n))}return buckets.map(b=>b.length?b.reduce((a,n)=>a+n,0)/b.length:null)}catch(_){return out}
   }));
   const [used,solar]=series,max=Math.max(0.5,...series.flat().filter(x=>x!==null));this._history[key]={status:series.flat().some(v=>v!==null)?'ok':'empty',used,solar,max:Math.ceil(max*2)/2,time:Date.now()};
  }catch(_){this._history[key]={status:'error',time:Date.now()}}
  this._schedule()
 }
 _climate(){return TITLE("Clima","Temperatura, umidità e setpoint")+`<div class="climate-grid">${this._c.climate.map(c=>this._climateCard(c)).join("")||EMPTY()}</div>`}
 _security(){
  const a=this._alarm(),status=this._status(a),sensors=this._c.security.sensors,alarmState=this._state(a)?.state,armed=alarmState?.startsWith("armed");
  return TITLE("Sicurezza","Stato allarme e sensori")+`<div class="security-grid"><article class="panel security-overview"><div class="security-orb">${icon(armed?"shield-check-outline":"shield-home-outline")}</div><div><h2>${clean(status)}</h2><p>Allarme</p></div><div class="action-row">${a?this._infoBtn(a,"Apri controllo allarme"):this._c.security.alarms.map(q=>this._infoBtn(q.entity,this._name(q.entity,q.name))).join("")}</div></article><article class="panel">${HEAD("Sensori ambientali","Controlli e segnalazioni")}${sensors.filter(x=>!["door","window","opening"].includes(this._state(x.entity)?.attributes?.device_class)).map(x=>this._sensorRow(x)).join("")||EMPTY()}</article></div>${SECTION("Porte e finestre")}<article class="panel contacts">${sensors.filter(x=>["door","window","opening"].includes(this._state(x.entity)?.attributes?.device_class)).map(x=>this._sensorRow(x)).join("")||EMPTY()}</article>`
 }
 _robotCard(r){
  const e=r.entity,d=dom(e),s=this._state(e),a=s?.attributes||{},battery=this._val(r.battery)??number(a.battery_level),avail=this._authState()&&this._available(e),running=["cleaning","mowing"].includes(s?.state),services=this._hass?.services?.[d]||{},run=d==="lawn_mower"?"start_mowing":"start",dock=d==="lawn_mower"?"dock":"return_to_base",pause="pause";
  return `<article class="panel robot-card"><div class="robot-top"><div class="robot-orb">${icon(r.icon||(d==="lawn_mower"?"robot-mower-outline":"robot-vacuum"))}</div><div><h2>${clean(this._name(e,r.name))}</h2><div class="model">${clean(r.model||"")}</div><div class="status">${clean(this._status(e))}</div></div></div><div class="meter"><i style="width:${battery===null?0:clamp(battery,0,100)}%"></i></div><div class="battery-caption"><span>Batteria</span><b>${battery===null?"—":format(battery,0)+"%"}</b></div><div class="action-row">${B(running?"Pausa":d==="lawn_mower"?"Avvia taglio":"Pulisci","robot",e,running?pause:run,"primary",!avail||!services[running?pause:run],running?"pause":"play")}${B("Torna alla base","robot",e,dock,"",!avail||!services[dock],"home-variant-outline")}${this._infoBtn(e)}</div></article>`
 }
 _robotGarden(){
  return TITLE("Robot e giardino","Pulizia domestica, prato e irrigazione")+`<div class="robots-grid">${this._c.robots.map(r=>this._robotCard(r)).join("")||EMPTY()}</div>${SECTION("Irrigazione")}<div class="irrigation-grid">${this._c.irrigation.map(r=>`<article class="panel"><div class="tile-icon">${icon("water-pump")}</div><h3>${clean(this._name(r.entity,r.name))}</h3><div class="status-text">${clean(this._status(r.entity))}</div>${r.detail?`<p class="subtle">${clean(this._pretty(r.detail))}</p>`:""}${this._infoBtn(r.entity,"Dettagli")}</article>`).join("")||EMPTY()} </div>`
 }
 _appliances(){return TITLE("Elettrodomestici","Stato e consumi")+`<div class="appliance-grid">${this._c.appliances.map(a=>`<article class="panel appliance"><div class="tile-icon">${icon(a.icon||"power-plug-outline")}</div><h3>${clean(this._name(a.entity,a.name))}</h3><p class="area">${clean(a.area||"")}</p>${CHIP(this._status(a.entity),!this._available(a.entity))}<div class="appliance-bottom"><b>${clean(a.detail?this._pretty(a.detail):"")}</b>${this._infoBtn(a.entity)}</div></article>`).join("")||EMPTY()}</div>`}
 _autoRow(a){const e=a.entity,on=this._on(e),avail=this._authState()&&this._available(e);return `<div class="device-row"><div><span class="tile-icon">${icon("calendar-clock")}</span><div><b>${clean(this._name(e,a.name))}</b><small>${this._available(e)?on?"Abilitata":"Disabilitata":"Non disponibile"}</small></div></div>${this._infoBtn(e)}${SW(on,"automation",e,this._name(e,a.name),!avail||!a.allow_toggle)}</div>`}
 _automations(){const groups=[...new Set(this._c.automations.map(a=>a.group||"Casa"))];return TITLE("Automazioni","Programmi e routine esistenti")+`<div class="automations">${groups.map(g=>`<article class="panel"><h2>${clean(g)}</h2>${this._c.automations.filter(a=>(a.group||"Casa")===g).map(a=>this._autoRow(a)).join("")}</article>`).join("")||EMPTY()}</div>`}
 async _service(domain,service,entities,data={}){
  if(!this._authState())throw Error("Home Assistant non connesso");
  const list=arr(Array.isArray(entities)?entities:[entities]).filter(e=>id(e)&&this._ids.has(e)&&dom(e)===domain&&this._available(e));
  if(!list.length)throw Error("Nessuna entità disponibile");
  if(!this._hass?.services?.[domain]?.[service])throw Error("Azione non disponibile");
  await this._hass.callService(domain,service,{...data,entity_id:list.length===1?list[0]:list});
 }
 async _bulkLight(entities,turnOn){
  const available=[...new Set(entities)].filter(e=>this._bulkLights.has(e)&&this._available(e));
  if(!available.length)throw Error("Nessuna luce disponibile");
  for(const d of ["light","switch"]){let group=available.filter(e=>dom(e)===d);if(group.length)await this._service(d,turnOn?"turn_on":"turn_off",group)}
 }
 async _execute(a,e,v){
  switch(a){
   case "light":if(this._lights.has(e))await this._service(dom(e),this._on(e)?"turn_off":"turn_on",e);else throw Error("Luce non configurata");break;
   case "lights-off":if(!window.confirm("Spegnere tutte le luci configurate?"))return false;await this._bulkLight([...this._bulkLights],false);break;
   case "room-lights":{const r=this._c.rooms.find(x=>roomKey(x)===e);if(!r)throw Error("Ambiente non configurato");await this._bulkLight(r.lights.map(l=>l.entity).filter(e=>this._bulkLights.has(e)),v==="on");break}
   case "cover":if(this._covers.has(e)&&["open_cover","close_cover","stop_cover"].includes(v))await this._service("cover",v,e);else throw Error("Comando tapparella non supportato");break;
   case "covers-close":if(!window.confirm("Chiudere tutte le tapparelle configurate?"))return false;await this._service("cover","close_cover",[...this._covers]);break;
   case "cover-pos":if(!this._covers.has(e)||number(v)===null)throw Error("Tapparella non configurata");await this._service("cover","set_cover_position",e,{position:Math.round(clamp(Number(v),0,100))});break;
   case "brightness":if(!this._lights.has(e)||dom(e)!=="light"||number(v)===null)throw Error("Luce non configurata");await this._service("light","turn_on",e,{brightness_pct:Math.round(clamp(Number(v),1,100))});break;
   case "temp":{if(!this._climates.has(e))throw Error("Climatizzatore non configurato");const at=this._state(e)?.attributes||{},cur=number(at.temperature);if(cur===null)throw Error("Setpoint non disponibile");const target=clamp(cur+(v==="-1"?-1:1)*(number(at.target_temp_step)||0.5),number(at.min_temp)??16,number(at.max_temp)??30);await this._service("climate","set_temperature",e,{temperature:Math.round(target*10)/10});break}
   case "mode":if(!this._climates.has(e)||!arr(this._state(e)?.attributes?.hvac_modes).includes(v))throw Error("Modalità non supportata");await this._service("climate","set_hvac_mode",e,{hvac_mode:v});break;
   case "robot":{const d=dom(e),allowed=d==="vacuum"?["start","pause","return_to_base"]:["start_mowing","pause","dock"];if(!this._robots.has(e)||!allowed.includes(v))throw Error("Comando robot non supportato");if(v==="start_mowing"&&!window.confirm("Avviare il tagliaerba? Verifica prima che il prato sia libero."))return false;await this._service(d,v,e);break}
   case "automation":{let q=this._c.automations.find(q=>q.entity===e&&q.allow_toggle);if(!q||!this._autos.has(e))throw Error("Automazione in sola lettura");if(!window.confirm(`${this._on(e)?"Disabilitare":"Abilitare"} questa automazione?`))return false;await this._service("automation",this._on(e)?"turn_off":"turn_on",e);break}
   case "quick":if(!this._quick.has(e))throw Error("Scenario non configurato");await this._service(dom(e),"turn_on",e);break;
   default:return false;
  }
  return true;
 }
 async _run(a,e,v){if(this._busy)return;this._busy=true;try{if(await this._execute(a,e,v))this._toast("Comando inviato a Home Assistant")}catch(err){this._toast(err?.message||"Comando non riuscito",true)}finally{this._busy=false;this._schedule()}}
 _click(event){
  const b=event.target.closest?.("button");if(!b||b.disabled)return;let d=b.dataset;
  if(d.page){this._go(d.page);return}if(d.room!==undefined){this._page="rooms";this._room=Number(d.room);this._more=false;this._render();this._q(".topbar")?.scrollIntoView({block:"start",behavior:"auto"});return}
  switch(d.action){
   case "home":this._go("home");return;
   case "info":this._info(d.entity);return;
   case "more":this._more=!this._more;this._nav();return;
   case "back-room":this._room=-1;this._render();return;
   case "floor":this._floor=d.value;this._render();return;
   case "focus-room":this._focusRoomKey=d.value;this._render();return;
   case "period":this._period=["day","week","month"].includes(d.value)?d.value:"day";this._render();this._loadHistory();return;
   default:if(d.action)this._run(d.action,d.entity,d.value);
  }
 }
 _input(e){let el=e.target;if(el.id==="room-search"){this._query=el.value;this._q("#room-grid").innerHTML=this._filteredRooms().map(([r,i])=>this._roomTile(r,i)).join("")||EMPTY("Nessun ambiente corrispondente")}else if(el.dataset.action==="brightness")el.parentElement.lastElementChild.textContent=el.value+"%"}
 _change(e){const el=e.target,a=el.dataset.action;if(["brightness","cover-pos","mode"].includes(a)){this._rangeActive=false;this._run(a,el.dataset.entity,el.value)}}
}
if(!customElements.get("casa-dashboard"))customElements.define("casa-dashboard",CasaDashboardCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="casa-dashboard"))window.customCards.push({type:"casa-dashboard",name:"Casa Dashboard",description:"A responsive, atmospheric dashboard with local Home Assistant entities",preview:false});
})();
