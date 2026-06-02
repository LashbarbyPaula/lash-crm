/* @jsxRuntime classic */
import React,{useState,useRef,useEffect} from "react";
const _FONTS=document.createElement("link");_FONTS.rel="stylesheet";_FONTS.href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap";document.head.appendChild(_FONTS);
const _STYLE=document.createElement("style");_STYLE.textContent="*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}body{margin:0;overflow-x:hidden;}input,select,textarea,button{font-family:inherit;}@media(max-width:767px){.page-wrap{padding:14px 14px 24px!important;}.stats-grid{grid-template-columns:repeat(2,1fr)!important;}.hide-mobile{display:none!important;}.full-mobile{width:100%!important;max-width:100%!important;}}";document.head.appendChild(_STYLE);
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,"0");
const fmtD=d=>{if(!d)return"";return new Date(d+"T00:00").toLocaleDateString("en-GB",{month:"short",day:"numeric",year:"numeric"});};
const fmtT=t=>{if(!t)return"";const[h,m]=t.split(":");const hr=parseInt(h);return`${hr>12?hr-12:hr||12}:${m} ${hr>=12?"PM":"AM"}`;};
const tod=()=>new Date().toISOString().split("T")[0];
const addWks=(ds,w)=>{const d=new Date(ds+"T00:00");d.setDate(d.getDate()+w*7);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;};
const daysBetween=(d1,d2)=>Math.round((new Date(d2+"T00:00")-new Date(d1+"T00:00"))/86400000);
const t2m=t=>{if(!t)return 0;const[h,m]=t.split(":");return parseInt(h)*60+parseInt(m);};
const m2t=m=>pad(Math.floor(m/60))+":"+pad(m%60);
const durMins=dur=>{if(!dur)return 60;if(dur==="30 min")return 30;if(dur==="45 min")return 45;const x=dur.match(/([\d.]+)\s*hr/);return x?Math.round(parseFloat(x[1])*60):60;};
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DABBR=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DURS=["30 min","45 min","1 hr","1.5 hr","2 hr","2.5 hr","3 hr"];
const DTYPES=["Consent / Waiver","Client Intake Form","Patch Test Form","Other"];
const CURRS=[{code:"GBP",sym:"\u00a3",label:"GBP"},{code:"EUR",sym:"\u20ac",label:"EUR"},{code:"USD",sym:"$",label:"USD"},{code:"PLN",sym:"zl",label:"PLN"}];
const SVCS_DEFAULT=[
  {id:"c1",cat:"Classic (1:1)",variants:[{id:"v1a",name:"New Set",price:50,dur:"2 hr"},{id:"v1b",name:"Infill 3wks",price:35,dur:"1 hr"},{id:"v1c",name:"Infill 4wks",price:40,dur:"1.5 hr"}]},
  {id:"c2",cat:"Natural (2-3D)",variants:[{id:"v2a",name:"New Set",price:55,dur:"2 hr"},{id:"v2b",name:"Infill 3wks",price:40,dur:"1 hr"},{id:"v2c",name:"Infill 4wks",price:45,dur:"1.5 hr"}]},
  {id:"c3",cat:"Light Volume (4-6D)",variants:[{id:"v3a",name:"New Set",price:60,dur:"2.5 hr"},{id:"v3b",name:"Infill 3wks",price:45,dur:"1 hr"},{id:"v3c",name:"Infill 4wks",price:50,dur:"1.5 hr"}]},
  {id:"c4",cat:"7-10D",variants:[{id:"v4a",name:"New Set",price:70,dur:"2.5 hr"},{id:"v4b",name:"Infill 3wks",price:55,dur:"1.5 hr"},{id:"v4c",name:"Infill 4wks",price:60,dur:"2 hr"}]},
  {id:"c5",cat:"Other",variants:[{id:"v5a",name:"Lash Lift & Tint",price:45,dur:"1 hr"},{id:"v5b",name:"Removal Only",price:15,dur:"30 min"},{id:"v5c",name:"Bottom Lashes",price:20,dur:"30 min"}]},
];
const flatSvcs=cats=>cats.flatMap(c=>c.variants.map(v=>({...v,cat:c.cat,full:c.cat+" - "+v.name})));
const SCHED_DEFAULT={Mon:{open:true,start:"09:00",end:"18:00"},Tue:{open:true,start:"09:00",end:"18:00"},Wed:{open:true,start:"09:00",end:"18:00"},Thu:{open:true,start:"09:00",end:"18:00"},Fri:{open:true,start:"09:00",end:"17:00"},Sat:{open:true,start:"10:00",end:"15:00"},Sun:{open:false,start:"10:00",end:"14:00"}};
const TEMPLATES_DEFAULT=[
  {id:"t1",name:"Booking Confirmation",category:"booking",body:"Hi {firstName}! Your {service} appointment is confirmed for {date} at {time}. If you need to reschedule please give us 24hrs notice. See you soon! {studioName}"},
  {id:"t2",name:"Appointment Reminder",category:"reminder",body:"Hi {firstName}, just a reminder your {service} is tomorrow at {time}. Please arrive with clean lashes (no mascara). See you then! {studioName}"},
  {id:"t3",name:"Aftercare Instructions",category:"aftercare",body:"Hi {firstName}, thank you for visiting us today! Here are your lash aftercare tips: avoid water for 24hrs, no oil-based products near eyes, brush gently daily. See you for your infill in 3-4 weeks! {studioName}"},
  {id:"t4",name:"Rebooking Nudge",category:"rebooking",body:"Hi {firstName}, it has been a while since we saw you! Your lashes might be ready for a refresh. We have availability this week - reply to book your {preferredService}. {studioName}"},
  {id:"t5",name:"Glue Info & Patch Test",category:"reminder",body:"Hi {firstName}, just a heads up - the glue I use does not require a patch test for most clients. However, if you have sensitive skin or have had reactions to lash adhesive before, just message me and we can arrange one before your appointment. See you on {date}! {studioName}"},
  {id:"t6",name:"Referral Invite",category:"referral",body:"Hi {firstName}, did you know you can get {referralDiscount}% off your next visit by recommending a friend? Share your code {referralCode} and when they complete their first appointment you both get a discount! {studioName}"},
];
const PRODUCTS_DEFAULT=[
  {id:"p1",name:"Aftercare Kit",desc:"Lash shampoo + brush + aftercare card",price:12},
  {id:"p2",name:"Lash Shampoo",desc:"Gentle foaming lash cleanser",price:8},
];
const SETTINGS_DEFAULT={loyaltyEnabled:true,loyaltyEvery:5,loyaltyDiscount:10,referralEnabled:true,referralDiscount:10,fillWarnWeeks:4,newSetLabel:"New Set",studioName:"Lash Studio",ownerName:"Studio Lash",currency:"GBP",services:SVCS_DEFAULT,schedule:SCHED_DEFAULT,depositEnabled:true,depositAmount:20,revolutHandle:"",depositNote:"Non-refundable booking deposit.",products:PRODUCTS_DEFAULT,overdueWeeks:6};
const buildRevLink=(h,amt,cur,note)=>h?`https://revolut.me/${h}/${amt}${cur}?note=${encodeURIComponent(note||"Deposit")}`:"";
const makeRefCode=client=>((client.firstName||"").slice(0,3)+(client.lastName||"").slice(0,3)).toUpperCase().replace(/[^A-Z]/g,"")+(client.id||"").slice(-3).toUpperCase();
const buildNotif=(type,client,appt,sn)=>{const s=appt.service,ds=fmtD(appt.date)+" at "+fmtT(appt.time),n=sn||"Lash Studio";
  if(type==="bsms") return`[SMS to ${client.phone}] Hi ${client.firstName}! Your ${s} is confirmed for ${ds}. - ${n}`;
  if(type==="bemail") return`[EMAIL to ${client.email}] Subject: Confirmed\n\nHi ${client.firstName},\n\nYour ${s} is confirmed for ${ds}.\n\n${n}`;
  if(type==="rsms") return`[SMS to ${client.phone}] Reminder: ${s} tomorrow at ${fmtT(appt.time)}. - ${n}`;
  if(type==="remail") return`[EMAIL to ${client.email}] Subject: Reminder\n\nHi ${client.firstName},\n${s} tomorrow at ${fmtT(appt.time)}.\n\n${n}`;
  return"";};
