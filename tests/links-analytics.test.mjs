import assert from 'node:assert/strict';
import { test, afterEach } from 'node:test';
let serial=0, restore=[];
function env({consent,href='https://salomon.reinvent-labs.com/links',privacy=false,blocked=false}={}){
 const storage=new Map(consent?[['portfolio-links-analytics-v1',consent]]:[]), scripts=[], policies=[];
 const browser=new EventTarget(), doc=new EventTarget();
 Object.assign(doc,{referrer:'https://www.tiktok.com/private/profile?token=private',cookie:'',createElement:tag=>({tagName:tag.toUpperCase(),remove(){this.removed=true;}}),querySelector:()=>null,head:{appendChild:s=>(s.tagName==='META'?policies:scripts).push(s)}});
 const location={href,hostname:new URL(href).hostname,assign(){},reload(){}};
 const values={window:browser,document:doc,location,navigator:{globalPrivacyControl:privacy,doNotTrack:null},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('blocked');storage.set(k,v);},removeItem:k=>storage.delete(k)},Element:class Element{}};
 for(const[k,v]of Object.entries(values)){restore.push([k,Object.getOwnPropertyDescriptor(globalThis,k)]);Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true});}
 return{storage,scripts,policies,browser,doc,commands:()=>browser.dataLayer?.map(x=>Array.from(x))??[]};
}
afterEach(()=>{for(const[k,d]of restore.reverse())if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];restore=[];});
const load=()=>import(`../src/lib/links-analytics.ts?case=${serial++}`);
test('no vendor before durable consent; starts exactly once after acceptance',async()=>{
 const e=env(),m=await load();m.installLinksAnalytics('G-TEST123456');assert.equal(e.scripts.length,0);
 assert.equal(m.setLinksConsent('accepted'),true);m.startLinksAnalytics();
 assert.equal(e.scripts.length,1);assert.equal(e.scripts[0].referrerPolicy,'no-referrer');
 assert.equal(e.commands().filter(c=>c[0]==='event'&&c[1]==='page_view').length,1);
});
test('canonical context precedes SDK startup and excludes private referrer paths',async()=>{
 const e=env({consent:'accepted',href:'https://salomon.reinvent-labs.com/links?utm_source=tiktok&utm_medium=social'}),m=await load();m.installLinksAnalytics('G-TEST123456');
 const c=e.commands(),context=c.find(c=>c[0]==='set')[1];
 assert.equal(context.page_location,'https://salomon.reinvent-labs.com/links');assert.equal(context.page_referrer,'https://www.tiktok.com');assert.equal(context.campaign_source,'tiktok');assert.equal(context.campaign_medium,'social');assert.equal(context.send_page_view,false);
 assert.ok(c.findIndex(c=>c[0]==='set')<c.findIndex(c=>c[0]==='js'));assert.ok(!JSON.stringify(c).match(/private|token|utm_/));
 assert.equal(c.find(c=>c[0]==='consent')[2].ad_storage,'denied');
});
test('privacy signals, blocked saved acceptance and unsafe routes prevent collection',async()=>{
 for(const options of [{privacy:true},{blocked:true},{href:'https://salomon.reinvent-labs.com/'},{href:'https://salomon.reinvent-labs.com/links?email=private'},{href:'https://salomon.reinvent-labs.com/links#private'},{href:'https://other.example/links'}]){
  const e=env({consent:'accepted',...options}),m=await load();m.installLinksAnalytics('G-TEST123456');assert.equal(e.scripts.length,0,JSON.stringify(options));
 }
});
test('a failed storage write cannot grant consent',async()=>{
 const e=env({blocked:true}),m=await load();m.installLinksAnalytics('G-TEST123456');assert.equal(m.setLinksConsent('accepted'),false);assert.equal(e.scripts.length,0);
});
test('only seven fixed destinations are sent, never hrefs or profile identifiers',async()=>{
 const e=env({consent:'accepted'}),m=await load();m.installLinksAnalytics('G-TEST123456');
 for(const name of ['TikTok','Instagram','YouTube','LinkedIn','Facebook','Site web','Email','Unknown']){
  const anchor={dataset:{platform:name},href:'https://example.com/private?email=private',target:'_blank',hasAttribute:()=>false};
  const target=new Element();target.closest=()=>anchor;
  const click=new Event('click',{cancelable:true});Object.defineProperties(click,{target:{value:target},button:{value:0}});e.doc.dispatchEvent(click);
 }
 const clicks=e.commands().filter(c=>c[0]==='event'&&c[1]==='bio_link_click');
 assert.deepEqual(clicks.map(c=>c[2].link_destination),['tiktok','instagram','youtube','linkedin','facebook','website','email']);assert.ok(!JSON.stringify(e.commands()).match(/private|email=/));
});
test('withdrawal disables the SDK before any further clicks and cannot restart this document',async()=>{
 const e=env({consent:'accepted'}),m=await load();m.installLinksAnalytics('G-TEST123456');m.setLinksConsent('rejected');
 assert.equal(e.browser['ga-disable-G-TEST123456'],true);assert.equal(e.policies.length,1);assert.equal(e.scripts[0].removed,true);assert.equal(e.browser.dataLayer.length,0);
 m.setLinksConsent('accepted');assert.equal(e.scripts.length,1);
});
test('DNT and ambiguous campaign queries never revive saved consent',async()=>{
 for(const signal of ['1','yes']){const e=env({consent:'accepted'});navigator.doNotTrack=signal;const m=await load();m.installLinksAnalytics('G-TEST123456');assert.equal(e.scripts.length,0);}
 for(const suffix of ['?utm_source=tiktok','?utm_source=tiktok&utm_medium=social&utm_source=instagram','?utm_source=unknown&utm_medium=social','?utm_source=tiktok&utm_medium=social&token=private']){
  const e=env({consent:'accepted',href:'https://salomon.reinvent-labs.com/links'+suffix}),m=await load();m.installLinksAnalytics('G-TEST123456');assert.equal(e.scripts.length,0);
 }
});
test('cross-tab acceptance starts the current document and revocation freezes it',async()=>{
 const e=env(),m=await load();m.installLinksAnalytics('G-TEST123456');e.storage.set('portfolio-links-analytics-v1','accepted');
 const accepted=new Event('storage');Object.defineProperty(accepted,'key',{value:'portfolio-links-analytics-v1'});e.browser.dispatchEvent(accepted);assert.equal(e.scripts.length,1);
 e.storage.delete('portfolio-links-analytics-v1');const denied=new Event('storage');Object.defineProperty(denied,'key',{value:null});e.browser.dispatchEvent(denied);assert.equal(e.browser['ga-disable-G-TEST123456'],true);assert.equal(e.policies.length,1);
});
