
import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, LineChart, Line, ReferenceLine } from "recharts";

const C = {
  bg:"#020D18", surface:"#071728", surface2:"#0B2035", surface3:"#0F2A45",
  border:"#163554", borderBright:"#1E4A70",
  accent:"#00C8E8", accentDim:"#0090A8",
  green:"#00E098", greenDim:"#007A50",
  amber:"#FFB020", amberDim:"#7A4A00",
  red:"#FF4B4B", redDim:"#5A0000",
  purple:"#A78BFA", purpleDim:"#3A2A6A",
  text:"#CBE4FF", muted:"#4E7A9A", white:"#FFFFFF",
};

const STAGES = [
  { id:0, name:"Fish Farm / Hatchery",  short:"Farm",     color:"#00C8E8", emoji:"🐟" },
  { id:1, name:"Processing Plant",       short:"Process",  color:"#00B4CC", emoji:"🏭" },
  { id:2, name:"Cold Chain Logistics",   short:"Logistics",color:"#0090A8", emoji:"🚚" },
  { id:3, name:"Wholesaler / Market",    short:"Wholesale",color:"#007A8C", emoji:"🏢" },
  { id:4, name:"Retailer",               short:"Retail",   color:"#006070", emoji:"🛒" },
  { id:5, name:"Consumer",               short:"Consumer", color:"#00E098", emoji:"👤" },
];

const STAGE_FORMS = {
  0:[
    {key:"species",   label:"Species",            type:"select",opts:["Atlantic Salmon","Tiger Prawn","Nile Tilapia","Rainbow Trout","Sea Bass","Catfish","Whiteleg Shrimp"]},
    {key:"origin",    label:"Farm Location",       type:"text",  ph:"e.g. Vestfjorden, Norway"},
    {key:"weight",    label:"Harvest Weight (kg)", type:"number",ph:"2840"},
    {key:"waterPh",   label:"Water pH",            type:"number",ph:"7.2"},
    {key:"waterO2",   label:"O₂ level (mg/L)",     type:"number",ph:"9.8"},
    {key:"waterTemp", label:"Water Temp (°C)",      type:"number",ph:"12"},
    {key:"feedType",  label:"Feed Type",            type:"select",opts:["Organic non-GMO","Certified sustainable","Conventional","Insect protein"]},
    {key:"antibiotics",label:"Antibiotics used",   type:"select",opts:["None","Listed below","Undisclosed"]},
    {key:"certId",    label:"Certification ID",     type:"text",  ph:"e.g. ASC-C-02714"},
  ],
  1:[
    {key:"plantId",   label:"Plant ID",            type:"text",  ph:"PROC-NO-0055"},
    {key:"inputKg",   label:"Input Weight (kg)",    type:"number",ph:"2840"},
    {key:"outputKg",  label:"Output Weight (kg)",   type:"number",ph:"1950"},
    {key:"coldTemp",  label:"Processing Temp (°C)", type:"number",ph:"2"},
    {key:"cutType",   label:"Cut / Product Type",   type:"select",opts:["Whole","Fillet skin-on","Fillet skinless","Gutted","Smoked","Frozen","Canned"]},
    {key:"brcGrade",  label:"BRC/Food Safety Grade",type:"select",opts:["AA","A","B","Pending audit"]},
    {key:"packaging", label:"Packaging",            type:"select",opts:["Vacuum sealed recyclable","Modified atmosphere","Ice packed","Frozen bulk"]},
  ],
  2:[
    {key:"carrier",   label:"Carrier / Vessel",     type:"text",  ph:"Nordic Cold Freight #NCF-28"},
    {key:"departure", label:"Departure Location",   type:"text",  ph:"Bergen, Norway"},
    {key:"arrivalLoc",label:"Destination",          type:"text",  ph:"Rotterdam, Netherlands"},
    {key:"avgTemp",   label:"Avg. Hold Temp (°C)",  type:"number",ph:"1.8"},
    {key:"gpsStops",  label:"GPS Checkpoints",      type:"number",ph:"14"},
    {key:"co2",       label:"CO₂ Footprint (kg/kg)",type:"number",ph:"0.42"},
  ],
  3:[
    {key:"market",    label:"Market / Exchange",    type:"text",  ph:"Hamburg Fish Auction Centre"},
    {key:"grade",     label:"Freshness Grade",      type:"select",opts:["E – Extra","A – Good","B – Acceptable","C – Below standard"]},
    {key:"price",     label:"Auction Price (€/kg)", type:"number",ph:"8.20"},
    {key:"buyerId",   label:"Buyer ID",             type:"text",  ph:"BUY-DE-0391"},
    {key:"lotNumber", label:"Lot Number",           type:"text",  ph:"HAM-2026-L44"},
  ],
  4:[
    {key:"store",     label:"Store Name",           type:"text",  ph:"BioMarkt Hamburg Eppendorf"},
    {key:"unitPrice", label:"Unit Price (€/kg)",    type:"number",ph:"18.90"},
    {key:"bestBefore",label:"Best Before Date",     type:"text",  ph:"2026-05-16"},
    {key:"displayTemp",label:"Display Temp (°C)",   type:"number",ph:"1.5"},
  ],
  5:[
    {key:"purchaseDate",label:"Purchase Date",      type:"text",  ph:"2026-05-14"},
    {key:"qrScanned", label:"Trace QR Scanned",     type:"select",opts:["Yes – full journey visible","No"]},
    {key:"rating",    label:"Product Rating (1-5)", type:"select",opts:["5 – Excellent","4 – Good","3 – Average","2 – Below average","1 – Poor"]},
    {key:"feedback",  label:"Consumer Feedback",    type:"text",  ph:"Fresh, great texture…"},
  ],
};

function makeHash(){return `0x${Math.abs(Math.sin(Date.now()+Math.random())*0xfffff|0).toString(16).padStart(4,"0")}…${(Date.now()%9999).toString(16).padStart(4,"0")}`;}

const INIT_BATCHES=[
  {id:"AQ-2026-00841",species:"Atlantic Salmon",sciName:"Salmo salar",origin:"Vestfjorden, Norway",dest:"Hamburg, Germany",currentStage:3,status:"alert",weight:2840,certs:["ASC-C-02714","Organic-NOR-088"],iot:"Automated",
   stages:STAGES.map((_,i)=>({id:i,done:i<3,time:i<3?`2026-05-1${i} 0${6+i}:00`:"—",hash:i<3?makeHash():"—",op:["Vestfjorden Aqua AS","Nordic Fish Processing","Nordic Cold Freight","Hamburg Auction","BioMarkt Hamburg","—"][i],breach:i===2,
     records:i===0?{"Species":"Atlantic Salmon","GPS":"68.2°N 14.3°E (IoT)","pH":"7.2","O₂":"9.8 mg/L","Temp":"12°C","Feed":"Organic non-GMO","Antibiotics":"None","Cert":"ASC-C-02714 ✓","Weight":"2,840 kg","Source":"🔗 IoT sensors"}
            :i===1?{"Plant":"PROC-NO-0055","Input":"2,840 kg","Output":"1,950 kg (68.7%)","Temp":"2°C","Cut":"Fillet skin-on","BRC":"AA","Pack":"Vacuum sealed","Source":"🔗 IoT + RFID"}
            :i===2?{"Carrier":"NCF-28","Avg Temp":"⚠️ 3.8°C (breach)","Breach":"⚠️ 4.2°C for 12 min","GPS":"14 stops","CO₂":"0.42 kg/kg","Source":"🔗 GPS + IoT loggers"}
            :{}}))},
  {id:"AQ-2026-00902",species:"Tiger Prawn",sciName:"Penaeus monodon",origin:"Mekong Delta, Vietnam",dest:"Tokyo, Japan",currentStage:6,status:"completed",weight:1200,certs:["BAP-4-Star","ASC-P-00312"],iot:"Hybrid",
   stages:STAGES.map((_,i)=>({id:i,done:true,time:`2026-05-0${i+2} 09:00`,hash:makeHash(),op:["Mekong Delta Farm","Saigon Processing","Vietnam Cold Chain","Tsukiji Wholesale","FamilyMart #4421","Kenji Nakamura"][i],breach:false,records:{"Status":"Completed ✓"}}))},
  {id:"AQ-2026-00764",species:"Nile Tilapia",sciName:"Oreochromis niloticus",origin:"Lake Victoria, Uganda",dest:"London, UK",currentStage:1,status:"on-track",weight:3500,certs:["GlobalG.A.P."],iot:"Manual (pilot)",
   stages:STAGES.map((_,i)=>({id:i,done:i<1,time:i<1?"2026-05-14 07:00":"—",hash:i<1?makeHash():"—",op:["Lake Victoria Co-op","Kampala Hub","EA Cold Logistics","Billingsgate Market","Waitrose #88","UK Consumer"][i],breach:false,
     records:i===0?{"Species":"Nile Tilapia","GPS":"0.3°S 33.1°E","Temp":"26°C","Weight":"3,500 kg","Cert":"GlobalG.A.P. ✓","Source":"📝 Manual (offline sync)"}:{}}))},
];

const INIT_INVENTORY=[
  {id:"INV-001",batchId:"AQ-2026-00841",species:"Atlantic Salmon",location:"Hamburg Cold Store A",qty:1950,expiry:"2026-05-17",temp:2.1,qc:"Passed",reorderAt:500},
  {id:"INV-002",batchId:"AQ-2026-00902",species:"Tiger Prawn",location:"Tokyo Distribution Hub",qty:1200,expiry:"2026-05-20",temp:1.8,qc:"Passed",reorderAt:300},
  {id:"INV-003",batchId:"AQ-2026-00764",species:"Nile Tilapia",location:"Kampala Processing Hub",qty:3500,expiry:"2026-05-28",temp:3.0,qc:"Pending",reorderAt:800},
  {id:"INV-004",batchId:"AQ-2026-00550",species:"Sea Bass",location:"Rotterdam Cold Dock B",qty:280,expiry:"2026-05-16",temp:4.1,qc:"Failed",reorderAt:400},
  {id:"INV-005",batchId:"AQ-2026-00610",species:"Rainbow Trout",location:"Bergen Farm Store",qty:650,expiry:"2026-05-22",temp:1.5,qc:"Passed",reorderAt:200},
];