const C0={id:"c1",referralCode:"SOPMAR1",referralRewardPending:false,firstName:"Sophia",lastName:"Martinez",email:"sophia@example.com",phone:"555-0101",dob:"1992-07-14",notes:"Latex allergy. D curl.",preferredService:"Classic (1:1) - New Set",referralSource:"Instagram",totalVisits:8,lastVisit:"2026-05-10",documents:[],visitPhotos:{}};
const C1={id:"c2",referralCode:"EMMCHE2",referralRewardPending:false,firstName:"Emma",lastName:"Chen",email:"emma@example.com",phone:"555-0102",dob:"1995-03-22",notes:"Sensitive eyes.",preferredService:"Natural (2-3D) - Infill 3wks",referralSource:"Friend",totalVisits:5,lastVisit:"2026-05-18",documents:[],visitPhotos:{}};
const C2={id:"c3",referralCode:"AVAJOH3",referralRewardPending:false,firstName:"Ava",lastName:"Johnson",email:"ava@example.com",phone:"555-0103",dob:"1998-11-05",notes:"Natural look.",preferredService:"Light Volume (4-6D) - New Set",referralSource:"Google",totalVisits:3,lastVisit:"2026-04-30",documents:[],visitPhotos:{}};
const DEMO_CLIENTS=[C0,C1,C2];
const DEMO_APPTS=[
  {id:"a1",clientId:"c1",service:"Classic (1:1) - Infill 4wks",date:"2026-06-03",time:"10:00",duration:"1.5 hr",price:40,status:"confirmed",notes:"Inner corners"},
  {id:"a2",clientId:"c2",service:"Natural (2-3D) - Infill 3wks",date:"2026-06-04",time:"14:00",duration:"1 hr",price:40,status:"confirmed",notes:""},
  {id:"a3",clientId:"c3",service:"Light Volume (4-6D) - New Set",date:"2026-06-10",time:"11:00",duration:"2.5 hr",price:60,status:"pending",notes:"New client"},
  {id:"a4",clientId:"c1",service:"Classic (1:1) - New Set",date:"2026-05-10",time:"09:00",duration:"2 hr",price:50,status:"completed",notes:"",checkoutPayMethod:"card",checkoutTotal:50},
];
export default function App(){
  const[view,setView]=useState("dashboard");
  const[sidebarOpen,setSidebarOpen]=useState(false);
  const[winW,setWinW]=useState(typeof window!=="undefined"?window.innerWidth:1200);
  useEffect(()=>{const h=()=>setWinW(window.innerWidth);window.addEventListener("resize",h);return()=>window.removeEventListener("resize",h);},[]);
  const isMobile=winW<768;
  const isTablet=winW>=768&&winW<1100;
  const showSidebar=!isMobile&&!isTablet||sidebarOpen;
  const[clients,setClients]=useState(DEMO_CLIENTS);
  const[appts,setAppts]=useState(DEMO_APPTS);
  const[notifs,setNotifs]=useState([]);
  const[settings,setSettings]=useState(SETTINGS_DEFAULT);
  const[blocks,setBlocks]=useState([]);
  const[selClient,setSelClient]=useState(null);
  const[selAppt,setSelAppt]=useState(null);
  const[selBlock,setSelBlock]=useState(null);
  const[modal,setModal]=useState(null);
  const[toast,setToast]=useState(null);
  const[calMo,setCalMo]=useState({year:2026,month:5});
  const sym=(CURRS.find(c=>c.code===settings.currency)||CURRS[0]).sym;
  const fmtP=p=>(p!=null&&p!=="")?(sym+p):"-";
  const showToast=(msg,type="ok")=>{setToast({msg,type});setTimeout(()=>setToast(null),3000);};
  const addNotif=n=>setNotifs(p=>[{id:uid(),...n,time:new Date().toLocaleTimeString()},...p]);
  const sendNotif=(type,client,appt)=>{addNotif({type,msg:buildNotif(type,client,appt,settings.studioName)});showToast((type.includes("sms")?"SMS":"Email")+" sent to "+client.firstName+"!");};
  const getClient=id=>clients.find(c=>c.id===id);
  const upcoming=appts.filter(a=>a.date>=tod()&&a.status!=="cancelled").sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
  const gapWarn=(cid,newDate)=>{const prev=appts.filter(a=>a.clientId===cid&&a.status==="completed"&&a.date<newDate).sort((a,b)=>b.date.localeCompare(a.date));if(!prev.length)return null;const days=daysBetween(prev[0].date,newDate);return days>=settings.fillWarnWeeks*7?{days,lastDate:prev[0].date,weeks:Math.floor(days/7)}:null;};
  const addAppt=(data,isRebook=false)=>{
  const client=clients.find(c=>c.id===data.clientId);
  const isNew=client&&client.totalVisits===0;
  let depLink=null;
  if(!isRebook&&isNew&&settings.depositEnabled&&settings.revolutHandle) depLink=buildRevLink(settings.revolutHandle,settings.depositAmount||20,settings.currency||"GBP",settings.depositNote||"Booking deposit");
  const appt={id:uid(),status:"confirmed",depositLink:depLink,depositPaid:false,...data};
  setAppts(p=>[...p,appt]);
  if(client){if(client.phone)sendNotif("bsms",client,appt);if(client.email)sendNotif("bemail",client,appt);if(!isRebook)setClients(p=>p.map(c=>c.id===client.id?{...c,totalVisits:c.totalVisits+1}:c));}
  setModal(null);showToast(isRebook?"Next appt booked!":"Appointment booked!");
  };
  const sp={settings,sym,fmtP,gapWarn,getClient};
  const NAV=[{id:"dashboard",label:"Dashboard"},{id:"clients",label:"Clients"},{id:"calendar",label:"Calendar"},{id:"appointments",label:"Appointments"},{id:"sales",label:"Sales"},{id:"templates",label:"Templates"},{id:"forms",label:"Forms"},{id:"reports",label:"Reports"},{id:"notifications",label:"Notifications",badge:notifs.filter(n=>!n.read).length},{id:"settings",label:"Settings"}];
  const navTo=(id)=>{setView(id);setSidebarOpen(false);};
  return(
  <div style={S.root}>
  {(isMobile||isTablet)&&sidebarOpen&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:40}} onClick={()=>setSidebarOpen(false)}/>}
  <aside style={{...S.sidebar,...((isMobile||isTablet)&&!sidebarOpen?{display:"none"}:{}),
    ...((isMobile||isTablet)&&sidebarOpen?{position:"fixed",top:0,left:0,height:"100%",zIndex:50,boxShadow:"4px 0 24px rgba(0,0,0,0.5)"}:{})}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"0 24px 24px",borderBottom:"1px solid rgba(212,185,143,0.08)",marginBottom:20}}>
    <div style={S.logo}><div style={S.logoMark}>LASH STUDIO</div><div style={S.logoTitle}>by Paula</div><div style={S.logoSub}>Management System</div></div>
    {(isMobile||isTablet)&&<button onClick={()=>setSidebarOpen(false)} style={{background:"none",border:"none",color:"rgba(180,165,148,0.5)",fontSize:20,cursor:"pointer",padding:0,lineHeight:1}}>x</button>}
  </div>
  <nav style={S.nav}>{NAV.map(item=><button key={item.id} style={{...S.navBtn,...(view===item.id?S.navActive:{})}} onClick={()=>navTo(item.id)}><span>{item.label}</span>{item.badge>0&&<span style={S.badge}>{item.badge}</span>}</button>)}</nav>
  <div style={S.sidebarFoot}><div style={S.avatar}>{settings.ownerName.slice(0,2).toUpperCase()}</div><div style={{fontSize:12,color:"#f5ede0"}}>{settings.ownerName}</div></div>
  </aside>
  <main style={{...S.main,...(isMobile?{paddingBottom:0}:{})}}>
  {(isMobile||isTablet)&&<div style={{background:"#141210",borderBottom:"1px solid rgba(212,185,143,0.1)",padding:"12px 16px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:30}}>
    <button onClick={()=>setSidebarOpen(true)} style={{background:"none",border:"none",cursor:"pointer",padding:"4px 6px",display:"flex",flexDirection:"column",gap:4}}>
      <div style={{width:20,height:1.5,background:"#d4b98f",borderRadius:2}}/><div style={{width:14,height:1.5,background:"#d4b98f",borderRadius:2}}/><div style={{width:20,height:1.5,background:"#d4b98f",borderRadius:2}}/>
    </button>
    <div style={{fontSize:14,fontWeight:300,color:"#f5ede0",fontFamily:"'Cormorant Garamond','Georgia',serif",letterSpacing:1,fontStyle:"italic",flex:1}}>{NAV.find(n=>n.id===view)?.label||"Dashboard"}</div>
    <button style={{background:"linear-gradient(135deg,#c9a96e,#b8935a)",color:"#0f0d0b",border:"none",borderRadius:6,padding:"7px 14px",fontSize:11,fontWeight:600,cursor:"pointer",letterSpacing:0.8,textTransform:"uppercase"}} onClick={()=>setModal("addAppt")}>+ Book</button>
  </div>}
  {view==="dashboard"&&<Dashboard clients={clients} appts={appts} upcoming={upcoming} getClient={getClient} setView={setView} setModal={setModal} fmtP={fmtP} sym={sym} settings={settings} isMobile={isMobile}/>}
  {view==="clients"&&<Clients clients={clients} setClients={setClients} setSelClient={setSelClient} setModal={setModal} appts={appts} showToast={showToast} fmtP={fmtP} settings={settings} isMobile={isMobile}/>}
  {view==="calendar"&&<CalView appts={appts} setAppts={setAppts} getClient={getClient} calMo={calMo} setCalMo={setCalMo} setModal={setModal} blocks={blocks} settings={settings} setSelBlock={setSelBlock} setSelAppt={setSelAppt}/>}
  {view==="appointments"&&<ApptList appts={appts} setAppts={setAppts} getClient={getClient} setSelAppt={setSelAppt} setModal={setModal} sendNotif={sendNotif} showToast={showToast} clients={clients} settings={settings} gapWarn={gapWarn} fmtP={fmtP} sym={sym} setClients={setClients} isMobile={isMobile}/>}
  {view==="sales"&&<Sales appts={appts} setAppts={setAppts} getClient={getClient} settings={settings} fmtP={fmtP} sym={sym} showToast={showToast} setSelAppt={setSelAppt} setModal={setModal}/>}
  {view==="templates"&&<Templates clients={clients} appts={appts} settings={settings} showToast={showToast}/>}
  {view==="forms"&&<FormsPage clients={clients} setClients={setClients} showToast={showToast} settings={settings}/>}
  {view==="reports"&&<Reports appts={appts} clients={clients} settings={settings} fmtP={fmtP} sym={sym} showToast={showToast}/>}
  {view==="notifications"&&<Notifs notifs={notifs} setNotifs={setNotifs}/>}
  {view==="settings"&&<SettingsPage settings={settings} setSettings={setSettings} showToast={showToast}/>}
  </main>
  {modal==="addClient"&&<ClientModal settings={settings} onClose={()=>setModal(null)} onSave={d=>{const nc={id:uid(),totalVisits:0,lastVisit:"",documents:[],visitPhotos:{},referralRewardPending:false,...d};nc.referralCode=makeRefCode(nc);if(d.referralCodeUsed){const ref=clients.find(x=>x.referralCode===d.referralCodeUsed.toUpperCase());if(ref){nc.referredBy=ref.id;nc.referralDiscount=settings.referralDiscount||10;showToast("Referral code applied! "+ref.firstName+" will get a reward after this client's first visit.");}}setClients(p=>[...p,nc]);setModal(null);if(!d.referralCodeUsed)showToast("Client added!");}}/>}
  {modal==="editClient"&&selClient&&<ClientModal initial={selClient} settings={settings} onClose={()=>setModal(null)} onSave={d=>{setClients(p=>p.map(c=>c.id===selClient.id?{...c,...d}:c));setModal(null);showToast("Updated!");}}/>}
  {modal==="addAppt"&&<ApptModal clients={clients} {...sp} onClose={()=>setModal(null)} onSave={d=>addAppt(d,false)}/>}
  {modal==="rebookAppt"&&selAppt&&<ApptModal initial={selAppt} clients={clients} {...sp} isRebook onClose={()=>setModal(null)} onSave={d=>addAppt(d,true)}/>}
  {modal==="editAppt"&&selAppt&&<ApptModal initial={selAppt} clients={clients} {...sp} onClose={()=>setModal(null)} onSave={d=>{setAppts(p=>p.map(a=>a.id===selAppt.id?{...a,...d}:a));setModal(null);showToast("Updated!");}}/>}
  {modal==="checkout"&&selAppt&&<Checkout appt={selAppt} getClient={getClient} clients={clients} settings={settings} fmtP={fmtP} sym={sym} onClose={()=>setModal(null)} onSave={d=>{
  setAppts(p=>p.map(a=>a.id===selAppt.id?{...a,...d,status:"completed"}:a));
  if(cl2&&cl2.referralRewardPending) setClients(p=>p.map(x=>x.id===cl2.id?{...x,referralRewardPending:false}:x));
  const completedClient=clients.find(x=>x.id===selAppt.clientId);
  if(completedClient&&completedClient.referredBy&&completedClient.totalVisits<=1){
  setClients(p=>p.map(c=>c.id===completedClient.referredBy?{...c,referralRewardPending:true}:c));
  addNotif({type:"referral",msg:"Referral reward unlocked for "+((clients.find(x=>x.id===completedClient.referredBy)||{}).firstName||"client")+" - "+settings.referralDiscount+"% off their next visit!"});
  showToast("Referral reward unlocked for referrer!");
  } else {
  showToast("Checkout done!");
  }
  setModal(null);
}}/>}
  {modal==="visitPhotos"&&selAppt&&<PhotosModal appt={selAppt} clients={clients} setClients={setClients} onClose={()=>setModal(null)}/>}
  {modal==="documents"&&selClient&&<DocsModal client={selClient} setClients={setClients} onClose={()=>setModal(null)} showToast={showToast}/>}
  {modal==="clientForm"&&selClient&&<ClientFormModal client={selClient} setClients={setClients} onClose={()=>setModal(null)} showToast={showToast}/>}
  {modal==="consentForm"&&selClient&&<ConsentFormModal client={selClient} setClients={setClients} onClose={()=>setModal(null)} showToast={showToast}/>}
  {modal==="addBlock"&&<BlockModal onClose={()=>setModal(null)} onSave={d=>{setBlocks(p=>[...p,{id:uid(),...d}]);setModal(null);showToast("Time blocked.");}}/>}
  {modal==="editBlock"&&selBlock&&<BlockModal initial={selBlock} onClose={()=>setModal(null)} onSave={d=>{setBlocks(p=>p.map(b=>b.id===selBlock.id?{...b,...d}:b));setModal(null);showToast("Updated.");}} onDelete={()=>{setBlocks(p=>p.filter(b=>b.id!==selBlock.id));setModal(null);showToast("Removed.");}}/>}
  {toast&&<div style={{...S.toast,background:toast.type==="err"?"#c0392b":"#2d6a4f"}}>{toast.msg}</div>}
  </div>
  );
}
function Dashboard({clients,appts,upcoming,getClient,setView,setModal,fmtP,sym,settings,isMobile}){
  const rev=appts.filter(a=>a.status==="completed").reduce((s,a)=>s+(Number(a.checkoutTotal||a.price)||0),0);
  const thisMonth=appts.filter(a=>a.date&&a.date.startsWith("2026-06")).length;
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Good morning</h1><p style={S.ps}>Your studio at a glance.</p></div><button style={S.btnP} onClick={()=>setModal("addAppt")}>+ Book</button></div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
  {[{label:"Clients",val:clients.length,col:"#d4b98f"},{label:"This Month",val:thisMonth+" appts",col:"#9abf94"},{label:"Upcoming",val:upcoming.length,col:"#a89ec0"},{label:"Revenue",val:fmtP(rev),col:"#c97a7a"}].map(s=>(
  <div key={s.label} style={S.statCard}><div style={{fontSize:22,fontWeight:400,color:s.col,marginBottom:4}}>{s.val}</div><div style={{fontSize:11,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1}}>{s.label}</div></div>
  ))}
  </div>
  <div style={S.section}>
  <div style={S.sh}><h2 style={S.st}>Upcoming Appointments</h2><button style={S.btnL} onClick={()=>setView("appointments")}>View all</button></div>
  {upcoming.length===0?<div style={S.empty}>No upcoming appointments.</div>:upcoming.map(a=>{const cl=getClient(a.clientId);return(
  <div key={a.id} style={S.aRow}><div style={{...S.aDot,background:a.status==="confirmed"?"#9abf94":"#d4b98f"}}/><div style={{flex:1}}><div style={S.aName}>{cl?cl.firstName+" "+cl.lastName:"Unknown"}</div><div style={S.aMeta}>{a.service}  .  {fmtD(a.date)} at {fmtT(a.time)}</div></div><StatusPill s={a.status}/></div>
  );})}
  </div>
  <div style={S.section}>
  <div style={S.sh}><h2 style={S.st}>Recent Clients</h2><button style={S.btnL} onClick={()=>setView("clients")}>View all</button></div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
  {clients.slice(0,4).map(c=><div key={c.id} style={{background:"#1a1714",borderRadius:10,padding:16,textAlign:"center",border:"1px solid rgba(212,185,143,0.1)"}}><div style={S.avtr}>{c.firstName[0]}{c.lastName[0]}</div><div style={{fontSize:13,fontWeight:600,color:"#f5ede0",marginBottom:3}}>{c.firstName} {c.lastName}</div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)"}}>{c.totalVisits} visits</div></div>)}
  </div>
  </div>
  <OverdueSection clients={clients} appts={appts} settings={settings} setView={setView}/>
  </div>
  );
}
function Clients({clients,setClients,setSelClient,setModal,appts,showToast,fmtP,settings,isMobile}){
  const[search,setSearch]=useState("");
  const[view,setView]=useState(null);
  const overdueWeeks=settings&&settings.overdueWeeks||6;
const todStr=tod();
const isOverdue=cl=>{const last=appts.filter(a=>a.clientId===cl.id&&a.status==="completed").sort((a,b)=>b.date.localeCompare(a.date))[0];if(!last)return cl.totalVisits>0;return daysBetween(last.date,todStr)>=overdueWeeks*7;};
const[clientFilter,setClientFilter]=useState("all");
const filtered=clients.filter(c=>(c.firstName+" "+c.lastName+" "+c.email+" "+c.phone).toLowerCase().includes(search.toLowerCase())&&(clientFilter==="all"||(clientFilter==="overdue"&&isOverdue(c))));
  if(view){
  const c=clients.find(x=>x.id===view);if(!c){setView(null);return null;}
  const ca=appts.filter(a=>a.clientId===view).sort((a,b)=>b.date.localeCompare(a.date));
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><button style={S.btnBack} onClick={()=>setView(null)}>Back to Clients</button><h1 style={S.pt}>{c.firstName} {c.lastName}</h1></div>
  <div style={{display:"flex",gap:8}}><button style={S.btnS} onClick={()=>{setSelClient(c);setModal("documents");}}>Docs ({(c.documents||[]).length})</button><button style={S.btnP} onClick={()=>{setSelClient(c);setModal("editClient");}}>Edit</button></div>
  </div>
  <div style={{display:"grid",gridTemplateColumns:"260px 1fr",gap:24}}>
  <div style={S.card}>
  <div style={{...S.avtr,width:56,height:56,fontSize:20,margin:"0 auto 14px"}}>{c.firstName[0]}{c.lastName[0]}</div>
  <h2 style={{textAlign:"center",margin:"0 0 16px",fontSize:17,color:"#f5ede0"}}>{c.firstName} {c.lastName}</h2>
  {[["Email",c.email],["Phone",c.phone],["DOB",c.dob?fmtD(c.dob):"-"],["Source",c.referralSource||"-"],["Service",c.preferredService||"-"],["Visits",""+c.totalVisits]].map(([k,v])=><div key={k} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,0.04)",fontSize:11}}><span style={{color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:0.5,fontSize:10}}>{k}</span><span style={{color:"#d4c9bc",maxWidth:130,textAlign:"right"}}>{v||"-"}</span></div>)}
  {settings&&settings.loyaltyEnabled&&(()=>{const every=settings.loyaltyEvery||5;const disc=settings.loyaltyDiscount||10;const done=appts.filter(a=>a.clientId===c.id&&a.status==="completed").length;const next=every-((done)%every);const isMilestone=done>0&&done%every===0;return<div style={{background:isMilestone?"rgba(154,191,148,0.06)":"#1a1714",border:"1px solid "+(isMilestone?"rgba(154,191,148,0.2)":"rgba(212,185,143,0.1)"),borderRadius:8,padding:"8px 12px",marginTop:12,fontSize:12}}><div style={{color:isMilestone?"#9abf94":"rgba(180,165,148,0.6)",fontWeight:600,marginBottom:2}}>{isMilestone?"Loyalty reward ready!":"Loyalty Progress"}</div><div style={{color:isMilestone?"rgba(154,191,148,0.5)":"rgba(180,165,148,0.4)"}}>{isMilestone?disc+"% off applies at next checkout":next+" more visit"+(next!==1?"s":"")+" until "+disc+"% off (visit #"+((Math.floor(done/every)+1)*every)+")"}</div><div style={{background:"rgba(212,185,143,0.1)",borderRadius:3,height:4,overflow:"hidden",marginTop:8}}><div style={{width:(((done%every)/every)*100)+"%",height:"100%",background:"#9abf94",borderRadius:3}}/></div></div>;})()}
  {c.notes&&<div style={{background:"#1a1714",borderRadius:8,padding:10,marginTop:14,fontSize:12,color:"#d4c9bc"}}><b>Notes:</b> {c.notes}</div>}
  {settings&&settings.referralEnabled&&<div style={{background:"#1a1714",borderRadius:8,padding:10,marginTop:10}}>
  <div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Referral</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.6)",marginBottom:4}}>Your code: <span style={{fontWeight:700,color:"#d4b98f",letterSpacing:1}}>{c.referralCode||makeRefCode(c)}</span></div>
  {c.referralRewardPending&&<div style={{background:"rgba(122,184,232,0.06)",border:"1px solid #2a4a6a",borderRadius:6,padding:"5px 8px",fontSize:11,color:"#7ab8e8",fontWeight:600}}>Referral reward ready - {settings.referralDiscount}% off next visit!</div>}
  {c.referredBy&&<div style={{fontSize:11,color:"rgba(180,165,148,0.4)",marginTop:4}}>Referred by: {(clients.find(x=>x.id===c.referredBy)||{}).firstName||"client"}{c.referralDiscount?" - "+c.referralDiscount+"% off 1st visit":""}</div>}
  </div>}
  </div>
  <div>
  <h3 style={{...S.st,marginBottom:14}}>Appointment History</h3>
  {ca.length===0?<div style={S.empty}>No appointments yet.</div>:ca.map(a=>{const ph=((c.visitPhotos||{})[a.id])||{};return(
  <div key={a.id} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.04)",gap:10}}>
  <div style={{flex:1}}><div style={S.aName}>{a.service}</div><div style={S.aMeta}>{fmtD(a.date)}  .  {fmtT(a.time)}  .  {a.duration}</div>
  {(ph.before||ph.after)&&<div style={{display:"flex",gap:6,marginTop:6}}>{ph.before&&<img src={ph.before} alt="Before" style={{width:54,height:54,objectFit:"cover",borderRadius:5,border:"1px solid rgba(212,185,143,0.1)"}}/>}{ph.after&&<img src={ph.after} alt="After" style={{width:54,height:54,objectFit:"cover",borderRadius:5,border:"1px solid rgba(212,185,143,0.1)"}}/>}</div>}
  </div>
  <div style={{textAlign:"right",flexShrink:0}}><StatusPill s={a.status}/>{a.price!=null&&<div style={{fontSize:12,color:"#d4b98f",marginTop:3}}>{fmtP(a.price)}</div>}</div>
  </div>
  );})}
  </div>
  </div>
  </div>
  );
  }
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Clients</h1><p style={S.ps}>{clients.length} clients</p></div><button style={S.btnP} onClick={()=>setModal("addClient")}>+ Add Client</button></div>
  <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap"}}>
  <button style={{...S.filterBtn,...(clientFilter==="all"?S.filterBtnA:{})}} onClick={()=>setClientFilter("all")}>All ({clients.length})</button>
  <button style={{...S.filterBtn,...(clientFilter==="overdue"?{...S.filterBtnA,borderColor:"#c97a7a",color:"#c97a7a",background:"#2a1a10"}:{})}} onClick={()=>setClientFilter("overdue")}>Overdue ({clients.filter(isOverdue).length})</button>
  </div>
  <input style={S.search} placeholder="Search name, email, phone..." value={search} onChange={e=>setSearch(e.target.value)}/>
  <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
  <table style={{width:"100%",borderCollapse:"collapse"}}>
  <thead><tr>{["Client","Email","Phone","Preferred Service","Visits",""].map(h=><th key={h} style={{textAlign:"left",padding:"8px 12px",fontSize:11,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,borderBottom:"1px solid rgba(212,185,143,0.1)"}}>{h}</th>)}</tr></thead>
  <tbody>{filtered.map(c=>(
  <tr key={c.id} style={{cursor:"pointer"}} onClick={()=>setView(c.id)}>
  <td style={S.td}><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{...S.avtr,width:30,height:30,fontSize:12,margin:0}}>{c.firstName[0]}{c.lastName[0]}</div><span style={{fontWeight:600,color:"#f5ede0"}}>{c.firstName} {c.lastName}</span></div></td>
  <td style={S.td}>{c.email}</td><td style={S.td}>{c.phone}</td><td style={S.td}>{c.preferredService||"-"}</td><td style={S.td}>{c.totalVisits}{c.referralRewardPending&&<span style={{marginLeft:6,background:"rgba(122,184,232,0.06)",color:"#7ab8e8",border:"1px solid #2a4a6a",borderRadius:10,padding:"1px 6px",fontSize:10,fontWeight:600}}>Reward</span>}</td>
  <td style={S.td} onClick={e=>e.stopPropagation()}><button style={S.btnS} onClick={()=>{setSelClient(c);setModal("editClient");}}>Edit</button><button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a",marginLeft:4}} onClick={()=>{if(window.confirm("Delete?"))setClients(p=>p.filter(x=>x.id!==c.id));}}>Del</button></td>
  </tr>
  ))}</tbody>
  </table>
  {filtered.length===0&&<div style={S.empty}>No clients found.</div>}
  </div>
  </div>
  );
}
function TimeGrid({dates,byD,blkD,sched,SH,HS,HE,TH,getClient,setSelAppt,setSelBlock,setModal,evStyle}){
  return(
  <div style={{display:"flex",flex:1,overflowY:"auto",overflowX:"auto"}}>
  <div style={{width:44,flexShrink:0,paddingTop:26}}>{Array.from({length:TH},(_,i)=><div key={i} style={{height:SH,fontSize:10,color:"rgba(180,165,148,0.4)",textAlign:"right",paddingRight:6}}>{pad(HS+i)}:00</div>)}</div>
  {dates.map(ds=>{
  const abbr=DABBR[new Date(ds+"T00:00").getDay()];
  const sc=sched[abbr]||{open:true,start:"09:00",end:"18:00"};
  const isOff=!sc.open,isTod=ds===tod();
  const da=byD[ds]||[],bl=blkD[ds]||[];
  const om=t2m(sc.start)-HS*60,cm=t2m(sc.end)-HS*60;
  return(
  <div key={ds} style={{flex:1,minWidth:dates.length>1?90:"auto",borderLeft:"1px solid rgba(255,255,255,0.04)",position:"relative"}}>
  <div style={{height:26,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:600,color:isTod?"#d4b98f":"rgba(180,165,148,0.6)",borderBottom:"1px solid rgba(255,255,255,0.04)",background:"#141210",position:"sticky",top:0,zIndex:2}}>{DAYS[new Date(ds+"T00:00").getDay()]} {new Date(ds+"T00:00").getDate()}</div>
  <div style={{position:"relative",height:TH*SH}}>
  {Array.from({length:TH},(_,i)=><div key={i} style={{position:"absolute",top:i*SH,left:0,right:0,height:SH,borderBottom:"1px solid rgba(255,255,255,0.03)"}}/>)}
  {isOff&&<div style={{position:"absolute",inset:0,background:"rgba(40,20,10,0.5)",zIndex:0,pointerEvents:"none"}}/>}
  {!isOff&&<>{om>0&&<div style={{position:"absolute",top:0,left:0,right:0,height:(om/60)*SH,background:"rgba(40,20,10,0.35)",zIndex:0,pointerEvents:"none"}}/>}{cm<TH*60&&<div style={{position:"absolute",top:(cm/60)*SH,left:0,right:0,bottom:0,background:"rgba(40,20,10,0.35)",zIndex:0,pointerEvents:"none"}}/>}</>}
  {bl.map(b=><div key={b.id} style={evStyle(b.startTime,b.endTime,"rgba(201,122,122,0.12)","rgba(201,122,122,0.4)")} onClick={()=>{setSelBlock(b);setModal("editBlock");}}><div style={{fontWeight:600,color:"#c97a7a"}}>Blocked</div><div style={{color:"#c49090",fontSize:9}}>{b.reason}</div></div>)}
  {da.filter(a=>a.status!=="cancelled").map(a=>{const cl=getClient(a.clientId);const end=m2t(t2m(a.time)+durMins(a.duration));const bg=a.status==="completed"?"#2a2820":"#1e3328";const bd=a.status==="completed"?"rgba(168,158,192,0.25)":"rgba(154,191,148,0.3)";return<div key={a.id} style={evStyle(a.time,end,bg,bd)} onClick={()=>{setSelAppt(a);setModal("editAppt");}}><div style={{fontWeight:600,color:"#9abf94"}}>{fmtT(a.time)} {cl?cl.firstName:""}</div><div style={{color:"#7aaa8a",fontSize:9}}>{a.service.split(" - ")[1]||a.service}</div></div>;})}
  </div>
  </div>
  );
  })}
  </div>
  );
}
function CalView({appts,setAppts,getClient,calMo,setCalMo,setModal,blocks,settings,setSelBlock,setSelAppt}){
  const[calView,setCalView]=useState("month");
  const[focus,setFocus]=useState(tod());
  const sched=settings.schedule||SCHED_DEFAULT;
  const byD={};appts.forEach(a=>{if(!byD[a.date])byD[a.date]=[];byD[a.date].push(a);});
  const blkD={};blocks.forEach(b=>{if(!blkD[b.date])blkD[b.date]=[];blkD[b.date].push(b);});
  const SH=54,HS=8,HE=20,TH=HE-HS;
  const evStyle=(st,et,bg,bd)=>{const sm=t2m(st)-HS*60,em=t2m(et)-HS*60;return{position:"absolute",top:(sm/60)*SH,left:2,right:2,height:Math.max(((em-sm)/60)*SH,20),background:bg,border:"1px solid "+bd,borderRadius:4,padding:"2px 5px",fontSize:10,overflow:"hidden",cursor:"pointer",zIndex:1};};
  const shift=delta=>{const d=new Date(focus+"T00:00");if(calView==="day")d.setDate(d.getDate()+delta);else if(calView==="week")d.setDate(d.getDate()+delta*7);else d.setMonth(d.getMonth()+delta);const ns=d.toISOString().split("T")[0];setFocus(ns);if(calView==="month")setCalMo({year:d.getFullYear(),month:d.getMonth()});};
  const navLabel=()=>{const d=new Date(focus+"T00:00");if(calView==="day")return fmtD(focus);if(calView==="week"){const mon=new Date(d);mon.setDate(d.getDate()-((d.getDay()+6)%7));const sun=new Date(mon);sun.setDate(mon.getDate()+6);return fmtD(mon.toISOString().split("T")[0])+" - "+fmtD(sun.toISOString().split("T")[0]);}return MONTHS[d.getMonth()]+" "+d.getFullYear();};
  const weekDays=()=>{const d=new Date(focus+"T00:00");const mon=new Date(d);mon.setDate(d.getDate()-((d.getDay()+6)%7));return Array.from({length:7},(_,i)=>{const dd=new Date(mon);dd.setDate(mon.getDate()+i);return dd.toISOString().split("T")[0];});};
  ;
  const{year,month}=calMo;
  const fd=new Date(year,month,1).getDay(),dim=new Date(year,month+1,0).getDate();
  return(
  <div style={{...S.page,display:"flex",flexDirection:"column",height:"calc(100vh - 72px)",boxSizing:"border-box"}}>
  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,flexWrap:"wrap"}}>
  <h1 style={{...S.pt,flex:1}}>Calendar</h1>
  <div style={{display:"flex",gap:3,background:"#1a1714",borderRadius:7,padding:3}}>{["month","week","day"].map(v=><button key={v} style={{background:calView===v?"#d4b98f":"none",border:"none",borderRadius:5,padding:"4px 10px",fontFamily:"inherit",fontSize:12,color:calView===v?"#0f0d0b":"rgba(180,165,148,0.5)",cursor:"pointer",fontWeight:calView===v?700:400}} onClick={()=>setCalView(v)}>{v.charAt(0).toUpperCase()+v.slice(1)}</button>)}</div>
  <button style={S.btnS} onClick={()=>{setFocus(tod());setCalMo({year:new Date().getFullYear(),month:new Date().getMonth()});}}>Today</button>
  <button style={S.btnS} onClick={()=>setModal("addBlock")}>+ Block</button>
  <button style={S.btnP} onClick={()=>setModal("addAppt")}>+ Book</button>
  </div>
  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
  <button style={S.calNav} onClick={()=>shift(-1)}>{"<"}</button>
  <div style={{flex:1,textAlign:"center",fontSize:14,fontWeight:600,color:"#f5ede0"}}>{navLabel()}</div>
  <button style={S.calNav} onClick={()=>shift(1)}>{">"}</button>
  </div>
  <div style={{flex:1,overflow:"hidden",background:"#141210",border:"1px solid rgba(212,185,143,0.1)",borderRadius:10}}>
  {calView==="month"&&(
  <div style={{padding:10,overflowY:"auto",height:"100%",boxSizing:"border-box"}}>
  <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
  {DAYS.map(d=><div key={d} style={{textAlign:"center",fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",padding:"4px 0"}}>{d}</div>)}
  {Array.from({length:fd}).map((_,i)=><div key={"e"+i}/>)}
  {Array.from({length:dim}).map((_,i)=>{
  const day=i+1,ds=year+"-"+pad(month+1)+"-"+pad(day);
  const da=byD[ds]||[],bl=blkD[ds]||[];
  const abbr=DABBR[new Date(ds+"T00:00").getDay()];
  const isOff=sched[abbr]&&!sched[abbr].open,isTod=ds===tod();
  return(
  <div key={day} style={{minHeight:68,background:isOff?"rgba(255,255,255,0.01)":"#1a1714",borderRadius:6,padding:5,cursor:"pointer",border:"1px solid "+(isTod?"#c9a96e44":"transparent"),opacity:isOff?0.6:1}} onClick={()=>{setFocus(ds);setCalView("day");}}>
  <div style={{fontSize:13,color:isTod?"#d4b98f":"rgba(180,165,148,0.5)",marginBottom:3,fontWeight:400,fontFamily:"'Cormorant Garamond','Georgia',serif"}}>{day}</div>
  {isOff&&<div style={{fontSize:9,color:"#5a3a28"}}>Closed</div>}
  {bl.slice(0,1).map(b=><div key={b.id} style={{fontSize:10,background:"rgba(201,122,122,0.12)",color:"#c97a7a",borderRadius:3,padding:"1px 4px",marginBottom:2}}>Blocked</div>)}
  {da.filter(a=>a.status!=="cancelled").slice(0,2).map(a=>{const cl=getClient(a.clientId);return<div key={a.id} style={{fontSize:10,background:a.status==="completed"?"rgba(168,158,192,0.1)":"#1e3328",color:"#9abf94",borderRadius:3,padding:"1px 4px",marginBottom:2,overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis"}}>{fmtT(a.time)} {cl?cl.firstName:""}</div>;})}
  {(da.filter(a=>a.status!=="cancelled").length+bl.length)>2&&<div style={{fontSize:9,color:"rgba(180,165,148,0.6)"}}>+more</div>}
  </div>
  );
  })}
  </div>
  </div>
  )}
  {calView==="week"&&<div style={{display:"flex",flexDirection:"column",height:"100%"}}><TimeGrid dates={weekDays()} byD={byD} blkD={blkD} sched={sched} SH={SH} HS={HS} HE={HE} TH={TH} getClient={getClient} setSelAppt={setSelAppt} setSelBlock={setSelBlock} setModal={setModal} evStyle={evStyle}/></div>}
  {calView==="day"&&<div style={{display:"flex",flexDirection:"column",height:"100%"}}><TimeGrid dates={[focus]} byD={byD} blkD={blkD} sched={sched} SH={SH} HS={HS} HE={HE} TH={TH} getClient={getClient} setSelAppt={setSelAppt} setSelBlock={setSelBlock} setModal={setModal} evStyle={evStyle}/></div>}
  </div>
<div style={{display:"flex",gap:10,marginTop:6,flexWrap:"wrap"}}>{[{col:"#9abf94",bg:"#1e3328",l:"Confirmed"},{col:"rgba(180,165,148,0.6)",bg:"rgba(168,158,192,0.1)",l:"Completed"},{col:"#c97a7a",bg:"rgba(201,122,122,0.12)",l:"Blocked"},{col:"#5a3a28",bg:"#2a1a10",l:"Closed"}].map(i=><div key={i.l} style={{display:"flex",alignItems:"center",gap:4,fontSize:9,color:"rgba(180,165,148,0.5)"}}><div style={{width:8,height:8,borderRadius:2,background:i.bg,border:"1px solid "+i.col}}/>{i.l}</div>)}</div>
  </div>
  );
}
function ApptList({appts,setAppts,getClient,setSelAppt,setModal,sendNotif,showToast,clients,settings,gapWarn,fmtP,sym,setClients,isMobile}){
  const[filter,setFilter]=useState("upcoming");
  const[search,setSearch]=useState("");
  const[justDone,setJustDone]=useState(null);
  const now=tod();
  const filtered=appts.filter(a=>{if(filter==="upcoming")return a.date>=now&&a.status!=="cancelled";if(filter==="past")return a.date<now||a.status==="completed";if(filter==="cancelled")return a.status==="cancelled";return true;}).filter(a=>{const c=getClient(a.clientId);const n=c?(c.firstName+" "+c.lastName).toLowerCase():"";return n.includes(search.toLowerCase())||a.service.toLowerCase().includes(search.toLowerCase());}).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const markDone=appt=>{setAppts(p=>p.map(a=>a.id===appt.id?{...a,status:"completed"}:a));setJustDone(appt.id);showToast("Done! Book next visit below.");};
  const rebook=(appt,wks)=>{setSelAppt({...appt,id:undefined,date:addWks(appt.date,wks),status:"confirmed",notes:""});setModal("rebookAppt");setJustDone(null);};
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Appointments</h1><p style={S.ps}>{appts.length} total</p></div><button style={S.btnP} onClick={()=>setModal("addAppt")}>+ Book</button></div>
  <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
  {["upcoming","past","cancelled","all"].map(f=><button key={f} style={{...S.filterBtn,...(filter===f?S.filterBtnA:{})}} onClick={()=>setFilter(f)}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>)}
  <input style={{...S.search,margin:0,flex:1,minWidth:180}} placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)}/>
  </div>
  {filtered.length===0?<div style={S.empty}>No appointments found.</div>:filtered.map(appt=>{
  const c=getClient(appt.clientId);
  const warn=appt.status==="confirmed"?gapWarn(appt.clientId,appt.date):null;
  const showRebook=justDone===appt.id;
  return(
  <div key={appt.id}>
  {warn&&<div style={{background:"rgba(212,185,143,0.06)",border:"1px solid #8a6a1a",borderBottom:"none",borderRadius:"8px 8px 0 0",padding:"8px 14px",display:"flex",gap:8,alignItems:"flex-start"}}><span style={{color:"#d4b98f",fontWeight:700,fontSize:14}}>!</span><div style={{fontSize:12,color:"rgba(212,185,143,0.7)"}}><b style={{color:"#d4b98f"}}>Possible New Set</b> - {warn.weeks} weeks since last visit ({fmtD(warn.lastDate)}). Consider a {settings.newSetLabel}.</div></div>}
  <div style={{...S.aCard,...(warn?{borderColor:"rgba(212,185,143,0.3)",borderBottomLeftRadius:0,borderBottomRightRadius:0}:{})}}>
  <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
  <div style={{background:"#1a1714",borderRadius:7,padding:"7px 10px",textAlign:"center",minWidth:42,border:"1px solid rgba(212,185,143,0.1)"}}>
  <div style={{fontSize:20,fontWeight:400,color:"#d4b98f"}}>{new Date(appt.date+"T00:00").getDate()}</div>
  <div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase"}}>{MONTHS[new Date(appt.date+"T00:00").getMonth()].slice(0,3)}</div>
  </div>
  <div style={{flex:1}}>
  <div style={S.aName}>{c?c.firstName+" "+c.lastName:"Unknown"}</div>
  <div style={S.aMeta}>{appt.service}  .  {fmtT(appt.time)}  .  {appt.duration}</div>
  {appt.price!=null&&appt.price!==""&&<div style={{fontSize:12,color:"#d4b98f",marginTop:2}}>{fmtP(appt.price)}</div>}
  {appt.notes&&<div style={{fontSize:11,color:"rgba(180,165,148,0.6)",marginTop:3,fontStyle:"italic"}}>{appt.notes}</div>}
  {appt.depositLink&&<div style={{marginTop:6,display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
  <span style={{padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:600,border:"1px solid",background:appt.depositPaid?"#1e3a28":"#3a2010",color:appt.depositPaid?"#9abf94":"#d4b98f",borderColor:appt.depositPaid?"rgba(154,191,148,0.3)":"#6a4020"}}>{appt.depositPaid?"Deposit paid":"Deposit pending"}</span>
  {!appt.depositPaid&&<><a href={appt.depositLink} target="_blank" rel="noreferrer" style={{background:"rgba(122,184,232,0.06)",color:"#7ab8e8",border:"1px solid #2a4a6a",borderRadius:5,padding:"2px 8px",fontSize:10,fontWeight:600,textDecoration:"none"}}>Send link</a><button style={{...S.btnS,fontSize:10,padding:"2px 7px"}} onClick={()=>{navigator.clipboard&&navigator.clipboard.writeText(appt.depositLink);showToast("Copied!");}}>Copy</button><button style={{...S.btnS,color:"#9abf94",borderColor:"#9abf94",fontSize:10,padding:"2px 7px"}} onClick={()=>setAppts(p=>p.map(a=>a.id===appt.id?{...a,depositPaid:true}:a))}>Paid</button></>}
  </div>}
  {!appt.depositLink&&appt.status==="confirmed"&&settings.depositEnabled&&settings.revolutHandle&&<button style={{...S.btnS,fontSize:10,padding:"2px 7px",marginTop:4,color:"#d4b98f",borderColor:"#c9a96e44"}} onClick={()=>{const l=buildRevLink(settings.revolutHandle,settings.depositAmount||20,settings.currency||"GBP",settings.depositNote||"Deposit");setAppts(p=>p.map(a=>a.id===appt.id?{...a,depositLink:l,depositPaid:false}:a));showToast("Deposit link added.");}}>+ Deposit link</button>}
  </div>
  </div>
  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
  <StatusPill s={appt.status}/>
  <div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:isMobile?"flex-start":"flex-end"}}>
  <button style={S.btnS} onClick={()=>{setSelAppt(appt);setModal("editAppt");}}>Edit</button>
  <button style={{...S.btnS,color:"#a89ec0",borderColor:"#a89ec0"}} onClick={()=>{setSelAppt(appt);setModal("visitPhotos");}}>Photos</button>
  {appt.status==="confirmed"&&<>
  <button style={{...S.btnS,color:"#d4b98f",borderColor:"#d4b98f",fontWeight:700}} onClick={()=>{setSelAppt(appt);setModal("checkout");}}>Checkout</button>
  <button style={{...S.btnS,color:"#9abf94",borderColor:"#9abf94"}} onClick={()=>markDone(appt)}>Done</button>
  <button style={{...S.btnS,color:"#a89ec0",borderColor:"#a89ec0"}} onClick={()=>c&&sendNotif("rsms",c,appt)}>SMS</button>
  <button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a"}} onClick={()=>setAppts(p=>p.map(a=>a.id===appt.id?{...a,status:"cancelled"}:a))}>Cancel</button>
  </>}
  {appt.status==="completed"&&<button style={{...S.btnS,color:"#d4b98f",borderColor:"#c9a96e44"}} onClick={()=>setJustDone(appt.id)}>Rebook</button>}
  </div>
  </div>
  </div>
{showRebook&&<div style={{background:"rgba(212,185,143,0.08)",border:"1px solid #c9a96e55",borderTop:"none",borderRadius:"0 0 8px 8px",padding:"10px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:8}}><div><div style={{fontSize:12,fontWeight:700,color:"#f5ede0"}}>Book {c?c.firstName+"'s":"next"} appt</div><div style={{fontSize:10,color:"rgba(180,165,148,0.6)"}}>{appt.service}</div></div><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{[3,4].map(wks=><button key={wks} style={{background:"#d4b98f",color:"#0f0d0b",border:"none",borderRadius:6,padding:"6px 12px",fontFamily:"inherit",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",minWidth:76}} onClick={()=>rebook(appt,wks)}><span style={{fontSize:11,fontWeight:700}}>{wks} weeks</span><span style={{fontSize:9,opacity:0.75}}>{fmtD(addWks(appt.date,wks))}</span></button>)}<button style={{...S.btnS,color:"#d4b98f",borderColor:"#c9a96e44"}} onClick={()=>{setSelAppt({...appt,id:undefined,status:"confirmed",notes:""});setModal("rebookAppt");setJustDone(null);}}>Custom</button><button style={{background:"none",border:"none",color:"#5a4e3e",fontSize:13,cursor:"pointer"}} onClick={()=>setJustDone(null)}>X</button></div></div>}
  </div>
  );
  })}
  </div>
  );
}
function Sales({appts,getClient,settings,fmtP,sym,showToast}){
  const[period,setPeriod]=useState("month");
  const now=new Date();
  const inP=ds=>{if(!ds)return false;if(period==="all")return true;const d=new Date(ds+"T00:00");if(period==="week"){const ws=new Date(now);ws.setDate(now.getDate()-now.getDay());ws.setHours(0,0,0,0);return d>=ws;}if(period==="month")return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();if(period==="year")return d.getFullYear()===now.getFullYear();return false;};
  const done=appts.filter(a=>a.status==="completed"&&inP(a.date));
  const conf=appts.filter(a=>a.status==="confirmed"&&inP(a.date));
  const rev=done.reduce((s,a)=>s+(Number(a.checkoutTotal||a.price)||0),0);
  const retailRev=done.reduce((s,a)=>s+(a.checkoutProducts||[]).reduce((ss,p)=>ss+(p.subtotal||0),0),0);
  const tips=done.reduce((s,a)=>s+(Number(a.checkoutTip)||0),0);
  const discs=done.reduce((s,a)=>s+(Number(a.checkoutDiscount)||0),0);
  const avg=done.length?rev/done.length:0;
  const pending=conf.reduce((s,a)=>s+(Number(a.price)||0),0);
  const mTot={};done.forEach(a=>{const m=a.checkoutPayMethod||"unrecorded";if(!mTot[m])mTot[m]={count:0,total:0};mTot[m].count++;mTot[m].total+=Number(a.checkoutTotal||a.price)||0;});
  const sTot={};done.forEach(a=>{const s=a.service||"Unknown";if(!sTot[s])sTot[s]={count:0,total:0};sTot[s].count++;sTot[s].total+=Number(a.checkoutTotal||a.price)||0;});
  const sRows=Object.entries(sTot).sort((a,b)=>b[1].total-a[1].total);
  const mCol={card:"#a89ec0",cash:"#9abf94",transfer:"#7ab8e8",voucher:"#d4b98f",unrecorded:"rgba(180,165,148,0.4)"};
  const exportCSV=()=>{const rows=[["Date","Client","Service","Method","Price","Discount","Tip","Total","Notes"]];done.forEach(a=>{const cl=getClient(a.clientId);rows.push([a.date,cl?cl.firstName+" "+cl.lastName:"Unknown",a.service,a.checkoutPayMethod||"",a.price||"",a.checkoutDiscount||0,a.checkoutTip||0,a.checkoutTotal||a.price||"",a.checkoutNotes||""]);});const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);const el=document.createElement("a");el.href=url;el.download="sales-"+tod()+".csv";el.click();URL.revokeObjectURL(url);showToast("CSV exported!");};
  const exportPDF=()=>{const rows=done.map(a=>{const cl=getClient(a.clientId);return`<tr><td>${a.date}</td><td>${cl?cl.firstName+" "+cl.lastName:"Unknown"}</td><td>${a.service}</td><td>${a.checkoutPayMethod||"-"}</td><td>${sym}${a.checkoutDiscount||0}</td><td>${sym}${a.checkoutTip||0}</td><td>${sym}${Number(a.checkoutTotal||a.price||0).toFixed(2)}</td></tr>`;}).join("");const html=`<!DOCTYPE html><html><head><title>Report</title><style>body{font-family:Georgia,serif;padding:20px;max-width:750px;margin:0 auto}h1{font-size:20px;margin:0 0 3px}p.sub{color:#888;font-size:12px;margin:0 0 16px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.stat{background:#f8f5f0;border-radius:5px;padding:10px;text-align:center}.v{font-size:18px;font-weight:600;color:#8a6a1a}.lb{font-size:10px;color:#888;text-transform:uppercase;margin-top:1px}h3{font-size:13px;margin:14px 0 6px;border-bottom:1px solid #eee;padding-bottom:3px}table{width:100%;border-collapse:collapse;font-size:11px;margin-bottom:12px}th{background:#f5f0e8;padding:5px 7px;text-align:left;border-bottom:2px solid #c9a96e}td{padding:4px 7px;border-bottom:1px solid #eee}.foot{margin-top:14px;font-size:10px;color:#999;border-top:1px solid #eee;padding-top:8px}</style></head><body>
<h1>${settings.studioName||"Lash Studio"} - Business Report</h1><p class="sub">${fmtD(from)} to ${fmtD(to)} | ${new Date().toLocaleDateString("en-GB")}</p>
<div class="grid"><div class="stat"><div class="v">${sym}${totalRev.toFixed(2)}</div><div class="lb">Revenue</div></div><div class="stat"><div class="v">${done.length}</div><div class="lb">Appointments</div></div><div class="stat"><div class="v">${hours.toFixed(1)}h</div><div class="lb">Hours</div></div><div class="stat"><div class="v">${sym}${avg.toFixed(2)}</div><div class="lb">Avg Ticket</div></div><div class="stat"><div class="v">${sym}${retailRev.toFixed(2)}</div><div class="lb">Retail</div></div><div class="stat"><div class="v">${sym}${tips.toFixed(2)}</div><div class="lb">Tips</div></div><div class="stat"><div class="v">${sym}${discs.toFixed(2)}</div><div class="lb">Discounts</div></div><div class="stat"><div class="v">${newClients.length}</div><div class="lb">New Clients</div></div></div>
<h3>Top Services</h3><table><tr><th>Service</th><th>Count</th><th>Revenue</th></tr>${svcRowsHTML}</table>
<h3>Payment Methods</h3><table><tr><th>Method</th><th>Count</th><th>Total</th></tr>${mRowsHTML}</table>
${Object.keys(prodTots).length>0?`<h3>Products Sold</h3><table><tr><th>Product</th><th>Qty</th><th>Revenue</th></tr>${prodRowsHTML}</table>`:""}
<div class="foot">Pending: ${pending.length} (${sym}${pending.reduce((s,a)=>s+(Number(a.price)||0),0).toFixed(2)}) | Cancelled: ${cancelled.length} | Total clients: ${clients.length}</div>
</body></html>`;const blob=new Blob([html],{type:"text/html"});const url=URL.createObjectURL(blob);const w=window.open(url,"_blank");setTimeout(()=>{if(w)w.print();URL.revokeObjectURL(url);},800);showToast("PDF ready - print to save.");};
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Sales</h1><p style={S.ps}>Live overview - see Reports for full export</p></div><div style={{display:"flex",gap:8}}><button style={S.btnS} onClick={exportCSV}>CSV</button><button style={S.btnS} onClick={exportPDF}>PDF</button></div></div>
  <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
  {[["week","This Week"],["month","This Month"],["year","This Year"],["all","All Time"]].map(([v,l])=><button key={v} style={{...S.filterBtn,...(period===v?S.filterBtnA:{})}} onClick={()=>setPeriod(v)}>{l}</button>)}
  </div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:16}}>
  {[{label:"Revenue",val:sym+rev.toFixed(2),sub:done.length+" sales",col:"#d4b98f"},{label:"Avg Ticket",val:sym+avg.toFixed(2),sub:"per appt",col:"#9abf94"},{label:"Tips",val:sym+tips.toFixed(2),sub:"total",col:"#a89ec0"},{label:"Discounts",val:sym+discs.toFixed(2),sub:"given",col:"#c97a7a"},{label:"Retail Sales",val:sym+retailRev.toFixed(2),sub:"products",col:"#7ab8e8"}].map(s=><div key={s.label} style={S.statCard}><div style={{fontSize:24,color:s.col,fontWeight:300,marginBottom:3,fontFamily:"'Cormorant Garamond','Georgia',serif"}}>{s.val}</div><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1}}>{s.label}</div><div style={{fontSize:10,color:"rgba(120,110,100,0.5)"}}>{s.sub}</div></div>)}
  </div>
  {pending>0&&<div style={{background:"#1e2a1a",border:"1px solid #3a5a30",borderRadius:8,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}><div style={{fontSize:12,color:"#9abf94"}}>{conf.length} confirmed upcoming</div><div style={{fontSize:18,color:"#9abf94",fontWeight:600}}>{sym}{pending.toFixed(2)}</div></div>}
  {tab==="overview"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
  <div style={S.card}>
  <div style={{...S.st,marginBottom:14}}>Payment Methods</div>
  {Object.keys(mTot).length===0?<div style={S.empty}>No sales yet.</div>:Object.entries(mTot).map(([m,d])=>{const pct=rev>0?Math.round(d.total/rev*100):0;const col=mCol[m]||"rgba(180,165,148,0.6)";return<div key={m} style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:11,color:"#d4c9bc",textTransform:"capitalize"}}>{m}</span><span style={{fontSize:11,color:col}}>{sym}{d.total.toFixed(2)} ({d.count})</span></div><div style={{background:"#1a1714",borderRadius:3,height:4,overflow:"hidden"}}><div style={{width:pct+"%",height:"100%",background:col,borderRadius:3}}/></div></div>;})}
  </div>
  <div style={S.card}>
  <div style={{...S.st,marginBottom:14}}>Top Services</div>
  {sRows.length===0?<div style={S.empty}>No sales yet.</div>:sRows.slice(0,6).map(([sv,d])=>{const pct=rev>0?Math.round(d.total/rev*100):0;return<div key={sv} style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:11,color:"#d4c9bc"}}>{sv.split(" - ")[1]||sv}</span><span style={{fontSize:11,color:"#d4b98f"}}>{sym}{d.total.toFixed(2)}</span></div><div style={{background:"#1a1714",borderRadius:3,height:4,overflow:"hidden"}}><div style={{width:pct+"%",height:"100%",background:"#c9a96e66",borderRadius:3}}/></div></div>;})}
  </div>
  </div>}
  
  </div>
  );
}
function Templates({clients,appts,settings,showToast}){
  const[selClient,setSelClient]=useState("");
  const[selTemplate,setSelTemplate]=useState(null);
  const[editBody,setEditBody]=useState("");
  const[copied,setCopied]=useState(null);
  const[filter,setFilter]=useState("all");
  const templates=TEMPLATES_DEFAULT;
  const cats=["all","booking","reminder","aftercare","rebooking","referral"];
  const client=clients.find(c=>c.id===selClient);
  const lastAppt=client?appts.filter(a=>a.clientId===client.id&&a.status==="confirmed").sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0]:null;
  const fill=(body)=>{
  if(!body)return body;
  return body
  .replace(/{firstName}/g,client?client.firstName:"[First Name]")
  .replace(/{lastName}/g,client?client.lastName:"[Last Name]")
  .replace(/{service}/g,lastAppt?lastAppt.service:(client?client.preferredService||"your service":"[Service]"))
  .replace(/{date}/g,lastAppt?fmtD(lastAppt.date):"[Date]")
  .replace(/{time}/g,lastAppt?fmtT(lastAppt.time):"[Time]")
  .replace(/{preferredService}/g,client?client.preferredService||"lash extensions":"lash extensions")
  .replace(/{studioName}/g,settings.studioName||"Lash Studio")
  .replace(/{referralCode}/g,client?client.referralCode||makeRefCode(client):"[Code]")
  .replace(/{referralDiscount}/g,String(settings.referralDiscount||10));
  };
  const selectTemplate=(t)=>{setSelTemplate(t);setEditBody(fill(t.body));};
  const copy=(text,id)=>{
  if(navigator.clipboard){navigator.clipboard.writeText(text).then(()=>{setCopied(id);setTimeout(()=>setCopied(null),2000);showToast("Copied to clipboard!");});}
  else{const el=document.createElement("textarea");el.value=text;document.body.appendChild(el);el.select();document.execCommand("copy");document.body.removeChild(el);setCopied(id);setTimeout(()=>setCopied(null),2000);showToast("Copied!");}
  };
  const catColors={booking:"#9abf94",reminder:"#d4b98f",aftercare:"#a89ec0",rebooking:"#7ab8e8",referral:"#c97a7a"};
  const filtered=filter==="all"?templates:templates.filter(t=>t.category===filter);
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Message Templates</h1><p style={S.ps}>One-tap copy for WhatsApp, SMS or email</p></div></div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
  <div>
  <div style={{marginBottom:16}}>
  <label style={S.lbl}>Personalise for client (optional)</label>
  <select style={S.inp} value={selClient} onChange={e=>{setSelClient(e.target.value);if(selTemplate)setEditBody(fill(selTemplate.body));}}>
  <option value="">No client selected - shows placeholders</option>
  {clients.map(cl=><option key={cl.id} value={cl.id}>{cl.firstName} {cl.lastName}</option>)}
  </select>
  {client&&<div style={{fontSize:11,color:"rgba(180,165,148,0.4)",marginTop:5}}>Next appt: {lastAppt?fmtD(lastAppt.date)+" at "+fmtT(lastAppt.time):"none booked"}</div>}
  </div>
  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
  {cats.map(cat=><button key={cat} style={{...S.filterBtn,...(filter===cat?S.filterBtnA:{})}} onClick={()=>setFilter(cat)}>{cat.charAt(0).toUpperCase()+cat.slice(1)}</button>)}
  </div>
  <div style={{display:"flex",flexDirection:"column",gap:8}}>
  {filtered.map(t=>{
  const col=catColors[t.category]||"rgba(180,165,148,0.6)";
  const preview=fill(t.body);
  const isSelected=selTemplate&&selTemplate.id===t.id;
return(<div key={t.id} style={{background:isSelected?"rgba(212,185,143,0.1)":"#141210",border:"1px solid "+(isSelected?"#d4b98f":"rgba(212,185,143,0.1)"),borderRadius:9,padding:12,cursor:"pointer"}} onClick={()=>selectTemplate(t)}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}><div style={{fontWeight:600,fontSize:12,color:"#f5ede0"}}>{t.name}</div><span style={{padding:"1px 7px",borderRadius:20,fontSize:10,fontWeight:600,background:col+"22",color:col,border:"1px solid "+col+"44"}}>{t.category}</span></div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)",lineHeight:1.4}}>{preview.slice(0,90)}{preview.length>90?"...":""}</div></div>);
  })}
  </div>
  </div>
  <div>
  {selTemplate?(
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0"}}>{selTemplate.name}</div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)",marginTop:2}}>Edit before copying if needed</div></div>
  <span style={{padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:600,background:(catColors[selTemplate.category]||"rgba(180,165,148,0.6)")+"22",color:catColors[selTemplate.category]||"rgba(180,165,148,0.6)",border:"1px solid "+(catColors[selTemplate.category]||"rgba(180,165,148,0.6)")+"44"}}>{selTemplate.category}</span>
  </div>
  <textarea style={{...S.inp,resize:"vertical",minHeight:160,lineHeight:1.6,marginBottom:14}} value={editBody} onChange={e=>setEditBody(e.target.value)}/>
  <div style={{display:"flex",gap:8,marginBottom:14}}>
  <button style={{...S.btnP,flex:1,background:copied===selTemplate.id?"#2d6a4f":"#d4b98f"}} onClick={()=>copy(editBody,selTemplate.id)}>
  {copied===selTemplate.id?"Copied!":"Copy to clipboard"}
  </button>
  <button style={S.btnS} onClick={()=>setEditBody(fill(selTemplate.body))}>Reset</button>
  </div>
  <div style={{background:"#1a1714",borderRadius:6,padding:"8px 12px"}}>
  <div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Available tokens</div>
  <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
  {["{firstName}","{service}","{date}","{time}","{studioName}","{referralCode}"].map(token=><button key={token} style={{...S.filterBtn,fontSize:10,padding:"2px 8px"}} onClick={()=>setEditBody(p=>p+" "+token)}>{token}</button>)}
  </div>
  </div>
  </div>
  ):(
  <div style={{...S.card,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:200,color:"rgba(120,110,100,0.5)",textAlign:"center"}}>
  <div style={{fontSize:24,marginBottom:10}}>--</div>
  <div style={{fontSize:13,fontStyle:"italic"}}>Select a template on the left to preview and copy it</div>
  </div>
  )}
  </div>
  </div>
  </div>
  );
}
function FormsPage({clients,setClients,showToast,settings}){
  const[selId,setSelId]=useState("");
  const cl=clients.find(x=>x.id===selId);
  const[modal,setModal]=useState(null);
  const forms=[
  {id:"clientForm",name:"Client Intake Form",desc:"Personal info, medical history and condition checklist",tag:"intake"},
  {id:"consentForm",name:"Consent & Waiver",desc:"Risk disclosure and client consent with signature",tag:"consent"},
  ];
  const hasFilled=(cl,fid)=>!!(cl&&cl.forms&&cl.forms[fid]);
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Client Forms</h1><p style={S.ps}>Digital intake and consent forms saved to each client</p></div></div>
  <div style={{marginBottom:20}}>
  <label style={S.lbl}>Select client to fill or view a form</label>
  <select style={{...S.inp,maxWidth:340}} value={selId} onChange={e=>setSelId(e.target.value)}>
  <option value="">Choose client...</option>
  {clients.map(x=><option key={x.id} value={x.id}>{x.firstName} {x.lastName}</option>)}
  </select>
  </div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
  {forms.map(f=>{
  const filled=hasFilled(cl,f.id);
  const sub=cl&&cl.forms&&cl.forms[f.id];
  return(
<div key={f.id} style={{...S.card,display:"flex",flexDirection:"column",gap:8}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}><div><div style={{fontSize:13,fontWeight:600,color:"#f5ede0",marginBottom:3}}>{f.name}</div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)"}}>{f.desc}</div></div><span style={{padding:"1px 8px",borderRadius:20,fontSize:10,fontWeight:600,border:"1px solid",background:filled?"#1e3a28":"#3a2218",color:filled?"#9abf94":"#d4b98f",borderColor:filled?"rgba(154,191,148,0.3)":"#6a4020",flexShrink:0,marginLeft:6}}>{filled?"Done":"Pending"}</span></div>{filled&&sub&&<div style={{fontSize:10,color:"rgba(180,165,148,0.4)"}}>Saved {sub.completedAt}{sub.signedName?" - "+sub.signedName:""}</div>}<button style={{...S.btnP,fontSize:11,padding:"7px 10px"}} onClick={()=>{if(!cl){showToast("Select a client first","err");return;}setModal(f.id);}} disabled={!cl}>{filled?"View / Edit":"Fill Form"}</button></div>
  );
  })}
  </div>
  {cl&&cl.forms&&Object.keys(cl.forms).length>0&&(
  <div style={{marginTop:20}}>
  <h3 style={{...S.st,marginBottom:12}}>Completed Forms for {cl.firstName} {cl.lastName}</h3>
  {Object.entries(cl.forms).map(([fid,data])=>(
  <div key={fid} style={{...S.aRow,cursor:"default"}}>
  <div style={{...S.aDot,background:"#9abf94"}}/>
  <div style={{flex:1}}><div style={S.aName}>{fid==="clientForm"?"Client Intake Form":"Consent & Waiver"}</div><div style={S.aMeta}>{data.completedAt}{data.signedName?" - signed by "+data.signedName:""}</div></div>
  <button style={S.btnS} onClick={()=>setModal(fid)}>View</button>
  </div>
  ))}
  </div>
  )}
  {modal==="clientForm"&&cl&&<ClientFormModal client={cl} setClients={setClients} onClose={()=>setModal(null)} showToast={showToast}/>}
  {modal==="consentForm"&&cl&&<ConsentFormModal client={cl} setClients={setClients} onClose={()=>setModal(null)} showToast={showToast}/>}
  </div>
  );
}
function ClientFormModal({client,setClients,onClose,showToast}){
  const existing=client.forms&&client.forms.clientForm||{};
  const[form,setForm]=useState({
  name:existing.name||client.firstName+" "+client.lastName,
  address:existing.address||"",city:existing.city||"",postcode:existing.postcode||"",
  phone:existing.phone||client.phone||"",email:existing.email||client.email||"",
  patchTestDate:existing.patchTestDate||"",otherMedical:existing.otherMedical||"",
  checks:existing.checks||{},
  });
  const CHECKS=FORM_CHECKS;
  const tog=k=>setForm(p=>({...p,checks:{...p.checks,[k]:!p.checks[k]}}));
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const save=()=>{
  const data={...form,completedAt:new Date().toLocaleDateString("en-GB")};
  setClients(p=>p.map(c=>c.id===client.id?{...c,forms:{...(c.forms||{}),clientForm:data}}:c));
  showToast("Client intake form saved!");onClose();
  };
  return(
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16,overflowY:"auto"}}>
  <div style={{background:"#141210",border:"1px solid rgba(212,185,143,0.1)",borderRadius:14,width:"100%",maxWidth:640,maxHeight:"92vh",display:"flex",flexDirection:"column"}}>
  <div style={{padding:"16px 20px",borderBottom:"1px solid rgba(212,185,143,0.1)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
  <div><div style={{fontSize:16,fontWeight:400,color:"#f5ede0"}}>Eyelash Extensions - Client Intake Form</div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)",marginTop:2}}>by Paula Lashbar</div></div>
  <button style={{background:"none",border:"none",color:"rgba(180,165,148,0.5)",fontSize:15,cursor:"pointer"}} onClick={onClose}>X</button>
  </div>
  <div style={{padding:20,overflowY:"auto",flex:1}}>
  <div style={{fontSize:13,fontWeight:600,color:"#d4b98f",marginBottom:14,textTransform:"uppercase",letterSpacing:1}}>Client Information</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Name and Surname</label><input style={S.inp} value={form.name} onChange={set("name")}/></div>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Address</label><input style={S.inp} value={form.address} onChange={set("address")}/></div>
  <div><label style={S.lbl}>City</label><input style={S.inp} value={form.city} onChange={set("city")}/></div>
  <div><label style={S.lbl}>Post Code</label><input style={S.inp} value={form.postcode} onChange={set("postcode")}/></div>
  <div><label style={S.lbl}>Phone Number</label><input style={S.inp} value={form.phone} onChange={set("phone")}/></div>
  <div><label style={S.lbl}>Email</label><input style={S.inp} value={form.email} onChange={set("email")}/></div>
  <div><label style={S.lbl}>Patch Test Date (if applicable)</label><input style={S.inp} type="date" value={form.patchTestDate} onChange={set("patchTestDate")}/></div>
  </div>
  <div style={{fontSize:13,fontWeight:600,color:"#d4b98f",marginBottom:12,textTransform:"uppercase",letterSpacing:1}}>Please check all relevant boxes</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:14}}>
  {CHECKS.map(ch=>(
  <div key={ch} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"6px 8px",borderRadius:6,background:form.checks[ch]?"rgba(212,185,143,0.06)":"#1a1714",border:"1px solid "+(form.checks[ch]?"rgba(212,185,143,0.3)":"rgba(212,185,143,0.1)"),cursor:"pointer"}} onClick={()=>tog(ch)}>
  <div style={{width:14,height:14,borderRadius:3,border:"1px solid "+(form.checks[ch]?"#d4b98f":"rgba(120,110,100,0.5)"),background:form.checks[ch]?"#d4b98f":"transparent",flexShrink:0,marginTop:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
  {form.checks[ch]&&<span style={{fontSize:10,color:"#0f0d0b",fontWeight:700,lineHeight:1}}>v</span>}
  </div>
  <span style={{fontSize:11,color:form.checks[ch]?"#f5ede0":"rgba(180,165,148,0.6)",lineHeight:1.4}}>{ch}</span>
  </div>
  ))}
  </div>
  <div><label style={S.lbl}>Other medical information</label><textarea style={{...S.inp,resize:"vertical",minHeight:70}} value={form.otherMedical} onChange={set("otherMedical")} placeholder="Any other relevant medical information..."/></div>
  </div>
  <div style={{padding:"14px 20px",borderTop:"1px solid rgba(212,185,143,0.1)",display:"flex",justifyContent:"flex-end",gap:8}}>
  <button style={S.btnS} onClick={onClose}>Cancel</button>
  <button style={S.btnP} onClick={save}>Save Form</button>
  </div>
  </div>
  </div>
  );
}
function ConsentFormModal({client,setClients,onClose,showToast}){
  const existing=client.forms&&client.forms.consentForm||{};
  const[signedName,setSignedName]=useState(existing.signedName||"");
  const[signedDate,setSignedDate]=useState(existing.signedDate||tod());
  const[agreed,setAgreed]=useState(existing.agreed||false);
  const RISKS=FORM_RISKS;
  const STMTS=FORM_STMTS;
  const save=()=>{
  if(!signedName.trim()){showToast("Please enter your name to sign","err");return;}
  if(!agreed){showToast("Please confirm you have read and agree","err");return;}
  const data={signedName,signedDate,agreed,completedAt:new Date().toLocaleDateString("en-GB")};
  setClients(p=>p.map(c=>c.id===client.id?{...c,forms:{...(c.forms||{}),consentForm:data}}:c));
  showToast("Consent form signed and saved!");onClose();
  };
  return(
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:16,overflowY:"auto"}}>
  <div style={{background:"#141210",border:"1px solid rgba(212,185,143,0.1)",borderRadius:14,width:"100%",maxWidth:620,maxHeight:"92vh",display:"flex",flexDirection:"column"}}>
  <div style={{padding:"16px 20px",borderBottom:"1px solid rgba(212,185,143,0.1)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
  <div style={{fontSize:16,fontWeight:400,color:"#f5ede0"}}>Eyelash Extensions - Consent & Waiver</div>
  <button style={{background:"none",border:"none",color:"rgba(180,165,148,0.5)",fontSize:15,cursor:"pointer"}} onClick={onClose}>X</button>
  </div>
  <div style={{padding:20,overflowY:"auto",flex:1}}>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.6)",fontStyle:"italic",marginBottom:14,lineHeight:1.6}}>The nature and method of the eyelash extensions procedure has been fully explained to me, the usual risks inherent in the procedure and the possibility of complications as listed below:</div>
  <div style={{marginBottom:16}}>
  {RISKS.map((r,i)=><div key={i} style={{display:"flex",gap:8,marginBottom:8,padding:"8px 10px",background:"#1a1714",borderRadius:6,borderLeft:"2px solid #4a3828"}}><span style={{color:"#d4b98f",fontSize:11,flexShrink:0,marginTop:1}}>{"0"+(i+1)}</span><span style={{fontSize:11,color:"rgba(180,165,148,0.6)",lineHeight:1.6}}>{r}</span></div>)}
  </div>
  <div style={{marginBottom:16}}>
  {STMTS.map((s,i)=><div key={i} style={{display:"flex",gap:8,marginBottom:8,padding:"8px 10px",background:"#1e2218",border:"1px solid #2a3a28",borderRadius:6}}><span style={{color:"#9abf94",fontSize:11,flexShrink:0,marginTop:1}}>{"0"+(i+1)}</span><span style={{fontSize:11,color:"#c4d4bc",lineHeight:1.6,fontStyle:"italic"}}>{s}</span></div>)}
  </div>
  <div style={{background:"#1a1714",border:"1px solid rgba(212,185,143,0.1)",borderRadius:8,padding:14,marginBottom:14}}>
  <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:14,cursor:"pointer"}} onClick={()=>setAgreed(p=>!p)}>
  <div style={{width:18,height:18,borderRadius:4,border:"1px solid "+(agreed?"#9abf94":"rgba(120,110,100,0.5)"),background:agreed?"rgba(154,191,148,0.12)":"transparent",flexShrink:0,marginTop:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
  {agreed&&<span style={{fontSize:12,color:"#9abf94",fontWeight:700,lineHeight:1}}>v</span>}
  </div>
  <span style={{fontSize:12,color:agreed?"#f5ede0":"rgba(180,165,148,0.6)",lineHeight:1.5}}>I have read and understood the above information and give my consent to proceed with the eyelash extension treatment.</span>
  </div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
  <div><label style={S.lbl}>Full Name (signature)</label><input style={S.inp} value={signedName} onChange={e=>setSignedName(e.target.value)} placeholder="Type full name to sign"/></div>
  <div><label style={S.lbl}>Date</label><input style={S.inp} type="date" value={signedDate} onChange={e=>setSignedDate(e.target.value)}/></div>
  </div>
  </div>
  </div>
  <div style={{padding:"14px 20px",borderTop:"1px solid rgba(212,185,143,0.1)",display:"flex",justifyContent:"flex-end",gap:8}}>
  <button style={S.btnS} onClick={onClose}>Cancel</button>
  <button style={{...S.btnP,background:agreed&&signedName?"#d4b98f":"rgba(212,185,143,0.15)",color:agreed&&signedName?"#0f0d0b":"rgba(180,165,148,0.4)"}} onClick={save}>Sign & Save</button>
  </div>
  </div>
  </div>
  );
}
function OverdueSection({clients,appts,settings,setView}){
const weeks=settings.overdueWeeks||6;
const threshold=weeks*7;
const todStr=tod();
const overdue=clients.filter(cl=>{
const lastCompleted=appts.filter(a=>a.clientId===cl.id&&a.status==="completed").sort((a,b)=>b.date.localeCompare(a.date))[0];
if(!lastCompleted)return cl.totalVisits>0;
return daysBetween(lastCompleted.date,todStr)>=threshold;
}).sort((a,b)=>{
const la=appts.filter(x=>x.clientId===a.id&&x.status==="completed").sort((x,y)=>y.date.localeCompare(x.date))[0];
const lb=appts.filter(x=>x.clientId===b.id&&x.status==="completed").sort((x,y)=>y.date.localeCompare(x.date))[0];
const da=la?daysBetween(la.date,todStr):999;
const db=lb?daysBetween(lb.date,todStr):999;
return db-da;
});
if(overdue.length===0)return null;
return(
<div style={{...S.section,borderColor:"rgba(212,185,143,0.2)"}}>
<div style={S.sh}>
<h2 style={{...S.st,color:"#c97a7a"}}>Overdue Clients ({overdue.length})</h2>
<button style={S.btnL} onClick={()=>setView("clients")}>View all</button>
</div>
<div style={{fontSize:11,color:"rgba(180,165,148,0.5)",marginBottom:12}}>Have not visited in {weeks}+ weeks. Consider sending the rebooking template.</div>
{overdue.slice(0,5).map(cl=>{
const last=appts.filter(a=>a.clientId===cl.id&&a.status==="completed").sort((a,b)=>b.date.localeCompare(a.date))[0];
const daysAgo=last?daysBetween(last.date,todStr):null;
const weeksAgo=daysAgo?Math.floor(daysAgo/7):null;
return(
<div key={cl.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
<div style={{...S.avtr,width:32,height:32,fontSize:12,margin:0,flexShrink:0}}>{cl.firstName[0]}{cl.lastName[0]}</div>
<div style={{flex:1}}>
<div style={{fontSize:13,fontWeight:600,color:"#f5ede0"}}>{cl.firstName} {cl.lastName}</div>
<div style={{fontSize:11,color:"rgba(180,165,148,0.5)",marginTop:1}}>{last?("Last visit "+fmtD(last.date)+" ("+weeksAgo+"w ago)"):"No completed visits on record"}  -  {cl.preferredService||"No preferred service"}</div>
</div>
<div style={{flexShrink:0,textAlign:"right"}}>
<span style={{padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:600,background:"#3a1a08",color:"#c97a7a",border:"1px solid #6a3a18"}}>{weeksAgo?weeksAgo+"w overdue":"No visit"}</span>
</div>
</div>
);
})}
{overdue.length>5&&<div style={{fontSize:11,color:"rgba(180,165,148,0.4)",marginTop:8,textAlign:"center"}}>+{overdue.length-5} more overdue clients</div>}
</div>
);
}
function Reports({appts,clients,settings,fmtP,sym,showToast}){
const now=new Date();
const firstDay=new Date(now.getFullYear(),now.getMonth(),1).toISOString().split("T")[0];
const lastDay=new Date(now.getFullYear(),now.getMonth()+1,0).toISOString().split("T")[0];
const[from,setFrom]=useState(firstDay);
const[to,setTo]=useState(lastDay);
const[generated,setGenerated]=useState(false);
const prods=settings.products||PRODUCTS_DEFAULT;
const DURS_MAP={"30 min":0.5,"45 min":0.75,"1 hr":1,"1.5 hr":1.5,"2 hr":2,"2.5 hr":2.5,"3 hr":3};
const inRange=a=>a.date>=from&&a.date<=to;
const done=appts.filter(a=>a.status==="completed"&&inRange(a));
const pending=appts.filter(a=>a.status==="confirmed"&&inRange(a));
const cancelled=appts.filter(a=>a.status==="cancelled"&&inRange(a));
const svcRev=done.reduce((s,a)=>s+(Number(a.checkoutTotal||a.price)||0)-(done.reduce((ss,aa)=>ss+(aa.checkoutProducts||[]).reduce((r,p)=>r+(p.subtotal||0),0),0)/done.length||0),0);
const totalRev=done.reduce((s,a)=>s+(Number(a.checkoutTotal||a.price)||0),0);
const retailRev=done.reduce((s,a)=>s+(a.checkoutProducts||[]).reduce((ss,p)=>ss+(p.subtotal||0),0),0);
const tips=done.reduce((s,a)=>s+(Number(a.checkoutTip)||0),0);
const discs=done.reduce((s,a)=>s+(Number(a.checkoutDiscount)||0),0);
const hours=done.reduce((s,a)=>s+(DURS_MAP[a.duration]||1),0);
const avg=done.length?totalRev/done.length:0;
const newClients=clients.filter(cl=>{const first=appts.filter(a=>a.clientId===cl.id&&a.status==="completed").sort((a,b)=>a.date.localeCompare(b.date))[0];return first&&first.date>=from&&first.date<=to;});
const mCol={card:"#a89ec0",cash:"#9abf94",transfer:"#7ab8e8",voucher:"#d4b98f",unrecorded:"rgba(180,165,148,0.4)"};
const methodTots={};done.forEach(a=>{const m=a.checkoutPayMethod||"unrecorded";if(!methodTots[m])methodTots[m]={count:0,total:0};methodTots[m].count++;methodTots[m].total+=Number(a.checkoutTotal||a.price)||0;});
const svcTots={};done.forEach(a=>{const s=a.service||"Unknown";if(!svcTots[s])svcTots[s]={count:0,total:0};svcTots[s].count++;svcTots[s].total+=Number(a.checkoutTotal||a.price)||0;});
const svcRows=Object.entries(svcTots).sort((a,b)=>b[1].total-a[1].total).slice(0,6);
const prodTots={};done.forEach(a=>(a.checkoutProducts||[]).forEach(p=>{if(!prodTots[p.name])prodTots[p.name]={qty:0,total:0};prodTots[p.name].qty+=p.qty||0;prodTots[p.name].total+=p.subtotal||0;}));
const setQuick=(months)=>{const d=new Date();const s=new Date(d.getFullYear(),d.getMonth()-months+1,1);const e=new Date(d.getFullYear(),d.getMonth()+1,0);setFrom(s.toISOString().split("T")[0]);setTo(e.toISOString().split("T")[0]);};
const exportPDF=()=>{
const sH=svcRows.map(([s,d])=>`<tr><td>${s.split(" - ")[1]||s}</td><td>${d.count}</td><td>${sym}${d.total.toFixed(2)}</td></tr>`).join("");
const mH=Object.entries(methodTots).map(([m,d])=>`<tr><td>${m}</td><td>${d.count}</td><td>${sym}${d.total.toFixed(2)}</td></tr>`).join("");
const pH=Object.entries(prodTots).map(([n,d])=>`<tr><td>${n}</td><td>${d.qty}</td><td>${sym}${d.total.toFixed(2)}</td></tr>`).join("");
const s=`<style>body{font-family:Georgia,serif;padding:20px}h1{font-size:18px;margin:0 0 3px}p{color:#666;font-size:12px;margin:0 0 14px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}.s{background:#f8f5f0;padding:8px;text-align:center;border-radius:4px}.v{font-size:16px;font-weight:600;color:#8a6a1a}.l{font-size:10px;color:#888;text-transform:uppercase}h3{font-size:12px;margin:12px 0 5px;border-bottom:1px solid #eee}table{width:100%;border-collapse:collapse;font-size:11px}th{background:#f5f0e8;padding:4px 6px;text-align:left;border-bottom:2px solid #c9a96e}td{padding:4px 6px;border-bottom:1px solid #eee}</style>`;
const html=`<!DOCTYPE html><html><head><title>Report</title>${s}</head><body><h1>${settings.studioName} Report</h1><p>${fmtD(from)} - ${fmtD(to)}</p><div class="g"><div class="s"><div class="v">${sym}${totalRev.toFixed(2)}</div><div class="l">Revenue</div></div><div class="s"><div class="v">${done.length}</div><div class="l">Appts</div></div><div class="s"><div class="v">${hours.toFixed(1)}h</div><div class="l">Hours</div></div><div class="s"><div class="v">${sym}${avg.toFixed(2)}</div><div class="l">Avg</div></div><div class="s"><div class="v">${sym}${retailRev.toFixed(2)}</div><div class="l">Retail</div></div><div class="s"><div class="v">${sym}${tips.toFixed(2)}</div><div class="l">Tips</div></div><div class="s"><div class="v">${newClients.length}</div><div class="l">New</div></div><div class="s"><div class="v">${cancelled.length}</div><div class="l">Cancelled</div></div></div><h3>Services</h3><table><tr><th>Service</th><th>Count</th><th>Rev</th></tr>${sH}</table><h3>Payments</h3><table><tr><th>Method</th><th>Count</th><th>Total</th></tr>${mH}</table>${pH?`<h3>Products</h3><table><tr><th>Product</th><th>Qty</th><th>Rev</th></tr>${pH}</table>`:""}</body></html>`;
const blob=new Blob([html],{type:"text/html"});const url=URL.createObjectURL(blob);const w=window.open(url,"_blank");setTimeout(()=>{if(w)w.print();URL.revokeObjectURL(url);},600);showToast("PDF ready - print to save.");
};
const exportCSV=()=>{
const rows=[["Date","Client","Service","Duration","Method","Svc Rev","Retail","Discount","Tip","Total"]];
done.forEach(a=>{const cl=clients.find(x=>x.id===a.clientId);const ret=(a.checkoutProducts||[]).reduce((s,p)=>s+(p.subtotal||0),0);rows.push([a.date,cl?cl.firstName+" "+cl.lastName:"Unknown",a.service,a.duration||"",a.checkoutPayMethod||"",((Number(a.checkoutTotal||a.price)||0)-ret).toFixed(2),ret.toFixed(2),a.checkoutDiscount||0,a.checkoutTip||0,Number(a.checkoutTotal||a.price||0).toFixed(2)]);});
const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);const el=document.createElement("a");el.href=url;el.download=`report-${from}-${to}.csv`;el.click();URL.revokeObjectURL(url);showToast("CSV exported!");
};
return(
<div style={S.page} className="page-wrap">
<div style={S.ph}>
<div><h1 style={S.pt}>Monthly Report</h1><p style={S.ps}>Custom date range business summary</p></div>
<div style={{display:"flex",gap:8}}><button style={S.btnS} onClick={exportCSV}>CSV</button><button style={S.btnS} onClick={exportPDF}>PDF</button></div>
</div>
<div style={{...S.card,marginBottom:20}}>
<div style={{display:"flex",gap:12,alignItems:"flex-end",flexWrap:"wrap"}}>
<div><label style={S.lbl}>From</label><input style={{...S.inp,width:150}} type="date" value={from} onChange={e=>setFrom(e.target.value)}/></div>
<div><label style={S.lbl}>To</label><input style={{...S.inp,width:150}} type="date" value={to} onChange={e=>setTo(e.target.value)}/></div>
<div style={{display:"flex",gap:6,paddingBottom:1}}>
{[["This month",0],["Last month",1],["Last 3 months",2]].map(([l,n])=><button key={l} style={S.filterBtn} onClick={()=>setQuick(n+1)}>{l}</button>)}
</div>
</div>
</div>
<div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:16}}>
{[[sym+totalRev.toFixed(2),"Total Revenue",done.length+" done","#d4b98f"],[sym+(totalRev-retailRev).toFixed(2),"Service Rev","excl retail","#9abf94"],[sym+retailRev.toFixed(2),"Retail",""+Object.values(prodTots).reduce((s,p)=>s+p.qty,0)+" items","#7ab8e8"],[hours.toFixed(1)+"h","Hours Worked",done.length+" appts","#a89ec0"],[sym+avg.toFixed(2),"Avg Ticket","per appt","#d4b98f"],[sym+tips.toFixed(2),"Tips","total","#9abf94"],[sym+discs.toFixed(2),"Discounts","given","#c97a7a"],[newClients.length,"New Clients","first visit","#a89ec0"]].map(([v,l,sub,col])=><div key={l} style={S.statCard}><div style={{fontSize:18,color:col,fontWeight:600,marginBottom:2}}>{v}</div><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1}}>{l}</div><div style={{fontSize:10,color:"rgba(120,110,100,0.5)",marginTop:2}}>{sub}</div></div>)}
</div>
{pending.length>0&&<div style={{background:"rgba(154,191,148,0.06)",border:"1px solid #3a5a30",borderRadius:8,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}><div style={{fontSize:12,color:"#9abf94"}}>{pending.length} confirmed upcoming in range</div><div style={{fontSize:16,color:"#9abf94",fontWeight:600}}>{sym}{pending.reduce((s,a)=>s+(Number(a.price)||0),0).toFixed(2)}</div></div>}
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
<div style={S.card}>
<div style={{...S.st,marginBottom:12}}>Top Services</div>
{svcRows.length===0?<div style={S.empty}>No data</div>:svcRows.map(([sv,d])=>{const pct=totalRev>0?Math.round(d.total/totalRev*100):0;return<div key={sv} style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:11,color:"#d4c9bc"}}>{sv.split(" - ")[1]||sv}</span><span style={{fontSize:11,color:"#d4b98f"}}>{d.count}x {sym}{d.total.toFixed(2)}</span></div><div style={{background:"#1a1714",borderRadius:3,height:4,overflow:"hidden"}}><div style={{width:pct+"%",height:"100%",background:"#c9a96e66",borderRadius:3}}/></div></div>;})}
</div>
<div style={S.card}>
<div style={{...S.st,marginBottom:12}}>Payment Methods</div>
{Object.keys(methodTots).length===0?<div style={S.empty}>No data</div>:Object.entries(methodTots).map(([m,d])=>{const pct=totalRev>0?Math.round(d.total/totalRev*100):0;const col=mCol[m]||"rgba(180,165,148,0.6)";return<div key={m} style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:11,color:"#d4c9bc",textTransform:"capitalize"}}>{m}</span><span style={{fontSize:11,color:col}}>{d.count}x {sym}{d.total.toFixed(2)}</span></div><div style={{background:"#1a1714",borderRadius:3,height:4,overflow:"hidden"}}><div style={{width:pct+"%",height:"100%",background:col,borderRadius:3}}/></div></div>;})}
</div>
</div>
{Object.keys(prodTots).length>0&&<div style={S.card}>
<div style={{...S.st,marginBottom:12}}>Products Sold</div>
<div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
{Object.entries(prodTots).map(([n,d])=><div key={n} style={{background:"#1a1714",borderRadius:7,padding:"10px 14px",flex:1,minWidth:160}}><div style={{fontSize:13,fontWeight:600,color:"#f5ede0",marginBottom:3}}>{n}</div><div style={{fontSize:12,color:"#7ab8e8"}}>{d.qty} sold - {sym}{d.total.toFixed(2)}</div></div>)}
</div>
</div>}
<div style={S.card}>
<div style={{...S.st,marginBottom:12}}>Period Summary</div>
<div style={{display:"grid",gridTemplateColumns:isMobile?"repeat(2,1fr)":"repeat(3,1fr)",gap:10}}>
{[["Done",done.length,"#9abf94"],["Pending",pending.length,"#d4b98f"],["Cancelled",cancelled.length,"#c97a7a"],["Clients",clients.length,"#a89ec0"],["New",newClients.length,"#7ab8e8"],["Avg/day",(hours/Math.max(done.length,1)).toFixed(1)+"h","#d4b98f"]].map(([l,v,col])=><div key={l} style={{background:"#1a1714",borderRadius:6,padding:"7px 8px",textAlign:"center"}}><div style={{fontSize:15,fontWeight:600,color:col}}>{v}</div><div style={{fontSize:9,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:0.5,marginTop:2}}>{l}</div></div>)}
</div>
</div>
</div>
);
}
function Notifs({notifs,setNotifs}){
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Notifications</h1><p style={S.ps}>SMS & email logs</p></div>{notifs.length>0&&<button style={S.btnS} onClick={()=>setNotifs([])}>Clear all</button>}</div>
  {notifs.length===0?<div style={S.empty}>No notifications yet.</div>:notifs.map(n=>(
  <div key={n.id} style={{display:"flex",gap:14,background:"#141210",border:"1px solid rgba(212,185,143,0.1)",borderRadius:8,padding:14,marginBottom:8}}>
  <div style={{width:32,height:32,borderRadius:"50%",background:n.type&&n.type.includes("sms")?"#2d3d4a":"#3a2d4a",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#f5ede0",flexShrink:0}}>{n.type&&n.type.includes("sms")?"S":"E"}</div>
  <div style={{flex:1}}><div style={{fontSize:10,color:"rgba(180,165,148,0.6)",marginBottom:3}}>{(n.type||"").replace(/_/g," ").toUpperCase()}  .  {n.time}</div><pre style={{margin:0,fontSize:11,color:"rgba(180,165,148,0.6)",fontFamily:"inherit",whiteSpace:"pre-wrap",lineHeight:1.5}}>{n.msg}</pre></div>
  </div>
  ))}
  </div>
  );
}
function SettingsPage({settings,setSettings,showToast}){
  const[form,setForm]=useState({loyaltyEnabled:true,loyaltyEvery:5,loyaltyDiscount:10,referralEnabled:true,referralDiscount:10,depositEnabled:true,products:PRODUCTS_DEFAULT,overdueWeeks:6,depositAmount:20,revolutHandle:"",depositNote:"Non-refundable booking deposit.",...settings,schedule:settings.schedule||SCHED_DEFAULT,services:settings.services.map(c=>({...c,variants:c.variants.map(v=>({...v}))}))});
  const setF=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const save=()=>{setSettings({...form,fillWarnWeeks:parseInt(form.fillWarnWeeks)||4});showToast("Settings saved!");};
  const sym=(CURRS.find(c=>c.code===form.currency)||CURRS[0]).sym;
  const addCat=()=>setForm(p=>({...p,services:[...p.services,{id:uid(),cat:"New Category",variants:[{id:uid(),name:"New Service",price:0,dur:"1 hr"}]}]}));
  const rmCat=id=>setForm(p=>({...p,services:p.services.filter(c=>c.id!==id)}));
  const updCat=(id,v)=>setForm(p=>({...p,services:p.services.map(c=>c.id===id?{...c,cat:v}:c)}));
  const addVar=cid=>setForm(p=>({...p,services:p.services.map(c=>c.id===cid?{...c,variants:[...c.variants,{id:uid(),name:"New",price:0,dur:"1 hr"}]}:c)}));
  const rmVar=(cid,vid)=>setForm(p=>({...p,services:p.services.map(c=>c.id===cid?{...c,variants:c.variants.filter(v=>v.id!==vid)}:c)}));
  const updVar=(cid,vid,k,v)=>setForm(p=>({...p,services:p.services.map(c=>c.id===cid?{...c,variants:c.variants.map(vv=>vv.id===vid?{...vv,[k]:v}:vv)}:c)}));
  const updSch=(day,k,v)=>setForm(p=>({...p,schedule:{...p.schedule,[day]:{...p.schedule[day],[k]:v}}}));
  return(
  <div style={S.page} className="page-wrap">
  <div style={S.ph}><div><h1 style={S.pt}>Settings</h1></div><button style={S.btnP} onClick={save}>Save Settings</button></div>
  {/* Currency */}
  <div style={S.card}>
  <div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:4}}>Currency</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.5)",marginBottom:14}}>Applied to all prices across the app.</div>
  <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
  {CURRS.map(cur=><button key={cur.code} style={{background:form.currency===cur.code?"rgba(212,185,143,0.08)":"#1a1714",border:"1px solid "+(form.currency===cur.code?"#d4b98f":"rgba(212,185,143,0.1)"),borderRadius:8,padding:"10px 16px",cursor:"pointer",fontFamily:"inherit",color:form.currency===cur.code?"#f5ede0":"rgba(180,165,148,0.6)",display:"flex",flexDirection:"column",alignItems:"center",gap:3,minWidth:80}} onClick={()=>setForm(p=>({...p,currency:cur.code}))}><span style={{fontSize:20,fontWeight:700}}>{cur.sym}</span><span style={{fontSize:12,fontWeight:600}}>{cur.code}</span></button>)}
  </div>
  </div>
  {/* Revolut */}
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:3}}>Revolut Booking Deposit</div><div style={{fontSize:12,color:"rgba(180,165,148,0.5)"}}>Auto-attach a deposit link to new client bookings.</div></div>
  <button style={{border:"none",borderRadius:20,padding:"4px 12px",fontFamily:"inherit",fontSize:12,cursor:"pointer",fontWeight:600,background:form.depositEnabled?"rgba(154,191,148,0.12)":"#2a1a10",color:form.depositEnabled?"#9abf94":"#7d5a40"}} onClick={()=>setForm(p=>({...p,depositEnabled:!p.depositEnabled}))}>{form.depositEnabled?"On":"Off"}</button>
  </div>
  {form.depositEnabled&&<div style={{display:"flex",flexDirection:"column",gap:12}}>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
  <div><label style={S.lbl}>revolut.me/ handle</label><input style={S.inp} value={form.revolutHandle||""} onChange={setF("revolutHandle")} placeholder="yourname"/><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",marginTop:4}}>{form.revolutHandle?`revolut.me/${form.revolutHandle}/${form.depositAmount||20}${form.currency||"GBP"}`:"Enter handle to preview"}</div></div>
  <div><label style={S.lbl}>Amount ({sym})</label><input style={S.inp} type="number" value={form.depositAmount||20} onChange={e=>setForm(p=>({...p,depositAmount:parseInt(e.target.value)||0}))}/></div>
  </div>
  <div><label style={S.lbl}>Deposit note</label><input style={S.inp} value={form.depositNote||""} onChange={setF("depositNote")} placeholder="Non-refundable deposit..."/></div>
  </div>}
  </div>
  {/* Fill warning */}
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:3}}>Loyalty Discount</div><div style={{fontSize:12,color:"rgba(180,165,148,0.5)"}}>Auto-apply a discount at checkout on every Nth completed visit.</div></div>
  <button style={{border:"none",borderRadius:20,padding:"3px 10px",fontFamily:"inherit",fontSize:11,cursor:"pointer",fontWeight:600,background:form.loyaltyEnabled?"rgba(154,191,148,0.12)":"#2a1a10",color:form.loyaltyEnabled?"#9abf94":"#7d5a40",minWidth:54}} onClick={()=>setForm(p=>({...p,loyaltyEnabled:!p.loyaltyEnabled}))}>{form.loyaltyEnabled?"On":"Off"}</button>
  </div>
  {form.loyaltyEnabled&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
  <div><label style={S.lbl}>Apply discount every (visits)</label>
  <div style={{display:"flex",alignItems:"center",gap:8}}><input style={{...S.inp,width:70,textAlign:"center",fontSize:18,fontWeight:600}} type="number" min="1" max="50" value={form.loyaltyEvery} onChange={e=>setForm(p=>({...p,loyaltyEvery:parseInt(e.target.value)||5}))}/><div style={{display:"flex",gap:5}}>{[3,4,5,6,10].map(n=><button key={n} style={{...S.filterBtn,...(form.loyaltyEvery===n?S.filterBtnA:{})}} onClick={()=>setForm(p=>({...p,loyaltyEvery:n}))}>{n}</button>)}</div></div>
  </div>
  <div><label style={S.lbl}>Discount (%)</label>
  <div style={{display:"flex",alignItems:"center",gap:8}}><input style={{...S.inp,width:70,textAlign:"center",fontSize:18,fontWeight:600}} type="number" min="1" max="100" value={form.loyaltyDiscount} onChange={e=>setForm(p=>({...p,loyaltyDiscount:parseInt(e.target.value)||10}))}/><div style={{display:"flex",gap:5}}>{[5,10,15,20].map(n=><button key={n} style={{...S.filterBtn,...(form.loyaltyDiscount===n?S.filterBtnA:{})}} onClick={()=>setForm(p=>({...p,loyaltyDiscount:n}))}>{n}%</button>)}</div></div>
  </div>
  </div>}
  {form.loyaltyEnabled&&<div style={{background:"rgba(154,191,148,0.06)",border:"1px solid #3a5a30",borderRadius:6,padding:"8px 12px",marginTop:12,fontSize:12,color:"#9abf94"}}>Every {form.loyaltyEvery} visits = {form.loyaltyDiscount}% off at checkout.</div>}
  </div>
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:3}}>Referral Discount</div><div style={{fontSize:12,color:"rgba(180,165,148,0.5)"}}>Both clients get a discount. New client on first visit, referrer after it completes.</div></div>
  <button style={{border:"none",borderRadius:20,padding:"3px 10px",fontFamily:"inherit",fontSize:11,cursor:"pointer",fontWeight:600,background:form.referralEnabled?"rgba(154,191,148,0.12)":"#2a1a10",color:form.referralEnabled?"#9abf94":"#7d5a40",minWidth:54}} onClick={()=>setForm(p=>({...p,referralEnabled:!p.referralEnabled}))}>{form.referralEnabled?"On":"Off"}</button>
  </div>
  {form.referralEnabled&&<div>
  <div style={{marginBottom:10}}><label style={S.lbl}>Discount for both clients (%)</label>
  <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4}}><input style={{...S.inp,width:70,textAlign:"center",fontSize:18,fontWeight:600}} type="number" min="1" max="100" value={form.referralDiscount} onChange={e=>setForm(p=>({...p,referralDiscount:parseInt(e.target.value)||10}))}/><div style={{display:"flex",gap:5}}>{[5,10,15,20].map(n=><button key={n} style={{...S.filterBtn,...(form.referralDiscount===n?S.filterBtnA:{})}} onClick={()=>setForm(p=>({...p,referralDiscount:n}))}>{n}%</button>)}</div></div>
  </div>
  <div style={{background:"rgba(122,184,232,0.06)",border:"1px solid #2a4a6a",borderRadius:6,padding:"8px 12px",fontSize:12,color:"#7ab8e8"}}>New client enters referrer code at booking. Gets {form.referralDiscount}% off visit 1. Referrer gets {form.referralDiscount}% off after new client completes their first visit.</div>
  </div>}
  </div>
  <div style={S.card}>
  <div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:4}}>Fill Gap Warning</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.5)",marginBottom:14}}>Warn when gap since last visit exceeds threshold.</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
  <div><label style={S.lbl}>Warn if gap is at least (weeks)</label><div style={{display:"flex",alignItems:"center",gap:8}}><input style={{...S.inp,width:70,textAlign:"center",fontSize:18,fontWeight:600}} type="number" min="1" max="16" value={form.fillWarnWeeks} onChange={setF("fillWarnWeeks")}/><div style={{display:"flex",gap:5}}>{[2,3,4,5,6].map(w=><button key={w} style={{...S.filterBtn,...(parseInt(form.fillWarnWeeks)===w?S.filterBtnA:{})}} onClick={()=>setForm(p=>({...p,fillWarnWeeks:w}))}>{w}w</button>)}</div></div></div>
  <div><label style={S.lbl}>Label for suggested service</label><input style={S.inp} value={form.newSetLabel} onChange={setF("newSetLabel")} placeholder="New Set"/></div>
  </div>
  <div style={{background:"rgba(212,185,143,0.06)",border:"1px solid #8a6a1a",borderRadius:6,padding:"8px 12px",marginTop:12,fontSize:12,color:"rgba(212,185,143,0.7)"}}>Warning: {form.fillWarnWeeks} weeks since last visit - consider booking as a {form.newSetLabel||"New Set"}.</div>
  </div>
  <div style={S.card}>
  <div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:4}}>Overdue Clients Threshold</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.5)",marginBottom:12}}>Flag clients who have not booked in a while. Shows on Dashboard and Clients page.</div>
  <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
  <input style={{...S.inp,width:70,textAlign:"center",fontSize:18,fontWeight:600}} type="number" min="1" max="52" value={form.overdueWeeks||6} onChange={e=>setForm(p=>({...p,overdueWeeks:parseInt(e.target.value)||6}))}/>
  <span style={{fontSize:12,color:"rgba(180,165,148,0.6)"}}>weeks without a visit</span>
  <div style={{display:"flex",gap:5}}>{[4,6,8,12].map(w=><button key={w} style={{...S.filterBtn,...(parseInt(form.overdueWeeks)===w?S.filterBtnA:{})}} onClick={()=>setForm(p=>({...p,overdueWeeks:w}))}>{w}w</button>)}</div>
  </div>
  </div>
  {/* Studio info */}
  <div style={S.card}>
  <div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:14}}>Studio Information</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
  <div><label style={S.lbl}>Studio Name</label><input style={S.inp} value={form.studioName} onChange={setF("studioName")}/></div>
  <div><label style={S.lbl}>Owner Name</label><input style={S.inp} value={form.ownerName} onChange={setF("ownerName")}/></div>
  </div>
  </div>
  {/* Opening hours */}
  <div style={S.card}>
  <div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:4}}>Opening Hours</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.5)",marginBottom:14}}>Controls shading on the calendar.</div>
  {Object.entries(form.schedule||SCHED_DEFAULT).map(([day,sch])=><div key={day} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,0.04)",flexWrap:"wrap"}}><div style={{width:30,fontSize:12,fontWeight:600,color:sch.open?"#f5ede0":"#4a3828"}}>{day}</div><button style={{border:"none",borderRadius:20,padding:"3px 9px",fontFamily:"inherit",fontSize:11,cursor:"pointer",fontWeight:600,background:sch.open?"rgba(154,191,148,0.12)":"#2a1a10",color:sch.open?"#9abf94":"#7d5a40",minWidth:50}} onClick={()=>updSch(day,"open",!sch.open)}>{sch.open?"Open":"Closed"}</button>{sch.open?<><input type="time" style={{...S.inp,width:86}} value={sch.start} onChange={e=>updSch(day,"start",e.target.value)}/><span style={{fontSize:10,color:"rgba(180,165,148,0.4)"}}>-</span><input type="time" style={{...S.inp,width:86}} value={sch.end} onChange={e=>updSch(day,"end",e.target.value)}/></>:<span style={{fontSize:11,color:"#4a3828",fontStyle:"italic"}}>Closed</span>}</div>)}
  </div>
  {/* Services */}
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:3}}>Retail Products</div><div style={{fontSize:12,color:"rgba(180,165,148,0.5)"}}>Products available to add at checkout.</div></div>
  <button style={S.btnP} onClick={()=>setForm(p=>({...p,products:[...(p.products||[]),{id:uid(),name:"New Product",desc:"",price:0}]}))}>+ Add</button>
  </div>
  {(form.products||[]).map((p,i)=>(
  <div key={p.id} style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
  <input style={{...S.inp,flex:"2 1 0"}} value={p.name} onChange={e=>setForm(f=>({...f,products:f.products.map((x,j)=>j===i?{...x,name:e.target.value}:x)}))} placeholder="Product name"/>
  <input style={{...S.inp,flex:"3 1 0"}} value={p.desc} onChange={e=>setForm(f=>({...f,products:f.products.map((x,j)=>j===i?{...x,desc:e.target.value}:x)}))} placeholder="Description"/>
  <div style={{display:"flex",alignItems:"center",gap:3,flex:"1 1 0"}}><span style={{color:"#d4b98f",fontSize:13}}>{sym}</span><input style={{...S.inp,textAlign:"right"}} type="number" value={p.price} onChange={e=>setForm(f=>({...f,products:f.products.map((x,j)=>j===i?{...x,price:parseFloat(e.target.value)||0}:x)}))}/></div>
  <button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a",width:28,flexShrink:0}} onClick={()=>setForm(f=>({...f,products:f.products.filter((_,j)=>j!==i)}))}>X</button>
  </div>
  ))}
  </div>
  <div style={S.card}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
  <div><div style={{fontSize:14,fontWeight:600,color:"#f5ede0",marginBottom:3}}>Service Menu</div><div style={{fontSize:12,color:"rgba(180,165,148,0.5)"}}>Prices auto-fill when selecting a service.</div></div>
  <button style={S.btnP} onClick={addCat}>+ Category</button>
  </div>
  {form.services.map(cat=>(
  <div key={cat.id} style={{background:"#1a1714",border:"1px solid rgba(212,185,143,0.1)",borderRadius:8,padding:14,marginBottom:14}}>
  <div style={{display:"flex",gap:8,marginBottom:10}}><input style={{...S.inp,flex:1,fontWeight:600}} value={cat.cat} onChange={e=>updCat(cat.id,e.target.value)}/><button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a"}} onClick={()=>rmCat(cat.id)}>Remove</button></div>
  <div style={{display:"flex",gap:8,padding:"0 0 5px",borderBottom:"1px solid rgba(212,185,143,0.1)",fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}><span style={{flex:"2 1 0"}}>Name</span><span style={{flex:"1 1 0",textAlign:"center"}}>Price ({sym})</span><span style={{flex:"1 1 0",textAlign:"center"}}>Duration</span><span style={{width:32}}></span></div>
  {cat.variants.map(v=><div key={v.id} style={{display:"flex",gap:6,marginBottom:5}}><input style={{...S.inp,flex:"2 1 0"}} value={v.name} onChange={e=>updVar(cat.id,v.id,"name",e.target.value)}/><div style={{flex:"1 1 0",display:"flex",alignItems:"center",gap:3}}><span style={{color:"#d4b98f",fontSize:12}}>{sym}</span><input style={{...S.inp,textAlign:"right"}} type="number" value={v.price} onChange={e=>updVar(cat.id,v.id,"price",e.target.value)}/></div><select style={{...S.inp,flex:"1 1 0"}} value={v.dur} onChange={e=>updVar(cat.id,v.id,"dur",e.target.value)}>{DURS.map(d=><option key={d}>{d}</option>)}</select><button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a",width:28,flexShrink:0}} onClick={()=>rmVar(cat.id,v.id)}>X</button></div>)}
  <button style={{...S.btnS,marginTop:4,fontSize:11,padding:"4px 10px"}} onClick={()=>addVar(cat.id)}>+ Service</button>
  </div>
  ))}
  </div>
  </div>
  );
}
function Checkout({appt,getClient,clients,settings,fmtP,sym,onClose,onSave}){
  const cl=getClient(appt.clientId);
  const base=Number(appt.price)||0;
  const cl2=clients.find(x=>x.id===appt.clientId);
  const nextVisit=(cl2?cl2.totalVisits:0)+1;
  const loyaltyFires=settings.loyaltyEnabled&&settings.loyaltyEvery>0&&(nextVisit%settings.loyaltyEvery===0);
  const loyaltyPct=settings.loyaltyDiscount||10;
  const loyaltyAmt=loyaltyFires?Math.round(base*loyaltyPct/100*100)/100:0;
  const referralReward=cl2&&cl2.referralRewardPending&&settings.referralEnabled;
  const referralPct=settings.referralDiscount||10;
  const referralAmt=referralReward?Math.round(base*referralPct/100*100)/100:0;
  const[method,setMethod]=useState("card");
  const initDisc=referralReward?"pct":loyaltyFires?"pct":"none";
  const initVal=referralReward?String(referralPct):loyaltyFires?String(loyaltyPct):"";
  const[dType,setDType]=useState(initDisc);
  const[dVal,setDVal]=useState(initVal);
  const prods=settings.products||PRODUCTS_DEFAULT;
  const[cart,setCart]=useState({});
  const addProd=id=>setCart(p=>({...p,[id]:(p[id]||0)+1}));
  const remProd=id=>setCart(p=>{const n={...p};if(n[id]>1)n[id]--;else delete n[id];return n;});
  const prodTotal=prods.reduce((s,p)=>s+(cart[p.id]||0)*p.price,0);
  const[tip,setTip]=useState("");
  const[cnotes,setCnotes]=useState("");
  const disc=dType==="pct"?Math.round(base*(parseFloat(dVal)||0)/100*100)/100:dType==="fixed"?Math.min(parseFloat(dVal)||0,base):0;
  const tipAmt=parseFloat(tip)||0;
  const total=Math.max(0,base-disc+tipAmt+prodTotal);
  const mCol={card:"#a89ec0",cash:"#9abf94",transfer:"#7ab8e8",voucher:"#d4b98f"};
  const col=mCol[method]||"rgba(180,165,148,0.6)";
  return(
  <Modal title="Checkout" onClose={onClose} onSave={()=>onSave({checkoutPayMethod:method,checkoutDiscount:disc,checkoutTip:tipAmt,checkoutNotes:cnotes,checkoutTotal:parseFloat(total.toFixed(2)),checkoutAt:new Date().toISOString(),price:parseFloat(total.toFixed(2)),checkoutProducts:Object.entries(cart).filter(([,q])=>q>0).map(([id,qty])=>({...prods.find(p=>p.id===id),qty,subtotal:qty*(prods.find(p=>p.id===id)||{}).price}))})}>
  <div style={{background:"#1a1714",borderRadius:8,padding:"10px 14px",marginBottom:16}}>
  <div style={{fontWeight:600,color:"#f5ede0",fontSize:14}}>{cl?cl.firstName+" "+cl.lastName:"Client"}</div>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.6)",marginTop:2}}>{appt.service}  .  Base: {fmtP(base)}</div>
  </div>
  {referralReward&&<div style={{background:"rgba(122,184,232,0.06)",border:"1px solid #2a4a6a",borderRadius:8,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
  <div style={{width:28,height:28,borderRadius:"50%",background:"#2d3d4a",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#7ab8e8",flexShrink:0}}>R</div>
  <div><div style={{fontSize:13,fontWeight:700,color:"#7ab8e8"}}>Referral reward!</div><div style={{fontSize:11,color:"rgba(122,184,232,0.5)"}}>{referralPct}% off ({fmtP(referralAmt)}) - thank you for recommending us.</div></div>
  </div>}
  {loyaltyFires&&<div style={{background:"rgba(154,191,148,0.06)",border:"1px solid #3a5a30",borderRadius:8,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
  <div style={{width:28,height:28,borderRadius:"50%",background:"rgba(154,191,148,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#9abf94",flexShrink:0}}>*</div>
  <div><div style={{fontSize:13,fontWeight:700,color:"#9abf94"}}>Loyalty discount applied!</div><div style={{fontSize:11,color:"rgba(154,191,148,0.5)"}}>Visit #{nextVisit} - {loyaltyPct}% off ({fmtP(loyaltyAmt)}) pre-applied.</div></div>
  </div>}
  <div style={{marginBottom:16}}>
  <div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Retail Products</div>
  <div style={{display:"flex",flexDirection:"column",gap:6}}>
  {prods.map(p=>{
  const qty=cart[p.id]||0;
  return(
  <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,background:"#1a1714",borderRadius:7,padding:"8px 12px",border:"1px solid "+(qty>0?"#c9a96e44":"rgba(212,185,143,0.1)")}}>
  <div style={{flex:1}}>
  <div style={{fontSize:12,fontWeight:600,color:"#f5ede0"}}>{p.name}</div>
  <div style={{fontSize:11,color:"rgba(180,165,148,0.5)"}}>{p.desc} - {fmtP(p.price)}</div>
  </div>
  <div style={{display:"flex",alignItems:"center",gap:6}}>
  {qty>0&&<button style={{width:24,height:24,borderRadius:"50%",border:"1px solid #3a3228",background:"none",color:"#d4c9bc",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>remProd(p.id)}>-</button>}
  {qty>0&&<span style={{fontSize:13,fontWeight:600,color:"#d4b98f",minWidth:16,textAlign:"center"}}>{qty}</span>}
  <button style={{width:24,height:24,borderRadius:"50%",border:"1px solid #c9a96e44",background:"rgba(212,185,143,0.08)",color:"#d4b98f",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>addProd(p.id)}>+</button>
  </div>
  {qty>0&&<div style={{fontSize:12,color:"#d4b98f",fontWeight:600,minWidth:36,textAlign:"right"}}>{fmtP(qty*p.price)}</div>}
  </div>
  );
  })}
  </div>
  </div>
  <div style={{marginBottom:16}}><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Payment Method</div>
  <div style={{display:"flex",gap:5}}>{["card","cash","transfer","voucher"].map(m=><button key={m} style={{flex:1,border:"1px solid "+(method===m?"#d4b98f":"rgba(212,185,143,0.1)"),borderRadius:6,padding:"7px 3px",fontFamily:"inherit",fontSize:11,cursor:"pointer",textAlign:"center",background:method===m?"rgba(212,185,143,0.08)":"#1a1714",color:method===m?"#f5ede0":"rgba(180,165,148,0.6)",fontWeight:method===m?600:400}} onClick={()=>setMethod(m)}>{m.charAt(0).toUpperCase()+m.slice(1)}</button>)}</div>
  </div>
  <div style={{marginBottom:16}}><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Discount</div>
  <div style={{display:"flex",gap:6,marginBottom:8}}>{[["none","None"],["pct","% off"],["fixed","Fixed"]].map(([v,l])=><button key={v} style={{flex:1,border:"1px solid "+(dType===v?"#d4b98f":"rgba(212,185,143,0.1)"),borderRadius:7,padding:"6px 4px",fontFamily:"inherit",fontSize:12,cursor:"pointer",background:dType===v?"rgba(212,185,143,0.08)":"#1a1714",color:dType===v?"#f5ede0":"rgba(180,165,148,0.6)"}} onClick={()=>{setDType(v);setDVal("");}}>{l}</button>)}
  </div>
  {dType!=="none"&&<div style={{display:"flex",alignItems:"center",gap:8}}>{dType==="pct"?<span style={{color:"rgba(180,165,148,0.6)"}}>%</span>:<span style={{color:"#d4b98f",fontSize:14}}>{sym}</span>}<input style={{...S.inp,width:100}} type="number" min="0" value={dVal} onChange={e=>setDVal(e.target.value)} placeholder={dType==="pct"?"10":"5"}/>{disc>0&&<span style={{fontSize:12,color:"#c97a7a"}}>-{fmtP(disc)}</span>}</div>}
  </div>
  <div style={{marginBottom:16}}><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Tip (optional)</div>
  <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{color:"#d4b98f",fontSize:14}}>{sym}</span><input style={{...S.inp,width:90}} type="number" min="0" value={tip} onChange={e=>setTip(e.target.value)} placeholder="0"/><div style={{display:"flex",gap:5}}>{[0,2,3,5].map(t=><button key={t} style={{...S.filterBtn,...(parseFloat(tip)===t&&t>0?S.filterBtnA:{})}} onClick={()=>setTip(t>0?String(t):"")}>{t===0?"None":sym+t}</button>)}</div></div>
  </div>
  <div style={{marginBottom:16}}><div style={{fontSize:10,color:"rgba(180,165,148,0.4)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Notes</div><input style={S.inp} value={cnotes} onChange={e=>setCnotes(e.target.value)} placeholder="e.g. Loyalty discount..."/></div>
  <div style={{background:"#1a1714",border:"1px solid rgba(212,185,143,0.1)",borderRadius:8,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
  <div><div style={{fontSize:11,color:"rgba(180,165,148,0.6)"}}>Total to collect</div><div style={{fontSize:28,fontWeight:300,color:"#d4b98f",fontFamily:"'Cormorant Garamond','Georgia',serif",letterSpacing:1}}>{fmtP(total.toFixed(2))}</div></div>
  <div style={{textAlign:"right",fontSize:11,color:"rgba(180,165,148,0.5)",lineHeight:1.8}}>
  {disc>0&&<div>Disc: -{fmtP(disc)}</div>}{tipAmt>0&&<div>Tip: +{fmtP(tipAmt)}</div>}
  <span style={{padding:"1px 7px",borderRadius:20,fontSize:10,fontWeight:600,border:"1px solid",background:col+"22",color:col,borderColor:col+"44"}}>{method}</span>
  </div>
  </div>
  </Modal>
  );
}
function PhotosModal({appt,clients,setClients,onClose}){
  const cl=clients.find(c=>c.id===appt.clientId);if(!cl)return null;
  const ex=((cl.visitPhotos||{})[appt.id])||{};
  const[photos,setPhotos]=useState({before:ex.before||null,after:ex.after||null});
  const bRef=useRef(),aRef=useRef();
  const hdl=(slot,e)=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setPhotos(p=>({...p,[slot]:ev.target.result}));r.readAsDataURL(f);};
  const save=()=>{setClients(p=>p.map(c=>c.id===cl.id?{...c,visitPhotos:{...(c.visitPhotos||{}),[appt.id]:photos}}:c));onClose();};
  return(
  <Modal title={"Photos - "+cl.firstName+" "+cl.lastName} onClose={onClose} onSave={save} wide>
  <div style={{fontSize:12,color:"rgba(180,165,148,0.6)",marginBottom:14}}>{appt.service}  .  {fmtD(appt.date)}</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
  {["before","after"].map(slot=>(
  <div key={slot}><label style={S.lbl}>{slot==="before"?"Before":"After"} Photo</label>
  <div style={{width:"100%",height:160,background:"#1a1714",border:"2px dashed #2a2218",borderRadius:8,cursor:"pointer",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>(slot==="before"?bRef:aRef).current.click()}>
  {photos[slot]?<img src={photos[slot]} alt={slot} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{fontSize:11,color:"rgba(120,110,100,0.5)"}}>Click to upload {slot} photo</div>}
  </div>
  <input ref={slot==="before"?bRef:aRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>hdl(slot,e)}/>
  {photos[slot]&&<button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a",marginTop:6}} onClick={()=>setPhotos(p=>({...p,[slot]:null}))}>Remove</button>}
  </div>
  ))}
  </div>
  </Modal>
  );
}
function DocsModal({client,setClients,onClose,showToast}){
  const[docs,setDocs]=useState(client.documents||[]);
  const[dtype,setDtype]=useState(DTYPES[0]);
  const[dname,setDname]=useState("");
  const fRef=useRef();
  const hdl=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{setDocs(p=>[...p,{id:uid(),name:dname||f.name,type:dtype,fileName:f.name,fileType:f.type,data:ev.target.result,uploadedAt:new Date().toLocaleDateString()}]);setDname("");};r.readAsDataURL(f);};
  const save=()=>{setClients(p=>p.map(c=>c.id===client.id?{...c,documents:docs}:c));showToast("Documents saved!");onClose();};
  const isImg=ft=>ft&&ft.startsWith("image/"),isPDF=ft=>ft==="application/pdf";
  return(
  <Modal title={"Docs - "+client.firstName+" "+client.lastName} onClose={onClose} onSave={save} wide>
  <div style={{background:"#1a1714",border:"2px dashed #2a2218",borderRadius:8,padding:18,textAlign:"center",marginBottom:14}}>
  <div style={{fontSize:13,color:"rgba(180,165,148,0.6)",marginBottom:12}}>Upload waivers, intake forms, consent docs</div>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12,maxWidth:380,margin:"0 auto 12px"}}>
  <div><label style={S.lbl}>Type</label><select style={S.inp} value={dtype} onChange={e=>setDtype(e.target.value)}>{DTYPES.map(t=><option key={t}>{t}</option>)}</select></div>
  <div><label style={S.lbl}>Name (optional)</label><input style={S.inp} value={dname} onChange={e=>setDname(e.target.value)} placeholder="e.g. Intake 2026"/></div>
  </div>
  <button style={S.btnP} onClick={()=>fRef.current.click()}>+ Upload File</button>
  <input ref={fRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style={{display:"none"}} onChange={hdl}/>
  </div>
  {docs.length===0?<div style={S.empty}>No documents yet.</div>:docs.map(doc=>(
  <div key={doc.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
  <div style={{fontSize:11,color:"rgba(180,165,148,0.4)",fontFamily:"monospace",flexShrink:0}}>{isImg(doc.fileType)?"[img]":isPDF(doc.fileType)?"[pdf]":"[file]"}</div>
  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#f5ede0"}}>{doc.name}</div><div style={{fontSize:11,color:"rgba(180,165,148,0.5)"}}>{doc.type}  .  {doc.uploadedAt}</div></div>
  <div style={{display:"flex",gap:5}}>
  {isImg(doc.fileType)&&<a href={doc.data} target="_blank" rel="noreferrer" style={{...S.btnS,color:"#9abf94",borderColor:"#9abf94",textDecoration:"none",padding:"3px 8px",borderRadius:5,fontSize:11}}>View</a>}
  {isPDF(doc.fileType)&&<a href={doc.data} target="_blank" rel="noreferrer" style={{...S.btnS,color:"#9abf94",borderColor:"#9abf94",textDecoration:"none",padding:"3px 8px",borderRadius:5,fontSize:11}}>Open</a>}
  <a href={doc.data} download={doc.fileName} style={{...S.btnS,color:"#d4b98f",borderColor:"#c9a96e44",textDecoration:"none",padding:"3px 8px",borderRadius:5,fontSize:11}}>Save</a>
  <button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a"}} onClick={()=>setDocs(p=>p.filter(d=>d.id!==doc.id))}>X</button>
  </div>
  </div>
  ))}
  </Modal>
  );
}
function ClientModal({initial,onClose,onSave,settings}){
  const[form,setForm]=useState({firstName:"",lastName:"",email:"",phone:"",dob:"",notes:"",preferredService:"",referralSource:"",...initial});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  return(
  <Modal title={initial?"Edit Client":"Add Client"} onClose={onClose} onSave={()=>onSave(form)}>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
  <F l="First Name" v={form.firstName} o={set("firstName")}/><F l="Last Name" v={form.lastName} o={set("lastName")}/>
  <F l="Email" t="email" v={form.email} o={set("email")}/><F l="Phone" v={form.phone} o={set("phone")}/>
  <F l="Date of Birth" t="date" v={form.dob} o={set("dob")}/><F l="Referral Source" v={form.referralSource} o={set("referralSource")} ph="Instagram, Google..."/>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Referral Code (if recommended by existing client)</label><input style={S.inp} value={form.referralCodeUsed||""} onChange={e=>setForm(p=>({...p,referralCodeUsed:e.target.value.toUpperCase()}))} placeholder="e.g. SOPMAR1"/></div>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Preferred Service</label>
  <select style={S.inp} value={form.preferredService} onChange={set("preferredService")}>
  <option value="">Select...</option>{settings.services.map(cat=><optgroup key={cat.id} label={cat.cat}>{cat.variants.map(v=><option key={v.id} value={cat.cat+" - "+v.name}>{v.name}</option>)}</optgroup>)}
  </select>
  </div>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Notes / Allergies</label><textarea style={{...S.inp,resize:"vertical",minHeight:70}} value={form.notes} onChange={set("notes")} placeholder="Allergies, preferences..."/></div>
  </div>
  </Modal>
  );
}
function ApptModal({initial,clients,settings,sym,fmtP,gapWarn,onClose,onSave,isRebook}){
  const all=flatSvcs(settings.services);
  const[form,setForm]=useState({clientId:"",service:"",date:tod(),time:"10:00",duration:"1 hr",price:"",notes:"",...initial,id:undefined,...(isRebook&&initial?{status:"confirmed",notes:""}:{})});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const hdlSvc=e=>{const fn=e.target.value;const v=all.find(x=>x.full===fn);setForm(p=>({...p,service:fn,price:v?v.price:p.price,duration:v?v.dur:p.duration}));};
  const warn=form.clientId&&form.date?gapWarn(form.clientId,form.date):null;
  const title=isRebook?"Book Next Appointment":initial?"Edit Appointment":"Book Appointment";
  return(
  <Modal title={title} onClose={onClose} onSave={()=>form.clientId&&form.service&&onSave(form)}>
  {warn&&<div style={{background:"rgba(212,185,143,0.06)",border:"1px solid #8a6a1a",borderRadius:6,padding:"8px 12px",marginBottom:14,fontSize:12,color:"rgba(212,185,143,0.7)"}}><b style={{color:"#d4b98f"}}>! Possible New Set</b> - {warn.weeks} weeks since last visit ({fmtD(warn.lastDate)}). Threshold: {settings.fillWarnWeeks}wks.</div>}
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Client</label><select style={S.inp} value={form.clientId} onChange={set("clientId")}><option value="">Select client...</option>{clients.map(c=><option key={c.id} value={c.id}>{c.firstName+" "+c.lastName}</option>)}</select></div>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Service</label>
  <select style={S.inp} value={form.service} onChange={hdlSvc}><option value="">Select service...</option>{settings.services.map(cat=><optgroup key={cat.id} label={cat.cat}>{cat.variants.map(v=><option key={v.id} value={cat.cat+" - "+v.name}>{v.name} - {sym}{v.price}</option>)}</optgroup>)}</select>
  </div>
  <F l="Date" t="date" v={form.date} o={set("date")}/><F l="Time" t="time" v={form.time} o={set("time")}/>
  <div><label style={S.lbl}>Duration</label><select style={S.inp} value={form.duration} onChange={set("duration")}>{DURS.map(d=><option key={d}>{d}</option>)}</select></div>
  <div><label style={S.lbl}>Price ({sym})</label><div style={{display:"flex",alignItems:"center",gap:5}}><span style={{color:"#d4b98f",fontSize:14}}>{sym}</span><input style={S.inp} type="number" value={form.price} onChange={set("price")} placeholder="50"/></div></div>
  <div style={{gridColumn:"span 2"}}><label style={S.lbl}>Notes</label><textarea style={{...S.inp,resize:"vertical",minHeight:60}} value={form.notes} onChange={set("notes")} placeholder="Special requests..."/></div>
  </div>
  {initial&&!isRebook&&<div style={{marginTop:12}}><label style={S.lbl}>Status</label><select style={S.inp} value={form.status} onChange={set("status")}>{["confirmed","pending","completed","cancelled"].map(s=><option key={s}>{s}</option>)}</select></div>}
  </Modal>
  );
}
function BlockModal({initial,onClose,onSave,onDelete}){
  const[form,setForm]=useState({date:tod(),startTime:"09:00",endTime:"10:00",reason:"",...initial});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  return(
  <Modal title={initial?"Edit Block":"Block Time"} onClose={onClose} onSave={()=>form.date&&onSave(form)}>
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
  <div style={{gridColumn:"span 2"}}><F l="Date" t="date" v={form.date} o={set("date")}/></div>
  <F l="Start Time" t="time" v={form.startTime} o={set("startTime")}/><F l="End Time" t="time" v={form.endTime} o={set("endTime")}/>
  <div style={{gridColumn:"span 2"}}><F l="Reason (optional)" v={form.reason} o={set("reason")} ph="Personal, Lunch, Holiday..."/></div>
  </div>
  {initial&&onDelete&&<button style={{...S.btnS,color:"#c97a7a",borderColor:"#c97a7a",marginTop:14}} onClick={onDelete}>Remove block</button>}
  </Modal>
  );
}
function Modal({title,onClose,onSave,children,wide}){
  return(
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:typeof window!=="undefined"&&window.innerWidth<768?"flex-end":"center",justifyContent:"center",zIndex:100,padding:0}}>
  <div style={{background:"#141210",border:"1px solid rgba(212,185,143,0.1)",borderRadius:14,width:"100%",maxWidth:wide?620:520,maxHeight:"90vh",display:"flex",flexDirection:"column"}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 20px",borderBottom:"1px solid rgba(212,185,143,0.1)"}}><h2 style={{margin:0,fontSize:16,fontWeight:400,color:"#f5ede0"}}>{title}</h2><button style={{background:"none",border:"none",color:"rgba(180,165,148,0.5)",fontSize:15,cursor:"pointer",fontFamily:"inherit"}} onClick={onClose}>X</button></div>
  <div style={{padding:20,overflowY:"auto",flex:1}}>{children}</div>
  <div style={{padding:"14px 20px",borderTop:"1px solid rgba(212,185,143,0.1)",display:"flex",justifyContent:"flex-end",gap:8}}><button style={S.btnS} onClick={onClose}>Cancel</button><button style={S.btnP} onClick={onSave}>Save</button></div>
  </div>
  </div>
  );
}
function F({l,v,o,t="text",ph}){return<div><label style={S.lbl}>{l}</label><input style={S.inp} type={t} value={v} onChange={o} placeholder={ph}/></div>;}
function StatusPill({s}){const C={confirmed:"#9abf94",pending:"#d4b98f",completed:"#a89ec0",cancelled:"#c97a7a"};const c=C[s]||"rgba(180,165,148,0.6)";return<span style={{padding:"2px 10px",borderRadius:20,fontSize:10,fontWeight:500,textTransform:"capitalize",border:"1px solid",background:c+"14",color:c,borderColor:c+"33",letterSpacing:0.3}}>{s}</span>;}
const S={
root:{display:"flex",minHeight:"100vh",background:"#0f0d0b",fontFamily:"'Inter','Helvetica Neue',sans-serif",color:"#d4c9bc"},
sidebar:{width:240,background:"#141210",borderRight:"1px solid rgba(212,185,143,0.1)",display:"flex",flexDirection:"column",padding:"32px 0",flexShrink:0},
logo:{display:"flex",flexDirection:"column",gap:2,padding:"0 24px 28px",borderBottom:"1px solid rgba(212,185,143,0.08)",marginBottom:20},
logoMark:{fontSize:10,fontWeight:500,color:"rgba(212,185,143,0.5)",letterSpacing:4,textTransform:"uppercase",marginBottom:6},
logoTitle:{fontSize:17,fontWeight:300,color:"#f5ede0",letterSpacing:2,fontFamily:"'Cormorant Garamond','Georgia',serif"},
logoSub:{fontSize:9,color:"rgba(212,185,143,0.4)",letterSpacing:3,textTransform:"uppercase"},
nav:{flex:1,display:"flex",flexDirection:"column",gap:1,padding:"0 14px"},
navBtn:{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",borderRadius:6,background:"none",border:"none",color:"rgba(180,165,148,0.6)",cursor:"pointer",fontSize:12,fontFamily:"'Inter','Helvetica Neue',sans-serif",textAlign:"left",letterSpacing:0.5,fontWeight:400,transition:"all 0.15s"},
navActive:{background:"rgba(212,185,143,0.08)",color:"#d4b98f",borderLeft:"2px solid #d4b98f",paddingLeft:10},
badge:{background:"#d4b98f",color:"#0f0d0b",borderRadius:10,padding:"1px 7px",fontSize:10,fontWeight:600},
sidebarFoot:{padding:"20px 24px 0",borderTop:"1px solid rgba(212,185,143,0.08)",marginTop:20,display:"flex",alignItems:"center",gap:10},
avatar:{width:32,height:32,borderRadius:"50%",background:"rgba(212,185,143,0.1)",border:"1px solid rgba(212,185,143,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#d4b98f",fontWeight:500,letterSpacing:0.5},
main:{flex:1,overflowY:"auto"},
page:{padding:"20px 16px",maxWidth:1080,margin:"0 auto"},
ph:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:28,gap:16},
pt:{margin:0,fontSize:30,fontWeight:300,color:"#f5ede0",letterSpacing:2,fontFamily:"'Cormorant Garamond','Georgia',serif",fontStyle:"italic"},
ps:{margin:"4px 0 0",fontSize:12,color:"rgba(180,165,148,0.5)",letterSpacing:0.3},
section:{background:"#141210",border:"1px solid rgba(212,185,143,0.08)",borderRadius:12,padding:22,marginBottom:18},
sh:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14},
st:{margin:0,fontSize:10,fontWeight:500,color:"rgba(212,185,143,0.5)",textTransform:"uppercase",letterSpacing:2},
statCard:{background:"#141210",border:"1px solid rgba(212,185,143,0.08)",borderRadius:12,padding:"18px 18px"},
card:{background:"#141210",border:"1px solid rgba(212,185,143,0.08)",borderRadius:12,padding:22,marginBottom:16},
aRow:{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"},
aDot:{width:6,height:6,borderRadius:"50%",flexShrink:0},
aName:{fontSize:13,fontWeight:500,color:"#f0e6d8",letterSpacing:0.2},
aMeta:{fontSize:11,color:"rgba(180,165,148,0.5)",marginTop:2},
aCard:{background:"#141210",border:"1px solid rgba(212,185,143,0.08)",borderRadius:12,padding:18,marginBottom:0,display:"flex",justifyContent:"space-between",gap:14,flexWrap:"wrap"},
avtr:{width:38,height:38,borderRadius:"50%",background:"rgba(212,185,143,0.06)",border:"1px solid rgba(212,185,143,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"#d4b98f",fontWeight:500,margin:"0 auto 8px"},
search:{width:"100%",background:"#1a1714",border:"1px solid rgba(212,185,143,0.12)",borderRadius:8,padding:"10px 14px",color:"#d4c9bc",fontFamily:"inherit",fontSize:12,marginBottom:16,boxSizing:"border-box",outline:"none"},
td:{padding:"11px 12px",fontSize:12,color:"#c4b9ac",borderBottom:"1px solid rgba(255,255,255,0.03)"},
empty:{color:"rgba(120,110,100,0.6)",fontStyle:"italic",padding:"24px 0",textAlign:"center",fontSize:12},
btnP:{background:"linear-gradient(135deg,#c9a96e,#b8935a)",color:"#0f0d0b",border:"none",borderRadius:8,padding:"10px 22px",fontFamily:"inherit",fontSize:11,fontWeight:600,cursor:"pointer",letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap",boxShadow:"0 2px 12px rgba(201,169,110,0.25)"},
btnS:{background:"none",color:"rgba(180,165,148,0.7)",border:"1px solid rgba(212,185,143,0.15)",borderRadius:6,padding:"5px 11px",fontFamily:"inherit",fontSize:11,cursor:"pointer",letterSpacing:0.3},
btnL:{background:"none",color:"#d4b98f",border:"none",fontFamily:"inherit",fontSize:11,cursor:"pointer",letterSpacing:0.5},
btnBack:{background:"none",color:"rgba(180,165,148,0.5)",border:"none",fontFamily:"inherit",fontSize:11,cursor:"pointer",padding:"0 0 8px",display:"block",letterSpacing:0.3},
filterBtn:{background:"none",color:"rgba(180,165,148,0.5)",border:"1px solid rgba(212,185,143,0.1)",borderRadius:20,padding:"5px 14px",fontFamily:"inherit",fontSize:11,cursor:"pointer"},
filterBtnA:{background:"rgba(212,185,143,0.08)",color:"#d4b98f",borderColor:"rgba(212,185,143,0.25)"},
calNav:{background:"none",color:"#d4b98f",border:"1px solid rgba(212,185,143,0.15)",borderRadius:6,padding:"5px 14px",fontSize:14,cursor:"pointer",fontFamily:"inherit"},
toast:{position:"fixed",bottom:"env(safe-area-inset-bottom, 24px)",right:16,padding:"11px 20px",borderRadius:8,color:"#fff",fontSize:12,fontFamily:"inherit",fontWeight:500,zIndex:200,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"},
lbl:{display:"block",fontSize:10,color:"rgba(180,165,148,0.5)",textTransform:"uppercase",letterSpacing:1.5,marginBottom:6,fontWeight:500},
inp:{width:"100%",background:"#1a1714",border:"1px solid rgba(212,185,143,0.12)",borderRadius:7,padding:"9px 12px",color:"#d4c9bc",fontFamily:"inherit",fontSize:12,outline:"none",boxSizing:"border-box"},
settingsCard:{background:"#141210",border:"1px solid rgba(212,185,143,0.08)",borderRadius:12,padding:24,marginBottom:16},
settingsCardTitle:{fontSize:14,fontWeight:500,color:"#f5ede0",marginBottom:3,letterSpacing:0.3},
settingsCardSub:{fontSize:11,color:"rgba(180,165,148,0.5)"},
barTrack:{background:"#1a1714",borderRadius:3,height:4,overflow:"hidden"},
span2:{gridColumn:"span 2"},
cHdr:{height:26,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:500,borderBottom:"1px solid rgba(255,255,255,0.04)",background:"#141210",position:"sticky",top:0,zIndex:2,letterSpacing:0.3},
txGrid:{display:"grid",gridTemplateColumns:"80px 1fr 1fr 65px 55px 55px 65px"},
depositBadge:{padding:"2px 9px",borderRadius:20,fontSize:10,fontWeight:500,border:"1px solid"},
depositBadgePaid:{background:"rgba(168,197,160,0.08)",color:"#9abf94",borderColor:"rgba(168,197,160,0.2)"},
depositBadgePending:{background:"rgba(212,185,143,0.08)",color:"#d4b98f",borderColor:"rgba(212,185,143,0.2)"},
depositLink:{background:"rgba(122,184,232,0.08)",color:"#7ab8e8",border:"1px solid rgba(122,184,232,0.2)",borderRadius:5,padding:"2px 9px",fontSize:10,fontWeight:500,textDecoration:"none",cursor:"pointer"},
};
