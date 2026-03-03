import { useState, useEffect, useRef, useCallback } from "react";

/* ══════════════════════════════════════════════════════════
   INKONZO TECHNOLOGIES — INKFLEET  (Mobile-First)
   Bottom nav, card-based layout, touch-optimised throughout
══════════════════════════════════════════════════════════ */

const T = {
  green:"#2EAA4B", greenDark:"#1D8A38", greenDeep:"#145C27",
  greenLight:"#E8F7ED", greenMid:"#C3EDD0", greenPale:"#F0FDF4",
  black:"#0F1A14", charcoal:"#1A2820",
  offWhite:"#F4F7F5",
  grey100:"#F3F4F6", grey200:"#E5E7EB", grey500:"#6B7280",
  text:"#0F1A14", textSub:"#4B6B56", textLight:"#7A9E87", border:"#D4E8DB",
  red:"#DC2626", redLight:"#FEF2F2", yellow:"#CA8A04", yellowLight:"#FEFCE8",
  blue:"#0369A1", blueLight:"#EFF6FF",
  shadow:"0 1px 4px rgba(0,0,0,0.07)",
  shadowMd:"0 4px 16px rgba(0,0,0,0.10)",
  shadowGreen:"0 4px 20px rgba(46,170,75,0.22)",
};

const FONT = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html{font-size:16px}
body,input,select,textarea,button{font-family:'Montserrat',sans-serif}
::-webkit-scrollbar{width:3px}
::-webkit-scrollbar-thumb{background:#C3EDD0;border-radius:3px}
input,select,textarea{font-size:16px!important}
`;

const Logo = ({ size=32 }) => (
  <svg width={size} height={size} viewBox="0 0 38 38" fill="none">
    <g transform="translate(4,4)">
      <path d="M15 2 A13 13 0 0 1 26 6" stroke="#2EAA4B" strokeWidth="2.8" strokeLinecap="round"/>
      <path d="M28 9 A13 13 0 0 1 28 21" stroke="#2EAA4B" strokeWidth="2.8" strokeLinecap="round"/>
      <path d="M26 24 A13 13 0 0 1 15 28" stroke="#2EAA4B" strokeWidth="2.8" strokeLinecap="round"/>
      <path d="M15 5 A10 10 0 0 1 23 8" stroke="#2EAA4B" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
      <path d="M25 11 A10 10 0 0 1 25 19" stroke="#2EAA4B" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
      <path d="M4 9 A13 13 0 0 0 4 21" stroke="#2EAA4B" strokeWidth="2.8" strokeLinecap="round"/>
    </g>
  </svg>
);

const store = {
  async get(key) { try { const r=await window.storage.get(key); return r?JSON.parse(r.value):null; } catch{return null;} },
  async set(key,val) { try{await window.storage.set(key,JSON.stringify(val));}catch{} },
};

const genId = p=>`${p}-${Date.now()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
const nowISO = ()=>new Date().toISOString();
const fmtDate = iso=>iso?new Date(iso).toLocaleDateString("en-ZM",{day:"2-digit",month:"short",year:"numeric"}):"—";
const fmtDT   = iso=>iso?`${fmtDate(iso)} ${new Date(iso).toLocaleTimeString("en-ZM",{hour:"2-digit",minute:"2-digit"})}`:"—";
const initials= n=>(n||"").split(" ").map(w=>w[0]||"").join("").toUpperCase().slice(0,2)||"?";

const SV={active:{label:"Active",color:"#2EAA4B",bg:"#E8F7ED"},maintenance:{label:"Maintenance",color:"#CA8A04",bg:"#FEFCE8"},idle:{label:"Idle",color:"#6B7280",bg:"#F3F4F6"},inactive:{label:"Inactive",color:"#DC2626",bg:"#FEF2F2"}};
const ST={pending:{label:"Pending",color:"#6B7280",bg:"#F3F4F6"},active:{label:"In Progress",color:"#2EAA4B",bg:"#E8F7ED"},completed:{label:"Done",color:"#0369A1",bg:"#EFF6FF"},cancelled:{label:"Cancelled",color:"#DC2626",bg:"#FEF2F2"}};
const SR={pending:{label:"Pending",color:"#CA8A04",bg:"#FEFCE8"},approved:{label:"Approved",color:"#2EAA4B",bg:"#E8F7ED"},rejected:{label:"Rejected",color:"#DC2626",bg:"#FEF2F2"}};
const SU={active:{label:"Active",color:"#2EAA4B",bg:"#E8F7ED"},inactive:{label:"Inactive",color:"#6B7280",bg:"#F3F4F6"}};
const SC={Good:{label:"Good",color:"#1D8A38",bg:"#E8F7ED"},Fair:{label:"Fair",color:"#CA8A04",bg:"#FEFCE8"},Worn:{label:"Worn",color:"#DC2626",bg:"#FEF2F2"},Replace:{label:"Replace",color:"#fff",bg:"#DC2626"}};
const LOG_TYPES=["Sign In","Sign Out","Pre-trip Inspection","Post-trip Inspection","Incident","Fuelling","Other"];
const LOG_COLORS={"Sign In":{color:"#2EAA4B",bg:"#E8F7ED"},"Sign Out":{color:"#6B7280",bg:"#F3F4F6"},"Pre-trip Inspection":{color:"#0369A1",bg:"#EFF6FF"},"Post-trip Inspection":{color:"#0369A1",bg:"#EFF6FF"},Incident:{color:"#DC2626",bg:"#FEF2F2"},Fuelling:{color:"#CA8A04",bg:"#FEFCE8"},Other:{color:"#6B7280",bg:"#F3F4F6"}};

/* ══ BASE COMPONENTS ══ */

const Badge=({status,map})=>{const c=(map||{})[status]||{label:status,color:"#6B7280",bg:"#F3F4F6"};return<span style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:50,background:c.bg,color:c.color,whiteSpace:"nowrap"}}><span style={{width:5,height:5,borderRadius:"50%",background:c.color,flexShrink:0}}/>{c.label}</span>;};

const Card=({children,style={}})=><div style={{background:"#fff",border:`1px solid ${T.border}`,borderRadius:16,padding:16,boxShadow:T.shadow,...style}}>{children}</div>;

const SLabel=({children,style={}})=><div style={{fontSize:10,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:T.textLight,marginBottom:10,...style}}>{children}</div>;

const FuelBar=({v})=>{const pct=Math.min(100,Math.max(0,v||0)),c=pct>50?T.green:pct>25?T.yellow:T.red;return<div style={{display:"flex",alignItems:"center",gap:8}}><div style={{flex:1,height:6,background:T.grey200,borderRadius:3,overflow:"hidden"}}><div style={{width:`${pct}%`,height:"100%",background:c,borderRadius:3}}/></div><span style={{fontSize:11,fontWeight:700,color:c,minWidth:30}}>{Math.round(pct)}%</span></div>;};

const Btn=({children,variant="primary",onClick,style={},disabled=false})=>{const vs={primary:{background:T.green,color:"#fff",border:"none",boxShadow:T.shadowGreen},secondary:{background:"transparent",color:T.text,border:`1.5px solid ${T.border}`},danger:{background:T.redLight,color:T.red,border:`1px solid ${T.red}55`},success:{background:T.greenLight,color:T.greenDark,border:`1px solid ${T.greenMid}`},ghost:{background:"transparent",color:T.grey500,border:`1px solid ${T.grey200}`}};const v=vs[variant]||vs.primary;return<button onClick={onClick} disabled={disabled} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:7,padding:"13px 22px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:14,fontWeight:700,cursor:disabled?"not-allowed":"pointer",transition:"all 0.18s",opacity:disabled?0.6:1,...v,...style}}>{children}</button>;};

const Field=({label,value,onChange,type="text",placeholder="",required=false,disabled=false,options=null})=><div style={{marginBottom:16}}><label style={{display:"block",fontSize:11,fontWeight:700,color:T.textSub,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:7}}>{label}{required&&<span style={{color:T.red,marginLeft:3}}>*</span>}</label>{options?<select value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} style={{width:"100%",padding:"14px 16px",borderRadius:12,border:`1.5px solid ${T.border}`,fontSize:16,color:T.text,background:"#fff",outline:"none",appearance:"none"}}><option value="">— Select —</option>{options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}</select>:<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} disabled={disabled} style={{width:"100%",padding:"14px 16px",borderRadius:12,border:`1.5px solid ${T.border}`,fontSize:16,color:T.text,background:disabled?"#f9f9f9":"#fff",outline:"none"}}/>}</div>;