const BASE_PRICES={"Atlantic Salmon":8.20,"Tiger Prawn":12.50,"Nile Tilapia":3.80,"Sea Bass":9.40,"Rainbow Trout":6.10,"Catfish":2.90,"Whiteleg Shrimp":11.20,"Oyster":15.80,"Tuna":18.40,"Cod":7.60};
function genPriceHistory(base,n=20){const h=[];let v=base;for(let i=0;i<n;i++){v=Math.max(base*.8,Math.min(base*1.25,v+(Math.random()-.48)*.3));h.push({t:`Day ${i+1}`,price:+v.toFixed(2)});}return h;}

const CERT_BODIES=[
  {name:"ASC – Aquaculture Stewardship Council",url:"https://asc-aqua.org/producers/",logo:"🐠",species:"Salmon, Trout, Tilapia, Pangasius, Shrimp",fee:"Varies by farm size",timeline:"3–9 months",desc:"Global standard for responsible aquaculture. Most recognised by retailers.",tag:"Most Popular"},
  {name:"MSC – Marine Stewardship Council",url:"https://www.msc.org/for-business/fisheries",logo:"🌊",species:"Wild-caught fisheries",fee:"Varies",timeline:"1–3 years",desc:"Leading standard for wild-caught sustainable fisheries worldwide.",tag:"Wild Catch"},
  {name:"GlobalG.A.P.",url:"https://www.globalgap.org/uk_en/for-producers/aquaculture/",logo:"🌍",species:"All species",fee:"~€500–€2,000/yr",timeline:"2–6 months",desc:"Farm assurance for European market access. Recognised by Walmart, Tesco.",tag:"Retail Access"},
  {name:"BAP – Best Aquaculture Practices",url:"https://www.bapcertification.org/Producers",logo:"⭐",species:"Shrimp, Fish, Bivalves",fee:"~$300–$1,500/yr",timeline:"1–4 months",desc:"4-star farm, hatchery, feed mill, and processing cert. Popular in US market.",tag:"US Market"},
  {name:"Organic Aquaculture (EU)",url:"https://agriculture.ec.europa.eu/farming/organic-farming_en",logo:"🌿",species:"Salmon, Trout, Bivalves",fee:"€500–€3,000/yr",timeline:"3 years min",desc:"EU organic regulation. Premium price up to 40% over conventional.",tag:"Premium"},
  {name:"Friend of the Sea",url:"https://friendofthesea.org/producers/",logo:"🐬",species:"All aquaculture + wild",fee:"€700/yr",timeline:"2–4 months",desc:"Covers both aquaculture and wild-caught. Accepted in 50+ countries.",tag:"Global"},
];

const TRAINING_MODULES=[
  {id:1,title:"Intro to Blockchain for Fisheries",level:"Beginner",duration:"45 min",lang:"EN/FR/SW/VI/ID",progress:100,icon:"🔗",desc:"What blockchain is, why it matters for your fish farm, and how to register your first batch. No tech knowledge required."},
  {id:2,title:"IoT Sensor Setup — Low-Cost Options",level:"Beginner",duration:"30 min",lang:"EN/FR/SW",progress:75,icon:"📡",desc:"How to set up affordable (~$20) temperature and water-quality sensors in your farm or cold store."},
  {id:3,title:"Offline Data Entry & Sync",level:"Beginner",duration:"20 min",lang:"EN/FR/SW/VI",progress:60,icon:"📱",desc:"Using the app in low-connectivity areas. Record data offline and sync when back online."},
  {id:4,title:"Understanding Certifications — ASC, MSC, BAP",level:"Intermediate",duration:"60 min",lang:"EN/FR",progress:40,icon:"🏆",desc:"Step-by-step guide to applying for your first certification. What auditors look for and how to prepare."},
  {id:5,title:"Cold Chain Management Best Practices",level:"Intermediate",duration:"50 min",lang:"EN/FR/SW/VI/ID",progress:20,icon:"❄️",desc:"Keeping your product in the safe temperature zone from harvest to retail. Reduce losses by up to 30%."},
  {id:6,title:"Reading Market Price Signals",level:"Intermediate",duration:"40 min",lang:"EN/FR",progress:0,icon:"📈",desc:"How to use the Market module to time sales and negotiate better prices with processors and exporters."},
  {id:7,title:"Digital Contracts — Protecting Your Rights",level:"Advanced",duration:"55 min",lang:"EN/FR",progress:0,icon:"📝",desc:"Create, sign, and enforce digital contracts with buyers. What each clause means for small-scale fishers."},
  {id:8,title:"DNA Barcoding to Prevent Species Fraud",level:"Advanced",duration:"35 min",lang:"EN",progress:0,icon:"🧬",desc:"How species fraud happens, what DNA barcoding tests cost ($15–$50), and how to submit samples."},
];

const BUYERS=[
  {id:"BUY-001",name:"Pacific Rim Seafood Co.",type:"Exporter",country:"🇯🇵 Japan",species:["Atlantic Salmon","Rainbow Trout","Sea Bass"],vol:"50–500 t/month",cert:"ASC required",contact:"procurement@pacificrim.jp",verified:true},
  {id:"BUY-002",name:"Carrefour Supply Chain",type:"Retailer",country:"🇫🇷 France",species:["Tiger Prawn","Nile Tilapia","Whiteleg Shrimp"],vol:"10–200 t/month",cert:"GlobalG.A.P.",contact:"seafood@carrefour.fr",verified:true},
  {id:"BUY-003",name:"UK Fish Distribution Ltd.",type:"Processor",country:"🇬🇧 UK",species:["Cod","Atlantic Salmon","Tilapia"],vol:"20–300 t/month",cert:"MSC or ASC",contact:"buying@ukfishdist.co.uk",verified:true},
  {id:"BUY-004",name:"Makro East Africa",type:"Wholesaler",country:"🇰🇪 Kenya",species:["Nile Tilapia","Catfish"],vol:"5–50 t/month",cert:"None required",contact:"seafood@makro-ea.com",verified:false},
  {id:"BUY-005",name:"Nguyen Seafood Import",type:"Importer",country:"🇩🇪 Germany",species:["Tiger Prawn","Whiteleg Shrimp"],vol:"30–100 t/month",cert:"BAP preferred",contact:"orders@nguyenseafood.de",verified:true},
  {id:"BUY-006",name:"Whole Foods Market",type:"Retailer",country:"🇺🇸 USA",species:["Atlantic Salmon","Sea Bass","Oyster","Tuna"],vol:"5–80 t/month",cert:"ASC mandatory",contact:"seafoodbuying@wholefoods.com",verified:true},
];

const INIT_ALERTS=[
  {id:1,sev:"high",  type:"breach", batchId:"AQ-2026-00841",time:"14 min ago",read:false,title:"Cold chain breach detected",        msg:"BATCH AQ-2026-00841: Temp reached 4.2°C for 12 min during Bergen→Rotterdam leg. Threshold: 4.0°C. Auto-raised by IoT logger.",action:"Inspect batch"},
  {id:2,sev:"high",  type:"expiry", batchId:"INV-004",       time:"1 h ago",   read:false,title:"Inventory expiring TODAY — Sea Bass",msg:"INV-004 (Sea Bass, 280 kg, Rotterdam) expires 2026-05-16. Temperature also above threshold (4.1°C). Immediate action required.",action:"View inventory"},
  {id:3,sev:"medium",type:"cert",   batchId:"AQ-2026-00841",time:"2 h ago",   read:false,title:"ASC certification expiring in 14 days",msg:"Certificate ASC-C-02714 (Vestfjorden Aqua AS) expires 2026-05-30. Upload renewal documentation.",action:"Start renewal"},
  {id:4,sev:"medium",type:"data",   batchId:"AQ-2026-00764",time:"6 h ago",   read:false,title:"Manual data entry flagged",           msg:"BATCH AQ-2026-00764 Farm stage: Data entered without IoT verification. Recommend deploying low-cost sensors to Lake Victoria site.",action:"Review"},
  {id:5,sev:"medium",type:"reorder",batchId:"INV-001",       time:"3 h ago",   read:false,title:"Low stock — Atlantic Salmon",         msg:"INV-001: 1,950 kg remaining, nearing reorder threshold (500 kg). Based on current sales velocity, stockout in ~4 days.",action:"Reorder"},
  {id:6,sev:"low",   type:"species",batchId:"AQ-2026-00902",time:"1 day ago", read:true, title:"DNA barcode verification pending",    msg:"BATCH AQ-2026-00902: Species DNA verification for Tiger Prawn not yet submitted by Mekong Delta Farm Ltd.",action:"Request DNA test"},
];

function genSensorHistory(n=40){
  const data=[];let temp=2.1,o2=9.6,ph=7.22,sal=32.4;const now=Date.now();
  for(let i=0;i<n;i++){
    temp=Math.max(0.5,Math.min(3.8,temp+(Math.random()-.5)*.15));
    o2  =Math.max(7.5,Math.min(11.5,o2  +(Math.random()-.5)*.1));
    ph  =Math.max(6.8,Math.min(7.8, ph  +(Math.random()-.5)*.04));
    sal =Math.max(30, Math.min(34,  sal +(Math.random()-.5)*.1));
    const d=new Date(now-(n-i)*3000);
    data.push({t:`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`,temp:+temp.toFixed(2),o2:+o2.toFixed(2),ph:+ph.toFixed(2),sal:+sal.toFixed(1)});
  }
  for(let i=26;i<30;i++) if(data[i]) data[i].temp=+(4.1+Math.random()*.3).toFixed(2);
  return data;
}

