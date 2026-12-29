(() => {
 'use strict';
 const API='https://os.bluelizard.sbs/api/', $=id=>document.getElementById(id);
 const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const format=d=>new Date(d).toLocaleString([], {dateStyle:'full',timeStyle:'short'});
 const time=d=>new Date(d).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
 const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
 $('timezone-label').textContent='Times shown in '+zone;
 let topics=[],slots=[],month=new Date(),chosenDate='',chosenSlot=null,sequence=0,confirmation=null;
 month=new Date(month.getFullYear(),month.getMonth(),1);
 const status=(msg,error=false)=>{$('status').textContent=msg;$('status').classList.toggle('error',error)};
 const request=async(path,options={})=>{const r=await fetch(API+path,options);let body;try{body=await r.json()}catch{throw Error('Booking service is unavailable. Please try again.')}if(!r.ok)throw new Error(body.error||'Booking service is unavailable.');return body};
 function clearSelection(){chosenDate='';chosenSlot=null;$('slot-step').hidden=true;$('details-step').hidden=true}
 function selectedTopic(){return topics.find(t=>t.id===$('topic').value)}
 function renderCalendar(){
  const y=month.getFullYear(),m=month.getMonth(),offset=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),today=localDate(new Date());
  $('month').textContent=month.toLocaleDateString([],{month:'long',year:'numeric'});
  $('prev').disabled=month<=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  $('next').disabled=month>=new Date(Date.now()+180*86400000);
  $('calendar').replaceChildren();
  for(let i=0;i<offset;i++)$('calendar').append(document.createElement('span'));
  for(let i=1;i<=days;i++){const date=localDate(new Date(y,m,i)),b=document.createElement('button');b.type='button';b.textContent=String(i);b.disabled=date<today||!slots.some(s=>localDate(new Date(s.starts_at))===date);b.setAttribute('aria-label',new Date(y,m,i).toLocaleDateString([],{dateStyle:'full'}));b.classList.toggle('selected',date===chosenDate);b.setAttribute('aria-pressed',String(date===chosenDate));b.addEventListener('click',()=>chooseDate(date));$('calendar').append(b)}
  $('date-note').textContent=slots.length?'Select an available date to view times.':'No available slots this month. Try another month or contact the team.';
 }
 async function loadSlots(){
  const topic=selectedTopic(),seq=++sequence;clearSelection();slots=[];$('date-step').hidden=!topic;
  if(!topic){$('topic-info').textContent='';status('');return}
  $('topic-info').textContent=(topic.description||'')+(topic.description?' · ':'')+topic.duration_minutes+' minute call';
  renderCalendar();$('date-note').textContent='Loading availability…';status('');
  const start=new Date(month.getFullYear(),month.getMonth(),1),end=new Date(month.getFullYear(),month.getMonth()+1,1),q=new URLSearchParams({topic:topic.id,from:start.toISOString(),to:end.toISOString()});
  try{const result=await request('public-booking-slots?'+q);if(seq!==sequence)return;slots=Array.isArray(result)?result:[];renderCalendar()}catch(err){if(seq!==sequence)return;renderCalendar();$('date-note').textContent='Availability could not be loaded.';status(err.message,true)}
 }
 function chooseDate(date){
  chosenDate=date;chosenSlot=null;$('details-step').hidden=true;$('slot-step').hidden=false;$('slots').replaceChildren();renderCalendar();
  $('slot-title').textContent='3. Choose a time · '+new Date(date+'T12:00:00').toLocaleDateString([],{month:'short',day:'numeric'});
  slots.filter(s=>localDate(new Date(s.starts_at))===date).forEach(s=>{const b=document.createElement('button');b.type='button';b.className='slot';const name=document.createElement('strong');name.textContent=time(s.starts_at)+' – '+time(s.ends_at);const host=document.createElement('small');host.textContent=s.host_display_name;b.append(name,host);b.addEventListener('click',()=>{chosenSlot=s;document.querySelectorAll('.slot').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});$('selected-summary').textContent=selectedTopic().title+' with '+s.host_display_name+' · '+format(s.starts_at)+' ('+zone+')';$('details-step').hidden=false;status('')});$('slots').append(b)});
 }
 function showConfirmation(b){confirmation=b;$('booking-flow').hidden=true;$('confirmed').hidden=false;status('');$('confirmation-details').replaceChildren();for(const [label,value] of [['Topic',b.topic],['Host',b.host],['Date & time',format(b.starts_at)+' – '+time(b.ends_at)],['Time zone',zone],['Booking reference',b.reference]]){const row=document.createElement('div'),strong=document.createElement('strong');strong.textContent=label+': ';row.append(strong,document.createTextNode(value));$('confirmation-details').append(row)}$('confirmed').scrollIntoView({behavior:'smooth',block:'start'})}
 $('topic').addEventListener('change',loadSlots);
 $('prev').addEventListener('click',()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);loadSlots()});
 $('next').addEventListener('click',()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);loadSlots()});
 $('booking-form').addEventListener('submit',async ev=>{ev.preventDefault();if(!chosenSlot||!selectedTopic())return;const button=ev.submitter;button.disabled=true;const input=Object.fromEntries(new FormData(ev.target));try{const b=await request('public-booking-confirm',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...input,slot_id:chosenSlot.id,topic_id:selectedTopic().id})});showConfirmation(b)}catch(err){const message=err.message;await loadSlots();status(message,true)}finally{button.disabled=false}});
 $('calendar-download').addEventListener('click',()=>{if(!confirmation)return;const stamp=v=>new Date(v).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const escape=v=>String(v).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BlueLizard//Schedule//EN','BEGIN:VEVENT','UID:'+confirmation.reference+'@bluelizard.sbs','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(confirmation.starts_at),'DTEND:'+stamp(confirmation.ends_at),'SUMMARY:'+escape('BlueLizard: '+confirmation.topic),'DESCRIPTION:'+escape('Host: '+confirmation.host+' | Reference: '+confirmation.reference),'END:VEVENT','END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([data],{type:'text/calendar'})),a=document.createElement('a');a.href=url;a.download='bluelizard-booking.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 (async()=>{try{topics=await request('public-booking-topics');if(!topics.length){status('No booking topics have been published yet. Please contact contact@bluelizard.sbs.');return}for(const t of topics){const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.title;$('topic').append(opt)}$('booking-flow').hidden=false;status('');const requested=new URLSearchParams(location.search).get('topic');if(topics.some(t=>t.id===requested)){$('topic').value=requested;loadSlots()}}catch(err){status(err.message+' You can also contact contact@bluelizard.sbs.',true)}})();
})();