const Modal=({title,onClose,children})=><div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:1000,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={e=>e.target===e.currentTarget&&onClose()}><div style={{background:"#fff",borderRadius:"20px 20px 0 0",width:"100%",maxWidth:560,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 -8px 32px rgba(0,0,0,0.15)"}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"18px 20px",borderBottom:`1px solid ${T.border}`,position:"sticky",top:0,background:"#fff",zIndex:1}}><div style={{fontSize:16,fontWeight:800,color:T.text}}>{title}</div><button onClick={onClose} style={{width:34,height:34,borderRadius:"50%",border:`1px solid ${T.border}`,background:T.grey100,cursor:"pointer",fontSize:14,color:T.grey500,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button></div><div style={{padding:20}}>{children}</div><div style={{height:"env(safe-area-inset-bottom,16px)"}}/></div></div>;

const Toast=({msg,type="success",onClose})=><div style={{position:"fixed",bottom:"calc(72px + env(safe-area-inset-bottom,0px))",left:16,right:16,zIndex:2000,background:type==="error"?T.red:T.greenDeep,color:"#fff",padding:"14px 18px",borderRadius:14,fontSize:13,fontWeight:600,boxShadow:T.shadowMd,display:"flex",alignItems:"center",gap:12}}><span>{type==="error"?"⚠":"✓"}</span><span style={{flex:1}}>{msg}</span><span onClick={onClose} style={{cursor:"pointer",opacity:0.7,fontSize:16}}>✕</span></div>;

const Empty=({icon,title,desc,action})=><div style={{textAlign:"center",padding:"52px 24px"}}><div style={{fontSize:52,marginBottom:14}}>{icon}</div><div style={{fontSize:17,fontWeight:800,color:T.text,marginBottom:8}}>{title}</div><div style={{fontSize:14,color:T.textSub,marginBottom:action?24:0,lineHeight:1.6}}>{desc}</div>{action}</div>;

const PageHeader=({title,right})=><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}><div style={{fontSize:20,fontWeight:900,color:T.text}}>{title}</div>{right}</div>;

const InfoRow=({label,value})=><div style={{padding:"12px 0",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><span style={{fontSize:12,color:T.textLight,fontWeight:600}}>{label}</span><span style={{fontSize:13,fontWeight:700,color:T.text,textAlign:"right"}}>{value}</span></div>;

/* ══ FORM COMPONENTS — top-level ══ */
const VEHICLE_TYPES=["Heavy Truck","Semi-Truck","Medium Duty","Light Truck","Van","Pickup","Bus","Tanker"];

const VehicleForm=({form,setForm,drivers,onSave,onCancel,saving,label})=>{const f=field=>val=>setForm(p=>({...p,[field]:val}));return<><Field label="Vehicle Name" value={form.name} onChange={f("name")} required placeholder="e.g. Freighter Alpha"/><Field label="Plate Number" value={form.plate} onChange={f("plate")} required placeholder="ABB 1234 ZM"/><Field label="Type" value={form.type} onChange={f("type")} options={VEHICLE_TYPES.map(t=>({value:t,label:t}))}/><Field label="Make & Model" value={form.make} onChange={f("make")} placeholder="e.g. Volvo FH16"/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="Year" value={form.year} onChange={f("year")} type="number"/><Field label="Fuel (%)" value={form.fuelLevel} onChange={f("fuelLevel")} type="number"/><Field label="Mileage (km)" value={form.mileage} onChange={f("mileage")} type="number"/><Field label="Color" value={form.color} onChange={f("color")} placeholder="White"/></div><Field label="Status" value={form.status} onChange={f("status")} options={["active","idle","maintenance","inactive"].map(s=>({value:s,label:s[0].toUpperCase()+s.slice(1)}))}/><Field label="Assign Driver" value={form.driverId} onChange={f("driverId")} options={drivers.map(d=>({value:d.id,label:d.name}))}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="Insurance Expiry" value={form.insurance} onChange={f("insurance")} type="date"/><Field label="Next Service" value={form.nextService} onChange={f("nextService")} type="date"/></div><Field label="Notes" value={form.notes} onChange={f("notes")} placeholder="Any notes…"/><div style={{display:"flex",gap:10,marginTop:8}}><Btn variant="secondary" onClick={onCancel} style={{flex:1}}>Cancel</Btn><Btn variant="primary" onClick={onSave} disabled={saving} style={{flex:2}}>{saving?"Saving…":label}</Btn></div></>;};

const DriverForm=({form,setForm,isEdit,onSave,onCancel,saving})=>{const f=field=>val=>setForm(p=>({...p,[field]:val}));return<><Field label="Full Name" value={form.name} onChange={f("name")} required placeholder="Driver full name"/><Field label="Email" value={form.email} onChange={f("email")} type="email" required placeholder="driver@email.com"/><Field label="Phone" value={form.phone} onChange={f("phone")} placeholder="+260…"/><Field label={isEdit?"New Password (blank = keep)":"Password"} value={form.password} onChange={f("password")} type="password" required={!isEdit} placeholder="Min 6 characters"/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="License No." value={form.licenseNo} onChange={f("licenseNo")} placeholder="DL-12345"/><Field label="License Expiry" value={form.licenseExpiry} onChange={f("licenseExpiry")} type="date"/></div><Field label="Status" value={form.status} onChange={f("status")} options={["active","inactive"].map(s=>({value:s,label:s[0].toUpperCase()+s.slice(1)}))}/><Field label="Notes" value={form.notes} onChange={f("notes")} placeholder="Any notes…"/><div style={{display:"flex",gap:10,marginTop:8}}><Btn variant="secondary" onClick={onCancel} style={{flex:1}}>Cancel</Btn><Btn variant="primary" onClick={onSave} disabled={saving} style={{flex:2}}>{saving?"Saving…":isEdit?"Save Changes":"Add Driver"}</Btn></div></>;};

const TripForm=({form,setForm,vehicles,drivers,onSave,onCancel,saving})=>{const f=field=>val=>setForm(p=>({...p,[field]:val}));return<><Field label="Origin" value={form.from} onChange={f("from")} required placeholder="e.g. Lusaka"/><Field label="Destination" value={form.to} onChange={f("to")} required placeholder="e.g. Ndola"/><Field label="Vehicle" value={form.vehicleId} onChange={f("vehicleId")} required options={vehicles.map(v=>({value:v.id,label:`${v.name} (${v.plate})`}))}/><Field label="Driver" value={form.driverId} onChange={f("driverId")} required options={drivers.filter(d=>d.status!=="inactive").map(d=>({value:d.id,label:d.name}))}/><Field label="Cargo / Load" value={form.cargo} onChange={f("cargo")} placeholder="e.g. Electronics"/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="Distance (km)" value={form.distance} onChange={f("distance")} placeholder="320"/><Field label="ETA" value={form.eta} onChange={f("eta")} placeholder="14:30"/><Field label="Est. Duration (mins)" value={form.estimatedMinutes} onChange={f("estimatedMinutes")} type="number"/></div><Field label="Notes" value={form.notes} onChange={f("notes")} placeholder="Any notes…"/><div style={{display:"flex",gap:10,marginTop:8}}><Btn variant="secondary" onClick={onCancel} style={{flex:1}}>Cancel</Btn><Btn variant="primary" onClick={onSave} disabled={saving} style={{flex:2}}>{saving?"Dispatching…":"🚀 Dispatch"}</Btn></div></>;};

const TyreForm=({form,setForm,vehicles,onSave,onCancel,saving,label})=>{const f=field=>val=>setForm(p=>({...p,[field]:val}));return<><Field label="Vehicle" value={form.vehicleId} onChange={f("vehicleId")} required options={vehicles.map(v=>({value:v.id,label:`${v.name} (${v.plate})`}))}/><Field label="Position" value={form.position} onChange={f("position")} options={["Front Left","Front Right","Rear Left","Rear Right","Rear Left Inner","Rear Right Inner","Spare"].map(p=>({value:p,label:p}))}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="Brand" value={form.brand} onChange={f("brand")} placeholder="e.g. Bridgestone"/><Field label="Size" value={form.size} onChange={f("size")} placeholder="295/80R22.5"/><Field label="Serial No." value={form.serialNo} onChange={f("serialNo")} placeholder="SN…"/><Field label="Tread Depth (mm)" value={form.treadDepth} onChange={f("treadDepth")} type="number"/><Field label="Fit Date" value={form.fitDate} onChange={f("fitDate")} type="date"/><Field label="Mileage at Fit" value={form.mileageAtFit} onChange={f("mileageAtFit")} type="number"/></div><Field label="Condition" value={form.condition} onChange={f("condition")} options={["Good","Fair","Worn","Replace"].map(c=>({value:c,label:c}))}/><Field label="Notes" value={form.notes} onChange={f("notes")} placeholder="Any notes…"/><div style={{display:"flex",gap:10,marginTop:8}}><Btn variant="secondary" onClick={onCancel} style={{flex:1}}>Cancel</Btn><Btn variant="primary" onClick={onSave} disabled={saving} style={{flex:2}}>{saving?"Saving…":label}</Btn></div></>;};

const DriverLogForm=({form,setForm,drivers,vehicles,onSave,onCancel,saving,label})=>{const f=field=>val=>setForm(p=>({...p,[field]:val}));return<><Field label="Driver" value={form.driverId} onChange={f("driverId")} required options={drivers.map(d=>({value:d.id,label:d.name}))}/><Field label="Event Type" value={form.type} onChange={f("type")} options={LOG_TYPES.map(t=>({value:t,label:t}))}/><Field label="Vehicle" value={form.vehicleId} onChange={f("vehicleId")} options={vehicles.map(v=>({value:v.id,label:`${v.name} (${v.plate})`}))}/><Field label="Date & Time" value={form.datetime} onChange={f("datetime")} type="datetime-local"/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}><Field label="Location" value={form.location} onChange={f("location")} placeholder="e.g. Lusaka Depot"/><Field label="Odometer (km)" value={form.mileage} onChange={f("mileage")} type="number"/></div><Field label="Notes / Description" value={form.description} onChange={f("description")} placeholder="What happened?"/><div style={{display:"flex",gap:10,marginTop:8}}><Btn variant="secondary" onClick={onCancel} style={{flex:1}}>Cancel</Btn><Btn variant="primary" onClick={onSave} disabled={saving} style={{flex:2}}>{saving?"Saving…":label}</Btn></div></>;};

/* ══ TRIP MONITOR ══ */
function useTripMonitor(trips,setTrips,showToast){useEffect(()=>{if(!trips.some(t=>t.status==="active"))return;const iv=setInterval(async()=>{let changed=false;const updated=trips.map(t=>{if(t.status!=="active")return t;const elapsed=(Date.now()-new Date(t.startedAt).getTime())/60000,total=parseInt(t.estimatedMinutes)||120,progress=Math.min(100,Math.round((elapsed/total)*100));if(progress===t.progress)return t;changed=true;if(progress>=100){showToast(`Trip ${t.id} completed!`);return{...t,progress:100,status:"completed",completedAt:nowISO()};}return{...t,progress};});if(changed){setTrips(updated);await store.set("inkfleet:trips",updated);}},15000);return()=>clearInterval(iv);},[trips]);}

/* ══════════════════════════════════════════════════════════
   REGISTER — mobile
══════════════════════════════════════════════════════════ */
function RegisterScreen({onDone}){
  const [step,setStep]=useState(1);
  const [co,setCo]=useState({name:"",country:"Zambia",city:"",email:"",phone:""});
  const [ad,setAd]=useState({name:"",email:"",password:"",confirm:""});
  const [err,setErr]=useState(""),[ loading,setLoading]=useState(false);
  const fc=field=>val=>setCo(p=>({...p,[field]:val}));
  const fa=field=>val=>setAd(p=>({...p,[field]:val}));
  const doRegister=async()=>{
    if(ad.password!==ad.confirm){setErr("Passwords do not match.");return;}
    if(ad.password.length<6){setErr("Password must be at least 6 characters.");return;}
    setLoading(true);
    const accountId=genId("ACC"),userId=genId("FM");
    const account={id:accountId,company:co,createdAt:nowISO()};
    const user={id:userId,accountId,name:ad.name,email:ad.email.toLowerCase(),password:ad.password,role:"fleetmaster",avatar:initials(ad.name),createdAt:nowISO()};
    await store.set("inkfleet:account",account);await store.set("inkfleet:users",[user]);
    await store.set("inkfleet:vehicles",[]);await store.set("inkfleet:drivers",[]);
    await store.set("inkfleet:trips",[]);await store.set("inkfleet:receipts",[]);
    await store.set("inkfleet:tyres",[]);await store.set("inkfleet:driverlogs",[]);
    setLoading(false);onDone(user,account);
  };
  return(
    <div style={{minHeight:"100vh",background:T.black,fontFamily:"Montserrat,sans-serif",display:"flex",flexDirection:"column"}}>
      <style>{FONT}</style>
      <div style={{background:`linear-gradient(160deg,${T.greenDeep},${T.black})`,padding:"44px 24px 28px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}><Logo size={36}/><div><div style={{fontSize:18,fontWeight:900,color:"#fff",letterSpacing:"0.1em"}}>INKONZO</div><div style={{fontSize:8,color:"rgba(255,255,255,0.3)",letterSpacing:"0.16em",textTransform:"uppercase"}}>Technologies</div></div></div>
        <h1 style={{fontSize:28,fontWeight:900,color:"#fff",lineHeight:1.2,marginBottom:20}}>Set up your<br/><span style={{color:T.green}}>INKFLEET</span><br/>account</h1>
        <div style={{display:"flex",gap:8}}>
          {["Company","Admin","Done"].map((l,i)=>(
            <div key={l} style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:24,height:24,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,background:step>i+1?T.green:step===i+1?"rgba(46,170,75,0.25)":"rgba(255,255,255,0.08)",color:step>i+1?"#fff":step===i+1?T.green:"rgba(255,255,255,0.25)",border:`1px solid ${step>=i+1?T.green:"rgba(255,255,255,0.1)"}`}}>{step>i+1?"✓":i+1}</div>
              <span style={{fontSize:11,color:step===i+1?"#fff":"rgba(255,255,255,0.3)",fontWeight:step===i+1?700:400}}>{l}</span>
              {i<2&&<div style={{width:14,height:1,background:"rgba(255,255,255,0.15)"}}/>}
            </div>
          ))}
        </div>
      </div>
      <div style={{flex:1,background:T.offWhite,borderRadius:"24px 24px 0 0",padding:24,overflowY:"auto",marginTop:-16}}>
        {step===1&&<>
          <div style={{fontWeight:800,fontSize:18,color:T.text,marginBottom:4}}>Company Details</div>
          <div style={{fontSize:13,color:T.grey500,marginBottom:20}}>Tell us about your fleet company</div>
          <Field label="Company Name" value={co.name} onChange={fc("name")} required placeholder="e.g. Zambia Cargo Co."/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px"}}>
            <Field label="Country" value={co.country} onChange={fc("country")} options={["Zambia","Zimbabwe","South Africa","Malawi","Tanzania","Mozambique","Botswana","Kenya"].map(c=>({value:c,label:c}))}/>
            <Field label="City" value={co.city} onChange={fc("city")} placeholder="Lusaka" required/>
          </div>
          <Field label="Company Email" value={co.email} onChange={fc("email")} type="email" required placeholder="info@company.com"/>
          <Field label="Phone" value={co.phone} onChange={fc("phone")} placeholder="+260…"/>
          {err&&<div style={{fontSize:12,color:T.red,marginBottom:12,fontWeight:600}}>⚠ {err}</div>}
          <Btn variant="primary" onClick={()=>{if(!co.name||!co.city||!co.email){setErr("Fill all required fields.");return;}setErr("");setStep(2);}} style={{width:"100%",fontSize:15,padding:"15px"}}>Continue →</Btn>
        </>}
        {step===2&&<>
          <div style={{fontWeight:800,fontSize:18,color:T.text,marginBottom:4}}>Admin Account</div>
          <div style={{fontSize:13,color:T.grey500,marginBottom:20}}>Your Fleet Master login credentials</div>
          <Field label="Full Name" value={ad.name} onChange={fa("name")} required placeholder="Your full name"/>
          <Field label="Email" value={ad.email} onChange={fa("email")} type="email" required placeholder="your@email.com"/>
          <Field label="Password" value={ad.password} onChange={fa("password")} type="password" required placeholder="Min. 6 characters"/>
          <Field label="Confirm Password" value={ad.confirm} onChange={fa("confirm")} type="password" required placeholder="Re-enter password"/>
          {err&&<div style={{fontSize:12,color:T.red,marginBottom:12,fontWeight:600}}>⚠ {err}</div>}
          <div style={{display:"flex",gap:10}}>
            <Btn variant="secondary" onClick={()=>{setStep(1);setErr("");}} style={{flex:1,padding:"15px"}}>← Back</Btn>
            <Btn variant="primary" onClick={doRegister} disabled={loading||!ad.name||!ad.email||!ad.password} style={{flex:2,padding:"15px",fontSize:15}}>{loading?"Creating…":"Create Account →"}</Btn>
          </div>
        </>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   LOGIN — role tabs, mobile
══════════════════════════════════════════════════════════ */
function LoginScreen({onLogin,onRegister}){
  const [role,setRole]=useState("fleetmaster");
  const [email,setEmail]=useState(""),[ pass,setPass]=useState(""),[ err,setErr]=useState(""),[ loading,setLoad]=useState(false);
  const switchRole=r=>{setRole(r);setEmail("");setPass("");setErr("");};
  const submit=async()=>{
    setErr("");setLoad(true);
    const users=await store.get("inkfleet:users")||[];
    const user=users.find(u=>u.email===email.toLowerCase()&&u.password===pass);
    if(!user){setErr("Invalid email or password.");setLoad(false);return;}
    if(role==="fleetmaster"&&user.role!=="fleetmaster"){setErr("Not a Fleet Master account.");setLoad(false);return;}
    if(role==="driver"&&user.role!=="driver"){setErr("Not a Driver account.");setLoad(false);return;}
    const account=await store.get("inkfleet:account");
    setLoad(false);onLogin(user,account);
  };
  const isDriver=role==="driver";
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",fontFamily:"Montserrat,sans-serif"}}>
      <style>{FONT}</style>
      <div style={{background:isDriver?`linear-gradient(160deg,#0F2318,${T.black})`:`linear-gradient(160deg,${T.greenDeep},${T.charcoal})`,padding:"48px 24px 40px",transition:"background 0.4s"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:28}}><Logo size={36}/><div><div style={{fontSize:18,fontWeight:900,color:"#fff",letterSpacing:"0.1em"}}>{isDriver?"INKFLEET":"INKONZO"}</div><div style={{fontSize:8,color:"rgba(255,255,255,0.3)",letterSpacing:"0.16em",textTransform:"uppercase"}}>{isDriver?"Driver Portal":"Technologies"}</div></div></div>
        <h1 style={{fontSize:30,fontWeight:900,color:"#fff",lineHeight:1.2,marginBottom:12}}>
          {isDriver?<>Your trips,<br/>receipts &<br/><span style={{color:T.green}}>activity log.</span></>:<>Smart fleet<br/>control for<br/><span style={{color:T.green}}>modern Africa.</span></>}
        </h1>
        {isDriver&&<div style={{marginTop:16,display:"flex",flexDirection:"column",gap:8}}>
          {[["🚛","View vehicle & fuel level"],["📄","Upload fuel & toll receipts"],["🗺️","Track your active trip"],["📋","Driver activity log"]].map(([ic,tx])=>(
            <div key={tx} style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:16,width:26,textAlign:"center"}}>{ic}</span><span style={{fontSize:12,color:"rgba(255,255,255,0.5)"}}>{tx}</span></div>
          ))}
        </div>}
      </div>
      <div style={{flex:1,background:T.offWhite,borderRadius:"24px 24px 0 0",padding:24,overflowY:"auto",marginTop:-16}}>
        <div style={{display:"flex",background:"#fff",border:`1px solid ${T.border}`,borderRadius:16,padding:5,marginBottom:28,boxShadow:T.shadow}}>
          {[["fleetmaster","🏢","Fleet Master"],["driver","🚛","Driver"]].map(([r,ic,lbl])=>(
            <div key={r} onClick={()=>switchRole(r)} style={{flex:1,padding:"14px 8px",borderRadius:12,cursor:"pointer",textAlign:"center",background:role===r?T.green:"transparent",transition:"all 0.2s",boxShadow:role===r?T.shadowGreen:"none"}}>
              <div style={{fontSize:22,marginBottom:4}}>{ic}</div>
              <div style={{fontSize:12,fontWeight:800,color:role===r?"#fff":T.grey500}}>{lbl}</div>
            </div>
          ))}
        </div>
        <div style={{fontSize:18,fontWeight:900,color:T.text,marginBottom:4}}>{isDriver?"Driver Sign In":"Fleet Master Sign In"}</div>
        <div style={{fontSize:13,color:T.grey500,marginBottom:22}}>{isDriver?"Enter your credentials to access the driver portal":"Sign in to manage your fleet"}</div>
        <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="your@email.com"/>
        <Field label="Password" value={pass} onChange={setPass} type="password" placeholder="Your password"/>
        {err&&<div style={{fontSize:13,color:T.red,marginBottom:14,fontWeight:600,padding:"10px 14px",background:T.redLight,borderRadius:10}}>⚠ {err}</div>}
        <Btn variant="primary" onClick={submit} disabled={loading} style={{width:"100%",fontSize:15,padding:"15px",marginBottom:16,marginTop:4}}>{loading?"Signing in…":isDriver?"DRIVER SIGN IN →":"SIGN IN →"}</Btn>
        {isDriver
          ?<div style={{background:T.greenPale,border:`1px solid ${T.greenMid}`,borderRadius:12,padding:"12px 16px",fontSize:12,color:T.textSub,lineHeight:1.6}}><strong style={{color:T.green}}>ℹ Driver accounts</strong> are created by your Fleet Master. Contact them if you don't have login credentials.</div>
          :<div style={{textAlign:"center",fontSize:13,color:T.grey500}}>No account? <span onClick={onRegister} style={{color:T.green,fontWeight:700,cursor:"pointer"}}>Create one →</span></div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   DRIVER PORTAL — mobile bottom nav
══════════════════════════════════════════════════════════ */
function DriverPortal({user,account,onLogout}){
  const [tab,setTab]=useState("home");
  const [vehicles,setVehicles]=useState([]);
  const [trips,setTrips]=useState([]);
  const [receipts,setReceipts]=useState([]);
  const [uploadType,setUT]=useState("fuel");
  const [rForm,setRForm]=useState({date:"",amount:"",station:"",liters:"",description:"",fileName:""});
  const [success,setSuccess]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [toast,setToast]=useState(null);
  const fileRef=useRef();
  const showToast=msg=>{setToast(msg);setTimeout(()=>setToast(null),3000);};
  useEffect(()=>{(async()=>{setVehicles(await store.get("inkfleet:vehicles")||[]);setTrips(await store.get("inkfleet:trips")||[]);setReceipts(await store.get("inkfleet:receipts")||[]);setLoaded(true);})();},[]);
  const myVehicle=vehicles.find(v=>v.driverId===user.id);
  const myTrips=trips.filter(t=>t.driverId===user.id);
  const myReceipts=receipts.filter(r=>r.driverId===user.id);
  const activeTrip=myTrips.find(t=>t.status==="active");
  const rf=field=>val=>setRForm(p=>({...p,[field]:val}));
  const submitReceipt=async()=>{
    if(!rForm.date||!rForm.amount||!rForm.station||!rForm.fileName){showToast("Fill all required fields.");return;}
    const r={id:genId("RC"),driverId:user.id,driverName:user.name,vehicleId:myVehicle?.id||"",vehicleName:myVehicle?.name||"",type:uploadType,date:rForm.date,amount:parseFloat(rForm.amount)||0,station:rForm.station,liters:uploadType==="fuel"?parseFloat(rForm.liters)||0:0,description:rForm.description,status:"pending",fileName:rForm.fileName,submittedAt:nowISO()};
    const upd=[r,...receipts];setReceipts(upd);await store.set("inkfleet:receipts",upd);
    setSuccess(true);setRForm({date:"",amount:"",station:"",liters:"",description:"",fileName:""});
    setTimeout(()=>setSuccess(false),4000);
  };
  const navTabs=[{id:"home",icon:"⊞",label:"Home"},{id:"upload",icon:"↑",label:"Receipt"},{id:"receipts",icon:"≡",label:"Receipts"},{id:"trip",icon:"▶",label:"My Trip"}];
  if(!loaded) return(<div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:T.offWhite,flexDirection:"column",gap:12}}><style>{FONT}</style><Logo size={36}/><span style={{fontSize:13,color:T.textSub,fontWeight:600}}>Loading…</span></div>);
  return(
    <div style={{minHeight:"100vh",background:T.offWhite,fontFamily:"Montserrat,sans-serif",display:"flex",flexDirection:"column",paddingBottom:"calc(64px + env(safe-area-inset-bottom,0px))"}}>
      <style>{FONT}</style>
      {toast&&<Toast msg={toast} onClose={()=>setToast(null)}/>}
      <div style={{background:T.black,padding:"14px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,position:"sticky",top:0,zIndex:10}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:"50%",background:T.greenDeep,border:`2px solid ${T.green}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,color:T.green}}>{initials(user.name)}</div>
          <div><div style={{fontSize:14,fontWeight:800,color:"#fff"}}>{user.name}</div><div style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>Driver · {myVehicle?.name||"No vehicle"}</div></div>
        </div>
        <button onClick={onLogout} style={{background:"rgba(255,255,255,0.08)",border:"none",borderRadius:50,padding:"7px 14px",color:"rgba(255,255,255,0.5)",fontSize:12,fontWeight:600,cursor:"pointer"}}>Sign Out</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"16px 16px 0"}}>
        {tab==="home"&&(<div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{fontSize:18,fontWeight:900,color:T.text}}>Hi, {user.name.split(" ")[0]}! 👋</div>
          <Card style={{background:T.black,border:"none",borderRadius:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div><div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.35)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Assigned Vehicle</div>
                {myVehicle?<><div style={{fontSize:18,fontWeight:900,color:"#fff"}}>{myVehicle.name}</div><div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginTop:2}}>{myVehicle.plate} · {myVehicle.type}</div></>:<div style={{fontSize:14,color:"rgba(255,255,255,0.35)"}}>No vehicle assigned</div>}
              </div><span style={{fontSize:36}}>🚛</span>
            </div>
            {myVehicle&&<FuelBar v={myVehicle.fuelLevel||0}/>}
          </Card>
          {activeTrip&&<Card style={{borderLeft:`4px solid ${T.green}`,borderRadius:16}}>
            <SLabel>Active Trip</SLabel>
            <div style={{fontSize:15,fontWeight:800,marginBottom:8}}>{activeTrip.from} → {activeTrip.to}</div>
            <div style={{height:8,background:T.greenLight,borderRadius:4,overflow:"hidden",marginBottom:6}}><div style={{width:`${activeTrip.progress||0}%`,height:"100%",background:T.green,transition:"width 1s"}}/></div>
            <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:13,fontWeight:800,color:T.green}}>{activeTrip.progress||0}% complete</span><span style={{fontSize:12,color:T.textSub}}>ETA {activeTrip.eta||"—"}</span></div>
          </Card>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Card style={{textAlign:"center",padding:"18px 12px"}}><div style={{fontSize:28,fontWeight:900,color:T.blue}}>{myTrips.length}</div><div style={{fontSize:12,color:T.textSub,marginTop:4}}>Total Trips</div></Card>
            <Card style={{textAlign:"center",padding:"18px 12px"}}><div style={{fontSize:28,fontWeight:900,color:myReceipts.filter(r=>r.status==="pending").length>0?T.yellow:T.green}}>{myReceipts.length}</div><div style={{fontSize:12,color:T.textSub,marginTop:4}}>{myReceipts.filter(r=>r.status==="pending").length} Pending</div></Card>
          </div>
          {myTrips.slice(0,3).map(t=><Card key={t.id} style={{padding:"14px 16px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontSize:13,fontWeight:700}}>{t.from} → {t.to}</div><div style={{fontSize:11,color:T.textSub,marginTop:2}}>{t.cargo||"—"} · {fmtDate(t.startedAt)}</div></div><Badge status={t.status} map={ST}/></div></Card>)}
        </div>)}
        {tab==="upload"&&(<div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{fontSize:18,fontWeight:900,color:T.text}}>Upload Receipt</div>
          {success&&<Card style={{background:T.greenLight,border:`1px solid ${T.greenMid}`}}><div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:24}}>✅</span><div><div style={{fontSize:14,fontWeight:800,color:T.greenDark}}>Submitted!</div><div style={{fontSize:12,color:T.textSub}}>Pending fleet master review.</div></div></div></Card>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[["fuel","⛽","Fuel Receipt"],["toll","🛣️","Toll Receipt"]].map(([type,icon,lbl])=>(
              <div key={type} onClick={()=>setUT(type)} style={{padding:"18px 12px",borderRadius:16,border:`2px solid ${uploadType===type?T.green:T.border}`,background:uploadType===type?T.greenPale:"#fff",cursor:"pointer",textAlign:"center",boxShadow:uploadType===type?T.shadowGreen:"none"}}>
                <div style={{fontSize:30,marginBottom:8}}>{icon}</div>
                <div style={{fontSize:13,fontWeight:700,color:uploadType===type?T.green:T.grey500}}>{lbl}</div>
              </div>
            ))}
          </div>
          <Card>
            <div onClick={()=>fileRef.current?.click()} style={{border:`2px dashed ${rForm.fileName?T.green:T.grey200}`,borderRadius:14,padding:"24px 16px",textAlign:"center",cursor:"pointer",background:rForm.fileName?T.greenPale:"#F9FAFB",marginBottom:16}}>
              <input ref={fileRef} type="file" accept="image/*,.pdf" style={{display:"none"}} onChange={e=>{const fi=e.target.files[0];if(fi)setRForm(x=>({...x,fileName:fi.name}));}}/>
              {rForm.fileName?<><div style={{fontSize:28,marginBottom:6}}>✅</div><div style={{fontSize:13,fontWeight:700,color:T.green}}>{rForm.fileName}</div></>:<><div style={{fontSize:32,marginBottom:8}}>📄</div><div style={{fontSize:14,fontWeight:600,color:T.textSub}}>Tap to attach file</div><div style={{fontSize:11,color:T.textLight,marginTop:4}}>JPG, PNG or PDF</div></>}
            </div>
            <Field label="Date" value={rForm.date} onChange={rf("date")} type="date" required/>
            <Field label="Amount (ZMW)" value={rForm.amount} onChange={rf("amount")} type="number" placeholder="0.00" required/>
            <Field label="Station / Toll Name" value={rForm.station} onChange={rf("station")} required placeholder="e.g. Total — Cairo Rd"/>
            {uploadType==="fuel"&&<Field label="Litres" value={rForm.liters} onChange={rf("liters")} type="number" placeholder="0"/>}
            <Field label="Notes (optional)" value={rForm.description} onChange={rf("description")} placeholder="Any notes…"/>
            <Btn variant="primary" onClick={submitReceipt} style={{width:"100%",padding:"15px",fontSize:15}}>SUBMIT RECEIPT</Btn>
          </Card>
        </div>)}
        {tab==="receipts"&&(<div>
          <PageHeader title={`Receipts (${myReceipts.length})`}/>
          {myReceipts.length===0?<Empty icon="📄" title="No receipts yet" desc="Submit your first receipt above."/>
          :myReceipts.map(r=><Card key={r.id} style={{marginBottom:10,padding:"14px 16px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}><div><div style={{fontSize:14,fontWeight:800}}>{r.type==="fuel"?"⛽ Fuel":"🛣️ Toll"}</div><div style={{fontSize:12,color:T.textSub,marginTop:3}}>{r.station} · {r.date}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:16,fontWeight:900}}>K {r.amount?.toFixed(2)}</div><div style={{marginTop:4}}><Badge status={r.status} map={SR}/></div></div></div></Card>)}
        </div>)}
        {tab==="trip"&&(<div>
          <PageHeader title="My Trip"/>
          {activeTrip?<div style={{display:"flex",flexDirection:"column",gap:14}}>
            <Card style={{background:T.black,border:"none",borderRadius:20}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
                <div><div style={{fontSize:10,color:"rgba(255,255,255,0.35)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:4}}>Active Trip</div><div style={{fontSize:18,fontWeight:900,color:"#fff"}}>{activeTrip.from} → {activeTrip.to}</div></div>
                <Badge status="active" map={ST}/>
              </div>
              <div style={{height:10,background:"rgba(255,255,255,0.1)",borderRadius:5,overflow:"hidden",marginBottom:8}}><div style={{width:`${activeTrip.progress||0}%`,height:"100%",background:T.green,transition:"width 1s"}}/></div>
              <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:16,fontWeight:900,color:T.green}}>{activeTrip.progress||0}%</span><span style={{fontSize:12,color:"rgba(255,255,255,0.4)"}}>ETA {activeTrip.eta||"—"}</span></div>
            </Card>
            <Card><InfoRow label="Cargo" value={activeTrip.cargo||"—"}/><InfoRow label="Distance" value={activeTrip.distance?`${activeTrip.distance} km`:"—"}/><InfoRow label="Vehicle" value={activeTrip.vehicleName||"—"}/>{activeTrip.notes&&<InfoRow label="Notes" value={activeTrip.notes}/>}</Card>
          </div>:<Empty icon="🗺️" title="No active trip" desc="Your fleet master will assign a trip to you."/>}
        </div>)}
      </div>
      <div style={{position:"fixed",bottom:0,left:0,right:0,background:"#fff",borderTop:`1px solid ${T.border}`,display:"flex",zIndex:100,paddingBottom:"env(safe-area-inset-bottom,0px)"}}>
        {navTabs.map(n=><div key={n.id} onClick={()=>setTab(n.id)} style={{flex:1,padding:"10px 4px",textAlign:"center",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
          <span style={{fontSize:20}}>{n.icon}</span>
          <span style={{fontSize:10,fontWeight:tab===n.id?800:500,color:tab===n.id?T.green:T.grey500}}>{n.label}</span>
          {tab===n.id&&<div style={{width:20,height:3,borderRadius:2,background:T.green}}/>}
        </div>)}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   FM DASHBOARD
══════════════════════════════════════════════════════════ */
function FMDashboard({vehicles,trips,receipts,drivers,navTo}){
  const activeV=vehicles.filter(v=>v.status==="active").length;
  const inTrip=trips.filter(t=>t.status==="active").length;
  const pending=receipts.filter(r=>r.status==="pending").length;
  const spend=receipts.reduce((a,r)=>a+(r.amount||0),0);
  return(<div style={{display:"flex",flexDirection:"column",gap:14}}>
    <Card style={{background:T.green,border:"none",borderRadius:20,boxShadow:T.shadowGreen}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div><div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.6)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Active Vehicles</div><div style={{fontSize:36,fontWeight:900,color:"#fff",lineHeight:1}}>{activeV}<span style={{fontSize:18,opacity:0.6}}>/{vehicles.length}</span></div><div style={{fontSize:12,color:"rgba(255,255,255,0.6)",marginTop:6}}>{drivers.length} drivers · {inTrip} on route</div></div>
        <span style={{fontSize:40}}>🚛</span>
      </div>
    </Card>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
      {[{icon:"🗺️",val:inTrip,lbl:"Trips Active",col:T.blue},{icon:"📄",val:pending,lbl:"Pending Receipts",col:pending>0?T.yellow:T.green},{icon:"💰",val:`K ${spend.toFixed(0)}`,lbl:"Total Spend",col:T.text},{icon:"👤",val:drivers.filter(d=>d.status==="active").length,lbl:"Active Drivers",col:T.green}].map((k,i)=>(
        <Card key={i} style={{padding:"16px 14px"}}><div style={{fontSize:24,marginBottom:8}}>{k.icon}</div><div style={{fontSize:22,fontWeight:900,color:k.col}}>{k.val}</div><div style={{fontSize:11,fontWeight:600,color:T.textSub,marginTop:4}}>{k.lbl}</div></Card>
      ))}
    </div>
    {trips.filter(t=>t.status==="active").length>0&&<Card>
      <SLabel>Active Trips</SLabel>
      {trips.filter(t=>t.status==="active").map(t=><div key={t.id} style={{paddingBottom:14,marginBottom:14,borderBottom:`1px solid ${T.border}`}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:13,fontWeight:700}}>{t.from} → {t.to}</span><span style={{fontSize:10,fontWeight:700,color:T.green,background:T.greenLight,padding:"2px 8px",borderRadius:50}}>{t.progress||0}%</span></div>
        <div style={{fontSize:11,color:T.textSub,marginBottom:8}}>{t.vehicleName} · {t.driverName}</div>
        <div style={{height:5,background:T.greenLight,borderRadius:3,overflow:"hidden"}}><div style={{width:`${t.progress||0}%`,height:"100%",background:T.green,transition:"width 1s"}}/></div>
      </div>)}
    </Card>}
    {pending>0&&<Card style={{background:T.yellowLight,border:`1px solid ${T.yellow}44`,cursor:"pointer"}} onClick={()=>navTo("receipts")}>
      <div style={{display:"flex",alignItems:"center",gap:12}}><span style={{fontSize:28}}>⏳</span><div><div style={{fontSize:14,fontWeight:800,color:T.yellow}}>{pending} Receipt{pending>1?"s":""} Awaiting Review</div><div style={{fontSize:12,color:T.textSub}}>Tap to review →</div></div></div>
    </Card>}
    {vehicles.length>0&&<Card><SLabel>Fleet Fuel Levels</SLabel>{vehicles.map(v=><div key={v.id} style={{marginBottom:12}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:12,fontWeight:700}}>{v.name}</span><span style={{fontSize:11,color:T.textSub}}>{v.plate}</span></div><FuelBar v={v.fuelLevel||0}/></div>)}</Card>}
  </div>);
}

/* ══ FM VEHICLES ══ */
const BLANK_VEHICLE={name:"",plate:"",type:"Heavy Truck",make:"",year:new Date().getFullYear()+"",fuelLevel:"100",mileage:"0",insurance:"",nextService:"",driverId:"",status:"idle",color:"",notes:""};
function FMVehicles({vehicles,setVehicles,drivers,showToast}){
  const [sel,setSel]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [showEdit,setShowEdit]=useState(false);
  const [showDel,setShowDel]=useState(false);
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState(BLANK_VEHICLE);
  const saveNew=async()=>{if(!form.name||!form.plate){showToast("Name and plate required.","error");return;}setSaving(true);const v={id:genId("VH"),...form,fuelLevel:parseFloat(form.fuelLevel)||100,mileage:parseInt(form.mileage)||0,year:parseInt(form.year)||2024,createdAt:nowISO()};const upd=[...vehicles,v];setVehicles(upd);await store.set("inkfleet:vehicles",upd);setShowAdd(false);setForm(BLANK_VEHICLE);showToast(`"${v.name}" added.`);setSaving(false);};
  const saveEdit=async()=>{if(!form.name||!form.plate){showToast("Name and plate required.","error");return;}setSaving(true);const upd=vehicles.map(v=>v.id===sel.id?{...v,...form,fuelLevel:parseFloat(form.fuelLevel)||0,mileage:parseInt(form.mileage)||0,year:parseInt(form.year)||2024}:v);setVehicles(upd);await store.set("inkfleet:vehicles",upd);setSel(p=>({...p,...form}));setShowEdit(false);showToast("Vehicle updated.");setSaving(false);};
  const doDelete=async()=>{const upd=vehicles.filter(v=>v.id!==sel.id);setVehicles(upd);await store.set("inkfleet:vehicles",upd);setSel(null);setShowDel(false);showToast("Vehicle removed.");};
  const openEdit=()=>{setForm({name:sel.name,plate:sel.plate,type:sel.type||"Heavy Truck",make:sel.make||"",year:(sel.year||"")+"",fuelLevel:(sel.fuelLevel||"")+"",mileage:(sel.mileage||"")+"",insurance:sel.insurance||"",nextService:sel.nextService||"",driverId:sel.driverId||"",status:sel.status||"idle",color:sel.color||"",notes:sel.notes||""});setShowEdit(true);};
  if(sel) return(<div>
    {showEdit&&<Modal title="Edit Vehicle" onClose={()=>setShowEdit(false)}><VehicleForm form={form} setForm={setForm} drivers={drivers} onSave={saveEdit} onCancel={()=>setShowEdit(false)} saving={saving} label="Save Changes"/></Modal>}
    {showDel&&<Modal title="Delete Vehicle" onClose={()=>setShowDel(false)}><p style={{fontSize:14,color:T.textSub,marginBottom:24}}>Remove <strong>{sel.name}</strong>? This cannot be undone.</p><div style={{display:"flex",gap:10}}><Btn variant="secondary" onClick={()=>setShowDel(false)} style={{flex:1}}>Cancel</Btn><Btn variant="danger" onClick={doDelete} style={{flex:1}}>Delete</Btn></div></Modal>}
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
      <button onClick={()=>setSel(null)} style={{width:38,height:38,borderRadius:50,border:`1px solid ${T.border}`,background:"#fff",cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center"}}>←</button>
      <div style={{flex:1,fontSize:17,fontWeight:900,color:T.text}}>{sel.name}</div>
      <Badge status={sel.status} map={SV}/>
    </div>
    <Card style={{marginBottom:14}}><FuelBar v={sel.fuelLevel||0}/></Card>
    <Card style={{padding:0}}>
      <InfoRow label="Plate" value={sel.plate}/><InfoRow label="Type" value={sel.type}/><InfoRow label="Make" value={sel.make||"—"}/><InfoRow label="Year" value={sel.year||"—"}/><InfoRow label="Mileage" value={`${(sel.mileage||0).toLocaleString()} km`}/><InfoRow label="Color" value={sel.color||"—"}/><InfoRow label="Insurance" value={sel.insurance||"—"}/><InfoRow label="Next Service" value={sel.nextService||"—"}/><InfoRow label="Driver" value={drivers.find(d=>d.id===sel.driverId)?.name||"Unassigned"}/>
      {sel.notes&&<div style={{padding:"12px 16px",fontSize:13,color:T.textSub}}>{sel.notes}</div>}
    </Card>
    <div style={{display:"flex",gap:10,marginTop:14}}><Btn variant="secondary" onClick={openEdit} style={{flex:1}}>Edit</Btn><Btn variant="danger" onClick={()=>setShowDel(true)} style={{flex:1}}>Delete</Btn></div>
  </div>);
  return(<div>
    {showAdd&&<Modal title="Add Vehicle" onClose={()=>{setShowAdd(false);setForm(BLANK_VEHICLE);}}><VehicleForm form={form} setForm={setForm} drivers={drivers} onSave={saveNew} onCancel={()=>{setShowAdd(false);setForm(BLANK_VEHICLE);}} saving={saving} label="Add Vehicle"/></Modal>}
    <PageHeader title={`Vehicles (${vehicles.length})`} right={<Btn variant="primary" onClick={()=>{setForm(BLANK_VEHICLE);setShowAdd(true);}} style={{padding:"10px 18px",fontSize:13}}>+ Add</Btn>}/>
    {vehicles.length===0?<Empty icon="🚛" title="No vehicles yet" desc="Add your first vehicle to start tracking." action={<Btn variant="primary" onClick={()=>{setForm(BLANK_VEHICLE);setShowAdd(true);}}>Add Vehicle</Btn>}/>
    :vehicles.map(v=><div key={v.id} onClick={()=>setSel(v)} style={{background:"#fff",border:`1px solid ${T.border}`,borderRadius:16,padding:16,marginBottom:10,boxShadow:T.shadow,cursor:"pointer"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}><div style={{fontSize:15,fontWeight:800}}>{v.name}</div><Badge status={v.status} map={SV}/></div>
      <div style={{fontSize:12,color:T.textSub,marginBottom:10}}>{v.plate} · {v.type}</div>
      <FuelBar v={v.fuelLevel||0}/>
    </div>)}
  </div>);
}

/* ══ FM DRIVERS ══ */
const BLANK_DRIVER={name:"",email:"",phone:"",password:"",licenseNo:"",licenseExpiry:"",status:"active",notes:""};
function FMDrivers({drivers,setDrivers,vehicles,showToast}){
  const [sel,setSel]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [editDrv,setEditDrv]=useState(null);
  const [delDrv,setDelDrv]=useState(null);
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState(BLANK_DRIVER);
  const saveNew=async()=>{if(!form.name||!form.email){showToast("Name and email required.","error");return;}if(!form.password){showToast("Password required.","error");return;}setSaving(true);const users=await store.get("inkfleet:users")||[];if(users.find(u=>u.email===form.email.toLowerCase())){showToast("Email already in use.","error");setSaving(false);return;}const d={id:genId("DRV"),...form,email:form.email.toLowerCase(),role:"driver",avatar:initials(form.name),createdAt:nowISO()};setDrivers([...drivers,d]);await store.set("inkfleet:drivers",[...drivers,d]);await store.set("inkfleet:users",[...users,d]);setShowAdd(false);setForm(BLANK_DRIVER);showToast(`"${d.name}" added.`);setSaving(false);};
  const saveEdit=async()=>{if(!form.name||!form.email){showToast("Name and email required.","error");return;}setSaving(true);const users=await store.get("inkfleet:users")||[];const updD=drivers.map(d=>d.id===editDrv.id?{...d,...form,email:form.email.toLowerCase(),avatar:initials(form.name),password:form.password||d.password}:d);const updU=users.map(u=>u.id===editDrv.id?{...u,...form,email:form.email.toLowerCase(),avatar:initials(form.name),password:form.password||u.password}:u);setDrivers(updD);await store.set("inkfleet:drivers",updD);await store.set("inkfleet:users",updU);setEditDrv(null);setForm(BLANK_DRIVER);showToast("Driver updated.");setSaving(false);setSel(p=>({...p,...form}));};
  const doDelete=async()=>{const users=await store.get("inkfleet:users")||[];setDrivers(drivers.filter(d=>d.id!==delDrv.id));await store.set("inkfleet:drivers",drivers.filter(d=>d.id!==delDrv.id));await store.set("inkfleet:users",users.filter(u=>u.id!==delDrv.id));setDelDrv(null);setSel(null);showToast("Driver removed.");};
  const openEdit=d=>{setForm({name:d.name,email:d.email,phone:d.phone||"",password:"",licenseNo:d.licenseNo||"",licenseExpiry:d.licenseExpiry||"",status:d.status||"active",notes:d.notes||""});setEditDrv(d);};
  if(sel){const veh=vehicles.find(v=>v.driverId===sel.id);return(<div>
    {editDrv&&<Modal title="Edit Driver" onClose={()=>{setEditDrv(null);setForm(BLANK_DRIVER);}}><DriverForm form={form} setForm={setForm} isEdit onSave={saveEdit} onCancel={()=>{setEditDrv(null);setForm(BLANK_DRIVER);}} saving={saving}/></Modal>}
    {delDrv&&<Modal title="Remove Driver" onClose={()=>setDelDrv(null)}><p style={{fontSize:14,color:T.textSub,marginBottom:24}}>Remove <strong>{delDrv.name}</strong>? They will lose access.</p><div style={{display:"flex",gap:10}}><Btn variant="secondary" onClick={()=>setDelDrv(null)} style={{flex:1}}>Cancel</Btn><Btn variant="danger" onClick={doDelete} style={{flex:1}}>Remove</Btn></div></Modal>}
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
      <button onClick={()=>setSel(null)} style={{width:38,height:38,borderRadius:50,border:`1px solid ${T.border}`,background:"#fff",cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center"}}>←</button>
      <div style={{flex:1,fontSize:17,fontWeight:900}}>{sel.name}</div>
      <Badge status={sel.status||"active"} map={SU}/>
    </div>
    <Card style={{display:"flex",alignItems:"center",gap:16,marginBottom:14}}>
      <div style={{width:52,height:52,borderRadius:"50%",background:T.green,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:"#fff",flexShrink:0}}>{initials(sel.name)}</div>
      <div><div style={{fontSize:15,fontWeight:800}}>{sel.name}</div><div style={{fontSize:13,color:T.textSub}}>{sel.email}</div><div style={{fontSize:12,color:T.textLight,marginTop:2}}>{sel.phone||"No phone"}</div></div>
    </Card>
    <Card style={{padding:0}}><InfoRow label="License No." value={sel.licenseNo||"—"}/><InfoRow label="License Expiry" value={sel.licenseExpiry||"—"}/><InfoRow label="Assigned Vehicle" value={veh?.name||"Unassigned"}/>{sel.notes&&<div style={{padding:"12px 16px",fontSize:13,color:T.textSub}}>{sel.notes}</div>}</Card>
    <div style={{display:"flex",gap:10,marginTop:14}}><Btn variant="secondary" onClick={()=>openEdit(sel)} style={{flex:1}}>Edit</Btn><Btn variant="danger" onClick={()=>setDelDrv(sel)} style={{flex:1}}>Remove</Btn></div>
  </div>);}
  return(<div>
    {(showAdd||editDrv)&&<Modal title={editDrv?"Edit Driver":"Add Driver"} onClose={()=>{setShowAdd(false);setEditDrv(null);setForm(BLANK_DRIVER);}}><DriverForm form={form} setForm={setForm} isEdit={!!editDrv} onSave={editDrv?saveEdit:saveNew} onCancel={()=>{setShowAdd(false);setEditDrv(null);setForm(BLANK_DRIVER);}} saving={saving}/></Modal>}
    {delDrv&&<Modal title="Remove Driver" onClose={()=>setDelDrv(null)}><p style={{fontSize:14,color:T.textSub,marginBottom:24}}>Remove <strong>{delDrv.name}</strong>?</p><div style={{display:"flex",gap:10}}><Btn variant="secondary" onClick={()=>setDelDrv(null)} style={{flex:1}}>Cancel</Btn><Btn variant="danger" onClick={doDelete} style={{flex:1}}>Remove</Btn></div></Modal>}
    <PageHeader title={`Drivers (${drivers.length})`} right={<Btn variant="primary" onClick={()=>{setForm(BLANK_DRIVER);setShowAdd(true);}} style={{padding:"10px 18px",fontSize:13}}>+ Add</Btn>}/>
    {drivers.length===0?<Empty icon="👤" title="No drivers yet" desc="Add drivers — they'll get their own login." action={<Btn variant="primary" onClick={()=>{setForm(BLANK_DRIVER);setShowAdd(true);}}>Add Driver</Btn>}/>
    :drivers.map(d=>{const veh=vehicles.find(v=>v.driverId===d.id);return(<div key={d.id} onClick={()=>setSel(d)} style={{background:"#fff",border:`1px solid ${T.border}`,borderRadius:16,padding:16,marginBottom:10,boxShadow:T.shadow,cursor:"pointer",display:"flex",alignItems:"center",gap:14}}>
      <div style={{width:46,height:46,borderRadius:"50%",background:T.green,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:900,color:"#fff",flexShrink:0}}>{initials(d.name)}</div>
      <div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><div style={{fontSize:14,fontWeight:800}}>{d.name}</div><Badge status={d.status||"active"} map={SU}/></div><div style={{fontSize:12,color:T.textSub}}>{d.email}</div><div style={{fontSize:11,color:T.textLight,marginTop:2}}>{veh?`🚛 ${veh.name}`:"No vehicle"}</div></div>
      <div style={{fontSize:20,color:T.textLight}}>›</div>
    </div>);})}
  </div>);
}

/* ══ FM TRIPS ══ */
const BLANK_TRIP={from:"",to:"",vehicleId:"",driverId:"",cargo:"",distance:"",notes:"",eta:"",estimatedMinutes:"120"};
function FMTrips({trips,setTrips,vehicles,drivers,showToast}){
  const [filter,setFilter]=useState("all");
  const [showAdd,setShowAdd]=useState(false);
  const [viewTrip,setViewTrip]=useState(null);
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState(BLANK_TRIP);
  const shown=filter==="all"?trips:trips.filter(t=>t.status===filter);
  const dispatch=async()=>{if(!form.from||!form.to||!form.vehicleId||!form.driverId){showToast("Origin, destination, vehicle & driver required.","error");return;}setSaving(true);const veh=vehicles.find(v=>v.id===form.vehicleId),drv=drivers.find(d=>d.id===form.driverId);const t={id:genId("TR"),...form,vehicleName:veh?.name||"",driverName:drv?.name||"",estimatedMinutes:parseInt(form.estimatedMinutes)||120,status:"active",progress:0,startedAt:nowISO(),createdAt:nowISO()};const upd=[t,...trips];setTrips(upd);await store.set("inkfleet:trips",upd);const updV=vehicles.map(v=>v.id===form.vehicleId?{...v,status:"active"}:v);await store.set("inkfleet:vehicles",updV);setShowAdd(false);setForm(BLANK_TRIP);showToast(`Trip dispatched!`);setSaving(false);};
  const completeTrip=async t=>{const upd=trips.map(x=>x.id===t.id?{...x,status:"completed",progress:100,completedAt:nowISO()}:x);setTrips(upd);await store.set("inkfleet:trips",upd);const updV=vehicles.map(v=>v.id===t.vehicleId?{...v,status:"idle"}:v);await store.set("inkfleet:vehicles",updV);setViewTrip(null);showToast("Trip completed.");};
  const cancelTrip=async t=>{const upd=trips.map(x=>x.id===t.id?{...x,status:"cancelled"}:x);setTrips(upd);await store.set("inkfleet:trips",upd);setViewTrip(null);showToast("Trip cancelled.");};
  return(<div>
    {showAdd&&<Modal title="Dispatch Trip" onClose={()=>{setShowAdd(false);setForm(BLANK_TRIP);}}><TripForm form={form} setForm={setForm} vehicles={vehicles} drivers={drivers} onSave={dispatch} onCancel={()=>{setShowAdd(false);setForm(BLANK_TRIP);}} saving={saving}/></Modal>}
    {viewTrip&&<Modal title={viewTrip.id} onClose={()=>setViewTrip(null)}>
      <div style={{marginBottom:16}}><div style={{fontSize:18,fontWeight:900,marginBottom:6}}>{viewTrip.from} → {viewTrip.to}</div><Badge status={viewTrip.status} map={ST}/></div>
      {viewTrip.status==="active"&&<><div style={{height:10,background:T.greenLight,borderRadius:5,overflow:"hidden",marginBottom:6}}><div style={{width:`${viewTrip.progress||0}%`,height:"100%",background:T.green}}/></div><div style={{fontSize:14,fontWeight:800,color:T.green,marginBottom:16}}>{viewTrip.progress||0}% · ETA {viewTrip.eta||"—"}</div></>}
      <Card style={{padding:0,marginBottom:16}}><InfoRow label="Vehicle" value={viewTrip.vehicleName||"—"}/><InfoRow label="Driver" value={viewTrip.driverName||"—"}/><InfoRow label="Cargo" value={viewTrip.cargo||"—"}/><InfoRow label="Distance" value={viewTrip.distance?`${viewTrip.distance} km`:"—"}/><InfoRow label="ETA" value={viewTrip.eta||"—"}/><InfoRow label="Started" value={fmtDT(viewTrip.startedAt)}/></Card>
      {viewTrip.notes&&<Card style={{marginBottom:16,fontSize:13,color:T.textSub}}>{viewTrip.notes}</Card>}
      {viewTrip.status==="active"&&<div style={{display:"flex",gap:10}}><Btn variant="success" onClick={()=>completeTrip(viewTrip)} style={{flex:1}}>✓ Complete</Btn><Btn variant="danger" onClick={()=>cancelTrip(viewTrip)} style={{flex:1}}>✕ Cancel</Btn></div>}
    </Modal>}
    <PageHeader title="Trips" right={<Btn variant="primary" onClick={()=>{setForm(BLANK_TRIP);setShowAdd(true);}} style={{padding:"10px 18px",fontSize:13}}>🚀 Dispatch</Btn>}/>
    <div style={{display:"flex",gap:8,overflowX:"auto",marginBottom:16,paddingBottom:4}}>
      {["all","active","completed","cancelled"].map(s=><button key={s} onClick={()=>setFilter(s)} style={{padding:"8px 16px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",border:`1.5px solid ${filter===s?T.green:T.border}`,background:filter===s?T.green:"#fff",color:filter===s?"#fff":T.grey500,flexShrink:0}}>{s==="all"?"All":s[0].toUpperCase()+s.slice(1)}</button>)}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:16}}>
      {[["All",trips.length,T.text],["Active",trips.filter(t=>t.status==="active").length,T.green],["Done",trips.filter(t=>t.status==="completed").length,T.blue],["❌",trips.filter(t=>t.status==="cancelled").length,T.red]].map(([l,v,c])=><Card key={l} style={{padding:"12px 8px",textAlign:"center"}}><div style={{fontSize:20,fontWeight:900,color:c}}>{v}</div><div style={{fontSize:10,fontWeight:700,color:T.textSub,marginTop:3}}>{l}</div></Card>)}
    </div>
    {shown.length===0?<Empty icon="🗺️" title="No trips" desc="Dispatch your first trip." action={<Btn variant="primary" onClick={()=>{setForm(BLANK_TRIP);setShowAdd(true);}}>Dispatch</Btn>}/>
    :shown.map(t=><div key={t.id} onClick={()=>setViewTrip(t)} style={{background:"#fff",border:`1px solid ${T.border}`,borderRadius:16,padding:16,marginBottom:10,boxShadow:T.shadow,cursor:"pointer"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><div style={{fontSize:14,fontWeight:800}}>{t.from} → {t.to}</div><Badge status={t.status} map={ST}/></div>
      <div style={{fontSize:12,color:T.textSub,marginBottom:t.status==="active"?8:0}}>{t.vehicleName||"—"} · {t.driverName||"—"}{t.cargo?` · ${t.cargo}`:""}</div>
      {t.status==="active"&&<div style={{height:5,background:T.greenLight,borderRadius:3,overflow:"hidden"}}><div style={{width:`${t.progress||0}%`,height:"100%",background:T.green}}/></div>}
    </div>)}
  </div>);
}

/* ══ FM RECEIPTS ══ */
function FMReceipts({receipts,setReceipts,showToast}){
  const [filter,setFilter]=useState("pending");
  const shown=filter==="all"?receipts:receipts.filter(r=>r.status===filter);
  const pending=receipts.filter(r=>r.status==="pending").length;
  const update=async(id,status)=>{const upd=receipts.map(r=>r.id===id?{...r,status,reviewedAt:nowISO()}:r);setReceipts(upd);await store.set("inkfleet:receipts",upd);showToast(`Receipt ${status}.`);};
  return(<div>
    <PageHeader title="Receipts"/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
      {[["Total",receipts.length,"#fff",T.green,false],["Pending",pending,T.yellowLight,T.yellow,false],["Approved",receipts.filter(r=>r.status==="approved").length,T.blueLight,T.blue,false]].map(([l,v,bg,col])=><Card key={l} style={{padding:"14px 10px",textAlign:"center",background:l==="Total"?T.green:"#fff"}}><div style={{fontSize:22,fontWeight:900,color:l==="Total"?"#fff":col}}>{v}</div><div style={{fontSize:10,fontWeight:700,color:l==="Total"?"rgba(255,255,255,0.7)":T.textSub,marginTop:4}}>{l}</div></Card>)}
    </div>
    <div style={{display:"flex",gap:8,overflowX:"auto",marginBottom:16,paddingBottom:4}}>
      {["pending","approved","rejected","all"].map(s=><button key={s} onClick={()=>setFilter(s)} style={{padding:"8px 16px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",border:`1.5px solid ${filter===s?T.green:T.border}`,background:filter===s?T.green:"#fff",color:filter===s?"#fff":T.grey500,flexShrink:0}}>{s==="all"?"All":s[0].toUpperCase()+s.slice(1)}{s==="pending"&&pending>0?` (${pending})`:""}</button>)}
    </div>
    {shown.length===0?<Empty icon="📄" title="No receipts" desc="Driver receipts will appear here."/>
    :shown.map(r=><Card key={r.id} style={{marginBottom:10,padding:"14px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8,alignItems:"flex-start"}}>
        <div><div style={{fontSize:14,fontWeight:800}}>{r.type==="fuel"?"⛽ Fuel":"🛣️ Toll"}</div><div style={{fontSize:12,color:T.textSub,marginTop:2}}>{r.driverName} · {r.station}</div><div style={{fontSize:11,color:T.textLight,marginTop:1}}>{r.date}</div></div>
        <div style={{textAlign:"right"}}><div style={{fontSize:18,fontWeight:900}}>K {r.amount?.toFixed(2)}</div><div style={{marginTop:4}}><Badge status={r.status} map={SR}/></div></div>
      </div>
      {r.status==="pending"&&<div style={{display:"flex",gap:8,marginTop:8}}><Btn variant="success" onClick={()=>update(r.id,"approved")} style={{flex:1,padding:"10px"}}>✓ Approve</Btn><Btn variant="danger" onClick={()=>update(r.id,"rejected")} style={{flex:1,padding:"10px"}}>✕ Reject</Btn></div>}
    </Card>)}
  </div>);
}

/* ══ FM TYRES ══ */
const BLANK_TYRE={vehicleId:"",position:"Front Left",brand:"",serialNo:"",size:"",treadDepth:"",fitDate:"",mileageAtFit:"",condition:"Good",notes:""};
function FMTyres({vehicles,showToast}){
  const [tyres,setTyres]=useState([]);
  const [filterVeh,setFilterVeh]=useState("all");
  const [showAdd,setShowAdd]=useState(false);
  const [editTyre,setEditTyre]=useState(null);
  const [delTyre,setDelTyre]=useState(null);
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState(BLANK_TYRE);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{(async()=>{setTyres(await store.get("inkfleet:tyres")||[]);setLoaded(true);})();},[]);
  const saveNew=async()=>{if(!form.vehicleId||!form.brand){showToast("Vehicle and brand required.","error");return;}setSaving(true);const t={id:genId("TY"),...form,createdAt:nowISO()};const upd=[...tyres,t];setTyres(upd);await store.set("inkfleet:tyres",upd);setShowAdd(false);setForm(BLANK_TYRE);showToast("Tyre record added.");setSaving(false);};
  const saveEdit=async()=>{setSaving(true);const upd=tyres.map(t=>t.id===editTyre.id?{...t,...form}:t);setTyres(upd);await store.set("inkfleet:tyres",upd);setEditTyre(null);setForm(BLANK_TYRE);showToast("Tyre updated.");setSaving(false);};
  const doDelete=async()=>{const upd=tyres.filter(t=>t.id!==delTyre.id);setTyres(upd);await store.set("inkfleet:tyres",upd);setDelTyre(null);showToast("Tyre removed.");};
  const shown=filterVeh==="all"?tyres:tyres.filter(t=>t.vehicleId===filterVeh);
  const warnCount=tyres.filter(t=>t.condition==="Worn"||t.condition==="Replace").length;
  if(!loaded) return<div style={{textAlign:"center",padding:40,color:T.textSub}}>Loading…</div>;
  return(<div>
    {(showAdd||editTyre)&&<Modal title={editTyre?"Edit Tyre":"Add Tyre"} onClose={()=>{setShowAdd(false);setEditTyre(null);setForm(BLANK_TYRE);}}><TyreForm form={form} setForm={setForm} vehicles={vehicles} onSave={editTyre?saveEdit:saveNew} onCancel={()=>{setShowAdd(false);setEditTyre(null);setForm(BLANK_TYRE);}} saving={saving} label={editTyre?"Save Changes":"Add Tyre"}/></Modal>}
    {delTyre&&<Modal title="Remove Tyre" onClose={()=>setDelTyre(null)}><p style={{fontSize:14,color:T.textSub,marginBottom:24}}>Remove this tyre record?</p><div style={{display:"flex",gap:10}}><Btn variant="secondary" onClick={()=>setDelTyre(null)} style={{flex:1}}>Cancel</Btn><Btn variant="danger" onClick={doDelete} style={{flex:1}}>Remove</Btn></div></Modal>}
    <PageHeader title="Tyre Management" right={<Btn variant="primary" onClick={()=>{setForm(BLANK_TYRE);setShowAdd(true);}} style={{padding:"10px 18px",fontSize:13}}>+ Add</Btn>}/>
    {warnCount>0&&<Card style={{background:T.redLight,border:`1px solid ${T.red}44`,marginBottom:14}}><div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:22}}>⚠️</span><div><div style={{fontSize:14,fontWeight:800,color:T.red}}>{warnCount} Tyre{warnCount>1?"s":""} Need Attention</div><div style={{fontSize:12,color:T.textSub}}>Worn or needs replacement</div></div></div></Card>}
    {vehicles.length>0&&<div style={{display:"flex",gap:8,overflowX:"auto",marginBottom:14,paddingBottom:4}}>
      <button onClick={()=>setFilterVeh("all")} style={{padding:"8px 16px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,cursor:"pointer",border:`1.5px solid ${filterVeh==="all"?T.green:T.border}`,background:filterVeh==="all"?T.green:"#fff",color:filterVeh==="all"?"#fff":T.grey500,flexShrink:0}}>All</button>
      {vehicles.map(v=><button key={v.id} onClick={()=>setFilterVeh(v.id)} style={{padding:"8px 16px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",border:`1.5px solid ${filterVeh===v.id?T.green:T.border}`,background:filterVeh===v.id?T.green:"#fff",color:filterVeh===v.id?"#fff":T.grey500,flexShrink:0}}>{v.name}</button>)}
    </div>}
    {shown.length===0?<Empty icon="⚫" title="No tyre records" desc="Start logging tyre data." action={<Btn variant="primary" onClick={()=>{setForm(BLANK_TYRE);setShowAdd(true);}}>Add Tyre</Btn>}/>
    :shown.map(t=>{const veh=vehicles.find(v=>v.id===t.vehicleId);const cond=SC[t.condition]||{color:T.green,bg:T.greenLight};return(<Card key={t.id} style={{marginBottom:10,padding:"14px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
        <div><div style={{fontSize:14,fontWeight:800}}>{t.position}</div><div style={{fontSize:12,color:T.textSub,marginTop:2}}>{veh?.name||"—"} · {veh?.plate||""}</div></div>
        <span style={{padding:"4px 12px",borderRadius:50,fontSize:11,fontWeight:700,background:cond.bg,color:cond.color}}>{t.condition}</span>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4px 16px",marginBottom:10}}>
        {[["Brand",t.brand||"—"],["Size",t.size||"—"],["Tread",t.treadDepth?`${t.treadDepth}mm`:"—"],["Fitted",t.fitDate||"—"]].map(([l,v])=><div key={l}><span style={{fontSize:10,color:T.textLight,fontWeight:700}}>{l}: </span><span style={{fontSize:11,fontWeight:600,color:T.text}}>{v}</span></div>)}
      </div>
      <div style={{display:"flex",gap:8}}><Btn variant="ghost" onClick={()=>{setForm({...t});setEditTyre(t);}} style={{flex:1,padding:"8px"}}>Edit</Btn><Btn variant="danger" onClick={()=>setDelTyre(t)} style={{flex:1,padding:"8px"}}>Remove</Btn></div>
    </Card>);})}
  </div>);
}

/* ══ FM DRIVER LOG ══ */
const BLANK_LOG={driverId:"",vehicleId:"",type:"Sign In",description:"",location:"",mileage:"",datetime:""};
function FMDriverLog({drivers,vehicles,showToast}){
  const [logs,setLogs]=useState([]);
  const [filterDriver,setFilterDriver]=useState("all");
  const [filterType,setFilterType]=useState("all");
  const [showAdd,setShowAdd]=useState(false);
  const [delLog,setDelLog]=useState(null);
  const [saving,setSaving]=useState(false);
  const [form,setForm]=useState(BLANK_LOG);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{(async()=>{setLogs(await store.get("inkfleet:driverlogs")||[]);setLoaded(true);})();},[]);
  const saveNew=async()=>{if(!form.driverId||!form.type){showToast("Driver and event type required.","error");return;}setSaving(true);const l={id:genId("LOG"),...form,createdAt:nowISO()};const upd=[l,...logs];setLogs(upd);await store.set("inkfleet:driverlogs",upd);setShowAdd(false);setForm(BLANK_LOG);showToast("Log entry added.");setSaving(false);};
  const doDelete=async()=>{const upd=logs.filter(l=>l.id!==delLog.id);setLogs(upd);await store.set("inkfleet:driverlogs",upd);setDelLog(null);showToast("Entry removed.");};
  let shown=logs;
  if(filterDriver!=="all") shown=shown.filter(l=>l.driverId===filterDriver);
  if(filterType!=="all") shown=shown.filter(l=>l.type===filterType);
  if(!loaded) return<div style={{textAlign:"center",padding:40,color:T.textSub}}>Loading…</div>;
  return(<div>
    {showAdd&&<Modal title="Add Log Entry" onClose={()=>{setShowAdd(false);setForm(BLANK_LOG);}}><DriverLogForm form={form} setForm={setForm} drivers={drivers} vehicles={vehicles} onSave={saveNew} onCancel={()=>{setShowAdd(false);setForm(BLANK_LOG);}} saving={saving} label="Add Entry"/></Modal>}
    {delLog&&<Modal title="Remove Entry" onClose={()=>setDelLog(null)}><p style={{fontSize:14,color:T.textSub,marginBottom:24}}>Remove this <strong>{delLog.type}</strong> log entry?</p><div style={{display:"flex",gap:10}}><Btn variant="secondary" onClick={()=>setDelLog(null)} style={{flex:1}}>Cancel</Btn><Btn variant="danger" onClick={doDelete} style={{flex:1}}>Remove</Btn></div></Modal>}
    <PageHeader title="Driver Log" right={<Btn variant="primary" onClick={()=>{setForm(BLANK_LOG);setShowAdd(true);}} style={{padding:"10px 18px",fontSize:13}}>+ Add</Btn>}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
      {[["Total",logs.length,T.green],["Today",logs.filter(l=>new Date(l.datetime||l.createdAt).toDateString()===new Date().toDateString()).length,T.blue],["Incidents",logs.filter(l=>l.type==="Incident").length,T.red]].map(([l,v,c])=><Card key={l} style={{padding:"12px 10px",textAlign:"center"}}><div style={{fontSize:20,fontWeight:900,color:c}}>{v}</div><div style={{fontSize:10,fontWeight:700,color:T.textSub,marginTop:3}}>{l}</div></Card>)}
    </div>
    <div style={{display:"flex",gap:8,overflowX:"auto",marginBottom:12,paddingBottom:4}}>
      <select value={filterDriver} onChange={e=>setFilterDriver(e.target.value)} style={{padding:"8px 14px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,border:`1.5px solid ${T.border}`,background:"#fff",color:T.text,outline:"none",flexShrink:0}}>
        <option value="all">All Drivers</option>{drivers.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{padding:"8px 14px",borderRadius:50,fontFamily:"Montserrat,sans-serif",fontSize:12,fontWeight:700,border:`1.5px solid ${T.border}`,background:"#fff",color:T.text,outline:"none",flexShrink:0}}>
        <option value="all">All Events</option>{LOG_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    {shown.length===0?<Empty icon="📋" title="No log entries" desc="Record driver sign-ins, inspections, and incidents."/>
    :shown.map(entry=>{const c=LOG_COLORS[entry.type]||{color:T.grey500,bg:T.grey100};const drvName=drivers.find(d=>d.id===entry.driverId)?.name||"—";const vehName=vehicles.find(v=>v.id===entry.vehicleId)?.name||"";return(<Card key={entry.id} style={{marginBottom:10,padding:"14px 16px",borderLeft:`3px solid ${c.color}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
        <div><span style={{fontSize:10,fontWeight:800,padding:"2px 10px",borderRadius:50,background:c.bg,color:c.color}}>{entry.type}</span><div style={{fontSize:14,fontWeight:700,marginTop:6}}>{drvName}{vehName&&<span style={{fontWeight:400,color:T.textSub}}> · {vehName}</span>}</div></div>
        <button onClick={()=>setDelLog(entry)} style={{background:"transparent",border:"none",cursor:"pointer",fontSize:14,color:T.grey500,padding:4}}>✕</button>
      </div>
      {entry.description&&<div style={{fontSize:13,color:T.textSub,marginBottom:6,lineHeight:1.5}}>{entry.description}</div>}
      <div style={{display:"flex",flexWrap:"wrap",gap:"4px 12px"}}>
        <span style={{fontSize:11,color:T.textLight}}>🕐 {fmtDT(entry.datetime||entry.createdAt)}</span>
        {entry.location&&<span style={{fontSize:11,color:T.textLight}}>📍 {entry.location}</span>}
        {entry.mileage&&<span style={{fontSize:11,color:T.textLight}}>📏 {entry.mileage} km</span>}
      </div>
    </Card>);})}
  </div>);
}

/* ══ FM GPS ══ */
function FMGPS({vehicles,trips,drivers}){
  const [sel,setSel]=useState(null);
  const [liveVehs,setLiveVehs]=useState([]);
  useEffect(()=>{setLiveVehs(vehicles.map((v,i)=>({...v,lat:v.lat||(38.5+i*0.8+Math.random()*0.5),lng:v.lng||(-87+i*0.6+Math.random()*0.5)})));},[vehicles]);
  useEffect(()=>{if(!liveVehs.some(v=>v.status==="active"))return;const iv=setInterval(()=>setLiveVehs(prev=>prev.map(v=>v.status!=="active"?v:{...v,lat:v.lat+(Math.random()-0.5)*0.012,lng:v.lng+(Math.random()-0.5)*0.012})),3000);return()=>clearInterval(iv);},[liveVehs]);
  const W=320,H=200;
  const bounds={minLat:36,maxLat:45,minLng:-91,maxLng:-78};
  const toX=lng=>Math.max(8,Math.min(W+8,((lng-bounds.minLng)/(bounds.maxLng-bounds.minLng))*W+8));
  const toY=lat=>Math.max(8,Math.min(H+8,((bounds.maxLat-lat)/(bounds.maxLat-bounds.minLat))*H+8));
  return(<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
      <div style={{fontSize:20,fontWeight:900,color:T.text}}>GPS Tracking</div>
      <div style={{display:"flex",alignItems:"center",gap:6,background:T.greenLight,border:`1px solid ${T.greenMid}`,borderRadius:50,padding:"5px 12px"}}><div style={{width:6,height:6,borderRadius:"50%",background:T.green}}/><span style={{fontSize:10,fontWeight:700,color:T.green}}>Live</span></div>
    </div>
    {vehicles.length===0?<Empty icon="📍" title="No vehicles to track" desc="Add vehicles to see them on the map."/>:<>
      <div style={{background:"#EEF7F1",borderRadius:16,overflow:"hidden",border:`1px solid ${T.border}`,marginBottom:14}}>
        <svg width="100%" viewBox={`0 0 ${W+16} ${H+16}`} style={{display:"block"}}>
          {Array.from({length:9}).map((_,i)=><line key={`v${i}`} x1={i*40} y1={0} x2={i*40} y2={H+16} stroke="#C5DFC9" strokeWidth="0.8"/>)}
          {Array.from({length:6}).map((_,i)=><line key={`h${i}`} x1={0} y1={i*40} x2={W+16} y2={i*40} stroke="#C5DFC9" strokeWidth="0.8"/>)}
          {liveVehs.map(v=>{const x=toX(v.lng),y=toY(v.lat),isSel=sel?.id===v.id,cfg=SV[v.status]||SV.idle;return<g key={v.id} style={{cursor:"pointer"}} onClick={()=>setSel(isSel?null:v)}>
            {isSel&&<circle cx={x} cy={y} r={14} fill={cfg.color} opacity="0.15"/>}
            <circle cx={x} cy={y} r={isSel?10:7} fill={cfg.color} stroke="#fff" strokeWidth="2"/>
            <text x={x} y={y+3.5} textAnchor="middle" fill="#fff" fontSize="6" fontFamily="Montserrat" fontWeight="900">▶</text>
            <rect x={x-18} y={y-19} width={36} height={11} rx="3" fill={isSel?cfg.color:"rgba(255,255,255,0.95)"} stroke={cfg.color} strokeWidth="0.8"/>
            <text x={x} y={y-10} textAnchor="middle" fill={isSel?"#fff":cfg.color} fontSize="5.5" fontFamily="Montserrat" fontWeight="700">{(v.name||v.plate||"").slice(0,9)}</text>
          </g>;})}
        </svg>
      </div>
      {sel&&<Card style={{marginBottom:14,borderLeft:`3px solid ${T.green}`}}>
        <div style={{fontSize:15,fontWeight:800,marginBottom:6}}>{sel.name||sel.plate}</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",marginBottom:6}}>
          {[["Plate",sel.plate],["Driver",drivers.find(d=>d.id===sel.driverId)?.name||"Unassigned"],["Fuel",`${sel.fuelLevel||0}%`]].map(([l,v])=><div key={l}><span style={{fontSize:10,color:T.textLight,fontWeight:700}}>{l}: </span><span style={{fontSize:11,fontWeight:700}}>{v}</span></div>)}
        </div>
        <div style={{fontSize:10,color:T.textLight}}>📍 {sel.lat?.toFixed(4)}°, {sel.lng?.toFixed(4)}°</div>
      </Card>}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {liveVehs.map(v=>{const trip=trips.find(t=>t.vehicleId===v.id&&t.status==="active");return(<div key={v.id} onClick={()=>setSel(sel?.id===v.id?null:v)} style={{background:"#fff",border:`1.5px solid ${sel?.id===v.id?T.green:T.border}`,borderRadius:14,padding:"12px 14px",cursor:"pointer",boxShadow:sel?.id===v.id?T.shadowGreen:T.shadow}}>
          <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:13,fontWeight:700}}>{v.name||v.plate}</span><Badge status={v.status} map={SV}/></div>
          {trip&&<div style={{fontSize:11,color:T.green,fontWeight:600,marginTop:3}}>→ {trip.to} ({trip.progress||0}%)</div>}
          <div style={{fontSize:10,color:T.textLight,marginTop:2}}>{v.lat?.toFixed(4)}°, {v.lng?.toFixed(4)}°</div>
        </div>);})}
      </div>
    </>}
  </div>);
}

/* ══════════════════════════════════════════════════════════
   FLEET MASTER APP — bottom nav with "More" drawer
══════════════════════════════════════════════════════════ */
const NAV_ITEMS=[{id:"dashboard",icon:"⊞",label:"Home"},{id:"vehicles",icon:"🚛",label:"Vehicles"},{id:"drivers",icon:"👤",label:"Drivers"},{id:"trips",icon:"🗺️",label:"Trips"},{id:"more",icon:"⋯",label:"More"}];
const MORE_ITEMS=[{id:"receipts",icon:"📄",label:"Receipts"},{id:"tyres",icon:"⚫",label:"Tyres"},{id:"driverlog",icon:"📋",label:"Driver Log"},{id:"gps",icon:"📍",label:"GPS"}];

function FleetMasterApp({user,account,onLogout}){
  const [mod,setMod]=useState("dashboard");
  const [showMore,setShowMore]=useState(false);
  const [vehicles,setVehicles]=useState([]);
  const [drivers,setDrivers]=useState([]);
  const [trips,setTrips]=useState([]);
  const [receipts,setReceipts]=useState([]);
  const [loaded,setLoaded]=useState(false);
  const [toast,setToast]=useState(null);
  const showToast=useCallback((msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3500);},[]);
  useEffect(()=>{(async()=>{setVehicles(await store.get("inkfleet:vehicles")||[]);setDrivers(await store.get("inkfleet:drivers")||[]);setTrips(await store.get("inkfleet:trips")||[]);setReceipts(await store.get("inkfleet:receipts")||[]);setLoaded(true);})();},[]);
  useTripMonitor(trips,setTrips,showToast);
  const pending=receipts.filter(r=>r.status==="pending").length;
  const navTo=id=>{setMod(id);setShowMore(false);};
  const activeNav=MORE_ITEMS.find(m=>m.id===mod)?"more":mod;
  const currentLabel=[...NAV_ITEMS,...MORE_ITEMS].find(n=>n.id===mod)?.label||"";
  if(!loaded) return(<div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:T.offWhite,flexDirection:"column",gap:14}}><style>{FONT}</style><Logo size={44}/><div style={{fontSize:13,color:T.textSub,fontWeight:600}}>Loading your fleet…</div></div>);
  return(
    <div style={{minHeight:"100vh",background:T.offWhite,fontFamily:"Montserrat,sans-serif",display:"flex",flexDirection:"column",paddingBottom:"calc(64px + env(safe-area-inset-bottom,0px))"}}>
      <style>{FONT}</style>
      {toast&&<Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {/* TOP BAR */}
      <div style={{background:T.black,padding:"14px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:10,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}><Logo size={30}/><div><div style={{fontSize:15,fontWeight:900,color:"#fff",letterSpacing:"0.08em"}}>INKFLEET</div><div style={{fontSize:9,color:"rgba(255,255,255,0.3)",letterSpacing:"0.1em",textTransform:"uppercase"}}>{account?.company?.name||"Fleet Master"}</div></div></div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {pending>0&&<div onClick={()=>navTo("receipts")} style={{background:T.yellow,borderRadius:50,minWidth:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:T.black,cursor:"pointer",padding:"0 6px"}}>{pending}</div>}
          <div style={{width:36,height:36,borderRadius:"50%",background:T.greenDeep,border:`2px solid ${T.green}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,color:T.green}}>{initials(user.name)}</div>
        </div>
      </div>
      {/* PAGE TITLE */}
      <div style={{padding:"14px 16px 8px",background:T.offWhite,flexShrink:0}}>
        <div style={{fontSize:22,fontWeight:900,color:T.text}}>{currentLabel}</div>
      </div>
      {/* CONTENT */}
      <div style={{flex:1,overflowY:"auto",padding:"0 16px 16px"}}>
        {mod==="dashboard"&&<FMDashboard vehicles={vehicles} trips={trips} receipts={receipts} drivers={drivers} navTo={navTo}/>}
        {mod==="vehicles" &&<FMVehicles  vehicles={vehicles} setVehicles={setVehicles} drivers={drivers} showToast={showToast}/>}
        {mod==="drivers"  &&<FMDrivers   drivers={drivers} setDrivers={setDrivers} vehicles={vehicles} showToast={showToast}/>}
        {mod==="trips"    &&<FMTrips     trips={trips} setTrips={setTrips} vehicles={vehicles} drivers={drivers} showToast={showToast}/>}
        {mod==="receipts" &&<FMReceipts  receipts={receipts} setReceipts={setReceipts} showToast={showToast}/>}
        {mod==="tyres"    &&<FMTyres     vehicles={vehicles} showToast={showToast}/>}
        {mod==="driverlog"&&<FMDriverLog drivers={drivers} vehicles={vehicles} showToast={showToast}/>}
        {mod==="gps"      &&<FMGPS       vehicles={vehicles} trips={trips} drivers={drivers}/>}
      </div>
      {/* MORE DRAWER */}
      {showMore&&<div style={{position:"fixed",inset:0,zIndex:200}} onClick={()=>setShowMore(false)}>
        <div style={{position:"absolute",bottom:"calc(64px + env(safe-area-inset-bottom,0px))",left:0,right:0,background:"#fff",borderTop:`1px solid ${T.border}`,padding:"8px 16px 16px",boxShadow:"0 -8px 32px rgba(0,0,0,0.12)"}} onClick={e=>e.stopPropagation()}>
          <div style={{width:36,height:4,borderRadius:2,background:T.grey200,margin:"8px auto 16px"}}/>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {MORE_ITEMS.map(m=><div key={m.id} onClick={()=>navTo(m.id)} style={{padding:"14px 8px",borderRadius:14,textAlign:"center",cursor:"pointer",background:mod===m.id?T.greenPale:T.grey100,border:`1px solid ${mod===m.id?T.greenMid:T.border}`,position:"relative"}}>
              <div style={{fontSize:24,marginBottom:5}}>{m.icon}</div>
              <div style={{fontSize:11,fontWeight:700,color:mod===m.id?T.green:T.text}}>{m.label}</div>
              {m.id==="receipts"&&pending>0&&<div style={{position:"absolute",top:6,right:6,width:16,height:16,borderRadius:"50%",background:T.yellow,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:T.black}}>{pending}</div>}
            </div>)}
          </div>
          <div style={{marginTop:12,borderTop:`1px solid ${T.border}`,paddingTop:12}}>
            <button onClick={onLogout} style={{width:"100%",padding:"12px",borderRadius:50,border:`1px solid ${T.border}`,background:"transparent",color:T.red,fontSize:13,fontWeight:700,cursor:"pointer"}}>Sign Out</button>
          </div>
        </div>
      </div>}
      {/* BOTTOM NAV */}
      <div style={{position:"fixed",bottom:0,left:0,right:0,background:"#fff",borderTop:`1px solid ${T.border}`,display:"flex",zIndex:100,paddingBottom:"env(safe-area-inset-bottom,0px)"}}>
        {NAV_ITEMS.map(n=><div key={n.id} onClick={()=>n.id==="more"?setShowMore(p=>!p):navTo(n.id)} style={{flex:1,padding:"10px 4px",textAlign:"center",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,position:"relative"}}>
          <span style={{fontSize:20}}>{n.icon}</span>
          <span style={{fontSize:10,fontWeight:activeNav===n.id?800:500,color:activeNav===n.id?T.green:T.grey500}}>{n.label}</span>
          {n.id==="more"&&pending>0&&<div style={{position:"absolute",top:6,right:"calc(50% - 18px)",width:14,height:14,borderRadius:"50%",background:T.yellow,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:900,color:T.black}}>{pending}</div>}
          {activeNav===n.id&&<div style={{width:20,height:3,borderRadius:2,background:T.green}}/>}
        </div>)}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
export default function App(){
  const [screen,setScreen]=useState("loading");
  const [user,setUser]=useState(null);
  const [account,setAccount]=useState(null);
  useEffect(()=>{(async()=>{const acc=await store.get("inkfleet:account");setAccount(acc);setScreen(acc?"login":"register");})();},[]);
  const handleLogin    =(u,acc)=>{setUser(u);setAccount(acc);setScreen("app");};
  const handleRegister =(u,acc)=>{setUser(u);setAccount(acc);setScreen("app");};
  const handleLogout   =()=>{setUser(null);setScreen("login");};
  if(screen==="loading") return(<div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:T.black,flexDirection:"column",gap:16,fontFamily:"Montserrat,sans-serif"}}><style>{FONT}</style><Logo size={52}/><div style={{fontSize:22,fontWeight:900,color:"#fff",letterSpacing:"0.12em"}}>INKFLEET</div><div style={{fontSize:12,color:"rgba(255,255,255,0.3)",letterSpacing:"0.1em"}}>Initialising…</div></div>);
  if(screen==="register") return<RegisterScreen onDone={handleRegister}/>;
  if(screen==="login")    return<LoginScreen onLogin={handleLogin} onRegister={()=>setScreen("register")}/>;
  if(screen==="app"&&user){
    if(user.role==="driver") return<DriverPortal user={user} account={account} onLogout={handleLogout}/>;
    return<FleetMasterApp user={user} account={account} onLogout={handleLogout}/>;
  }
  return null;
}