// ── Shared UI ──────────────────────────────────────────────────
const fld={width:"100%",background:C.surface2,border:`1px solid ${C.border}`,borderRadius:7,padding:"8px 11px",color:C.text,fontSize:12,boxSizing:"border-box",outline:"none",fontFamily:"inherit"};
function Chip({color,bg,children}){return <span style={{background:bg,color,fontSize:10,padding:"2px 8px",borderRadius:4,fontWeight:700,letterSpacing:".04em",whiteSpace:"nowrap"}}>{children}</span>;}
function SevBadge({sev}){const c={high:[C.red,"#3A0000"],medium:[C.amber,"#3A2500"],low:[C.muted,C.surface2]}[sev]||[C.muted,C.surface2];return <Chip color={c[0]} bg={c[1]}>{sev.toUpperCase()}</Chip>;}
function StatusChip({status}){const c={"alert":[C.red,"Alert"],"on-track":[C.green,"On Track"],completed:[C.accent,"Completed"],delayed:[C.amber,"Delayed"]}[status]||[C.muted,status];return <span style={{color:c[0],fontSize:11,fontWeight:600}}>● {c[1]}</span>;}
function Kpi({label,value,sub,color=C.accent,icon}){return(<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px 15px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}><span style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:".06em"}}>{label}</span>{icon&&<span style={{fontSize:16}}>{icon}</span>}</div><div style={{fontSize:22,fontWeight:700,color,fontFamily:"monospace",marginBottom:2}}>{value}</div>{sub&&<div style={{fontSize:10,color:C.muted}}>{sub}</div>}</div>);}
function Bar2({batch}){return(<div style={{display:"flex",alignItems:"center",marginTop:7}}>{STAGES.map((st,i)=>{const done=i<batch.currentStage,active=i===batch.currentStage;return(<div key={i} style={{display:"flex",alignItems:"center",flex:1}}><div title={st.name} style={{width:22,height:22,borderRadius:"50%",flexShrink:0,background:done?st.color:C.surface,border:`2px solid ${done?st.color:active?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:done?"#000":active?C.accent:C.muted,fontWeight:700}}>{done?"✓":i+1}</div>{i<5&&<div style={{flex:1,height:2,background:done?st.color:C.border,minWidth:2}}/>}</div>);})}</div>);}
function InfoBox({color=C.accent,icon,children}){return(<div style={{background:`${color}12`,border:`1px solid ${color}35`,borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:11,color,display:"flex",gap:8,alignItems:"flex-start",lineHeight:1.55}}>{icon&&<span style={{flexShrink:0}}>{icon}</span>}<span>{children}</span></div>);}
function H({title,sub}){return(<div style={{marginBottom:14}}><h2 style={{color:C.white,fontSize:17,fontWeight:700,margin:0}}>{title}</h2>{sub&&<p style={{color:C.muted,fontSize:11,margin:"4px 0 0"}}>{sub}</p>}</div>);}
function FI({field,value,onChange}){if(field.type==="select")return(<select value={value} onChange={e=>onChange(e.target.value)} style={{...fld,cursor:"pointer"}}><option value="">Select…</option>{field.opts.map(o=><option key={o}>{o}</option>)}</select>);return <input type={field.type} value={value} onChange={e=>onChange(e.target.value)} placeholder={field.ph} style={fld}/>;}

// ── Nav ────────────────────────────────────────────────────────
function Nav({view,setView,alertCount}){
  const tabs=[{id:"dashboard",label:"Overview",icon:"🏠"},{id:"tracking",label:"Track",icon:"📍"},{id:"iot",label:"IoT Live",icon:"📡"},{id:"inventory",label:"Inventory",icon:"📦"},{id:"market",label:"Market",icon:"📈"},{id:"buyers",label:"Marketplace",icon:"🤝"},{id:"certs",label:"Certify",icon:"🏆"},{id:"training",label:"Training",icon:"🎓"},{id:"alerts",label:"Alerts",icon:"🔔",badge:alertCount},{id:"consumer",label:"Consumer",icon:"📷"},{id:"onboard",label:"+ New Batch",icon:"➕"}];
  return(<nav style={{background:C.surface,borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",padding:"0 12px",position:"sticky",top:0,zIndex:100}}><div style={{display:"flex",alignItems:"center",gap:6,marginRight:12,paddingRight:12,borderRight:`1px solid ${C.border}`,flexShrink:0}}><span style={{fontSize:18}}>🐟</span><div><div style={{color:C.white,fontWeight:700,fontSize:13,letterSpacing:".4px",lineHeight:1}}>AquaChain</div><div style={{color:C.accent,fontSize:9,letterSpacing:"1px",textTransform:"uppercase"}}>Pro</div></div></div><div style={{display:"flex",overflowX:"auto",gap:0}}>{tabs.map(({id,label,icon,badge})=>(<button key={id} onClick={()=>setView(id)} style={{background:"none",border:"none",cursor:"pointer",padding:"10px 9px",display:"flex",alignItems:"center",gap:4,color:view===id?C.accent:C.muted,borderBottom:`2px solid ${view===id?C.accent:"transparent"}`,fontSize:11,fontWeight:view===id?600:400,whiteSpace:"nowrap",position:"relative"}}><span style={{fontSize:12}}>{icon}</span>{label}{badge>0&&<span style={{background:C.red,color:"#fff",borderRadius:10,fontSize:9,padding:"0 4px",fontWeight:700,lineHeight:"14px",marginLeft:1}}>{badge}</span>}</button>))}</div></nav>);
}

// ── Dashboard ──────────────────────────────────────────────────
function DashboardView({batches,alerts,inventory,setView}){
  const unread=alerts.filter(a=>!a.read).length;
  const demandData=[{m:"Feb",s:8.1,p:12.0,t:3.5},{m:"Mar",s:8.4,p:11.8,t:3.7},{m:"Apr",s:8.0,p:12.3,t:3.9},{m:"May",s:8.2,p:12.5,t:3.8},{m:"Jun",s:9.1,p:13.0,t:4.1}];
  return(<div>
    <H title="Supply Chain Overview" sub={`Live blockchain ledger · ${new Date().toLocaleString()}`}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
      <Kpi label="Active Batches"  value={batches.filter(b=>b.status!=="completed").length} sub="in transit"       color={C.accent}  icon="🐟"/>
      <Kpi label="Chain Integrity" value="98.7%"  sub="all blocks verified"  color={C.green}  icon="🔒"/>
      <Kpi label="Open Alerts"     value={unread}  sub="need action"          color={unread?C.red:C.green} icon="🔔"/>
      <Kpi label="Value Chain"     value="87/100" sub="stage coverage"        color={C.purple} icon="⭐"/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{color:C.white,fontSize:13,fontWeight:600}}>Active Batches</span>
          <button onClick={()=>setView("tracking")} style={{background:"none",border:`1px solid ${C.border}`,color:C.accent,fontSize:10,padding:"3px 9px",borderRadius:5,cursor:"pointer"}}>View all →</button>
        </div>
        {batches.slice(0,3).map(b=>(<div key={b.id} style={{background:C.surface2,border:`1px solid ${b.status==="alert"?C.red+"40":C.border}`,borderRadius:8,padding:"9px 11px",marginBottom:6}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}><span style={{color:C.white,fontSize:12,fontWeight:500}}>{b.species}</span><StatusChip status={b.status}/></div><div style={{color:C.muted,fontSize:10,marginBottom:5}}>{b.id} · {b.weight.toLocaleString()} kg</div><Bar2 batch={b}/></div>))}
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{color:C.white,fontSize:13,fontWeight:600}}>Price Forecast (€/kg)</span>
          <button onClick={()=>setView("market")} style={{background:"none",border:`1px solid ${C.border}`,color:C.accent,fontSize:10,padding:"3px 9px",borderRadius:5,cursor:"pointer"}}>Market →</button>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={demandData} margin={{top:4,right:4,bottom:0,left:-20}}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/><XAxis dataKey="m" tick={{fontSize:9,fill:C.muted}}/><YAxis tick={{fontSize:9,fill:C.muted}}/>
            <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,fontSize:10}}/>
            <Line type="monotone" dataKey="s" stroke={C.accent} strokeWidth={2} dot={false} name="Salmon"/>
            <Line type="monotone" dataKey="p" stroke={C.amber}  strokeWidth={2} dot={false} name="Prawn"/>
            <Line type="monotone" dataKey="t" stroke={C.green}  strokeWidth={2} dot={false} name="Tilapia"/>
          </LineChart>
        </ResponsiveContainer>
        <div style={{display:"flex",gap:12,marginTop:5}}>{[["Salmon",C.accent],["Prawn",C.amber],["Tilapia",C.green]].map(([l,c])=>(<div key={l} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:8,height:2,background:c,borderRadius:2}}/><span style={{fontSize:10,color:C.muted}}>{l}</span></div>))}</div>
      </div>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><span style={{color:C.white,fontSize:13,fontWeight:600}}>Recent Alerts</span><button onClick={()=>setView("alerts")} style={{background:"none",border:`1px solid ${C.border}`,color:C.accent,fontSize:10,padding:"3px 9px",borderRadius:5,cursor:"pointer"}}>See all →</button></div>
      {alerts.filter(a=>!a.read).slice(0,3).map(a=>(<div key={a.id} style={{display:"flex",gap:9,padding:"8px 0",borderBottom:`1px solid ${C.border}20`,alignItems:"flex-start"}}><span style={{fontSize:14,marginTop:1}}>{a.type==="breach"?"🌡️":a.type==="expiry"?"📦":a.type==="cert"?"🏆":"⚠️"}</span><div style={{flex:1}}><div style={{fontSize:12,color:C.text,fontWeight:500}}>{a.title}</div><div style={{fontSize:10,color:C.muted,marginTop:1}}>{a.time} · {a.batchId}</div></div><SevBadge sev={a.sev}/></div>))}
    </div>
  </div>);
}

// ── Advance Modal ──────────────────────────────────────────────
function AdvanceModal({batch,onClose,onSubmit}){
  const nextStage=batch.currentStage;const stageDef=STAGES[nextStage];const schema=STAGE_FORMS[nextStage]||[];
  const[form,setForm]=useState({});const set=(k,v)=>setForm(p=>({...p,[k]:v}));
  if(!stageDef) return null;
  return(<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:12}}>
    <div style={{background:C.surface,border:`1px solid ${C.borderBright}`,borderRadius:12,padding:"20px",width:"100%",maxWidth:480,maxHeight:"85vh",overflowY:"auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
        <div><h3 style={{color:C.white,fontSize:14,fontWeight:700,margin:0}}>Submit Stage {nextStage+1}: {stageDef.name}</h3><div style={{color:C.muted,fontSize:11,marginTop:3}}>Batch: <span style={{fontFamily:"monospace",color:C.accent}}>{batch.id}</span></div></div>
        <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer",lineHeight:1}}>×</button>
      </div>
      <InfoBox color={C.green} icon="🔗">Data submitted here will be written as an immutable block on-chain. All fields are permanently recorded and tamper-proof.</InfoBox>
      {schema.map(f=>(<div key={f.key} style={{marginBottom:10}}><label style={{display:"block",fontSize:11,color:C.muted,marginBottom:4,fontWeight:500}}>{f.label}</label><FI field={f} value={form[f.key]||""} onChange={v=>set(f.key,v)}/></div>))}
      <div style={{display:"flex",gap:8,marginTop:16}}>
        <button onClick={onClose} style={{flex:1,background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"9px",cursor:"pointer",fontSize:12}}>Cancel</button>
        <button onClick={()=>onSubmit(nextStage,form)} style={{flex:2,background:C.green,border:"none",color:"#000",borderRadius:8,padding:"9px",cursor:"pointer",fontSize:12,fontWeight:700}}>🔗 Commit to Blockchain →</button>
      </div>
    </div>
  </div>);
}

// ── Tracking ───────────────────────────────────────────────────
function TrackingView({batches,setBatches}){
  const[sel,setSel]=useState(batches[0]);const[expanded,setExpanded]=useState(null);const[query,setQuery]=useState("");const[modal,setModal]=useState(false);
  const filtered=batches.filter(b=>b.id.toLowerCase().includes(query.toLowerCase())||b.species.toLowerCase().includes(query.toLowerCase()));
  const handleAdvance=(stageIdx,formData)=>{
    const records={};const schema=STAGE_FORMS[stageIdx]||[];
    schema.forEach(f=>{if(formData[f.key])records[f.label]=formData[f.key];});
    records["Data Source"]="🔗 Blockchain entry";records["Committed"]=new Date().toLocaleString();
    setBatches(prev=>prev.map(b=>{
      if(b.id!==sel.id) return b;
      const ns=b.stages.map((s,i)=>i!==stageIdx?s:{...s,done:true,time:new Date().toLocaleString(),hash:makeHash(),records});
      const nb={...b,stages:ns,currentStage:stageIdx+1,status:stageIdx+1>=6?"completed":"on-track"};
      setSel(nb);return nb;
    }));
    setModal(false);setExpanded(stageIdx);
  };
  return(<div>
    {modal&&sel&&<AdvanceModal batch={sel} onClose={()=>setModal(false)} onSubmit={handleAdvance}/>}
    <H title="Batch Tracker" sub="Full on-chain audit trail · click any completed stage to inspect · use the Advance button to progress"/>
    <div style={{display:"grid",gridTemplateColumns:"190px 1fr",gap:10}}>
      <div>
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search…" style={{...fld,marginBottom:8,fontSize:11,padding:"7px 10px"}}/>
        {filtered.map(b=>(<div key={b.id} onClick={()=>{setSel(b);setExpanded(null);}} style={{background:sel?.id===b.id?C.surface2:C.surface,border:`1px solid ${sel?.id===b.id?C.accent:C.border}`,borderRadius:8,padding:"8px 10px",marginBottom:6,cursor:"pointer"}}><div style={{fontSize:12,color:C.white,fontWeight:500}}>{b.species}</div><div style={{fontSize:9,color:C.muted,fontFamily:"monospace",margin:"2px 0"}}>{b.id}</div><StatusChip status={b.status}/></div>))}
      </div>
      {sel&&(<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px",overflowY:"auto",maxHeight:"75vh"}}>
        <div style={{marginBottom:12,paddingBottom:12,borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{color:C.white,fontSize:14,fontWeight:700}}>{sel.species}</div><div style={{color:C.muted,fontSize:11,fontStyle:"italic"}}>{sel.sciName}</div></div><StatusChip status={sel.status}/></div>
          <div style={{color:C.muted,fontSize:11,marginTop:5}}>📍 {sel.origin} → {sel.dest} · {sel.weight.toLocaleString()} kg</div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:6}}>{sel.certs.map(c=><span key={c} style={{background:"#001E2E",color:C.accent,fontSize:9,padding:"2px 6px",borderRadius:4,fontFamily:"monospace"}}>🏆 {c}</span>)}</div>
        </div>
        {sel.currentStage<6&&(<div style={{marginBottom:12}}>
          <InfoBox color={C.accent} icon="📍"><strong>Currently at Stage {sel.currentStage+1} — {STAGES[sel.currentStage]?.name}</strong> · Submit data to advance to {STAGES[sel.currentStage+1]?.name||"Complete"}</InfoBox>
          <button onClick={()=>setModal(true)} style={{width:"100%",background:C.green,border:"none",color:"#000",borderRadius:8,padding:"10px",cursor:"pointer",fontSize:12,fontWeight:700}}>
            🔗 Submit Stage {sel.currentStage+1}: {STAGES[sel.currentStage]?.name} → Advance
          </button>
        </div>)}
        {sel.currentStage>=6&&<InfoBox color={C.green} icon="✅"><strong>All 6 stages complete.</strong> This batch has reached the consumer. Full blockchain record sealed.</InfoBox>}
        <div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".07em",marginBottom:8}}>On-Chain Audit Trail</div>
        {sel.stages.map((stage,i)=>{const st=STAGES[i];const isActive=i===sel.currentStage;const open=expanded===i;const canOpen=stage.done;
          return(<div key={i} style={{marginBottom:5}}>
            <div onClick={()=>canOpen&&setExpanded(open?null:i)} style={{background:C.surface2,border:`1px solid ${stage.breach?C.red+"55":stage.done?st.color+"30":isActive?C.accent+"30":C.border}`,borderRadius:open?"8px 8px 0 0":8,padding:"9px 12px",cursor:canOpen?"pointer":"default",display:"flex",alignItems:"center",gap:9}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:stage.done?st.color:C.surface,border:`2px solid ${stage.done?st.color:isActive?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:stage.done?"#000":isActive?C.accent:C.muted,flexShrink:0}}>{stage.done?"✓":i+1}</div>
              <div style={{flex:1}}><div style={{fontSize:12,color:stage.done?C.white:isActive?C.accent:C.muted,fontWeight:500}}>{st.emoji} Stage {i+1}: {st.name}{stage.breach&&<span style={{color:C.red,fontSize:10,marginLeft:6}}>⚠ breach</span>}</div><div style={{fontSize:10,color:C.muted,fontFamily:"monospace"}}>{stage.done?`${stage.time} · ${stage.hash}`:isActive?"← Click Advance button above":"Pending"}</div></div>
              {canOpen&&<span style={{color:C.muted,fontSize:14,transform:open?"rotate(90deg)":"none",display:"inline-block",transition:"transform .15s"}}>›</span>}
            </div>
            {open&&Object.keys(stage.records).length>0&&(<div style={{background:"#010C15",border:`1px solid ${C.border}`,borderTop:"none",borderRadius:"0 0 8px 8px",padding:"10px 12px"}}>
              {Object.entries(stage.records).map(([k,v])=>(<div key={k} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderBottom:`1px solid ${C.border}15`,fontSize:11}}><span style={{color:C.muted,flexShrink:0,maxWidth:"45%"}}>{k}</span><span style={{color:String(v).includes("⚠")?C.amber:String(v).includes("✓")?C.green:C.text,textAlign:"right",lineHeight:1.4}}>{v}</span></div>))}
              <div style={{marginTop:7,padding:"4px 8px",background:C.surface2,borderRadius:4,fontFamily:"monospace",fontSize:9,color:C.muted}}>🔒 {stage.hash} · immutable · tamper-proof</div>
            </div>)}
          </div>);
        })}
      </div>)}
    </div>
  </div>);
}

