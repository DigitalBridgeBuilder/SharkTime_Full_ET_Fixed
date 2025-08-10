
import { useEffect, useState } from "react";
import { SPOTS } from "../lib/spots";
import { groupByDateET, dateKeyDashET, todayKeyET, addDaysKeyET } from "../lib/utils";

type Day = { date:string; highs:string[]; lows:string[]; tmax?:number; tmin?:number; rainMax?:number; windMax?:number };

export default function Calendar(){
  const [spotId,setSpotId]=useState<string>("");
  const active = SPOTS.find(s=>s.id===spotId) || SPOTS.find(s=>s.id==="palm") || SPOTS[0];
  const [rows,setRows]=useState<Day[]>([]);

  const load = async ()=>{
    if(!active.noaaStation){ setRows([]); return; }

    const b = todayKeyET();
    const e = addDaysKeyET(new Date(), 15);

    const [tidesRes, wxRes] = await Promise.all([
      fetch(`/api/noaa?station=${active.noaaStation}&begin=${b}&end=${e}`),
      fetch(`/api/weather?lat=${active.lat}&lon=${active.lon}&daily=1`)
    ]);
    const tides = await tidesRes.json();
    const wx = await wxRes.json();

    const tideBy = groupByDateET((tides.predictions||[]) as {t:string; type:"H"|"L"}[]);
    const map: Record<string, Day> = {};

    if(wx?.daily?.time?.length){
      wx.daily.time.forEach((iso:string,idx:number)=>{
        map[iso] = {
          date: new Date(iso).toLocaleDateString(),
          highs: [], lows: [],
          tmax: Math.round(wx.daily.temperature_2m_max?.[idx] ?? NaN),
          tmin: Math.round(wx.daily.temperature_2m_min?.[idx] ?? NaN),
          rainMax: Math.round(wx.daily.precipitation_probability_max?.[idx] ?? NaN),
          windMax: Math.round(wx.daily.wind_speed_10m_max?.[idx] ?? NaN)
        };
      });
    }

    Object.keys(tideBy).forEach(k=>{
      const base = map[k] ?? {date:new Date(k).toLocaleDateString(), highs:[], lows:[]};
      map[k] = {...base, highs: tideBy[k].H, lows: tideBy[k].L};
    });

    const days: string[] = [];
    let cur = new Date();
    for(let d=0; d<16; d++){
      const key = dateKeyDashET(cur);
      days.push(key);
      cur = new Date(cur.getTime()+86400000);
    }

    setRows(days.map(k=> map[k] ?? {date:new Date(k).toLocaleDateString(), highs:[], lows:[]}));
  };

  useEffect(()=>{ if(spotId) load(); },[spotId]);

  return <>
    <div className="card">
      <div className="small">Spot</div>
      <select value={spotId} onChange={e=>setSpotId(e.target.value)}>
        {SPOTS.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </div>
    <div className="card">
      <h3>Tides and 16‑day Forecast (from today)</h3>
      <table className="table">
        <thead><tr><th>Date</th><th>Highs</th><th>Lows</th><th>Hi/Lo</th><th>Wind max</th><th>Rain max</th></tr></thead>
        <tbody>
        {rows.length===0 ? <tr><td colSpan={6}>Choose a spot</td></tr> :
          rows.map((d,i)=><tr key={i}>
            <td>{d.date}</td>
            <td>{d.highs.join(", ")||"—"}</td>
            <td>{d.lows.join(", ")||"—"}</td>
            <td>{(d.tmax!==undefined&&d.tmin!==undefined)?`${d.tmax}°/${d.tmin}°`:"—"}</td>
            <td>{(d.windMax!==undefined)?`${d.windMax} mph`:"—"}</td>
            <td>{(d.rainMax!==undefined)?`${d.rainMax}%`:"—"}</td>
          </tr>)
        }
        </tbody>
      </table>
    </div>
  </>;
}
