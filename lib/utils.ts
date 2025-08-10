
export const TZ = "America/New_York";

const pad = (n:number)=>String(n).padStart(2,"0");
export const fmtTimeET = (d: Date) =>
  new Intl.DateTimeFormat("en-US",{timeZone:TZ,hour:"numeric",minute:"2-digit"}).format(d);
export const dateKeyDashET = (d: Date) => {
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(d).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
export const todayKeyET = () => {
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(new Date()).map(x=>[x.type,x.value]));
  return `${p.year}${p.month}${p.day}`;
};
export const addDaysKeyET = (d: Date, days:number) => {
  const n = new Date(d.getTime()+days*86400000);
  const f = new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
  const p = Object.fromEntries(f.formatToParts(n).map(x=>[x.type,x.value]));
  return `${p.year}${p.month}${p.day}`;
};
export const degToCompass = (deg:number) => {
  const dirs=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  const i = Math.round((deg%360)/22.5)%16;
  return dirs[i];
};

// NOAA "YYYY-MM-DD HH:MM" -> Date
export const parseNoaa = (s:string) => new Date(s.replace(" ", "T"));

export const groupByDateET = (preds: {t:string; type:"H"|"L"}[]) => {
  const by: Record<string,{H:string[];L:string[]}> = {};
  preds.forEach(p=>{
    const d = parseNoaa(p.t);
    const key = dateKeyDashET(d);
    if(!by[key]) by[key] = {H:[], L:[]};
    const t = fmtTimeET(d);
    if(p.type==="H") by[key].H.push(t); else by[key].L.push(t);
  });
  return by;
};