// ── IoT ────────────────────────────────────────────────────────
function IoTView({sensorData}){
  const latest=sensorData[sensorData.length-1]||{};
  const gauges=[
    {key:"temp",label:"Cold Chain Temp",value:latest.temp,unit:"°C",  min:0, max:6, thresh:"< 4.0°C",ok:(latest.temp||0)<=4.0,col:(latest.temp||0)<=4.0?C.green:C.red},
    {key:"o2",  label:"O₂ Saturation",  value:latest.o2,  unit:"mg/L",min:7, max:12,thresh:"> 8.0",  ok:(latest.o2||0)>=8.0,  col:(latest.o2||0)>=8.0?C.green:C.red},
    {key:"ph",  label:"pH Level",        value:latest.ph,  unit:"pH",  min:6.5,max:8,thresh:"6.8–7.8",ok:(latest.ph||0)>=6.8&&(latest.ph||0)<=7.8,col:((latest.ph||0)>=6.8&&(latest.ph||0)<=7.8)?C.green:C.amber},
    {key:"sal", label:"Salinity",         value:latest.sal, unit:"ppt", min:28,max:36,thresh:"30–34", ok:(latest.sal||0)>=30&&(latest.sal||0)<=34, col:((latest.sal||0)>=30&&(latest.sal||0)<=34)?C.accent:C.amber},
  ];
  return(<div>
    <H title="IoT Live Monitor" sub="Automated sensor readings · no manual entry · breaches auto-flagged on-chain"/>
    <InfoBox color={C.green} icon="📡"><strong>Gap fix:</strong> All readings auto-captured — eliminates manual entry errors. Breaches create immutable on-chain alerts instantly.</InfoBox>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
      {gauges.map(g=>(<div key={g.key} style={{background:C.surface,border:`1px solid ${g.ok?C.border:g.col+"55"}`,borderRadius:10,padding:"11px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{fontSize:10,color:C.muted}}>{g.label}</span><span style={{fontSize:9,color:g.col,fontWeight:700}}>{g.ok?"✓ OK":"⚠ BREACH"}</span></div><div style={{fontSize:22,fontWeight:700,fontFamily:"monospace",color:g.col,marginBottom:2}}>{g.value??"-"}</div><div style={{fontSize:10,color:C.muted,marginBottom:6}}>{g.unit} · {g.thresh}</div><div style={{height:3,background:C.surface2,borderRadius:2}}><div style={{height:"100%",borderRadius:2,background:g.col,width:`${Math.max(2,Math.min(100,((g.value-g.min)/(g.max-g.min))*100))}%`,transition:"width .5s"}}/></div></div>))}
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px"}}>
      <div style={{fontSize:10,color:C.muted,fontWeight:600,textTransform:"uppercase",letterSpacing:".07em",marginBottom:10}}>Temperature — live feed (2s refresh)</div>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={sensorData} margin={{top:5,right:5,bottom:0,left:-20}}>
          <defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.accent} stopOpacity={.3}/><stop offset="95%" stopColor={C.accent} stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border}/><XAxis dataKey="t" tick={{fontSize:8,fill:C.muted}} interval={9}/><YAxis domain={[0,6]} tick={{fontSize:8,fill:C.muted}}/>
          <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,fontSize:10}}/>
          <ReferenceLine y={4} stroke={C.red} strokeDasharray="4 4" label={{value:"MAX 4°C",fill:C.red,fontSize:9,position:"insideTopRight"}}/>
          <Area type="monotone" dataKey="temp" stroke={C.accent} fill="url(#tg)" strokeWidth={2} dot={false}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>);
}

// ── Inventory ──────────────────────────────────────────────────
function InventoryView({inventory,setInventory}){
  const[showAdd,setShowAdd]=useState(false);const[nw,setNw]=useState({species:"",location:"",qty:"",expiry:"",temp:"",qc:"Pending",reorderAt:""});
  const set=(k,v)=>setNw(p=>({...p,[k]:v}));
  const daysUntil=d=>Math.ceil((new Date(d)-new Date())/86400000);
  const sc={good:C.green,warning:C.amber,critical:C.red};
  return(<div>
    <H title="Inventory & Stock Management" sub="Real-time stock · expiry tracking · quality control · auto reorder alerts"/>
    <InfoBox color={C.accent} icon="📦"><strong>Gap fix:</strong> Automated expiry alerts and reorder triggers replace manual stock checks. Temp non-compliance immediately flagged and linked to on-chain batch record.</InfoBox>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
      <Kpi label="Total Stock"   value={`${inventory.reduce((a,i)=>a+i.qty,0).toLocaleString()} kg`} sub="all locations"   color={C.accent} icon="📦"/>
      <Kpi label="Expiring ≤3d"  value={inventory.filter(i=>daysUntil(i.expiry)<=3).length}           sub="urgent"         color={C.red}   icon="⏰"/>
      <Kpi label="QC Issues"     value={inventory.filter(i=>i.qc!=="Passed").length}                  sub="need attention" color={C.amber} icon="🔍"/>
      <Kpi label="Temp Breaches" value={inventory.filter(i=>i.temp>4.0).length}                       sub="above 4°C"      color={C.red}   icon="🌡️"/>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <span style={{color:C.white,fontSize:13,fontWeight:600}}>Stock Register</span>
        <button onClick={()=>setShowAdd(!showAdd)} style={{background:C.accent+"20",border:`1px solid ${C.accent}`,color:C.accent,fontSize:11,padding:"4px 10px",borderRadius:6,cursor:"pointer"}}>+ Add Stock</button>
      </div>
      {showAdd&&(<div style={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"12px",marginBottom:12}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["species","Species","Atlantic Salmon"],["location","Location","Hamburg Cold Store"],["qty","Qty (kg)","1950"],["expiry","Expiry Date","2026-06-01"],["temp","Temp (°C)","2.0"],["reorderAt","Reorder At (kg)","500"]].map(([k,l,ph])=>(<div key={k}><label style={{display:"block",fontSize:10,color:C.muted,marginBottom:3}}>{l}</label><input value={nw[k]} onChange={e=>set(k,e.target.value)} placeholder={ph} style={{...fld,fontSize:11}}/></div>))}
        </div>
        <div style={{marginTop:10,display:"flex",gap:7}}>
          <button onClick={()=>{setInventory(prev=>[...prev,{id:`INV-${String(prev.length+1).padStart(3,"0")}`,batchId:"AQ-NEW",species:nw.species,location:nw.location,qty:Number(nw.qty)||0,expiry:nw.expiry,temp:Number(nw.temp)||0,qc:"Pending",reorderAt:Number(nw.reorderAt)||200}]);setShowAdd(false);setNw({species:"",location:"",qty:"",expiry:"",temp:"",qc:"Pending",reorderAt:""}); }} style={{flex:2,background:C.green,border:"none",color:"#000",borderRadius:7,padding:"8px",cursor:"pointer",fontSize:12,fontWeight:700}}>Add to Inventory</button>
          <button onClick={()=>setShowAdd(false)} style={{flex:1,background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:7,padding:"8px",cursor:"pointer",fontSize:12}}>Cancel</button>
        </div>
      </div>)}
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
          <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["ID","Species","Location","Stock","Expiry","Days","Temp","QC","Status","Action"].map(h=>(<th key={h} style={{padding:"6px 8px",color:C.muted,textAlign:"left",fontWeight:600,fontSize:10,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>))}</tr></thead>
          <tbody>{inventory.map(item=>{const days=daysUntil(item.expiry);const cs=item.temp>4?"critical":days<=1?"critical":days<=3?"warning":item.qc==="Failed"?"warning":"good";return(<tr key={item.id} style={{borderBottom:`1px solid ${C.border}15`,background:cs==="critical"?C.red+"08":"transparent"}}>
            <td style={{padding:"7px 8px",color:C.muted,fontFamily:"monospace"}}>{item.id}</td>
            <td style={{padding:"7px 8px",color:C.white,fontWeight:500}}>{item.species}</td>
            <td style={{padding:"7px 8px",color:C.muted}}>{item.location}</td>
            <td style={{padding:"7px 8px",color:C.text,fontFamily:"monospace"}}>{item.qty.toLocaleString()} kg</td>
            <td style={{padding:"7px 8px",color:C.muted}}>{item.expiry}</td>
            <td style={{padding:"7px 8px",color:days<=3?C.red:days<=7?C.amber:C.green,fontWeight:600}}>{days}d</td>
            <td style={{padding:"7px 8px",color:item.temp>4?C.red:C.green,fontFamily:"monospace"}}>{item.temp}°C</td>
            <td style={{padding:"7px 8px"}}><Chip color={item.qc==="Passed"?C.green:item.qc==="Failed"?C.red:C.amber} bg={item.qc==="Passed"?C.greenDim+"35":item.qc==="Failed"?C.redDim+"35":C.amberDim+"35"}>{item.qc}</Chip></td>
            <td style={{padding:"7px 8px"}}><span style={{color:sc[cs]||C.muted,fontWeight:600,fontSize:10}}>● {cs}</span></td>
            <td style={{padding:"7px 8px"}}>{item.qty<=(item.reorderAt||200)&&<button style={{background:C.amber+"20",border:`1px solid ${C.amber}`,color:C.amber,fontSize:9,padding:"2px 7px",borderRadius:4,cursor:"pointer"}}>Reorder</button>}</td>
          </tr>);})}
          </tbody>
        </table>
      </div>
    </div>
  </div>);
}

