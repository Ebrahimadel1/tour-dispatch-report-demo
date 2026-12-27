// Independent demo; no real recipients, booking records or messaging credentials.
export function createDispatchWorkflow(trips) {
  if (!Array.isArray(trips) || trips.length > 100) throw new Error("Invalid trip collection");
  const ids=new Set();
  const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
  const clean=(v,max=100)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
  const records=trips.map(t=>{
    if(!t||!clean(t.id,40)||ids.has(t.id)||!validDate(t.date)||typeof t.time!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)||!clean(t.tour)||!clean(t.pickup)||!clean(t.guide)||!clean(t.driver)||!Number.isInteger(t.guests)||t.guests<1||t.guests>100) throw new Error("Invalid or duplicate trip");
    ids.add(t.id);
    return {id:t.id,date:t.date,time:t.time,tour:t.tour,pickup:t.pickup,guide:t.guide,driver:t.driver,guests:t.guests};
  });
  const dispatches=new Map();
  const validate=(date,role,assignee)=>{if(!validDate(date)||!["guide","driver"].includes(role)||!clean(assignee))throw new Error("Invalid report selection");};
  function report(date,role,assignee){
    validate(date,role,assignee);
    const selected=records.filter(t=>t.date===date&&t[role]===assignee).sort((a,b)=>a.time.localeCompare(b.time)||a.id.localeCompare(b.id));
    const rows=selected.map(t=>({id:t.id,time:t.time,tour:t.tour,pickup:t.pickup,guests:t.guests}));
    return {date,role,assignee,totalTrips:rows.length,totalGuests:rows.reduce((n,t)=>n+t.guests,0),trips:rows};
  }
  return {
    assignees(role){if(!["guide","driver"].includes(role))throw new Error("Invalid role");return [...new Set(records.map(t=>t[role]))].sort();},
    report,
    dispatch(date,role,assignee){
      const r=report(date,role,assignee);
      if(!r.totalTrips)throw new Error("Cannot dispatch an empty report");
      const key=JSON.stringify([date,role,assignee]);
      if(!dispatches.has(key))dispatches.set(key,{date,role,assignee,totalTrips:r.totalTrips,totalGuests:r.totalGuests,status:"simulated"});
      return {...dispatches.get(key)};
    },
    history:()=>[...dispatches.values()].map(r=>({...r}))
  };
}
