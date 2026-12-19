const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const core=script.split('/* BEGIN CORE */')[1].split('/* END CORE */')[0];
const k=vm.runInNewContext(core+'; ({COLS,ROWS,FIXED,copySample,position,footprint,rear,relocate,csv})');
test('every shipped placement is valid and IDs are unique',()=>{
 const a=k.copySample();assert.equal(new Set(a.map(p=>p.id)).size,a.length);
 for(const p of a) assert.ok(k.relocate(a,p.id,p.x,p.y,p.t).placements);
});
test('rear follows every occupied bay and flipping twice is identity',()=>{
 for(let w=1;w<=3;w++)for(let h=1;h<=2;h++)for(let t=0;t<4;t++)
 for(let x=0;x<k.COLS;x++)for(let y=0;y<k.ROWS;y++){
  const p={id:'x',x,y,w,h,t},f=k.footprint(p);
  if(x+f.w>k.COLS||y+f.h>k.ROWS)continue;
  const r=k.rear(p),g=k.footprint(r);
  assert.deepEqual({...k.rear(r)},p);
  const cells=new Set();for(let i=0;i<f.w;i++)for(let j=0;j<f.h;j++)cells.add((k.COLS-1-x-i)+','+(k.ROWS-1-y-j));
  for(let i=0;i<g.w;i++)for(let j=0;j<g.h;j++)assert.ok(cells.delete((g.x+i)+','+(g.y+j)));
  assert.equal(cells.size,0);
 }
});
test('valid relocation updates both maps and keeps the key',()=>{
 const a=k.copySample(),b=k.relocate(a,'01',1,0,0).placements;
 assert.equal(b[0].id,'01');assert.equal(k.position(b[0]),'B1');
 assert.equal(k.position(k.rear(b[0])),'C3');assert.equal(k.rear(b[0]).t,2);
 assert.equal(k.position(a[0]),'A1');assert.equal(a[1],b[1]);
});
test('support, specimen collision, bounds, and malformed edit fail without mutating',()=>{
 const a=k.copySample(),before=JSON.stringify(a);
 assert.match(k.relocate(a,'01',1,1,0).error,/support/);
 assert.match(k.relocate(a,'01',2,0,0).error,/tray 02/);
 assert.match(k.relocate(a,'01',4,0,0).error,/beyond/);
 assert.match(k.relocate(a,'01',0,0,NaN).error,/orientation/);
 assert.equal(JSON.stringify(a),before);
});
test('rotation can change whether a footprint fits',()=>{
 const a=k.copySample().filter(p=>p.id==='01');
 assert.match(k.relocate(a,'01',4,0,0).error,/beyond/);
 const p=k.relocate(a,'01',4,0,1).placements[0];assert.equal(k.footprint(p).h,2);assert.equal(k.position(k.rear(p)),'A2');
});
test('CSV quotes text and reports saved front/rear rectangles',()=>{
 const a=k.relocate(k.copySample(),'01',1,0,0).placements;
 assert.match(k.csv(a),/"01","River pebble tray","B1","0","C3","180","2","1"/);
 a[0].name='Dry, "label"'; assert.match(k.csv(a),/"Dry, ""label"""/);
 assert.equal(k.csv(a).trimEnd().split('\r\n').length,6);
});
test('packaged entry wires the real move, collision, reset, print and download events',async()=>{
 class Element {
  constructor(){this.children=[];this.listeners={};this.dataset={};this.style={};this.value='';this.classList={toggle(){}}}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  setAttribute(){}
  addEventListener(e,f){this.listeners[e]=f}
  focus(){}
  remove(){}
  click(){if(this.download){filename=this.download}else this.listeners.click?.({target:this})}
 }
 const elems={},get=id=>elems[id]??=(new Element()); let prints=0,download,filename;
 vm.runInNewContext(script,{document:{getElementById:get,createElement:()=>new Element(),body:new Element()},window:{print:()=>prints++},URL:{createObjectURL:b=>{download=b;return 'blob:test'},revokeObjectURL(){}},Blob,setTimeout:f=>f()});
 const submit=()=>get('move').listeners.submit({preventDefault(){}});
 get('col').value='1';submit();assert.match(get('status').textContent,/B1 front \/ C3 rear/);
 get('row').value='1';submit();assert.match(get('status').textContent,/fixed support/);
 get('export').click();assert.equal(filename,'Case_Key_positions.csv');assert.match(await download.text(),/"01","River pebble tray","B1","0","C3","180"/);
 get('print').click();assert.equal(prints,1);
 get('reset').click();assert.equal(get('status').textContent,'Sample restored.');
 get('export').click();assert.match(await download.text(),/"01","River pebble tray","A1","0","D3","180"/);
});