// ── Market ─────────────────────────────────────────────────────
function MarketView(){
  const[sel,setSel]=useState("Atlantic Salmon");
  const history=genPriceHistory(BASE_PRICES[sel]||8);
  const forecast=[{m:"Jun",low:8.0,mid:8.8,high:9.6},{m:"Jul",low:8.4,mid:9.2,high:10.1},{m:"Aug",low:8.2,mid:9.0,high:9.8},{m:"Sep",low:7.8,mid:8.6,high:9.4},{m:"Oct",low:8.6,mid:9.4,high:10.3},{m:"Nov",low:9.1,mid:9.9,high:10.8}];
  return(<div>
    <H title="Market & Sales Intelligence" sub="Real-time pricing · demand forecasts · digital contracts · direct buyer connections"/>
    <InfoBox color={C.accent} icon="📈"><strong>Gap fix:</strong> Small producers access the same real-time market intelligence as large exporters — closing the information asymmetry that leads to unfair pricing.</InfoBox>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{fontSize:12,color:C.white,fontWeight:600,marginBottom:10}}>Live Prices (€/kg) — Click to chart</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
          {Object.entries(BASE_PRICES).map(([species,base])=>{const cur=+(base+(Math.random()-.48)*.2).toFixed(2);const up=cur>=base;return(<div key={species} onClick={()=>setSel(species)} style={{background:sel===species?C.surface3:C.surface2,border:`1px solid ${sel===species?C.accent:C.border}`,borderRadius:7,padding:"7px 9px",cursor:"pointer"}}><div style={{fontSize:10,color:C.muted,marginBottom:3,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{species}</div><div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}><span style={{fontFamily:"monospace",color:C.white,fontSize:13,fontWeight:700}}>€{cur.toFixed(2)}</span><span style={{fontSize:10,color:up?C.green:C.red}}>{up?"▲":"▼"}{(Math.abs(cur-base)/base*100).toFixed(1)}%</span></div></div>);})}
        </div>
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{fontSize:12,color:C.white,fontWeight:600,marginBottom:6}}>{sel} — price trend & 6-month forecast</div>
        <ResponsiveContainer width="100%" height={110}>
          <AreaChart data={history} margin={{top:3,right:3,bottom:0,left:-22}}>
            <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.amber} stopOpacity={.3}/><stop offset="95%" stopColor={C.amber} stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/><XAxis dataKey="t" tick={{fontSize:8,fill:C.muted}} interval={4}/><YAxis tick={{fontSize:8,fill:C.muted}}/>
            <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,fontSize:10}}/>
            <Area type="monotone" dataKey="price" stroke={C.amber} fill="url(#pg)" strokeWidth={2} dot={false}/>
          </AreaChart>
        </ResponsiveContainer>
        <div style={{fontSize:10,color:C.muted,marginTop:8,marginBottom:5}}>Demand forecast (€/kg) — low / mid / high scenarios</div>
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={forecast} margin={{top:2,right:3,bottom:0,left:-22}}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/><XAxis dataKey="m" tick={{fontSize:8,fill:C.muted}}/><YAxis tick={{fontSize:8,fill:C.muted}}/>
            <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,fontSize:10}}/>
            <Bar dataKey="low"  fill={C.muted}  radius={[2,2,0,0]} name="Low"/>
            <Bar dataKey="mid"  fill={C.accent} radius={[2,2,0,0]} name="Mid"/>
            <Bar dataKey="high" fill={C.green}  radius={[2,2,0,0]} name="High"/>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
      <div style={{fontSize:13,color:C.white,fontWeight:600,marginBottom:6}}>📝 Digital Contract Generator</div>
      <InfoBox color={C.purple} icon="🔒">Contracts are hashed and stored on-chain — both parties hold verified, tamper-proof copies. No broker required.</InfoBox>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8}}>
        {[["Seller / Farm","Vestfjorden Aqua AS"],["Buyer","Pacific Rim Seafood Co."],["Species","Atlantic Salmon"],["Volume (kg)","500"],["Price (€/kg)","8.20"],["Delivery Date","2026-06-15"],["Incoterms","CIF Hamburg"],["Cert Required","ASC mandatory"]].map(([l,ph])=>(<div key={l}><label style={{display:"block",fontSize:10,color:C.muted,marginBottom:3}}>{l}</label><input placeholder={ph} style={{...fld,fontSize:11}}/></div>))}
      </div>
      <button style={{marginTop:10,background:C.purple+"25",border:`1px solid ${C.purple}`,color:C.purple,borderRadius:8,padding:"9px 18px",cursor:"pointer",fontSize:12,fontWeight:600}}>Generate & Hash Contract on Blockchain →</button>
    </div>
  </div>);
}

