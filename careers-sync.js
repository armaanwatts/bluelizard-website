// Public job postings only; applicant data is never queried here.
const endpoint='https://agrelzfoswxwtuvmjspu.supabase.co/rest/v1/career_jobs?select=slug,title,description,details,requirements,compensation,image_path,sort_order&status=eq.published&order=sort_order.asc,slug.asc';
const key='sb_publishable_U9D3ziA_mctbfq2jZzQlkg_rVNrLibz';
const roles=document.querySelector('#career-live-list');
const select=document.querySelector('.career-form select[name="Role"]');
function node(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!=null)el.textContent=content;return el}
function image(job,cls){if(!/^assets\/careers\/[a-zA-Z0-9._?=-]+$/.test(job.image_path))return null;const el=node('img',cls);el.src=job.image_path;el.alt=job.title+' role';return el}
function apply(job,label){const link=node('a','btn btn-dark btn-sm',label);link.href='#apply';link.addEventListener('click',()=>{if(select)select.value=job.title});return link}
function card(job,i){
 const el=node('article','career-opening-card'),photo=image(job);if(photo)el.append(photo);
 const copy=node('div','career-opening-copy');copy.append(node('span','',String(i+1).padStart(2,'0')+' · Open now'),node('h3','',job.title),node('p','',job.description),node('small','',job.details),apply(job,'Apply for this role'));if(job.requirements)copy.append(node('p','','Requirements: '+job.requirements));if(job.compensation)copy.append(node('p','',job.compensation));el.append(copy);return el;
}
function featured(job){
 const el=node('article','career-role'),top=node('div','career-role-top');top.append(node('span','career-role-number','01'),node('span','career-role-status','Open now'));el.append(top);
 const photo=image(job,'career-role-banner');if(photo)el.append(photo);
 const main=node('div','career-role-main'),title=node('div');title.append(node('h3','',job.title),node('p','career-role-meta',job.details));main.append(title,apply(job,'Apply'));el.append(main);
 const grid=node('div','career-role-grid');for(const [label,value] of [['What you’ll do',job.description],['What we’re looking for',job.requirements],['Role details',job.compensation]]){if(value){const col=node('div');col.append(node('h4','',label),node('p','',value));grid.append(col)}}el.append(grid);return el;
}
let lastSignature=null,loading=false;
function setOptions(jobs){
 const selected=select.value;
 select.replaceChildren(new Option('Choose a role',''),...jobs.map(j=>new Option(j.title,j.title)),new Option('General application','General application'));
 select.value=[...select.options].some(o=>o.value===selected)?selected:'';
}
async function load(){
 if(!roles||!select||loading)return;
 loading=true;
 try{
  const response=await fetch(endpoint,{headers:{apikey:key},cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('Job listings unavailable');
  const jobs=await response.json();if(!Array.isArray(jobs))throw Error('Invalid job listings');
  const signature=JSON.stringify(jobs);
  if(signature===lastSignature)return;
  const fragment=document.createDocumentFragment(),grid=node('div','career-openings');
  if(jobs.length){if(jobs[0].requirements||jobs[0].compensation)fragment.append(featured(jobs[0]));else grid.append(card(jobs[0],0));jobs.slice(1).forEach((job,i)=>grid.append(card(job,i+1)));fragment.append(grid)}
  else fragment.append(node('p','','No open roles right now. General applications are welcome.'));
  roles.replaceChildren(fragment);setOptions(jobs);lastSignature=signature;
 }catch{
  // Never revive hardcoded or stale positions that may have been closed or deleted.
  roles.replaceChildren(node('p','career-form-note','Current openings are temporarily unavailable. Please try again later or submit a general application.'));
  setOptions([]);lastSignature=null;
 }finally{loading=false}
}
load();
setInterval(()=>{if(!document.hidden)load()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
