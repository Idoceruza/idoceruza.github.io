// Controller integration in a minimal DOM double; this is not a browser/layout test.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Element {
  constructor(){this.value='';this.children=[];this.handlers={};this.hidden=false;this.dataset={};this.style={setProperty(){}};this.classes=new Set();this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};}
  addEventListener(name,fn){this.handlers[name]=fn;}
  fire(name){this.handlers[name]?.({preventDefault(){}});}
  append(node){if(node.fragment)this.children.push(...node.children);else this.children.push(node);}
  replaceChildren(...nodes){this.children=[];nodes.forEach(n=>this.append(n));}
  setAttribute(){} focus(){}
}
function app(saved={}){
  const html=fs.readFileSync('app.html','utf8'), ids={};
  for(const [,id] of html.matchAll(/id="([^"]+)"/g))ids[id]=new Element();
  const presets=[10,15,20,30,45,60].map(minutes=>{const el=new Element();el.dataset.minutes=String(minutes);return el;});
  const document=new Element();Object.assign(document,{visibilityState:'visible',getElementById:id=>{assert.ok(ids[id],`missing ${id}`);return ids[id];},createElement:()=>new Element(),createDocumentFragment:()=>Object.assign(new Element(),{fragment:true}),querySelectorAll:()=>presets});
  const memory=new Map(Object.entries(saved));let now=0,tick;
  class Clock extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
  const context={document,window:new Element(),Date:Clock,Intl,navigator:{},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},setInterval:fn=>{tick=fn;},TimePencil:require('../js/timer.js')};
  vm.runInNewContext(fs.readFileSync('js/timer.js','utf8'),context);
  context.TimePencil=context.window.TimePencil;
  vm.runInNewContext(fs.readFileSync('js/pencil.js','utf8'),context);
  context.IdoceruzaPencil=context.window.IdoceruzaPencil;
  vm.runInNewContext(fs.readFileSync('js/app.js','utf8'),context);
  return {ids,presets,memory,advance:ms=>{now+=ms;tick();},input:(id,value,event='input')=>{ids[id].value=String(value);ids[id].fire(event);}};
}
test('controller keeps duration independent, starts and closes panel, pauses, resumes and confirms reset',()=>{
  const a=app(),e=a.ids;
  a.input('total',15);assert.equal(e.minutes.value,45);assert.equal(e['unit-time'].textContent,'3 perc');
  a.input('minutes',30);assert.equal(e.total.value,'15');
  a.input('total',12);assert.equal(e['unit-time'].textContent,'2 perc 30 másodperc');
  e['settings-toggle'].fire('click');e['settings-form'].fire('submit');
  assert.equal(e['settings-panel'].hidden,true);assert.equal(e['timing-fields'].disabled,true);
  assert.equal(JSON.parse(a.memory.get('idoceruza.settings.v2')).durationMs,1800000);
  a.advance(150000);assert.equal(e.pencils.children[0].classes.has('gone'),true);
  assert.equal(e.pencils.children[1].classes.has('gone'),false);
  e['settings-toggle'].fire('click');assert.equal(e.pause.disabled,false);
  e.pause.fire('click');const remaining=e.countdown.textContent;a.advance(10000);assert.equal(e.countdown.textContent,remaining);
  e['settings-form'].fire('submit');assert.equal(e['settings-panel'].hidden,true);
  e.reset.fire('click');assert.equal(e['reset-confirm'].hidden,false);assert.equal(e['timing-fields'].disabled,true);
  e['confirm-reset'].fire('click');assert.equal(e['timing-fields'].disabled,false);assert.equal(e.countdown.textContent,'30:00');
});
test('custom inputs clamp to valid combinations, invalid duration cannot start, activity selection is conditional',()=>{
  const a=app(),e=a.ids;
  a.input('distribution','custom','change');a.input('brown',8);a.input('red',9);
  assert.equal(Number(e.brown.value)+Number(e.red.value),9);assert.equal(e.total.value,9);
  a.input('minutes',0);a.input('seconds',0);e['settings-form'].fire('submit');assert.equal(e['timing-fields'].disabled,false);assert.ok(e['form-error'].textContent);
  assert.equal(e['activity-choice-label'].hidden,true);e['show-activity'].checked=true;e['show-activity'].fire('change');assert.equal(e['activity-choice-label'].hidden,false);
  a.presets[0].fire('click');assert.equal(e.minutes.value,10);assert.equal(e.total.value,10);assert.equal(e.distribution.value,'auto');
});
test('legacy settings migrate and reload remains ready',()=>{
  const a=app({'idoceruza.settings.v1':JSON.stringify({counts:[6,2,1],seconds:300})});
  const saved=JSON.parse(a.memory.get('idoceruza.settings.v2'));
  assert.equal(saved.durationMs,2700000);assert.deepEqual(saved.counts,[6,2,1]);assert.equal(a.ids.minutes.value,45);assert.equal(a.ids['timing-fields'].disabled,false);
});
test('switching from a large custom distribution to a small preset remains valid',()=>{
  const a=app(),e=a.ids;
  a.input('distribution','custom','change');a.input('total',60);a.input('brown',59);a.input('red',1);
  a.presets[0].fire('click');a.input('distribution','custom','change');
  assert.ok(Number(e.brown.value)+Number(e.red.value)<=10);
  e['settings-form'].fire('submit');assert.equal(e['timing-fields'].disabled,true);
});
test('expiry stays stopped, a new manual start applies edited settings, reload restores only settings',()=>{
  const a=app(),e=a.ids;
  a.input('minutes',0);a.input('seconds',10);a.input('total',3);
  e['settings-form'].fire('submit');a.advance(10000);
  assert.equal(e.status.textContent,'Lejárt az idő');assert.equal(e['timing-fields'].disabled,false);
  a.advance(10000);assert.equal(e.countdown.textContent,'00:00');
  a.input('seconds',20);e['settings-form'].fire('submit');assert.equal(e['timing-fields'].disabled,true);assert.equal(e.countdown.textContent,'00:20');
  const reloaded=app(Object.fromEntries(a.memory));assert.equal(reloaded.ids['timing-fields'].disabled,false);assert.equal(reloaded.ids.countdown.textContent,'00:20');
});