// ── Buyers ─────────────────────────────────────────────────────
function BuyersView(){
  const[filter,setFilter]=useState("All");
  const types=["All","Exporter","Retailer","Processor","Wholesaler","Importer"];
  const filtered=filter==="All"?BUYERS:BUYERS.filter(b=>b.type===filter);
  return(<div>
    <H title="Buyer Marketplace" sub="Connect directly with verified buyers, processors & exporters worldwide"/>
    <InfoBox color={C.green} icon="🤝"><strong>Gap fix:</strong> Direct connections eliminate exploitative middlemen. Small farms now access international buyers that previously required expensive brokers.</InfoBox>
    <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>{types.map(t=>(<button key={t} onClick={()=>setFilter(t)} style={{background:filter===t?C.accent+"20":"none",border:`1px solid ${filter===t?C.accent:C.border}`,color:filter===t?C.accent:C.muted,fontSize:11,padding:"4px 10px",borderRadius:6,cursor:"pointer"}}>{t}</button>))}</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
      {filtered.map(buyer=>(<div key={buyer.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}><div><div style={{color:C.white,fontSize:13,fontWeight:600}}>{buyer.name}</div><div style={{color:C.muted,fontSize:11,marginTop:2}}>{buyer.country} · {buyer.type}</div></div>{buyer.verified&&<Chip color={C.green} bg={C.greenDim+"30"}>✓ Verified</Chip>}</div>
        <div style={{marginBottom:8}}><div style={{fontSize:10,color:C.muted,marginBottom:4}}>Species:</div><div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{buyer.species.map(s=>(<span key={s} style={{background:C.surface2,color:C.text,fontSize:9,padding:"2px 6px",borderRadius:3,border:`1px solid ${C.border}`}}>{s}</span>))}</div></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:10}}>
          <div style={{background:C.surface2,borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:9,color:C.muted}}>Volume/month</div><div style={{fontSize:11,color:C.text,fontWeight:500}}>{buyer.vol}</div></div>
          <div style={{background:C.surface2,borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:9,color:C.muted}}>Cert Requirement</div><div style={{fontSize:11,color:C.text,fontWeight:500}}>{buyer.cert}</div></div>
        </div>
        <div style={{display:"flex",gap:6}}>
          <button style={{flex:1,background:C.accent+"20",border:`1px solid ${C.accent}`,color:C.accent,fontSize:11,padding:"6px",borderRadius:6,cursor:"pointer",fontWeight:500}}>📧 Contact</button>
          <button style={{flex:1,background:C.green+"20",border:`1px solid ${C.green}`,color:C.green,fontSize:11,padding:"6px",borderRadius:6,cursor:"pointer",fontWeight:500}}>📝 Contract</button>
        </div>
      </div>))}
    </div>
  </div>);
}

// ── Certification ──────────────────────────────────────────────
function CertView(){
  const[tracker]=useState([
    {id:1,cert:"ASC",batchId:"AQ-2026-00841",status:"Active",expires:"2026-05-30",notes:"Renewal docs needed"},
    {id:2,cert:"GlobalG.A.P.",batchId:"AQ-2026-00764",status:"In progress",expires:"—",notes:"Audit scheduled June 5"},
    {id:3,cert:"BAP",batchId:"AQ-2026-00902",status:"Active",expires:"2027-01-15",notes:""},
  ]);
  const stColor={"Active":C.green,"In progress":C.amber,"Expired":C.red,"Not started":C.muted};
  return(<div>
    <H title="Certification Hub" sub="Sustainable sourcing support · connect to certification bodies · track application status"/>
    <InfoBox color={C.amber} icon="🏆"><strong>Gap fix:</strong> Small farmers often don't know how to start certification. This hub provides direct links, estimated costs, timelines, and guidance — addressing the access gap.</InfoBox>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px",marginBottom:12}}>
      <div style={{fontSize:13,color:C.white,fontWeight:600,marginBottom:10}}>Your Certification Tracker</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["Certification","Batch","Status","Expires","Notes","Action"].map(h=>(<th key={h} style={{padding:"6px 8px",color:C.muted,textAlign:"left",fontWeight:600,fontSize:10,textTransform:"uppercase"}}>{h}</th>))}</tr></thead>
        <tbody>{tracker.map(t=>(<tr key={t.id} style={{borderBottom:`1px solid ${C.border}15`}}>
          <td style={{padding:"7px 8px",color:C.white,fontWeight:500}}>{t.cert}</td>
          <td style={{padding:"7px 8px",color:C.muted,fontFamily:"monospace"}}>{t.batchId}</td>
          <td style={{padding:"7px 8px"}}><span style={{color:stColor[t.status]||C.muted,fontWeight:600}}>● {t.status}</span></td>
          <td style={{padding:"7px 8px",color:C.muted}}>{t.expires}</td>
          <td style={{padding:"7px 8px",color:C.muted,fontSize:10}}>{t.notes}</td>
          <td style={{padding:"7px 8px"}}>{t.status==="In progress"&&<button style={{background:C.amber+"20",border:`1px solid ${C.amber}`,color:C.amber,fontSize:9,padding:"2px 7px",borderRadius:4,cursor:"pointer"}}>Update</button>}{t.status==="Active"&&<button style={{background:C.green+"20",border:`1px solid ${C.green}`,color:C.green,fontSize:9,padding:"2px 7px",borderRadius:4,cursor:"pointer"}}>Renew</button>}</td>
        </tr>))}</tbody>
      </table>
    </div>
    <div style={{fontSize:13,color:C.white,fontWeight:600,marginBottom:8}}>Certification Bodies — Find & Apply</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
      {CERT_BODIES.map(cb=>(<div key={cb.name} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:7}}><span style={{fontSize:22}}>{cb.logo}</span><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}><Chip color={C.accent} bg={C.accentDim+"20"}>{cb.tag}</Chip></div><div style={{color:C.white,fontSize:12,fontWeight:600,lineHeight:1.3}}>{cb.name}</div></div></div>
        <div style={{fontSize:11,color:C.muted,marginBottom:8,lineHeight:1.5}}>{cb.desc}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:9}}>
          <div style={{background:C.surface2,borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:9,color:C.muted}}>Species</div><div style={{fontSize:10,color:C.text}}>{cb.species}</div></div>
          <div style={{background:C.surface2,borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:9,color:C.muted}}>Annual fee</div><div style={{fontSize:10,color:C.text}}>{cb.fee}</div></div>
          <div style={{background:C.surface2,borderRadius:6,padding:"6px 8px",gridColumn:"span 2"}}><div style={{fontSize:9,color:C.muted}}>Time to certification</div><div style={{fontSize:10,color:C.amber,fontWeight:600}}>{cb.timeline}</div></div>
        </div>
        <a href={cb.url} target="_blank" rel="noreferrer" style={{display:"block",textAlign:"center",background:C.accent+"20",border:`1px solid ${C.accent}`,color:C.accent,fontSize:11,padding:"7px",borderRadius:7,textDecoration:"none",fontWeight:600}}>🌐 Visit Apply Page →</a>
      </div>))}
    </div>
  </div>);
}

