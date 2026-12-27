import {createDispatchWorkflow} from './dispatch-engine.mjs';
const seed=[
  {
    "id": "DEMO-001",
    "date": "2026-12-28",
    "time": "07:30",
    "tour": "Harbor discovery",
    "pickup": "Demo Hotel A · Lobby",
    "guide": "Guide A",
    "driver": "Driver A",
    "guests": 4
  },
  {
    "id": "DEMO-002",
    "date": "2026-12-28",
    "time": "09:15",
    "tour": "Coastal sightseeing",
    "pickup": "Demo Hotel B · Entrance",
    "guide": "Guide A",
    "driver": "Driver B",
    "guests": 2
  },
  {
    "id": "DEMO-003",
    "date": "2026-12-28",
    "time": "13:00",
    "tour": "Museum walk",
    "pickup": "Demo Meeting Point C",
    "guide": "Guide B",
    "driver": "Driver A",
    "guests": 6
  },
  {
    "id": "DEMO-004",
    "date": "2026-12-29",
    "time": "08:00",
    "tour": "Island excursion",
    "pickup": "Demo Pier D",
    "guide": "Guide B",
    "driver": "Driver B",
    "guests": 3
  }
];
let workflow=createDispatchWorkflow(seed);
const el=id=>document.getElementById(id);
const field=(tag,text,cls)=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x;};
function setAssignees(){
  el('assignee').replaceChildren();
  for(const name of workflow.assignees(el('role').value)){const option=field('option',name);option.value=name;el('assignee').append(option);}
}
function selected(){return workflow.report(el('date').value,el('role').value,el('assignee').value);}
function render(){
  try{
    const r=selected();
    el('report-for').textContent=r.assignee+' · '+r.date;
    el('role-name').textContent=r.role==='guide'?'Guide briefing':'Driver pickup plan';
    el('count').textContent=String(r.totalTrips);el('guests').textContent=String(r.totalGuests);
    el('trips').replaceChildren();
    for(const t of r.trips){
      const article=document.createElement('article');article.className='trip';
      const time=field('div',t.time,'time');
      const body=document.createElement('div');body.append(field('small',t.id),field('h3',t.tour),field('p',t.pickup));
      const guest=field('strong',t.guests+' guests','guests');
      article.append(time,body,guest);el('trips').append(article);
    }
    if(!r.totalTrips)el('trips').append(field('p','No assignments for this date and recipient.','empty'));
    el('dispatch').disabled=!r.totalTrips;el('print').disabled=!r.totalTrips;
    el('history').textContent=JSON.stringify(workflow.history(),null,2);
    el('status').textContent='Report ready · synthetic data only';
  }catch(e){el('status').textContent=e.message;el('dispatch').disabled=true;el('print').disabled=true;}
}
el('role').addEventListener('change',()=>{setAssignees();render();});
el('date').addEventListener('change',render);el('assignee').addEventListener('change',render);
el('dispatch').addEventListener('click',()=>{try{workflow.dispatch(el('date').value,el('role').value,el('assignee').value);render();el('status').textContent='Simulated delivery recorded. No message was sent.';}catch(e){el('status').textContent=e.message;}});
el('print').addEventListener('click',()=>window.print());
el('reset').addEventListener('click',()=>{workflow=createDispatchWorkflow(seed);el('date').value='2026-12-28';el('role').value='guide';setAssignees();render();});
setAssignees();render();