// ── Training ───────────────────────────────────────────────────
function TrainingView(){
  const[lang,setLang]=useState("EN");const[filter,setFilter]=useState("All");
  const filtered=TRAINING_MODULES.filter(m=>(filter==="All"||m.level===filter)&&m.lang.includes(lang));
  return(<div>
    <H title="Training & Capacity Building" sub="Free education for small-scale producers · multilingual · offline-capable"/>
    <InfoBox color={C.purple} icon="🎓"><strong>Gap fix:</strong> The biggest blockchain adoption barrier for small fishers is digital literacy. These modules require zero prior tech knowledge and work offline.</InfoBox>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,marginBottom:14}}>
      <div style={{display:"flex",gap:5}}>{["All","Beginner","Intermediate","Advanced"].map(l=>(<button key={l} onClick={()=>setFilter(l)} style={{background:filter===l?C.purple+"25":"none",border:`1px solid ${filter===l?C.purple:C.border}`,color:filter===l?C.purple:C.muted,fontSize:11,padding:"4px 10px",borderRadius:6,cursor:"pointer"}}>{l}</button>))}</div>
      <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:11,color:C.muted}}>Language:</span>{["EN","FR","SW","VI","ID"].map(l=>(<button key={l} onClick={()=>setLang(l)} style={{background:lang===l?C.green+"25":"none",border:`1px solid ${lang===l?C.green:C.border}`,color:lang===l?C.green:C.muted,fontSize:11,padding:"3px 9px",borderRadius:5,cursor:"pointer",fontWeight:lang===l?600:400}}>{l}</button>))}</div>
    </div>
    {filtered.length===0&&<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"24px",textAlign:"center",color:C.muted}}>No modules in {lang} for this level yet. Try EN.</div>}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
      {filtered.map(m=>{const pct=m.progress;const sc=pct===100?C.green:pct>0?C.amber:C.muted;return(<div key={m.id} style={{background:C.surface,border:`1px solid ${pct>0&&pct<100?C.amber+"30":pct===100?C.green+"30":C.border}`,borderRadius:10,padding:"13px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}><span style={{fontSize:22}}>{m.icon}</span><Chip color={m.level==="Beginner"?C.green:m.level==="Intermediate"?C.amber:C.red} bg={m.level==="Beginner"?C.greenDim+"30":m.level==="Intermediate"?C.amberDim+"30":C.redDim+"30"}>{m.level}</Chip></div>
        <div style={{color:C.white,fontSize:12,fontWeight:600,marginBottom:4,lineHeight:1.3}}>{m.title}</div>
        <div style={{fontSize:11,color:C.muted,marginBottom:8,lineHeight:1.5}}>{m.desc}</div>
        <div style={{display:"flex",gap:8,fontSize:10,color:C.muted,marginBottom:10}}><span>⏱ {m.duration}</span><span>🌐 {m.lang}</span></div>
        <div style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:10,color:C.muted}}>Progress</span><span style={{fontSize:10,color:sc,fontWeight:600}}>{pct===100?"Completed ✓":pct>0?`${pct}% in progress`:"Not started"}</span></div><div style={{height:4,background:C.surface2,borderRadius:2}}><div style={{height:"100%",borderRadius:2,background:sc,width:`${pct}%`,transition:"width .5s"}}/></div></div>
        <button style={{width:"100%",background:pct===100?C.green+"20":C.accent+"20",border:`1px solid ${pct===100?C.green:C.accent}`,color:pct===100?C.green:C.accent,fontSize:11,padding:"7px",borderRadius:7,cursor:"pointer",fontWeight:500}}>{pct===100?"Review ↺":pct>0?"Continue →":"Start →"}</button>
      </div>);})}
    </div>
  </div>);
}

// ── Alerts ─────────────────────────────────────────────────────
function AlertsView({alerts,setAlerts}){
  const mark=id=>setAlerts(prev=>prev.map(a=>a.id===id?{...a,read:true}:a));
  const te={breach:"🌡️",cert:"🏆",data:"📊",species:"🧬",reorder:"📦",expiry:"⏰"};
  return(<div>
    <H title="Alerts Centre" sub="Auto-generated by IoT sensors, inventory system, cert registry & data validation engine"/>
    <InfoBox color={C.accent} icon="⚡"><strong>Gap fix:</strong> All alerts are automated — no manual monitoring. Cold-chain breaches from IoT, cert expiries from registry, stock triggers from inventory engine.</InfoBox>
    {["high","medium","low"].map(sev=>{const group=alerts.filter(a=>a.sev===sev);if(!group.length)return null;const sc=sev==="high"?C.red:sev==="medium"?C.amber:C.muted;return(<div key={sev} style={{marginBottom:14}}>
      <div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:".07em",fontWeight:700,marginBottom:7}}>{sev} priority — {group.filter(a=>!a.read).length} unread</div>
      {group.map(a=>(<div key={a.id} style={{background:a.read?C.surface:C.surface2,border:`1px solid ${a.read?C.border:sc+"45"}`,borderRadius:9,padding:"11px",marginBottom:7,opacity:a.read?.6:1}}>
        <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
          <div style={{width:30,height:30,borderRadius:"50%",background:sc+"18",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:14}}>{te[a.type]||"⚠️"}</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:6}}><span style={{fontSize:12,color:C.white,fontWeight:500}}>{a.title}</span><SevBadge sev={sev}/></div>
            <div style={{fontSize:11,color:C.muted,margin:"4px 0 7px",lineHeight:1.55}}>{a.msg}</div>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:10,color:C.muted}}>⏰ {a.time}</span>
              <span style={{fontSize:10,color:C.muted,fontFamily:"monospace"}}>{a.batchId}</span>
              <button style={{marginLeft:"auto",background:sc+"20",border:`1px solid ${sc}40`,color:sc,fontSize:10,padding:"3px 9px",borderRadius:5,cursor:"pointer"}}>{a.action} →</button>
              {!a.read&&<button onClick={()=>mark(a.id)} style={{background:"none",border:`1px solid ${C.border}`,color:C.muted,fontSize:10,padding:"3px 9px",borderRadius:5,cursor:"pointer"}}>Mark read</button>}
            </div>
          </div>
        </div>
      </div>))}
    </div>);})}
  </div>);
}

// ── Consumer ───────────────────────────────────────────────────
function ConsumerView({batches}){
  const[query,setQuery]=useState("");const[found,setFound]=useState(null);const[searched,setSearched]=useState(false);
  const doSearch=()=>{setSearched(true);setFound(batches.find(b=>b.id===query.trim()||b.id.toLowerCase().includes(query.toLowerCase()))||null);};
  return(<div>
    <H title="Consumer Transparency Portal" sub="Scan product QR or enter batch ID — see the full verified journey"/>
    <InfoBox color={C.green} icon="📷"><strong>Gap fix:</strong> Every product has a public QR trace. 89% of consumers want to know how their seafood is produced (Norwegian Seafood Council, 2024).</InfoBox>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"20px",marginBottom:12,textAlign:"center"}}>
      <div style={{fontSize:48,marginBottom:8}}>📷</div>
      <div style={{color:C.muted,fontSize:12,marginBottom:14}}>Scan product QR code, or enter a batch ID:</div>
      <div style={{display:"flex",gap:8,maxWidth:380,margin:"0 auto"}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSearch()} placeholder="e.g. AQ-2026-00841" style={{...fld,fontFamily:"monospace",fontSize:12,flex:1}}/>
        <button onClick={doSearch} style={{background:C.accent,color:"#000",border:"none",borderRadius:7,padding:"9px 16px",fontSize:12,fontWeight:700,cursor:"pointer"}}>Trace</button>
      </div>
      <div style={{marginTop:7,fontSize:10,color:C.muted}}>Try: AQ-2026-00841 · AQ-2026-00902 · AQ-2026-00764</div>
    </div>
    {searched&&!found&&<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"24px",textAlign:"center",color:C.muted,fontSize:13}}>No batch found. Check the ID on your product packaging.</div>}
    {found&&(<div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}><div><h3 style={{color:C.white,fontSize:15,fontWeight:700,margin:0}}>{found.species}</h3><div style={{color:C.muted,fontSize:11,fontStyle:"italic"}}>{found.sciName}</div><div style={{color:C.muted,fontSize:11,marginTop:3}}>📍 {found.origin}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:28,fontWeight:700,color:C.green}}>A+</div><div style={{fontSize:10,color:C.muted}}>Sustainability</div></div></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>
        <div style={{background:C.surface2,borderRadius:8,padding:"10px",textAlign:"center"}}><div style={{fontSize:18,fontWeight:700,color:C.accent,fontFamily:"monospace"}}>{found.currentStage}/6</div><div style={{fontSize:10,color:C.muted}}>Stages verified</div></div>
        <div style={{background:C.surface2,borderRadius:8,padding:"10px",textAlign:"center"}}><div style={{fontSize:18,fontWeight:700,color:C.green,fontFamily:"monospace"}}>2.1 kg</div><div style={{fontSize:10,color:C.muted}}>CO₂e / kg</div></div>
        <div style={{background:C.surface2,borderRadius:8,padding:"10px",textAlign:"center"}}><div style={{fontSize:18,fontWeight:700,color:C.amber,fontFamily:"monospace"}}>4 days</div><div style={{fontSize:10,color:C.muted}}>Since harvest</div></div>
      </div>
      <div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".07em",marginBottom:10}}>Verified Journey</div>
      {found.stages.map((stage,i)=>{const st=STAGES[i];return(<div key={i} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:8}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}><div style={{width:24,height:24,borderRadius:"50%",background:stage.done?st.color:C.surface2,border:`2px solid ${stage.done?st.color:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:stage.done?"#000":C.muted}}>{stage.done?"✓":i+1}</div>{i<5&&<div style={{width:2,height:18,background:stage.done?st.color:C.border,marginTop:2}}/>}</div>
        <div style={{flex:1,paddingBottom:3}}><div style={{fontSize:12,color:stage.done?C.white:C.muted,fontWeight:500}}>{st.emoji} Stage {i+1}: {st.name}</div><div style={{fontSize:10,color:C.muted,fontFamily:"monospace"}}>{stage.done?`${stage.op} · ${stage.time} · ${stage.hash}`:"Pending"}</div></div>
        {stage.done&&<span style={{color:C.green,fontSize:14,marginTop:2}}>✓</span>}
      </div>);})}
      <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:8}}>{found.certs.map(c=>(<span key={c} style={{background:"#001E2E",color:C.accent,fontSize:9,padding:"2px 7px",borderRadius:4,fontFamily:"monospace"}}>🏆 {c}</span>))}</div>
      <div style={{marginTop:12,background:C.surface2,borderRadius:8,padding:"9px 12px",fontSize:11,color:C.muted}}>🔒 {found.currentStage} of 6 stages verified on-chain. Immutable and tamper-proof.</div>
    </div>)}
  </div>);
}

// ── Onboarding ─────────────────────────────────────────────────
function OnboardingView({onAdd,setView}){
  const[step,setStep]=useState(0);const[form,setForm]=useState({});const[done,setDone]=useState(false);const[newId,setNewId]=useState("");
  const set=(k,v)=>setForm(p=>({...p,[k]:v}));
  const schema=STAGE_FORMS[0];
  const extra=[{key:"offline",label:"Low-connectivity area?",type:"select",opts:["No — online","Yes — offline sync"]},{key:"language",label:"Preferred language",type:"select",opts:["English","French","Swahili","Vietnamese","Bahasa Indonesia"]},{key:"small",label:"Small-scale producer (< 100 t/yr)?",type:"select",opts:["Yes","No"]}];
  const allFields=[...schema,...extra];const half=Math.ceil(allFields.length/2);
  const steps=[{title:"Batch Origin & Species",fields:allFields.slice(0,half)},{title:"Quality, Certifications & Settings",fields:allFields.slice(half)}];
  const submit=()=>{
    const id=`AQ-2026-${String(Math.floor(Math.random()*89000+10000))}`;setNewId(id);
    const records={};schema.forEach(f=>{if(form[f.key])records[f.label]=form[f.key];});records["Data Source"]=form.offline?.includes("Yes")?"📝 Offline sync":"🔗 Blockchain entry";records["Registered"]=new Date().toLocaleString();
    onAdd({id,species:form.species||"Unknown",sciName:"",origin:form.origin||"—",dest:"TBD",currentStage:1,status:"on-track",weight:Number(form.weight)||0,certs:form.certId?[form.certId]:[],iot:form.offline?.includes("Yes")?"Manual (offline sync)":"Hybrid",stages:STAGES.map((_,i)=>({id:i,done:i===0,time:i===0?new Date().toLocaleString():"—",hash:i===0?makeHash():"—",op:[form.operator||"Farm","Processing","Logistics","Wholesale","Retail","Consumer"][i],breach:false,records:i===0?records:{}}))});
    setDone(true);
  };
  if(done)return(<div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"50px 20px",textAlign:"center"}}><div style={{fontSize:48,marginBottom:12}}>✅</div><h3 style={{color:C.white,fontSize:17,fontWeight:700,margin:"0 0 8px"}}>Batch registered on blockchain!</h3><p style={{color:C.muted,fontSize:13,maxWidth:340,lineHeight:1.6,margin:"0 0 6px"}}>Stage 1 block created. The batch is now traceable across all 6 stages.</p><div style={{fontFamily:"monospace",color:C.accent,fontSize:14,marginBottom:18}}>{newId}</div><div style={{display:"flex",gap:8}}><button onClick={()=>{setDone(false);setStep(0);setForm({});setView("tracking");}} style={{background:C.accent,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontSize:13,fontWeight:700,cursor:"pointer"}}>View in Tracker →</button><button onClick={()=>{setDone(false);setStep(0);setForm({});}} style={{background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"10px 20px",fontSize:13,cursor:"pointer"}}>Register Another</button></div></div>);
  return(<div>
    <H title="Register New Batch" sub="Simplified onboarding · mobile-friendly · offline-capable · multilingual"/>
    <InfoBox color={C.accent} icon="🌍"><strong>Gap fix:</strong> Designed for low-literacy small-scale farmers. Works offline, syncs automatically, available in 5 languages.</InfoBox>
    <div style={{display:"flex",alignItems:"center",marginBottom:18}}>
      {steps.map((s,i)=>(<div key={i} style={{display:"flex",alignItems:"center",flex:1}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}><div style={{width:28,height:28,borderRadius:"50%",background:i<step?C.green:i===step?C.accent:C.surface2,border:`2px solid ${i<=step?i<step?C.green:C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:i<=step?"#000":C.muted}}>{i<step?"✓":i+1}</div><div style={{fontSize:10,color:i===step?C.white:C.muted,marginTop:4,textAlign:"center"}}>{s.title}</div></div>
        {i<steps.length-1&&<div style={{height:2,width:14,background:i<step?C.green:C.border,flexShrink:0,marginBottom:20}}/>}
      </div>))}
    </div>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"18px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {steps[step].fields.map(f=>(<div key={f.key}><label style={{display:"block",fontSize:11,color:C.muted,marginBottom:4,fontWeight:500}}>{f.label}</label><FI field={f} value={form[f.key]||""} onChange={v=>set(f.key,v)}/></div>))}
      </div>
      <div style={{display:"flex",gap:8,marginTop:16}}>
        {step>0&&<button onClick={()=>setStep(step-1)} style={{flex:1,background:"none",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"10px",cursor:"pointer",fontSize:12}}>← Back</button>}
        {step<steps.length-1?<button onClick={()=>setStep(step+1)} style={{flex:2,background:C.accent,border:"none",color:"#000",borderRadius:8,padding:"10px",cursor:"pointer",fontSize:12,fontWeight:700}}>Continue →</button>:<button onClick={submit} style={{flex:2,background:C.green,border:"none",color:"#000",borderRadius:8,padding:"10px",cursor:"pointer",fontSize:12,fontWeight:700}}>🔗 Register on Blockchain</button>}
      </div>
    </div>
  </div>);
}

// ── Root ───────────────────────────────────────────────────────
export default function AquaChainPro(){
  const[view,setView]=useState("dashboard");
  const[batches,setBatches]=useState(INIT_BATCHES);
  const[alerts,setAlerts]=useState(INIT_ALERTS);
  const[inventory,setInventory]=useState(INIT_INVENTORY);
  const[sensor,setSensor]=useState(()=>genSensorHistory(40));

  useEffect(()=>{
    const id=setInterval(()=>{setSensor(prev=>{const last=prev[prev.length-1];const now=new Date();const t=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`;return[...prev.slice(-39),{t,temp:+Math.max(0.5,Math.min(3.8,last.temp+(Math.random()-.5)*.15)).toFixed(2),o2:+Math.max(7.5,Math.min(11.5,last.o2+(Math.random()-.5)*.1)).toFixed(2),ph:+Math.max(6.8,Math.min(7.8,last.ph+(Math.random()-.5)*.04)).toFixed(2),sal:+Math.max(30,Math.min(34,last.sal+(Math.random()-.5)*.1)).toFixed(1)}];});},2000);
    return()=>clearInterval(id);
  },[]);

  const unread=alerts.filter(a=>!a.read).length;
  return(<div style={{background:C.bg,minHeight:"100vh",color:C.text,fontSize:13}}>
    <style>{`*{box-sizing:border-box;margin:0;padding:0;}input,select,button{font-family:inherit;}::-webkit-scrollbar{width:3px;height:3px;}::-webkit-scrollbar-thumb{background:#1A3A5C;border-radius:2px;}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}a{transition:opacity .15s;}a:hover{opacity:.8;}`}</style>
    <Nav view={view} setView={setView} alertCount={unread}/>
    <div style={{padding:"16px",maxWidth:900,margin:"0 auto"}}>
      {view==="dashboard" && <DashboardView batches={batches} alerts={alerts} inventory={inventory} setView={setView}/>}
      {view==="tracking"  && <TrackingView  batches={batches} setBatches={setBatches}/>}
      {view==="iot"       && <IoTView       sensorData={sensor}/>}
      {view==="inventory" && <InventoryView inventory={inventory} setInventory={setInventory}/>}
      {view==="market"    && <MarketView/>}
      {view==="buyers"    && <BuyersView/>}
      {view==="certs"     && <CertView/>}
      {view==="training"  && <TrainingView/>}
      {view==="alerts"    && <AlertsView    alerts={alerts} setAlerts={setAlerts}/>}
      {view==="consumer"  && <ConsumerView  batches={batches}/>}
      {view==="onboard"   && <OnboardingView onAdd={b=>setBatches(prev=>[b,...prev])} setView={setView}/>}
    </div>
  </div>);
}
