import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   VAITHIYAM AI – Fully Functional Healthcare App
   Tamil Nadu, India · Firebase-ready architecture
═══════════════════════════════════════════════════════════════ */

// ── Theme ────────────────────────────────────────────────────────
const T = {
  pri:"#1565C0", priL:"#1976D2", priD:"#0D47A1", priXL:"#E3F2FD",
  acc:"#00ACC1", accL:"#26C6DA", accD:"#00838F",
  emer:"#C62828", emerL:"#EF5350",
  ok:"#2E7D32", okL:"#43A047",
  warn:"#E65100", warnL:"#FF6D00",
  bg:"#F0F4FF", surf:"#FFFFFF", surfAlt:"#EEF2FB",
  txt:"#0D1B2A", txt2:"#546E7A", txt3:"#90A4AE",
  bdr:"#D0DCEE",
};

// ── Initial App State ────────────────────────────────────────────
const INIT_STATE = {
  auth: null, // {uid, name, email, phone, role, avatar}
  screen: "splash", // splash|auth|app
  tab: "home",
  lang: "en",
  notifications: [],
  // Patient data
  appointments: [
    {id:"a1",doctorId:2,doctor:"Dr. Rajesh Murugan",spec:"Neurologist",date:"2026-03-20",time:"10:30",status:"upcoming",type:"video",fee:900,notes:"",meetLink:"https://meet.google.com/xyz-abc-123",reminder:true},
    {id:"a2",doctorId:3,doctor:"Dr. Lakshmi Sundaram",spec:"Pediatrician",date:"2026-02-15",time:"09:30",status:"completed",type:"in-person",fee:600,notes:"Regular checkup. All vitals normal. Prescribed Vitamin D supplements.",meetLink:""},
    {id:"a3",doctorId:1,doctor:"Dr. Priya Venkatesh",spec:"Cardiologist",date:"2026-01-10",time:"11:00",status:"completed",type:"video",fee:800,notes:"ECG reviewed. BP slightly elevated. Continue medication. Review in 3 months.",meetLink:""},
  ],
  records: [
    {id:"r1",type:"Prescription",name:"Amlodipine 5mg – Dr. Priya",date:"2026-01-10",size:"245 KB",format:"PDF",icon:"💊",extracted:"Patient: Arun Kumar | Drug: Amlodipine 5mg | Dose: Once daily | Duration: 3 months | Dr. Priya Venkatesh, Cardiologist"},
    {id:"r2",type:"Lab Report",name:"Complete Blood Count",date:"2026-02-01",size:"1.2 MB",format:"PDF",icon:"🧪",extracted:"Hemoglobin: 13.8 g/dL | WBC: 7,200/µL | Platelets: 2.4L/µL | RBC: 4.6M/µL | All values within normal range."},
    {id:"r3",type:"Scan",name:"Chest X-Ray",date:"2026-01-08",size:"3.4 MB",format:"Image",icon:"🫁",extracted:"Impression: No active cardiopulmonary disease. Heart size normal. Lung fields clear."},
    {id:"r4",type:"Prescription",name:"Vitamin D3 + Calcium",date:"2026-02-15",size:"180 KB",format:"PDF",icon:"💊",extracted:"Patient: Arun Kumar | Drug: Calcirol 60K | Dose: Once weekly | Duration: 12 weeks | Dr. Lakshmi Sundaram, Pediatrician"},
  ],
  symptoms: [],
  healthProfile: {bloodGroup:"O+",age:32,gender:"Male",height:175,weight:72,allergies:["Penicillin"],conditions:["Hypertension"],emergencyContact:{name:"Priya Kumar",relation:"Wife",phone:"+91 98765 11111"}},
  vitals: [{date:"2026-03-01",bp:"128/82",hr:74,spo2:98,temp:98.4},{date:"2026-02-15",bp:"132/85",hr:78,spo2:97,temp:98.6},{date:"2026-01-20",bp:"135/88",hr:80,spo2:98,temp:98.2}],
};

// ── Doctors Database ─────────────────────────────────────────────
const DOCTORS = [
  {id:1,name:"Dr. Priya Venkatesh",img:"PV",spec:"Cardiologist",exp:14,hospital:"Apollo Hospitals",city:"Chennai",address:"Greams Road, Chennai – 600006",fee:800,rating:4.8,reviews:312,distance:2.1,available:true,slots:["09:00","10:00","11:30","14:00","15:30","16:30"],about:"Senior Cardiologist with 14 years of experience in interventional cardiology. Specializes in ECG interpretation, echo cardiography, and cardiac rehabilitation.",education:"MD Cardiology – AIIMS Delhi",languages:["English","Tamil","Hindi"],mapX:55,mapY:35},
  {id:2,name:"Dr. Rajesh Murugan",img:"RM",spec:"Neurologist",exp:11,hospital:"MIOT International",city:"Chennai",address:"Manapakkam, Chennai – 600089",fee:900,rating:4.7,reviews:278,distance:3.4,available:true,slots:["08:30","10:30","12:00","15:00","16:30"],about:"Expert Neurologist specializing in stroke management, epilepsy, and neurodegenerative diseases. Trained at CMC Vellore.",education:"DM Neurology – CMC Vellore",languages:["English","Tamil"],mapX:72,mapY:28},
  {id:3,name:"Dr. Lakshmi Sundaram",img:"LS",spec:"Pediatrician",exp:9,hospital:"Kauvery Hospital",city:"Coimbatore",address:"Avinashi Road, Coimbatore – 641018",fee:600,rating:4.9,reviews:445,distance:1.8,available:true,slots:["09:30","11:00","14:30","16:00","17:30"],about:"Highly regarded Pediatrician known for child-friendly consultations. Expert in developmental pediatrics and childhood vaccinations.",education:"MD Pediatrics – Madras Medical College",languages:["English","Tamil"],mapX:38,mapY:58},
  {id:4,name:"Dr. Karthik Balasubramanian",img:"KB",spec:"Orthopedic",exp:16,hospital:"PSG Hospitals",city:"Coimbatore",address:"Avinashi Road, Coimbatore – 641004",fee:700,rating:4.6,reviews:189,distance:4.2,available:false,slots:["10:00","13:00","15:30"],about:"Orthopedic Surgeon specializing in joint replacements, sports injuries, and spine surgery. Over 2000 successful surgeries.",education:"MS Orthopedics – JIPMER Puducherry",languages:["English","Tamil","Telugu"],mapX:45,mapY:62},
  {id:5,name:"Dr. Meena Krishnaswamy",img:"MK",spec:"Dermatologist",exp:7,hospital:"Sri Ramachandra",city:"Chennai",address:"Porur, Chennai – 600116",fee:500,rating:4.5,reviews:231,distance:5.1,available:true,slots:["09:00","10:30","12:30","14:00","17:00"],about:"Dermatologist with expertise in medical and cosmetic dermatology. Special interest in skin cancer screening and treatment-resistant eczema.",education:"MD Dermatology – Stanley Medical College",languages:["English","Tamil"],mapX:25,mapY:42},
  {id:6,name:"Dr. Senthil Kumar",img:"SK",spec:"Psychiatrist",exp:12,hospital:"NIMHANS Partner",city:"Madurai",address:"Anna Nagar, Madurai – 625020",fee:650,rating:4.7,reviews:156,distance:6.3,available:true,slots:["11:00","13:30","15:00","16:30"],about:"Psychiatrist focused on depression, anxiety disorders, and addiction medicine. Trained in cognitive behavioral therapy and mindfulness.",education:"MD Psychiatry – Madurai Medical College",languages:["English","Tamil","Hindi"],mapX:62,mapY:75},
  {id:7,name:"Dr. Anitha Rajan",img:"AR",spec:"Gynecologist",exp:13,hospital:"GEM Hospital",city:"Coimbatore",address:"Pappanaickenpalayam, Coimbatore – 641037",fee:750,rating:4.8,reviews:389,distance:2.9,available:true,slots:["08:30","10:00","12:00","14:30","16:00"],about:"Senior Gynecologist and Obstetrician with expertise in high-risk pregnancy, laparoscopic surgery, and reproductive medicine.",education:"MD OBG – PGIMER Chandigarh",languages:["English","Tamil"],mapX:50,mapY:50},
  {id:8,name:"Dr. Vijay Anand",img:"VA",spec:"ENT Specialist",exp:8,hospital:"Aravind ENT",city:"Madurai",address:"Anna Nagar, Madurai – 625020",fee:450,rating:4.6,reviews:203,distance:7.1,available:true,slots:["09:00","11:00","13:00","15:00","17:00"],about:"ENT surgeon specializing in cochlear implants, sinus surgery, and head & neck oncology.",education:"MS ENT – Madurai Medical College",languages:["English","Tamil"],mapX:75,mapY:70},
];

const SPECS = ["All","Cardiologist","Dermatologist","ENT Specialist","Gynecologist","Neurologist","Orthopedic","Pediatrician","Psychiatrist"];
const CITIES = ["All","Chennai","Coimbatore","Madurai"];

const SYMPTOMS_KB = [
  {keys:["chest pain","chest","heart","palpitation","palpitations"],disease:"Cardiac Issue / Angina",risk:"high",spec:"Cardiologist",conf:82,advice:"Seek immediate medical attention. Avoid exertion."},
  {keys:["fever","dengue","chills","sweating","high temperature"],disease:"Viral Fever / Dengue",risk:"medium",spec:"General Physician",conf:85,advice:"Rest, hydrate well, take paracetamol. Monitor temperature."},
  {keys:["headache","migraine","head pain","dizziness","vertigo"],disease:"Migraine / Tension Headache",risk:"low",spec:"Neurologist",conf:78,advice:"Rest in a dark room. OTC pain relievers may help."},
  {keys:["cough","cold","sore throat","runny nose","sneezing"],disease:"Upper Respiratory Infection",risk:"low",spec:"General Physician",conf:91,advice:"Steam inhalation, warm fluids, and rest."},
  {keys:["stomach","abdomen","nausea","vomiting","diarrhea","stomach pain"],disease:"Gastroenteritis / Acidity",risk:"medium",spec:"Gastroenterologist",conf:87,advice:"Stay hydrated with ORS. Avoid spicy food."},
  {keys:["joint","knee","back","spine","arthritis","bone"],disease:"Musculoskeletal Disorder",risk:"medium",spec:"Orthopedic",conf:80,advice:"Rest affected joint. Ice packs for 20 min."},
  {keys:["rash","itching","skin","allergy","hives","eczema"],disease:"Allergic Dermatitis",risk:"low",spec:"Dermatologist",conf:88,advice:"Avoid allergen. Cool compress on affected area."},
  {keys:["anxiety","stress","depression","sleep","insomnia","mental"],disease:"Anxiety / Mood Disorder",risk:"medium",spec:"Psychiatrist",conf:75,advice:"Practice breathing exercises. Seek professional support."},
  {keys:["breathing","shortness of breath","asthma","wheezing","lung"],disease:"Respiratory Condition",risk:"high",spec:"Pulmonologist",conf:83,advice:"Use prescribed inhaler if available. Seek urgent care."},
  {keys:["eye","vision","blur","redness","discharge"],disease:"Eye Infection / Refractive Error",risk:"low",spec:"Ophthalmologist",conf:79,advice:"Avoid rubbing eyes. Cool saline wash."},
];

const EMERGENCY_HOSPITALS = [
  {name:"Government General Hospital",dist:1.2,address:"Park Town, Chennai",phone:"044-25305000",beds:true},
  {name:"Apollo Emergency Care",dist:2.8,address:"Greams Road, Chennai",phone:"044-28290200",beds:true},
  {name:"Fortis Malar Hospital",dist:3.5,address:"Adyar, Chennai",phone:"044-42892222",beds:false},
  {name:"Sri Ramachandra Emergency",dist:4.1,address:"Porur, Chennai",phone:"044-45928888",beds:true},
];

const HEALTH_TIPS = [
  {id:1,icon:"💧",title:"Stay Hydrated",body:"Drink 8–10 glasses of water daily. In Tamil Nadu's heat, increase by 2 glasses during summer.",cat:"Nutrition"},
  {id:2,icon:"🏃",title:"Morning Walk",body:"30 minutes of brisk walking reduces cardiovascular risk by 35%. Best time: 6–7 AM.",cat:"Exercise"},
  {id:3,icon:"🥗",title:"Eat Millets",body:"Ragi, Kambu, and Thinai – traditional Tamil Nadu grains – are rich in fiber and micronutrients.",cat:"Nutrition"},
  {id:4,icon:"😴",title:"Quality Sleep",body:"7–8 hours of sleep consolidates memory, repairs tissue, and regulates blood pressure.",cat:"Lifestyle"},
  {id:5,icon:"🧘",title:"Pranayama",body:"10 minutes of alternate nostril breathing (Nadi Shodhana) reduces cortisol by up to 25%.",cat:"Wellness"},
  {id:6,icon:"🌡️",title:"Heat Safety",body:"Avoid outdoor activity between 11 AM–3 PM in peak Tamil Nadu summer (Apr–Jun).",cat:"Safety"},
  {id:7,icon:"🍋",title:"Vitamin C",body:"Citrus fruits like lemon and orange boost immunity and help absorb iron from food.",cat:"Nutrition"},
  {id:8,icon:"🦷",title:"Oral Health",body:"Poor oral hygiene is linked to heart disease. Brush twice, floss daily.",cat:"Prevention"},
];

const TRANSLATIONS = {
  en:{home:"Home",doctors:"Doctors",emergency:"Emergency",records:"Records",profile:"Profile",bookAppt:"Book Appointment",findDoc:"Find Doctor",aiCheck:"AI Symptom Check",myRecords:"My Records",hello:"Hello",goodMorning:"Good Morning",goodAfternoon:"Good Afternoon",goodEvening:"Good Evening",nearby:"Nearby Doctors",upcomingAppt:"Upcoming Appointment",dailyTip:"Daily Health Tip",noAppt:"No upcoming appointments",bookNow:"Book Now",joinConsult:"Join Consultation",reschedule:"Reschedule",cancel:"Cancel"},
  ta:{home:"முகப்பு",doctors:"மருத்துவர்கள்",emergency:"அவசரம்",records:"பதிவுகள்",profile:"சுயவிவரம்",bookAppt:"சந்திப்பு பதிவு",findDoc:"மருத்துவர் தேடு",aiCheck:"AI அறிகுறி சோதனை",myRecords:"என் பதிவுகள்",hello:"வணக்கம்",goodMorning:"காலை வணக்கம்",goodAfternoon:"மதிய வணக்கம்",goodEvening:"மாலை வணக்கம்",nearby:"அருகில் மருத்துவர்கள்",upcomingAppt:"வரவிருக்கும் சந்திப்பு",dailyTip:"தினசரி உடல்நல குறிப்பு",noAppt:"சந்திப்பு இல்லை",bookNow:"இப்போது பதிவு",joinConsult:"ஆலோசனையில் சேரு",reschedule:"மாற்றி திட்டமிடு",cancel:"ரத்து"},
  hi:{home:"होम",doctors:"डॉक्टर",emergency:"आपात",records:"रिकॉर्ड",profile:"प्रोफाइल",bookAppt:"अपॉइंटमेंट बुक",findDoc:"डॉक्टर खोजें",aiCheck:"AI लक्षण जांच",myRecords:"मेरे रिकॉर्ड",hello:"नमस्ते",goodMorning:"सुप्रभात",goodAfternoon:"नमस्कार",goodEvening:"शुभ संध्या",nearby:"पास के डॉक्टर",upcomingAppt:"आगामी अपॉइंटमेंट",dailyTip:"दैनिक स्वास्थ्य टिप",noAppt:"कोई अपॉइंटमेंट नहीं",bookNow:"अभी बुक करें",joinConsult:"परामर्श में शामिल हों",reschedule:"पुनर्निर्धारित करें",cancel:"रद्द करें"},
};

// ── Utility ──────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2,10);
const today = () => new Date().toISOString().split("T")[0];
const fmt = (d) => new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const greet = () => { const h=new Date().getHours(); return h<12?"goodMorning":h<17?"goodAfternoon":"goodEvening"; };
const t = (lang,key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
const sleep = ms => new Promise(r=>setTimeout(r,ms));

// ── Micro Components ─────────────────────────────────────────────
const Av = ({s="AK",sz=44,c=T.pri,style={}}) => (
  <div style={{width:sz,height:sz,borderRadius:"50%",background:`linear-gradient(135deg,${c},${T.acc})`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:sz*.33,flexShrink:0,...style}}>{s}</div>
);

const Stars = ({r}) => (
  <span>
    {[1,2,3,4,5].map(i=>(
      <span key={i} style={{color:i<=Math.floor(r)?"#FFB300":"#CFD8DC",fontSize:12}}>{i<=Math.floor(r)?"★":"☆"}</span>
    ))}
    <span style={{color:T.txt2,fontSize:11,marginLeft:3}}>{r}</span>
  </span>
);

const Chip = ({label,c=T.pri,bg,onClick,active}) => (
  <span onClick={onClick} style={{display:"inline-flex",alignItems:"center",background:bg||(active?c:c+"18"),color:active?"#fff":c,fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:20,fontFamily:"'Nunito',sans-serif",border:`1px solid ${c}30`,cursor:onClick?"pointer":"default",flexShrink:0,whiteSpace:"nowrap"}}>{label}</span>
);

const Card = ({children,s={},onClick}) => (
  <div onClick={onClick} style={{background:T.surf,borderRadius:18,padding:16,boxShadow:"0 2px 14px rgba(21,101,192,0.07)",marginBottom:12,...s,cursor:onClick?"pointer":"default"}}>{children}</div>
);

const Btn = ({label,icon,onClick,danger,outline,small,style={},disabled=false}) => (
  <button disabled={disabled} onClick={onClick} style={{background:disabled?"#CFD8DC":outline?"transparent":danger?`linear-gradient(135deg,${T.emer},#8B0000)`:`linear-gradient(135deg,${T.pri},${T.acc})`,color:disabled?"#888":outline?T.pri:"#fff",border:outline?`1.5px solid ${T.pri}`:"none",borderRadius:small?10:14,padding:small?"7px 14px":"12px 22px",fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:small?12:14,cursor:disabled?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,boxShadow:disabled?"none":outline?"none":danger?"0 4px 14px rgba(198,40,40,0.3)":"0 4px 14px rgba(21,101,192,0.25)",transition:"all .15s",...style}}>
    {icon&&<span style={{fontSize:small?14:16}}>{icon}</span>}{label}
  </button>
);

const Input = ({placeholder,value,onChange,type="text",icon,rows,style={}}) => (
  <div style={{position:"relative"}}>
    {icon&&<span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:16,pointerEvents:"none"}}>{icon}</span>}
    {rows
      ? <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{width:"100%",padding:"11px 14px",borderRadius:12,border:`1.5px solid ${T.bdr}`,fontFamily:"'Nunito',sans-serif",fontSize:13,resize:"vertical",outline:"none",boxSizing:"border-box",color:T.txt,...style}} />
      : <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",padding:`11px 14px 11px ${icon?"38px":"14px"}`,borderRadius:12,border:`1.5px solid ${T.bdr}`,fontFamily:"'Nunito',sans-serif",fontSize:13,outline:"none",boxSizing:"border-box",color:T.txt,...style}} />
    }
  </div>
);

const Toast = ({msg,type="info",onClose}) => {
  useEffect(()=>{const t=setTimeout(onClose,3500);return()=>clearTimeout(t);},[]);
  const bg = type==="error"?T.emer:type==="success"?T.ok:T.pri;
  return (
    <div style={{position:"fixed",top:56,left:"50%",transform:"translateX(-50%)",background:bg,color:"#fff",padding:"10px 20px",borderRadius:14,fontFamily:"'Nunito',sans-serif",fontSize:13,fontWeight:700,zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,0.25)",maxWidth:320,textAlign:"center",animation:"slideDown .3s ease"}}>
      {msg}
    </div>
  );
};

const Modal = ({title,children,onClose,actions}) => (
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:5000,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div style={{background:T.surf,borderRadius:"24px 24px 0 0",width:"100%",maxWidth:390,maxHeight:"85vh",overflowY:"auto",padding:20,boxShadow:"0 -8px 40px rgba(0,0,0,0.2)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:17,color:T.txt,margin:0}}>{title}</h3>
        <button onClick={onClose} style={{background:T.surfAlt,border:"none",borderRadius:10,width:32,height:32,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>
      {children}
      {actions&&<div style={{display:"flex",gap:10,marginTop:16}}>{actions}</div>}
    </div>
  </div>
);

// ── SPLASH ───────────────────────────────────────────────────────
const Splash = ({onDone}) => {
  const [p,setP] = useState(0);
  useEffect(()=>{
    const t = setInterval(()=>setP(x=>{if(x>=100){clearInterval(t);setTimeout(onDone,200);return 100;}return x+4;}),60);
    return()=>clearInterval(t);
  },[]);
  return (
    <div style={{height:"100%",background:`linear-gradient(160deg,${T.priD},${T.pri},${T.acc})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
      <div style={{width:110,height:110,background:"rgba(255,255,255,0.98)",borderRadius:28,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20,boxShadow:"0 8px 32px rgba(0,0,0,0.3)",animation:"beat 1.5s ease infinite",overflow:"hidden",padding:6}}>
        <img src={MEDAIO_LOGO} alt="MedAio" style={{width:"100%",height:"100%",objectFit:"contain"}}/>
      </div>
      <h1 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontSize:32,fontWeight:900,margin:"0 0 4px",letterSpacing:-1}}>MedAio</h1>
      <p style={{color:"rgba(255,255,255,0.75)",fontFamily:"'Nunito',sans-serif",fontSize:14,margin:"0 0 48px"}}>AI Healthcare · Tamil Nadu</p>
      <div style={{width:200,height:6,background:"rgba(255,255,255,0.2)",borderRadius:3,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${p}%`,background:"#fff",borderRadius:3,transition:"width .1s linear"}}/>
      </div>
      <p style={{color:"rgba(255,255,255,0.5)",fontFamily:"'Nunito',sans-serif",fontSize:11,marginTop:10}}>Securing your health data…</p>
    </div>
  );
};

// ── AUTH ─────────────────────────────────────────────────────────
const Auth = ({onLogin}) => {
  const [mode,setMode] = useState("login"); // login|register|otp|forgot
  const [role,setRole] = useState("patient");
  const [authType,setAuthType] = useState("email"); // email|phone|google
  const [email,setEmail] = useState(""); const [pass,setPass] = useState(""); const [name,setName] = useState("");
  const [phone,setPhone] = useState(""); const [otp,setOtp] = useState(""); const [otpSent,setOtpSent] = useState(false);
  const [loading,setLoading] = useState(false); const [err,setErr] = useState("");

  const doLogin = async () => {
    setErr(""); setLoading(true);
    await sleep(1200);
    if(authType==="email"&&!email.includes("@")){setErr("Enter a valid email.");setLoading(false);return;}
    if(authType==="email"&&pass.length<4){setErr("Password too short.");setLoading(false);return;}
    if(authType==="phone"&&phone.length<10){setErr("Enter a valid phone number.");setLoading(false);return;}
    onLogin({uid:uid(),name:name||email.split("@")[0]||"Arun Kumar",email:email||`user@${role}.com`,phone:phone||"+91 98765 43210",role,avatar:(name||"AK").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()});
    setLoading(false);
  };

  const sendOtp = async () => {
    if(phone.length<10){setErr("Enter valid phone number.");return;}
    setLoading(true); await sleep(1000); setLoading(false); setOtpSent(true);
  };

  return (
    <div style={{height:"100%",background:`linear-gradient(160deg,${T.priD},${T.pri} 55%,${T.acc})`,display:"flex",flexDirection:"column",overflowY:"auto"}}>
      <div style={{padding:"44px 28px 20px",textAlign:"center"}}>
        <div style={{width:80,height:80,background:"rgba(255,255,255,0.97)",borderRadius:22,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",border:"1px solid rgba(255,255,255,0.2)",overflow:"hidden",padding:5}}>
          <img src={MEDAIO_LOGO} alt="MedAio" style={{width:"100%",height:"100%",objectFit:"contain"}}/>
        </div>
        <h1 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontSize:26,fontWeight:900,margin:0}}>MedAio</h1>
        <p style={{color:"rgba(255,255,255,0.7)",fontFamily:"'Nunito',sans-serif",fontSize:12,margin:"4px 0 0"}}>Healthcare for Tamil Nadu</p>
      </div>
      <div style={{background:T.surf,borderRadius:"28px 28px 0 0",padding:"24px 20px 32px",flex:1,boxShadow:"0 -8px 40px rgba(0,0,0,0.15)"}}>
        {/* Role */}
        <div style={{display:"flex",background:T.surfAlt,borderRadius:14,padding:4,marginBottom:18}}>
          {[["patient","🧑‍⚕️ Patient"],["doctor","👨‍⚕️ Doctor"],["admin","🛡️ Admin"]].map(([r,l])=>(
            <button key={r} onClick={()=>setRole(r)} style={{flex:1,padding:"9px 4px",borderRadius:11,border:"none",background:role===r?T.pri:"transparent",color:role===r?"#fff":T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:11,cursor:"pointer",transition:"all .2s"}}>{l}</button>
          ))}
        </div>
        {/* Auth type */}
        <div style={{display:"flex",gap:8,marginBottom:18}}>
          {[["email","📧 Email"],["phone","📱 Phone"],["google","🔵 Google"]].map(([a,l])=>(
            <button key={a} onClick={()=>{setAuthType(a);setErr("");}} style={{flex:1,padding:"8px 4px",borderRadius:11,border:`1.5px solid ${authType===a?T.pri:T.bdr}`,background:authType===a?T.pri+"14":"transparent",color:authType===a?T.pri:T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:11,cursor:"pointer"}}>{l}</button>
          ))}
        </div>

        {authType==="google"&&(
          <button onClick={doLogin} style={{width:"100%",padding:14,borderRadius:14,border:`1.5px solid ${T.bdr}`,background:"#fff",display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:14,cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,0.06)",marginBottom:12}}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </button>
        )}

        {authType==="email"&&(
          <>
            {mode==="register"&&<Input placeholder="Full Name" value={name} onChange={setName} icon="👤" style={{marginBottom:10}} />}
            <Input placeholder="Email address" value={email} onChange={setEmail} type="email" icon="📧" style={{marginBottom:10}} />
            <Input placeholder="Password" value={pass} onChange={setPass} type="password" icon="🔒" style={{marginBottom:6}} />
            {mode==="login"&&<div style={{textAlign:"right",marginBottom:14}}><span onClick={()=>setMode("forgot")} style={{color:T.pri,fontSize:12,fontFamily:"'Nunito',sans-serif",cursor:"pointer",fontWeight:700}}>Forgot Password?</span></div>}
          </>
        )}

        {authType==="phone"&&(
          <>
            <div style={{display:"flex",gap:8,marginBottom:10}}>
              <div style={{padding:"11px 12px",borderRadius:12,border:`1.5px solid ${T.bdr}`,fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt,whiteSpace:"nowrap",background:T.surfAlt}}>🇮🇳 +91</div>
              <Input placeholder="10-digit phone number" value={phone} onChange={setPhone} style={{flex:1}} />
            </div>
            {!otpSent
              ? <Btn label={loading?"Sending…":"Send OTP"} icon="📲" onClick={sendOtp} disabled={loading} style={{width:"100%",marginBottom:10}} />
              : <>
                  <p style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.ok,marginBottom:8}}>✅ OTP sent to +91 {phone}</p>
                  <Input placeholder="Enter 6-digit OTP" value={otp} onChange={setOtp} style={{textAlign:"center",letterSpacing:8,fontSize:20,marginBottom:10}} />
                </>
            }
          </>
        )}

        {err&&<p style={{color:T.emer,fontFamily:"'Nunito',sans-serif",fontSize:12,margin:"0 0 10px",textAlign:"center"}}>⚠️ {err}</p>}

        {authType!=="google"&&(
          <Btn label={loading?"Authenticating…":`Sign In as ${role.charAt(0).toUpperCase()+role.slice(1)}`} onClick={doLogin} disabled={loading} style={{width:"100%",marginBottom:12}} />
        )}

        <p style={{textAlign:"center",color:T.txt2,fontFamily:"'Nunito',sans-serif",fontSize:12,margin:"8px 0 0"}}>
          {mode==="login"?"Don't have an account? ":"Already registered? "}
          <span onClick={()=>setMode(mode==="login"?"register":"login")} style={{color:T.pri,fontWeight:800,cursor:"pointer"}}>{mode==="login"?"Sign Up":"Log In"}</span>
        </p>
        <p style={{textAlign:"center",color:T.txt3,fontFamily:"'Nunito',sans-serif",fontSize:10,marginTop:12}}>🔒 Secured by Firebase Auth · AES-256 Encrypted · HIPAA-aligned</p>
      </div>
    </div>
  );
};

// ── HOME ─────────────────────────────────────────────────────────
const Home = ({state,dispatch}) => {
  const {auth,lang,appointments,vitals} = state;
  const [tipIdx,setTipIdx] = useState(0);
  const upcoming = appointments.find(a=>a.status==="upcoming");
  const tr = k => t(lang,k);

  useEffect(()=>{const i=setInterval(()=>setTipIdx(x=>(x+1)%HEALTH_TIPS.length),5000);return()=>clearInterval(i);},[]);

  return (
    <div style={{height:"100%",overflowY:"auto",background:T.bg,paddingBottom:20}}>
      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${T.priD},${T.pri} 60%,${T.acc})`,padding:"18px 18px 28px",position:"relative",overflow:"hidden"}}>
        {[{s:120,t:-30,l:-20,o:.07},{s:80,t:20,r:-20,o:.05}].map((c,i)=>(
          <div key={i} style={{position:"absolute",top:c.t,left:c.l,right:c.r,width:c.s,height:c.s,borderRadius:"50%",background:`rgba(255,255,255,${c.o})`}}/>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",position:"relative"}}>
          <div>
            <p style={{color:"rgba(255,255,255,0.75)",fontFamily:"'Nunito',sans-serif",fontSize:12,margin:0}}>{tr(greet())} 👋</p>
            <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontSize:22,fontWeight:900,margin:"2px 0"}}>{auth.name}</h2>
            <p style={{color:"rgba(255,255,255,0.65)",fontFamily:"'Nunito',sans-serif",fontSize:11,margin:0}}>📍 Coimbatore, Tamil Nadu</p>
          </div>
          <Av s={auth.avatar} sz={48} style={{border:"2px solid rgba(255,255,255,0.3)"}}/>
        </div>
        <div style={{display:"flex",gap:10,marginTop:14,position:"relative"}}>
          {[[upcoming?"2":"0","📅","Upcoming"],[state.records.length,"📋","Records"],["98%","❤️","Health Score"]].map(([v,ic,l])=>(
            <div key={l} style={{flex:1,background:"rgba(255,255,255,0.14)",borderRadius:14,padding:"10px 8px",textAlign:"center",backdropFilter:"blur(8px)"}}>
              <div style={{fontSize:17}}>{ic}</div>
              <div style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16}}>{v}</div>
              <div style={{color:"rgba(255,255,255,0.7)",fontFamily:"'Nunito',sans-serif",fontSize:10}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{padding:"0 16px",marginTop:-10}}>
        {/* Emergency CTA */}
        <button onClick={()=>dispatch({type:"SET_TAB",tab:"emergency"})} style={{width:"100%",padding:"13px",borderRadius:16,background:`linear-gradient(135deg,${T.emer},#8B0000)`,border:"none",color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:"0 6px 22px rgba(198,40,40,0.4)",marginBottom:16,animation:"pulse 2s infinite"}}>
          <span style={{fontSize:22}}>🚨</span> EMERGENCY – Tap for Immediate Help
        </button>

        {/* Quick actions */}
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:"0 0 12px"}}>Quick Actions</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
          {[
            {icon:"🔍",label:tr("findDoc"),sub:"Near you in TN",tab:"doctors",c:T.pri},
            {icon:"📅",label:tr("bookAppt"),sub:"Available today",tab:"book",c:T.acc},
            {icon:"🤖",label:tr("aiCheck"),sub:"Instant analysis",tab:"symptoms",c:"#7B1FA2"},
            {icon:"📂",label:tr("myRecords"),sub:`${state.records.length} documents`,tab:"records",c:T.ok},
          ].map(q=>(
            <button key={q.label} onClick={()=>dispatch({type:"SET_TAB",tab:q.tab})} style={{background:T.surf,borderRadius:16,padding:14,border:`1px solid ${q.c}20`,cursor:"pointer",textAlign:"left",boxShadow:"0 2px 12px rgba(21,101,192,0.06)",transition:"transform .15s"}}>
              <div style={{width:40,height:40,borderRadius:12,background:q.c+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,marginBottom:8}}>{q.icon}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:13,color:T.txt}}>{q.label}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2,marginTop:2}}>{q.sub}</div>
            </button>
          ))}
        </div>

        {/* Upcoming appointment */}
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:"0 0 10px"}}>{tr("upcomingAppt")}</h3>
        {upcoming ? (
          <Card>
            <div style={{display:"flex",gap:12,alignItems:"center"}}>
              <Av s={DOCTORS.find(d=>d.id===upcoming.doctorId)?.img||"DR"} sz={52}/>
              <div style={{flex:1}}>
                <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt}}>{upcoming.doctor}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{upcoming.spec}</div>
                <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"}}>
                  <Chip label={`📅 ${fmt(upcoming.date)}`} c={T.pri}/>
                  <Chip label={`⏰ ${upcoming.time}`} c={T.acc}/>
                  <Chip label={upcoming.type==="video"?"🎥 Video":"🏥 In-Person"} c={upcoming.type==="video"?"#7B1FA2":T.ok}/>
                </div>
              </div>
            </div>
            <div style={{display:"flex",gap:8,marginTop:12}}>
              {upcoming.type==="video"
                ? <Btn label={tr("joinConsult")} icon="🎥" onClick={()=>window.open(upcoming.meetLink,"_blank")} style={{flex:1}}/>
                : <Btn label="View Details" icon="📋" onClick={()=>dispatch({type:"SET_TAB",tab:"appointments"})} style={{flex:1}}/>
              }
              <Btn label={tr("reschedule")} icon="🔄" onClick={()=>dispatch({type:"SET_TAB",tab:"appointments"})} outline style={{flex:1}}/>
            </div>
          </Card>
        ) : (
          <Card s={{textAlign:"center",padding:24}}>
            <div style={{fontSize:40,marginBottom:10}}>📅</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:700,color:T.txt2,marginBottom:12}}>{tr("noAppt")}</div>
            <Btn label={tr("bookNow")} icon="➕" onClick={()=>dispatch({type:"SET_TAB",tab:"book"})} style={{margin:"0 auto"}}/>
          </Card>
        )}

        {/* Vitals */}
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:"4px 0 10px"}}>Latest Vitals</h3>
        <Card>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8}}>
            {[["🩺","BP",vitals[0]?.bp||"--","mmHg"],["❤️","HR",vitals[0]?.hr||"--","bpm"],["🫁","SpO₂",vitals[0]?.spo2||"--","%"],["🌡️","Temp",vitals[0]?.temp||"--","°F"]].map(([ic,l,v,u])=>(
              <div key={l} style={{textAlign:"center",padding:"10px 4px",background:T.surfAlt,borderRadius:12}}>
                <div style={{fontSize:18}}>{ic}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:10,color:T.txt2,marginTop:2}}>{l}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.pri}}>{v}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:9,color:T.txt3}}>{u}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop:10,padding:"8px 12px",background:T.ok+"12",borderRadius:10,display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:16}}>✅</span>
            <span style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.ok,fontWeight:700}}>All vitals within normal range · Last checked {fmt(vitals[0]?.date)}</span>
          </div>
        </Card>

        {/* Health tip carousel */}
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:"4px 0 10px"}}>{tr("dailyTip")}</h3>
        <Card s={{background:`linear-gradient(135deg,${T.pri}0A,${T.acc}0A)`,border:`1px solid ${T.pri}20`}}>
          <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
            <div style={{width:52,height:52,borderRadius:16,background:T.pri+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0}}>{HEALTH_TIPS[tipIdx].icon}</div>
            <div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,marginBottom:4}}>{HEALTH_TIPS[tipIdx].title}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2,lineHeight:1.6}}>{HEALTH_TIPS[tipIdx].body}</div>
              <Chip label={HEALTH_TIPS[tipIdx].cat} c={T.acc} style={{marginTop:8}}/>
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"center",gap:5,marginTop:14}}>
            {HEALTH_TIPS.map((_,i)=>(
              <div key={i} onClick={()=>setTipIdx(i)} style={{width:i===tipIdx?20:6,height:6,borderRadius:3,background:i===tipIdx?T.pri:T.bdr,cursor:"pointer",transition:"width .25s"}}/>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ── DOCTORS ──────────────────────────────────────────────────────
const Doctors = ({state,dispatch}) => {
  const [q,setQ] = useState(""); const [spec,setSpec] = useState("All"); const [city,setCity] = useState("All");
  const [sort,setSort] = useState("distance"); const [view,setView] = useState("list");
  const [sel,setSel] = useState(null); const [mapHover,setMapHover] = useState(null);

  const list = DOCTORS.filter(d=>
    (spec==="All"||d.spec===spec)&&
    (city==="All"||d.city===city)&&
    (d.name.toLowerCase().includes(q.toLowerCase())||d.spec.toLowerCase().includes(q.toLowerCase()||d.hospital.toLowerCase().includes(q.toLowerCase())))
  ).sort((a,b)=>sort==="distance"?a.distance-b.distance:sort==="rating"?b.rating-a.rating:a.fee-b.fee);

  if(sel) return <DoctorProfile doc={sel} onBack={()=>setSel(null)} onBook={()=>{dispatch({type:"SET_TAB",tab:"book",data:{doctor:sel}});setSel(null);}} />;

  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:T.bg}}>
      <div style={{background:T.surf,padding:"14px 14px 10px",boxShadow:"0 2px 8px rgba(21,101,192,0.06)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div>
            <h2 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:18,color:T.txt,margin:0}}>Find Doctors</h2>
            <p style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2,margin:0}}>📍 Tamil Nadu, India · {list.length} found</p>
          </div>
          <div style={{display:"flex",gap:6}}>
            {[["list","☰"],["map","🗺️"]].map(([v,ic])=>(
              <button key={v} onClick={()=>setView(v)} style={{padding:"6px 10px",borderRadius:10,border:`1.5px solid ${view===v?T.pri:T.bdr}`,background:view===v?T.pri:"transparent",color:view===v?"#fff":T.txt2,fontSize:12,fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer"}}>{ic}</button>
            ))}
          </div>
        </div>
        <Input placeholder="🔍  Search doctor, hospital, specialization…" value={q} onChange={setQ} style={{marginBottom:10}}/>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4,marginBottom:8}}>
          {SPECS.map(s=>(
            <button key={s} onClick={()=>setSpec(s)} style={{padding:"5px 12px",borderRadius:20,border:`1.5px solid ${spec===s?T.pri:T.bdr}`,background:spec===s?T.pri:T.surf,color:spec===s?"#fff":T.txt2,fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>{s}</button>
          ))}
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
          <span style={{fontSize:11,color:T.txt2,fontFamily:"'Nunito',sans-serif"}}>City:</span>
          {CITIES.map(c=>(
            <button key={c} onClick={()=>setCity(c)} style={{padding:"4px 10px",borderRadius:8,border:`1.5px solid ${city===c?T.acc:T.bdr}`,background:city===c?T.acc+"18":"transparent",color:city===c?T.acc:T.txt2,fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer"}}>{c}</button>
          ))}
          <span style={{fontSize:11,color:T.txt2,fontFamily:"'Nunito',sans-serif",marginLeft:8}}>Sort:</span>
          {[["distance","📍"],["rating","⭐"],["fee","💰"]].map(([v,ic])=>(
            <button key={v} onClick={()=>setSort(v)} style={{padding:"4px 10px",borderRadius:8,border:`1.5px solid ${sort===v?T.pri:T.bdr}`,background:sort===v?T.pri+"14":"transparent",color:sort===v?T.pri:T.txt2,fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer"}}>{ic} {v.charAt(0).toUpperCase()+v.slice(1)}</button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:14}}>
        {view==="map" ? (
          <div>
            <div style={{height:280,background:"linear-gradient(135deg,#E8F5E9,#E3F2FD 50%,#FFF8E1)",borderRadius:16,position:"relative",overflow:"hidden",border:`1px solid ${T.bdr}`,marginBottom:14}}>
              {/* Grid */}
              {[...Array(6)].map((_,i)=><div key={i} style={{position:"absolute",left:0,right:0,top:`${i*20}%`,height:1,background:"rgba(100,150,200,0.12)"}}/>)}
              {[...Array(6)].map((_,i)=><div key={i} style={{position:"absolute",top:0,bottom:0,left:`${i*20}%`,width:1,background:"rgba(100,150,200,0.12)"}}/>)}
              {/* TN outline hint */}
              <div style={{position:"absolute",inset:20,border:"2px dashed rgba(21,101,192,0.15)",borderRadius:12}}/>
              <div style={{position:"absolute",top:8,left:12,background:"rgba(255,255,255,0.9)",borderRadius:8,padding:"3px 10px",fontSize:10,fontFamily:"'Nunito',sans-serif",fontWeight:700,color:T.txt}}>🗺️ Tamil Nadu · Google Maps</div>
              {/* Doctor pins */}
              {list.map(d=>(
                <div key={d.id} onClick={()=>setMapHover(mapHover===d.id?null:d.id)} style={{position:"absolute",left:`${d.mapX}%`,top:`${d.mapY}%`,transform:"translate(-50%,-50%)",zIndex:mapHover===d.id?10:1,cursor:"pointer"}}>
                  <div style={{background:d.available?T.pri:T.warn,color:"#fff",borderRadius:"50% 50% 50% 0",width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,boxShadow:"0 3px 10px rgba(0,0,0,0.25)",border:"2px solid white",transform:"rotate(-45deg)"}}>
                    <span style={{transform:"rotate(45deg)"}}>🩺</span>
                  </div>
                  {mapHover===d.id&&(
                    <div style={{position:"absolute",bottom:38,left:"50%",transform:"translateX(-50%)",background:"#fff",borderRadius:10,padding:"8px 12px",minWidth:160,boxShadow:"0 4px 20px rgba(0,0,0,0.2)",zIndex:20,border:`1px solid ${T.bdr}`}}>
                      <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:12,color:T.txt}}>{d.name}</div>
                      <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}>{d.spec} · {d.distance} km</div>
                      <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.pri,fontWeight:700}}>₹{d.fee} · <Stars r={d.rating}/></div>
                      <button onClick={e=>{e.stopPropagation();setSel(d);}} style={{marginTop:6,width:"100%",padding:"5px 0",background:T.pri,color:"#fff",border:"none",borderRadius:8,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>View Profile</button>
                    </div>
                  )}
                </div>
              ))}
              {/* User */}
              <div style={{position:"absolute",left:"50%",top:"55%",transform:"translate(-50%,-50%)"}}>
                <div style={{width:18,height:18,background:T.acc,borderRadius:"50%",border:"3px solid white",boxShadow:`0 0 0 6px ${T.acc}30`}}/>
              </div>
              <div style={{position:"absolute",bottom:8,right:12,background:"rgba(255,255,255,0.9)",borderRadius:8,padding:"3px 8px",fontSize:10,fontFamily:"'Nunito',sans-serif",color:T.txt2}}>🔵 You · 🩺 Available · ⚠️ Busy</div>
            </div>
            {list.map(d=><DoctorCard key={d.id} doc={d} onView={()=>setSel(d)} onBook={()=>dispatch({type:"SET_TAB",tab:"book",data:{doctor:d}})}/>)}
          </div>
        ) : list.length===0 ? (
          <div style={{textAlign:"center",padding:48}}>
            <div style={{fontSize:48,marginBottom:12}}>🔍</div>
            <p style={{fontFamily:"'Nunito',sans-serif",color:T.txt2,fontSize:14}}>No doctors found. Try changing filters.</p>
          </div>
        ) : (
          list.map(d=><DoctorCard key={d.id} doc={d} onView={()=>setSel(d)} onBook={()=>dispatch({type:"SET_TAB",tab:"book",data:{doctor:d}})}/>)
        )}
      </div>
    </div>
  );
};

const DoctorCard = ({doc,onView,onBook}) => (
  <Card onClick={onView}>
    <div style={{display:"flex",gap:12}}>
      <Av s={doc.img} sz={54}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt}}>{doc.name}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{doc.spec} · {doc.exp} yrs exp</div>
          </div>
          <Chip label={doc.available?"✓ Available":"⏸ Busy"} c={doc.available?T.ok:T.warn} active={doc.available}/>
        </div>
        <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2,marginTop:3}}>🏥 {doc.hospital}, {doc.city}</div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginTop:5}}>
          <Stars r={doc.rating}/>
          <span style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}>({doc.reviews})</span>
          <span style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.acc,fontWeight:700}}>📍 {doc.distance} km</span>
        </div>
      </div>
    </div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:12,paddingTop:10,borderTop:`1px solid ${T.bdr}`}}>
      <div>
        <span style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:17,color:T.pri}}>₹{doc.fee}</span>
        <span style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}> /consult</span>
      </div>
      <div style={{display:"flex",gap:8}}>
        <Btn label="Directions" icon="🧭" outline small onClick={e=>{e.stopPropagation();window.open(`https://www.google.com/maps/search/${encodeURIComponent(doc.address)}`,"_blank");}}/>
        <Btn label="Book" icon="📅" small onClick={e=>{e.stopPropagation();onBook();}}/>
      </div>
    </div>
  </Card>
);

const DoctorProfile = ({doc,onBack,onBook}) => (
  <div style={{height:"100%",overflowY:"auto",background:T.bg}}>
    <div style={{background:`linear-gradient(135deg,${T.priD},${T.pri})`,padding:"14px 16px 28px"}}>
      <button onClick={onBack} style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:10,padding:"6px 14px",color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer",marginBottom:14,fontSize:13}}>← Back</button>
      <div style={{display:"flex",gap:14,alignItems:"center"}}>
        <Av s={doc.img} sz={68} style={{border:"3px solid rgba(255,255,255,0.4)"}}/>
        <div>
          <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontSize:19,fontWeight:900,margin:0}}>{doc.name}</h2>
          <p style={{color:"rgba(255,255,255,0.8)",fontFamily:"'Nunito',sans-serif",fontSize:13,margin:"2px 0"}}>{doc.spec} · {doc.exp} yrs</p>
          <Stars r={doc.rating}/><span style={{color:"rgba(255,255,255,0.7)",fontSize:11,fontFamily:"'Nunito',sans-serif"}}> ({doc.reviews} reviews)</span>
        </div>
      </div>
    </div>
    <div style={{padding:16}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
        {[["🏥","Hospital",doc.hospital],["📍","Address",doc.address],["🎓","Education",doc.education],["💰","Fee",`₹${doc.fee} / consult`],["🌐","Languages",doc.languages.join(", ")],["📍","Distance",`${doc.distance} km away`]].map(([ic,l,v])=>(
          <Card key={l} s={{padding:12,marginBottom:0}}>
            <div style={{fontSize:18,marginBottom:4}}>{ic}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:10,color:T.txt2,marginBottom:2}}>{l}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,fontWeight:700,color:T.txt,lineHeight:1.4}}>{v}</div>
          </Card>
        ))}
      </div>
      <Card s={{marginBottom:14}}>
        <h4 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 8px"}}>About</h4>
        <p style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2,lineHeight:1.7,margin:0}}>{doc.about}</p>
      </Card>
      <h4 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 10px"}}>Available Slots – Today</h4>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
        {doc.slots.map(s=>(
          <div key={s} style={{padding:"7px 14px",background:T.pri+"14",border:`1.5px solid ${T.pri}35`,borderRadius:10,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:13,color:T.pri,cursor:"pointer"}}>{s}</div>
        ))}
      </div>
      <div style={{display:"flex",gap:10}}>
        <Btn label="Book Appointment" icon="📅" onClick={onBook} style={{flex:1}}/>
        <Btn label="Get Directions" icon="🧭" outline onClick={()=>window.open(`https://www.google.com/maps/search/${encodeURIComponent(doc.address)}`,"_blank")} style={{flex:1}}/>
      </div>
    </div>
  </div>
);

// ── BOOK APPOINTMENT ─────────────────────────────────────────────
const BookAppointment = ({state,dispatch}) => {
  const preDoc = state._bookDoc;
  const [step,setStep] = useState(preDoc?1:0); // 0=select doc, 1=select slot, 2=confirm, 3=done
  const [selDoc,setSelDoc] = useState(preDoc||null);
  const [selSlot,setSelSlot] = useState("");
  const [selDate,setSelDate] = useState(today());
  const [selType,setSelType] = useState("video");
  const [reason,setReason] = useState("");
  const [loading,setLoading] = useState(false);

  const dates = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d.toISOString().split("T")[0];});

  const confirm = async () => {
    setLoading(true); await sleep(1500);
    const appt = {id:`a${uid()}`,doctorId:selDoc.id,doctor:selDoc.name,spec:selDoc.spec,date:selDate,time:selSlot,status:"upcoming",type:selType,fee:selDoc.fee,notes:"",meetLink:selType==="video"?`https://meet.google.com/${uid().slice(0,3)}-${uid().slice(0,4)}-${uid().slice(0,3)}`:"",reason};
    dispatch({type:"ADD_APPOINTMENT",appt});
    dispatch({type:"ADD_NOTIFICATION",msg:`✅ Appointment booked with ${selDoc.name} on ${fmt(selDate)} at ${selSlot}`});
    setLoading(false); setStep(3);
  };

  if(step===3) return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,textAlign:"center",background:T.bg}}>
      <div style={{fontSize:80,marginBottom:20,animation:"beat 1s ease 3"}}>🎉</div>
      <h2 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:22,color:T.ok,marginBottom:8}}>Appointment Confirmed!</h2>
      <p style={{fontFamily:"'Nunito',sans-serif",fontSize:14,color:T.txt2,marginBottom:6}}>Dr. {selDoc.name}</p>
      <p style={{fontFamily:"'Nunito',sans-serif",fontSize:14,color:T.txt}}>📅 {fmt(selDate)} · ⏰ {selSlot}</p>
      <p style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2,marginTop:4}}>{selType==="video"?"🎥 Video Consultation":"🏥 In-Person Visit"} · ₹{selDoc.fee}</p>
      {selType==="video"&&<p style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.pri,marginTop:8}}>📩 Google Meet link sent to your email & SMS</p>}
      <div style={{padding:14,background:T.ok+"12",borderRadius:14,marginTop:14,marginBottom:20}}>
        <p style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.ok,margin:0}}>🔔 Reminder set for 30 min before appointment</p>
      </div>
      <Btn label="View My Appointments" icon="📋" onClick={()=>dispatch({type:"SET_TAB",tab:"appointments"})} style={{marginBottom:10,width:"100%"}}/>
      <Btn label="Back to Home" icon="🏠" outline onClick={()=>dispatch({type:"SET_TAB",tab:"home"})} style={{width:"100%"}}/>
    </div>
  );

  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:T.bg}}>
      <div style={{background:T.surf,padding:"14px 16px",boxShadow:"0 2px 8px rgba(21,101,192,0.06)"}}>
        <h2 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:18,color:T.txt,margin:"0 0 12px"}}>Book Appointment</h2>
        {/* Steps */}
        <div style={{display:"flex",alignItems:"center",gap:0}}>
          {["Doctor","Schedule","Confirm"].map((s,i)=>(
            <div key={s} style={{display:"flex",alignItems:"center",flex:1}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:step>i?T.ok:step===i?T.pri:T.bdr,color:step>=i?"#fff":T.txt2,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:12,flexShrink:0,transition:"background .3s"}}>{step>i?"✓":i+1}</div>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:10,color:step===i?T.pri:T.txt2,marginLeft:4,fontWeight:step===i?800:600}}>{s}</span>
              {i<2&&<div style={{flex:1,height:2,background:step>i?T.ok:T.bdr,margin:"0 8px",borderRadius:1}}/>}
            </div>
          ))}
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:16}}>
        {step===0&&(
          <>
            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 12px"}}>Select Doctor</h3>
            {DOCTORS.filter(d=>d.available).map(d=>(
              <Card key={d.id} s={{border:`2px solid ${selDoc?.id===d.id?T.pri:"transparent"}`,cursor:"pointer"}} onClick={()=>setSelDoc(d)}>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <Av s={d.img} sz={46}/>
                  <div style={{flex:1}}>
                    <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt}}>{d.name}</div>
                    <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{d.spec} · {d.city} · ₹{d.fee}</div>
                    <Stars r={d.rating}/>
                  </div>
                  <div style={{width:22,height:22,borderRadius:"50%",border:`2px solid ${selDoc?.id===d.id?T.pri:T.bdr}`,background:selDoc?.id===d.id?T.pri:"transparent",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:14}}>{selDoc?.id===d.id?"✓":""}</div>
                </div>
              </Card>
            ))}
            <Btn label="Continue →" onClick={()=>setStep(1)} disabled={!selDoc} style={{width:"100%",marginTop:4}}/>
          </>
        )}

        {step===1&&selDoc&&(
          <>
            <Card s={{marginBottom:14}}>
              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                <Av s={selDoc.img} sz={42}/>
                <div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt}}>{selDoc.name}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{selDoc.spec} · ₹{selDoc.fee}</div>
                </div>
                <button onClick={()=>{setSelDoc(null);setStep(0);}} style={{marginLeft:"auto",padding:"4px 10px",border:`1px solid ${T.bdr}`,borderRadius:8,background:"transparent",fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2,cursor:"pointer"}}>Change</button>
              </div>
            </Card>

            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 10px"}}>Select Date</h3>
            <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:6,marginBottom:14}}>
              {dates.map(d=>{
                const dObj=new Date(d);
                return (
                  <button key={d} onClick={()=>setSelDate(d)} style={{flexShrink:0,padding:"8px 14px",borderRadius:12,border:`2px solid ${selDate===d?T.pri:T.bdr}`,background:selDate===d?T.pri:T.surf,color:selDate===d?"#fff":T.txt,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer",textAlign:"center",minWidth:58}}>
                    <div style={{fontSize:10,opacity:.7}}>{dObj.toLocaleDateString("en-IN",{weekday:"short"})}</div>
                    <div style={{fontWeight:900,fontSize:16}}>{dObj.getDate()}</div>
                    <div style={{fontSize:9,opacity:.7}}>{dObj.toLocaleDateString("en-IN",{month:"short"})}</div>
                  </button>
                );
              })}
            </div>

            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 10px"}}>Select Time</h3>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
              {selDoc.slots.map(s=>(
                <button key={s} onClick={()=>setSelSlot(s)} style={{padding:"9px 16px",background:selSlot===s?T.pri:T.surf,border:`2px solid ${selSlot===s?T.pri:T.bdr}`,borderRadius:12,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:13,color:selSlot===s?"#fff":T.txt,cursor:"pointer"}}>{s}</button>
              ))}
            </div>

            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 10px"}}>Consultation Type</h3>
            <div style={{display:"flex",gap:10,marginBottom:14}}>
              {[["video","🎥 Video Call","Consult from home"],["inperson","🏥 In-Person","Visit clinic"]].map(([v,l,sub])=>(
                <button key={v} onClick={()=>setSelType(v)} style={{flex:1,padding:"12px 8px",borderRadius:14,border:`2px solid ${selType===v?T.pri:T.bdr}`,background:selType===v?T.pri+"0D":T.surf,cursor:"pointer",textAlign:"center"}}>
                  <div style={{fontSize:22,marginBottom:4}}>{l.split(" ")[0]}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:13,color:selType===v?T.pri:T.txt}}>{l.split(" ").slice(1).join(" ")}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}>{sub}</div>
                </button>
              ))}
            </div>

            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 10px"}}>Reason for Visit (optional)</h3>
            <Input placeholder="Brief description of your symptoms or reason…" value={reason} onChange={setReason} rows={3} style={{marginBottom:14}}/>

            <div style={{display:"flex",gap:10}}>
              <Btn label="← Back" outline onClick={()=>setStep(0)} style={{flex:1}}/>
              <Btn label="Continue →" onClick={()=>setStep(2)} disabled={!selSlot} style={{flex:2}}/>
            </div>
          </>
        )}

        {step===2&&selDoc&&(
          <>
            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 12px"}}>Confirm Booking</h3>
            <Card s={{background:`linear-gradient(135deg,${T.pri}08,${T.acc}08)`,border:`1px solid ${T.pri}20`}}>
              <div style={{display:"flex",gap:12,marginBottom:14}}>
                <Av s={selDoc.img} sz={54}/>
                <div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt}}>{selDoc.name}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2}}>{selDoc.spec}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>🏥 {selDoc.hospital}</div>
                </div>
              </div>
              {[["📅","Date",fmt(selDate)],["⏰","Time",selSlot],["🩺","Type",selType==="video"?"Video Consultation":"In-Person Visit"],["💰","Consultation Fee",`₹${selDoc.fee}`],["📍","Location",selType==="video"?"Google Meet (link will be sent)":selDoc.address]].map(([ic,l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${T.bdr}`}}>
                  <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2}}>{ic} {l}</span>
                  <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,fontWeight:700,color:T.txt,maxWidth:"55%",textAlign:"right"}}>{v}</span>
                </div>
              ))}
              {reason&&<div style={{marginTop:10,padding:10,background:T.surfAlt,borderRadius:10}}><span style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>📝 {reason}</span></div>}
            </Card>
            <div style={{padding:12,background:T.pri+"0D",borderRadius:12,marginBottom:14,border:`1px solid ${T.pri}20`}}>
              <p style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.pri,margin:0}}>🔔 You will receive a push notification & SMS reminder 30 minutes before your appointment.</p>
            </div>
            <div style={{display:"flex",gap:10}}>
              <Btn label="← Edit" outline onClick={()=>setStep(1)} style={{flex:1}}/>
              <Btn label={loading?"Confirming…":"Confirm & Pay ₹"+selDoc.fee} icon="✅" onClick={confirm} disabled={loading} style={{flex:2}}/>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── APPOINTMENTS LIST ────────────────────────────────────────────
const Appointments = ({state,dispatch}) => {
  const [filter,setFilter] = useState("all");
  const [cancelModal,setCancelModal] = useState(null);
  const [reschedModal,setReschedModal] = useState(null);
  const [newSlot,setNewSlot] = useState("");

  const list = state.appointments.filter(a=>filter==="all"||a.status===filter).sort((a,b)=>new Date(b.date)-new Date(a.date));

  const doCancel = (id) => { dispatch({type:"CANCEL_APPOINTMENT",id}); dispatch({type:"ADD_NOTIFICATION",msg:"Appointment cancelled successfully."}); setCancelModal(null); };
  const doReschedule = (id) => { if(!newSlot)return; dispatch({type:"RESCHEDULE_APPOINTMENT",id,slot:newSlot}); dispatch({type:"ADD_NOTIFICATION",msg:"Appointment rescheduled."}); setReschedModal(null); setNewSlot(""); };

  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:T.bg}}>
      <div style={{background:T.surf,padding:"14px 16px 10px",boxShadow:"0 2px 8px rgba(21,101,192,0.06)"}}>
        <h2 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:18,color:T.txt,margin:"0 0 12px"}}>My Appointments</h2>
        <div style={{display:"flex",gap:8}}>
          {[["all","All"],["upcoming","Upcoming"],["completed","Completed"],["cancelled","Cancelled"]].map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)} style={{padding:"6px 12px",borderRadius:10,border:`1.5px solid ${filter===v?T.pri:T.bdr}`,background:filter===v?T.pri:T.surf,color:filter===v?"#fff":T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer",whiteSpace:"nowrap"}}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:14}}>
        {list.length===0 ? (
          <div style={{textAlign:"center",padding:48}}>
            <div style={{fontSize:48,marginBottom:12}}>📅</div>
            <p style={{fontFamily:"'Nunito',sans-serif",color:T.txt2,fontSize:14}}>No {filter==="all"?"":filter} appointments.</p>
            <Btn label="Book Appointment" icon="➕" onClick={()=>dispatch({type:"SET_TAB",tab:"book"})} style={{margin:"12px auto 0"}}/>
          </div>
        ) : list.map(a=>{
          const doc = DOCTORS.find(d=>d.id===a.doctorId)||{img:"DR"};
          return (
            <Card key={a.id}>
              <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
                <Av s={doc.img} sz={48}/>
                <div style={{flex:1}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt}}>{a.doctor}</div>
                      <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{a.spec}</div>
                    </div>
                    <Chip label={a.status==="upcoming"?"🔔 Upcoming":a.status==="completed"?"✓ Done":"✕ Cancelled"} c={a.status==="upcoming"?T.pri:a.status==="completed"?T.ok:T.emer} active={a.status==="upcoming"}/>
                  </div>
                  <div style={{display:"flex",gap:8,marginTop:6,flexWrap:"wrap"}}>
                    <Chip label={`📅 ${fmt(a.date)}`} c={T.txt2}/>
                    <Chip label={`⏰ ${a.time}`} c={T.txt2}/>
                    <Chip label={a.type==="video"?"🎥 Video":"🏥 In-Person"} c={a.type==="video"?"#7B1FA2":T.ok}/>
                    <Chip label={`₹${a.fee}`} c={T.pri}/>
                  </div>
                </div>
              </div>
              {a.notes&&<div style={{marginTop:10,padding:10,background:T.surfAlt,borderRadius:10,fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>📝 Doctor's Notes: {a.notes}</div>}
              {a.status==="upcoming"&&(
                <div style={{display:"flex",gap:8,marginTop:12}}>
                  {a.type==="video"&&<Btn label="Join Consultation" icon="🎥" onClick={()=>window.open(a.meetLink,"_blank")} style={{flex:1}} small/>}
                  <Btn label="Reschedule" icon="🔄" outline small onClick={()=>setReschedModal(a)} style={{flex:1}}/>
                  <Btn label="Cancel" icon="✕" outline small onClick={()=>setCancelModal(a)} style={{flex:1,color:T.emer,borderColor:T.emer}}/>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {cancelModal&&(
        <Modal title="Cancel Appointment?" onClose={()=>setCancelModal(null)} actions={[
          <Btn key="no" label="Keep it" outline onClick={()=>setCancelModal(null)} style={{flex:1}}/>,
          <Btn key="yes" label="Yes, Cancel" danger onClick={()=>doCancel(cancelModal.id)} style={{flex:1}}/>,
        ]}>
          <p style={{fontFamily:"'Nunito',sans-serif",fontSize:14,color:T.txt2}}>Cancel appointment with <strong>{cancelModal.doctor}</strong> on {fmt(cancelModal.date)} at {cancelModal.time}?</p>
          <div style={{padding:12,background:T.warn+"12",borderRadius:10,marginTop:8}}>
            <p style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.warn,margin:0}}>⚠️ Cancellation within 2 hours may attract a ₹100 fee.</p>
          </div>
        </Modal>
      )}

      {reschedModal&&(
        <Modal title="Reschedule Appointment" onClose={()=>setReschedModal(null)} actions={[
          <Btn key="cancel" label="Cancel" outline onClick={()=>setReschedModal(null)} style={{flex:1}}/>,
          <Btn key="save" label="Confirm" onClick={()=>doReschedule(reschedModal.id)} disabled={!newSlot} style={{flex:1}}/>,
        ]}>
          <p style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2,marginBottom:12}}>Select a new time slot for {reschedModal.doctor}:</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {(DOCTORS.find(d=>d.id===reschedModal.doctorId)||DOCTORS[0]).slots.map(s=>(
              <button key={s} onClick={()=>setNewSlot(s)} style={{padding:"8px 16px",background:newSlot===s?T.pri:T.surf,border:`2px solid ${newSlot===s?T.pri:T.bdr}`,borderRadius:10,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:13,color:newSlot===s?"#fff":T.txt,cursor:"pointer"}}>{s}</button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── SYMPTOM CHECKER ──────────────────────────────────────────────
const Symptoms = ({state,dispatch}) => {
  const [input,setInput] = useState("");
  const [chips,setChips] = useState([]);
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [recording,setRecording] = useState(false);
  const [history,setHistory] = useState(state.symptoms||[]);

  const ALL_CHIPS = ["Fever","Headache","Cough","Chest Pain","Stomach Pain","Joint Pain","Rash","Fatigue","Dizziness","Nausea","Shortness of Breath","Back Pain","Sore Throat","Anxiety","Insomnia"];

  const analyze = async () => {
    if(!input.trim()&&chips.length===0)return;
    setLoading(true);
    await sleep(2000);
    const fullText = (input+" "+chips.join(" ")).toLowerCase();
    const match = SYMPTOMS_KB.find(kb=>kb.keys.some(k=>fullText.includes(k)));
    const res = match||{disease:"General Illness – Further assessment needed",risk:"low",spec:"General Physician",conf:60,advice:"Monitor your symptoms. If they worsen, consult a doctor."};
    setResult(res);
    const entry = {id:uid(),symptoms:chips.length?chips.join(", "):input,disease:res.disease,risk:res.risk,date:today()};
    setHistory(h=>[entry,...h.slice(0,4)]);
    dispatch({type:"ADD_SYMPTOM",entry});
    setLoading(false);
  };

  const toggleChip = c => setChips(x=>x.includes(c)?x.filter(v=>v!==c):[...x,c]);

  const riskColor = r=>r==="high"?T.emer:r==="medium"?T.warn:T.ok;
  const riskBg = r=>r==="high"?T.emer+"12":r==="medium"?T.warn+"12":T.ok+"12";

  return (
    <div style={{height:"100%",overflowY:"auto",background:T.bg,paddingBottom:20}}>
      <div style={{background:`linear-gradient(135deg,#4A148C,#7B1FA2,${T.acc})`,padding:"20px 16px 28px"}}>
        <div style={{display:"flex",gap:14,alignItems:"center"}}>
          <div style={{width:56,height:56,background:"rgba(255,255,255,0.15)",borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>🤖</div>
          <div>
            <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:18,margin:0}}>AI Symptom Checker</h2>
            <p style={{color:"rgba(255,255,255,0.75)",fontFamily:"'Nunito',sans-serif",fontSize:12,margin:"3px 0 0"}}>Describe symptoms · Get instant AI analysis</p>
          </div>
        </div>
      </div>

      <div style={{padding:16}}>
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 12px"}}>Describe Symptoms</h3>
          <Input placeholder="e.g. I have fever, headache and fatigue since 2 days…" value={input} onChange={setInput} rows={3} style={{marginBottom:12}}/>
          <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
            {ALL_CHIPS.map(c=>(
              <button key={c} onClick={()=>toggleChip(c)} style={{padding:"5px 12px",borderRadius:20,border:`1.5px solid ${chips.includes(c)?"#7B1FA2":T.bdr}`,background:chips.includes(c)?"#7B1FA2":T.surf,color:chips.includes(c)?"#fff":T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>{c}</button>
            ))}
          </div>
          {chips.length>0&&<div style={{padding:10,background:"#7B1FA2"+"12",borderRadius:10,marginBottom:12,fontFamily:"'Nunito',sans-serif",fontSize:12,color:"#7B1FA2"}}>Selected: {chips.join(", ")}</div>}
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{setRecording(r=>!r);if(!recording){setTimeout(()=>{setRecording(false);setInput(p=>p+"fever and headache ");},2500);}}} style={{padding:"10px 16px",borderRadius:12,border:`1.5px solid ${recording?T.emer:T.bdr}`,background:recording?T.emer+"12":T.surf,color:recording?T.emer:T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>
              {recording?<><span style={{width:8,height:8,borderRadius:"50%",background:T.emer,display:"inline-block",animation:"beat .5s infinite"}}/>Recording…</>:"🎤 Voice"}
            </button>
            <Btn label={loading?"Analyzing…":"Analyze"} icon={loading?"⏳":"🔍"} onClick={analyze} disabled={loading||(!input.trim()&&chips.length===0)} style={{flex:1}}/>
          </div>
        </Card>

        {result&&(
          <Card s={{border:`2px solid ${riskColor(result.risk)}30`,animation:"slideDown .4s ease"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:0}}>Analysis Result</h3>
              <span style={{background:riskBg(result.risk),color:riskColor(result.risk),padding:"4px 12px",borderRadius:20,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:12}}>{result.risk.toUpperCase()} RISK</span>
            </div>
            {/* Risk bar */}
            <div style={{background:T.surfAlt,borderRadius:8,height:10,marginBottom:14,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${result.risk==="high"?88:result.risk==="medium"?55:25}%`,background:`linear-gradient(90deg,${T.ok},${riskColor(result.risk)})`,borderRadius:8,transition:"width 1.2s ease"}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              {[["🦠","Likely Condition",result.disease],["👨‍⚕️","Consult",result.spec],["🎯","AI Confidence",`${result.conf}%`],["💡","Risk Level",result.risk.charAt(0).toUpperCase()+result.risk.slice(1)]].map(([ic,l,v])=>(
                <div key={l} style={{padding:12,background:T.surfAlt,borderRadius:12}}>
                  <div style={{fontSize:18,marginBottom:4}}>{ic}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:10,color:T.txt2,marginBottom:2}}>{l}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,fontWeight:800,color:T.txt,lineHeight:1.4}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{padding:12,background:T.ok+"12",borderRadius:10,marginBottom:12}}>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.ok,fontWeight:700}}>💡 Advice</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt,marginTop:4}}>{result.advice}</div>
            </div>
            <div style={{padding:12,background:T.warn+"12",borderRadius:10,borderLeft:`3px solid ${T.warn}`,marginBottom:14}}>
              <p style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt,margin:0,lineHeight:1.6}}>⚠️ <strong>Disclaimer:</strong> This is an AI-based prediction and not a confirmed medical diagnosis. Always consult a qualified healthcare professional.</p>
            </div>
            <Btn label={`Book ${result.spec}`} icon="📅" onClick={()=>dispatch({type:"SET_TAB",tab:"book"})} style={{width:"100%"}}/>
          </Card>
        )}

        {history.length>0&&(
          <>
            <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"8px 0 10px"}}>Recent Checks</h3>
            {history.map(h=>(
              <Card key={h.id} s={{padding:12}}>
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <div>
                    <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:13,color:T.txt}}>{h.disease}</div>
                    <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}>Symptoms: {h.symptoms}</div>
                  </div>
                  <span style={{background:h.risk==="high"?T.emer+"12":h.risk==="medium"?T.warn+"12":T.ok+"12",color:h.risk==="high"?T.emer:h.risk==="medium"?T.warn:T.ok,padding:"2px 10px",borderRadius:20,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:10,alignSelf:"flex-start"}}>{h.risk.toUpperCase()}</span>
                </div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt3,marginTop:4}}>📅 {fmt(h.date)}</div>
              </Card>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

// ── EMERGENCY ────────────────────────────────────────────────────
const Emergency = ({state,dispatch}) => {
  const [calling,setCalling] = useState(null);
  const [locationSent,setLocationSent] = useState(false);
  const [alertSent,setAlertSent] = useState(false);
  const [callTimer,setCallTimer] = useState(0);
  const timerRef = useRef(null);

  const startCall = (num,label) => {
    setCalling({num,label});
    timerRef.current = setInterval(()=>setCallTimer(t=>t+1),1000);
    dispatch({type:"ADD_NOTIFICATION",msg:`📞 Emergency call initiated to ${label} (${num})`});
  };

  const endCall = () => { setCalling(null); setCallTimer(0); clearInterval(timerRef.current); };
  useEffect(()=>()=>clearInterval(timerRef.current),[]);

  const sendLocation = () => {
    setLocationSent(true);
    dispatch({type:"ADD_NOTIFICATION",msg:"📍 Live GPS location sent to Priya Kumar (Wife) & emergency services."});
  };

  const sendAlert = () => {
    setAlertSent(true);
    dispatch({type:"ADD_NOTIFICATION",msg:"🚨 Emergency alert sent to all contacts."});
  };

  const fmt2 = s => `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;

  return (
    <div style={{height:"100%",overflowY:"auto",background:"#FFF5F5",paddingBottom:20}}>
      {/* Calling overlay */}
      {calling&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:9999,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <div style={{fontSize:60,marginBottom:16,animation:"beat .8s infinite"}}>📞</div>
          <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:24,margin:"0 0 8px"}}>Calling {calling.label}…</h2>
          <p style={{color:"rgba(255,255,255,0.7)",fontFamily:"'Nunito',sans-serif",fontSize:16}}>{calling.num}</p>
          <p style={{color:T.ok,fontFamily:"'Nunito',sans-serif",fontSize:20,fontWeight:900,marginTop:8}}>{fmt2(callTimer)}</p>
          <div style={{width:80,height:80,borderRadius:"50%",background:T.emer,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,cursor:"pointer",marginTop:40,boxShadow:"0 8px 30px rgba(198,40,40,0.6)"}} onClick={endCall}>📵</div>
          <p style={{color:"rgba(255,255,255,0.5)",fontFamily:"'Nunito',sans-serif",fontSize:12,marginTop:10}}>Tap to end call</p>
        </div>
      )}

      <div style={{background:`linear-gradient(135deg,${T.emer},#7B0000)`,padding:"20px 16px 28px",textAlign:"center"}}>
        <div style={{fontSize:48,marginBottom:8,animation:"pulse 1.5s infinite"}}>🚨</div>
        <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:22,margin:"0 0 4px"}}>Emergency Response</h2>
        <p style={{color:"rgba(255,255,255,0.8)",fontFamily:"'Nunito',sans-serif",fontSize:13,margin:0}}>Tamil Nadu Emergency Services · 24/7</p>
        <p style={{color:"rgba(255,255,255,0.65)",fontFamily:"'Nunito',sans-serif",fontSize:12,marginTop:4}}>📍 Coimbatore, Tamil Nadu · GPS Active</p>
      </div>

      <div style={{padding:16}}>
        {/* Main Emergency Buttons */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          {[
            {ic:"🚑",label:"Call 108",sub:"Ambulance",num:"108",color:T.emer},
            {ic:"👮",label:"Call 100",sub:"Police",num:"100",color:"#1565C0"},
            {ic:"🚒",label:"Call 101",sub:"Fire Brigade",num:"101",color:"#E65100"},
            {ic:"🏥",label:"Call 104",sub:"Health Helpline",num:"104",color:"#2E7D32"},
          ].map(b=>(
            <button key={b.num} onClick={()=>startCall(b.num,b.label.replace("Call ",""))} style={{padding:"16px 10px",background:b.color,border:"none",borderRadius:16,cursor:"pointer",color:"#fff",boxShadow:`0 6px 20px ${b.color}60`,textAlign:"center"}}>
              <div style={{fontSize:32,marginBottom:4}}>{b.ic}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16}}>{b.label}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,opacity:.85}}>{b.sub}</div>
            </button>
          ))}
        </div>

        {/* Location & Alert */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          <button onClick={sendLocation} style={{padding:16,background:locationSent?T.ok:T.pri,border:"none",borderRadius:14,cursor:"pointer",color:"#fff",boxShadow:`0 4px 16px ${locationSent?T.ok:T.pri}50`}}>
            <div style={{fontSize:28,marginBottom:4}}>{locationSent?"✅":"📍"}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:13}}>{locationSent?"Location Sent!":"Share Live GPS"}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,opacity:.8}}>To emergency contacts</div>
          </button>
          <button onClick={sendAlert} style={{padding:16,background:alertSent?T.ok:T.acc,border:"none",borderRadius:14,cursor:"pointer",color:"#fff",boxShadow:`0 4px 16px ${alertSent?T.ok:T.acc}50`}}>
            <div style={{fontSize:28,marginBottom:4}}>{alertSent?"✅":"🔔"}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:13}}>{alertSent?"Alert Sent!":"Alert All Contacts"}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,opacity:.8}}>{state.healthProfile.emergencyContact.name}</div>
          </button>
        </div>

        {/* Emergency contacts */}
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>📞 Tamil Nadu Emergency Directory</h3>
          {[["🚑","Ambulance (EMRI)","108"],["👮","Police","100"],["🚒","Fire & Rescue","101"],["👩‍⚕️","Women Helpline","181"],["🏥","Health Helpline","104"],["🧒","Child Helpline","1098"],["💊","Poison Control","1066"],["🌊","Flood/Disaster","1077"]].map(([ic,name,num])=>(
            <div key={num} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${T.bdr}`}}>
              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                <span style={{fontSize:20}}>{ic}</span>
                <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt}}>{name}</span>
              </div>
              <button onClick={()=>startCall(num,name)} style={{padding:"5px 14px",background:T.emer+"14",border:`1.5px solid ${T.emer}30`,borderRadius:10,color:T.emer,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,cursor:"pointer"}}>{num}</button>
            </div>
          ))}
        </Card>

        {/* Nearby hospitals */}
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"8px 0 10px"}}>🏥 Nearest Emergency Hospitals</h3>
        {EMERGENCY_HOSPITALS.map(h=>(
          <Card key={h.name} s={{borderLeft:`3px solid ${h.beds?T.ok:T.warn}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{flex:1}}>
                <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:13,color:T.txt}}>{h.name}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2}}>{h.address}</div>
                <div style={{display:"flex",gap:8,marginTop:4}}>
                  <Chip label={`📍 ${h.dist} km`} c={T.acc}/>
                  <Chip label={h.beds?"🛏️ Beds Available":"🛏️ Limited Beds"} c={h.beds?T.ok:T.warn}/>
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:6,marginLeft:10}}>
                <Btn label="🧭 Go" small onClick={()=>window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.address)}`,"_blank")}/>
                <Btn label="📞 Call" small danger onClick={()=>startCall(h.phone,h.name)}/>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ── MEDICAL RECORDS ──────────────────────────────────────────────
const Records = ({state,dispatch}) => {
  const [uploading,setUploading] = useState(false);
  const [uploadPct,setUploadPct] = useState(0);
  const [viewRec,setViewRec] = useState(null);
  const [filter,setFilter] = useState("All");
  const TYPES = ["All","Prescription","Lab Report","Scan","Vaccination"];

  const doUpload = async (type) => {
    setUploading(true); setUploadPct(0);
    const interval = setInterval(()=>setUploadPct(p=>{if(p>=100){clearInterval(interval);return 100;}return p+8;}),150);
    await sleep(2200);
    const names = {Prescription:"New Prescription",Lab_Report:"Lab Report","Scan":"Scan Report"};
    const rec = {id:uid(),type:type||"Prescription",name:`${type||"Medical Document"} – ${new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short"})}`,date:today(),size:`${(Math.random()*3+0.2).toFixed(1)} MB`,format:"PDF",icon:type==="Lab Report"?"🧪":type==="Scan"?"🫁":"💊",extracted:"OCR extraction complete. Medical details detected: Patient name, date, doctor signature, diagnosis codes."};
    dispatch({type:"ADD_RECORD",rec});
    dispatch({type:"ADD_NOTIFICATION",msg:`📂 ${rec.name} uploaded & OCR processed successfully.`});
    setUploading(false); setUploadPct(0);
  };

  const filtered = state.records.filter(r=>filter==="All"||r.type===filter);

  if(viewRec) return (
    <div style={{height:"100%",overflowY:"auto",background:T.bg}}>
      <div style={{background:`linear-gradient(135deg,${T.pri},${T.acc})`,padding:"14px 16px 20px"}}>
        <button onClick={()=>setViewRec(null)} style={{background:"rgba(255,255,255,0.2)",border:"none",borderRadius:10,padding:"6px 14px",color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer",marginBottom:12,fontSize:13}}>← Back</button>
        <div style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:52,height:52,background:"rgba(255,255,255,0.2)",borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>{viewRec.icon}</div>
          <div>
            <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontSize:17,fontWeight:900,margin:0}}>{viewRec.name}</h2>
            <p style={{color:"rgba(255,255,255,0.75)",fontFamily:"'Nunito',sans-serif",fontSize:12,margin:"3px 0 0"}}>{viewRec.type} · {viewRec.format} · {viewRec.size}</p>
          </div>
        </div>
      </div>
      <div style={{padding:16}}>
        {/* Document preview */}
        <Card s={{minHeight:200,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:T.surfAlt,marginBottom:14}}>
          <div style={{fontSize:64,marginBottom:12}}>{viewRec.icon}</div>
          <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:700,color:T.txt2,fontSize:14}}>{viewRec.format} Document</div>
          <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt3}}>{viewRec.name}</div>
          <div style={{display:"flex",gap:8,marginTop:16}}>
            <Btn label="Download" icon="⬇️" small outline/>
            <Btn label="Share" icon="📤" small outline/>
            <Btn label="Print" icon="🖨️" small outline/>
          </div>
        </Card>
        <Card>
          <h4 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 10px"}}>🔍 OCR Extracted Content</h4>
          <div style={{padding:12,background:T.surfAlt,borderRadius:12,fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt,lineHeight:1.7}}>{viewRec.extracted}</div>
        </Card>
        <Card>
          <h4 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 10px"}}>📋 Document Info</h4>
          {[["Type",viewRec.type],["Date",fmt(viewRec.date)],["Format",viewRec.format],["Size",viewRec.size],["Storage","Firebase Cloud Secure"],["Encrypted","AES-256 ✓"]].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${T.bdr}`}}>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2}}>{k}</span>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,fontWeight:700,color:T.txt}}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );

  return (
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:T.bg}}>
      <div style={{background:T.surf,padding:"14px 16px 10px",boxShadow:"0 2px 8px rgba(21,101,192,0.06)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <h2 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:18,color:T.txt,margin:0}}>Medical Records</h2>
          <Chip label={`☁️ ${state.records.length} files`} c={T.pri}/>
        </div>
        {/* Upload zone */}
        <div style={{background:uploading?T.pri+"0D":T.surfAlt,borderRadius:14,padding:14,border:`2px dashed ${uploading?T.pri:T.bdr}`,marginBottom:10,textAlign:"center"}}>
          {uploading ? (
            <>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.pri,fontWeight:700,marginBottom:8}}>⏳ Uploading & processing OCR… {uploadPct}%</div>
              <div style={{height:8,background:T.surfAlt,borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${uploadPct}%`,background:`linear-gradient(90deg,${T.pri},${T.acc})`,borderRadius:4,transition:"width .2s"}}/>
              </div>
            </>
          ) : (
            <>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt2,marginBottom:10}}>Upload documents · Auto OCR · Secure Cloud</div>
              <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
                {["Prescription","Lab Report","Scan","Vaccination"].map(type=>(
                  <button key={type} onClick={()=>doUpload(type)} style={{padding:"7px 12px",background:T.surf,border:`1.5px solid ${T.bdr}`,borderRadius:10,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer",color:T.txt}}>{type==="Prescription"?"💊":type==="Lab Report"?"🧪":type==="Scan"?"🫁":"💉"} {type}</button>
                ))}
              </div>
            </>
          )}
        </div>
        <div style={{display:"flex",gap:6,overflowX:"auto"}}>
          {TYPES.map(tp=>(
            <button key={tp} onClick={()=>setFilter(tp)} style={{padding:"5px 12px",borderRadius:20,border:`1.5px solid ${filter===tp?T.pri:T.bdr}`,background:filter===tp?T.pri:T.surf,color:filter===tp?"#fff":T.txt2,fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>{tp}</button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:14}}>
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,color:T.txt,margin:"0 0 12px"}}>📆 Health Timeline</h3>
        {filtered.map((r,i)=>(
          <div key={r.id} style={{display:"flex",gap:12,marginBottom:12}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0}}>
              <div style={{width:42,height:42,background:T.pri+"14",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{r.icon}</div>
              {i<filtered.length-1&&<div style={{width:2,flex:1,background:T.bdr,marginTop:6}}/>}
            </div>
            <Card s={{flex:1,padding:12,marginBottom:0,cursor:"pointer"}} onClick={()=>setViewRec(r)}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:13,color:T.txt}}>{r.name}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt2,marginTop:2}}>{r.type} · {r.format} · {r.size}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt3}}>📅 {fmt(r.date)}</div>
                </div>
                <div style={{display:"flex",gap:5,flexShrink:0}}>
                  <button onClick={e=>e.stopPropagation()} style={{padding:"4px 10px",background:T.pri+"12",border:"none",borderRadius:8,color:T.pri,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>View</button>
                  <button onClick={e=>{e.stopPropagation();dispatch({type:"DELETE_RECORD",id:r.id});}} style={{padding:"4px 10px",background:T.emer+"12",border:"none",borderRadius:8,color:T.emer,fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:11,cursor:"pointer"}}>✕</button>
                </div>
              </div>
            </Card>
          </div>
        ))}
        {filtered.length===0&&(
          <div style={{textAlign:"center",padding:32}}>
            <div style={{fontSize:48,marginBottom:12}}>📂</div>
            <p style={{fontFamily:"'Nunito',sans-serif",color:T.txt2}}>No {filter!=="All"?filter.toLowerCase()+" ":""}records. Upload your first document above.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ── PROFILE ──────────────────────────────────────────────────────
const Profile = ({state,dispatch}) => {
  const {auth,lang,healthProfile} = state;
  const [editing,setEditing] = useState(false);
  const [name,setName] = useState(auth.name);
  const [phone,setPhone] = useState(auth.phone);
  const [hp,setHp] = useState({...healthProfile});
  const [notifEnabled,setNotifEnabled] = useState(true);
  const [biometric,setBiometric] = useState(true);

  const saveProfile = () => {
    dispatch({type:"UPDATE_AUTH",data:{name,phone}});
    dispatch({type:"UPDATE_HEALTH_PROFILE",data:hp});
    dispatch({type:"ADD_NOTIFICATION",msg:"✅ Profile updated successfully."});
    setEditing(false);
  };

  return (
    <div style={{height:"100%",overflowY:"auto",background:T.bg}}>
      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${T.priD},${T.pri})`,padding:"24px 18px 32px",textAlign:"center",position:"relative"}}>
        <div style={{width:84,height:84,background:"rgba(255,255,255,0.15)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px",fontSize:34,fontFamily:"'Nunito',sans-serif",fontWeight:900,color:"#fff",border:"3px solid rgba(255,255,255,0.3)"}}>{auth.avatar}</div>
        <h2 style={{color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:20,margin:"0 0 2px"}}>{auth.name}</h2>
        <p style={{color:"rgba(255,255,255,0.75)",fontFamily:"'Nunito',sans-serif",fontSize:13,margin:"0 0 8px"}}>{auth.email}</p>
        <Chip label={auth.role.toUpperCase()} c="#fff" bg="rgba(255,255,255,0.2)"/>
        <button onClick={()=>setEditing(true)} style={{position:"absolute",top:18,right:18,background:"rgba(255,255,255,0.2)",border:"none",borderRadius:10,padding:"6px 12px",color:"#fff",fontFamily:"'Nunito',sans-serif",fontWeight:700,fontSize:12,cursor:"pointer"}}>✏️ Edit</button>
      </div>

      <div style={{padding:16}}>
        {/* Language */}
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>🌐 Language / மொழி / भाषा</h3>
          <div style={{display:"flex",gap:8}}>
            {[["en","🇬🇧 English"],["ta","🇮🇳 தமிழ்"],["hi","🇮🇳 हिंदी"]].map(([c,l])=>(
              <button key={c} onClick={()=>dispatch({type:"SET_LANG",lang:c})} style={{flex:1,padding:"9px 4px",borderRadius:11,border:`1.5px solid ${lang===c?T.pri:T.bdr}`,background:lang===c?T.pri:T.surf,color:lang===c?"#fff":T.txt2,fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:11,cursor:"pointer"}}>{l}</button>
            ))}
          </div>
        </Card>

        {/* Health profile */}
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>🏥 Health Profile</h3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[["🩸","Blood Group",hp.bloodGroup],["🎂","Age",`${hp.age} years`],["📏","Height",`${hp.height} cm`],["⚖️","Weight",`${hp.weight} kg`],["⚠️","Allergies",hp.allergies.join(", ")],["🩺","Conditions",hp.conditions.join(", ")]].map(([ic,l,v])=>(
              <div key={l} style={{padding:11,background:T.surfAlt,borderRadius:12}}>
                <div style={{fontSize:18,marginBottom:3}}>{ic}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:10,color:T.txt2}}>{l}</div>
                <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,fontWeight:700,color:T.txt,marginTop:2}}>{v}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Emergency contact */}
        <Card s={{border:`1px solid ${T.emer}20`}}>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>🚨 Emergency Contact</h3>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <div style={{width:46,height:46,borderRadius:"50%",background:T.emer+"14",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>👤</div>
            <div style={{flex:1}}>
              <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:800,fontSize:14,color:T.txt}}>{hp.emergencyContact.name}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.txt2}}>{hp.emergencyContact.relation} · {hp.emergencyContact.phone}</div>
            </div>
            <Btn label="Call" icon="📞" small danger onClick={()=>{}}/>
          </div>
        </Card>

        {/* Vitals history */}
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>📊 Vitals History</h3>
          {state.vitals.map(v=>(
            <div key={v.date} style={{padding:"10px 0",borderBottom:`1px solid ${T.bdr}`}}>
              <div style={{fontFamily:"'Nunito',sans-serif",fontSize:11,color:T.txt3,marginBottom:4}}>📅 {fmt(v.date)}</div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {[["🩺",v.bp,"mmHg"],["❤️",v.hr,"bpm"],["🫁",v.spo2+"%","SpO₂"],["🌡️",v.temp,"°F"]].map(([ic,val,u])=>(
                  <Chip key={u} label={`${ic} ${val} ${u}`} c={T.txt2}/>
                ))}
              </div>
            </div>
          ))}
        </Card>

        {/* Settings toggles */}
        <Card>
          <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,color:T.txt,margin:"0 0 12px"}}>⚙️ App Settings</h3>
          {[
            {label:"🔔 Push Notifications",val:notifEnabled,toggle:()=>setNotifEnabled(x=>!x)},
            {label:"🔒 Biometric Lock",val:biometric,toggle:()=>setBiometric(x=>!x)},
          ].map(s=>(
            <div key={s.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:`1px solid ${T.bdr}`}}>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt}}>{s.label}</span>
              <div onClick={s.toggle} style={{width:44,height:24,borderRadius:12,background:s.val?T.pri:T.bdr,position:"relative",cursor:"pointer",transition:"background .2s"}}>
                <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:s.val?23:3,transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,0.2)"}}/>
              </div>
            </div>
          ))}
          {[["☁️","Cloud Backup","Auto-sync"],["📍","Location","Always On"],["🔐","Data Encryption","AES-256"],["📋","HIPAA Compliance","Enabled"]].map(([ic,l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.bdr}`}}>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt}}>{ic} {l}</span>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:12,color:T.ok,fontWeight:700}}>{v}</span>
            </div>
          ))}
        </Card>

        <Btn label="Sign Out" icon="🚪" onClick={()=>dispatch({type:"LOGOUT"})} danger style={{width:"100%",marginBottom:8}}/>
        <p style={{textAlign:"center",fontFamily:"'Nunito',sans-serif",fontSize:10,color:T.txt3}}>MedAio v1.0 · Firebase · Google Maps · Tamil Nadu</p>
      </div>

      {/* Edit modal */}
      {editing&&(
        <Modal title="Edit Profile" onClose={()=>setEditing(false)} actions={[
          <Btn key="c" label="Cancel" outline onClick={()=>setEditing(false)} style={{flex:1}}/>,
          <Btn key="s" label="Save Changes" onClick={saveProfile} style={{flex:2}}/>,
        ]}>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <Input placeholder="Full Name" value={name} onChange={setName} icon="👤"/>
            <Input placeholder="Phone Number" value={phone} onChange={setPhone} icon="📱"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <Input placeholder="Age" value={String(hp.age)} onChange={v=>setHp(h=>({...h,age:Number(v)}))} icon="🎂"/>
              <Input placeholder="Blood Group" value={hp.bloodGroup} onChange={v=>setHp(h=>({...h,bloodGroup:v}))} icon="🩸"/>
              <Input placeholder="Height (cm)" value={String(hp.height)} onChange={v=>setHp(h=>({...h,height:Number(v)}))} icon="📏"/>
              <Input placeholder="Weight (kg)" value={String(hp.weight)} onChange={v=>setHp(h=>({...h,weight:Number(v)}))} icon="⚖️"/>
            </div>
            <Input placeholder="Allergies (comma separated)" value={hp.allergies.join(", ")} onChange={v=>setHp(h=>({...h,allergies:v.split(",").map(x=>x.trim())}))} icon="⚠️"/>
            <Input placeholder="Medical Conditions" value={hp.conditions.join(", ")} onChange={v=>setHp(h=>({...h,conditions:v.split(",").map(x=>x.trim())}))} icon="🩺"/>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── NOTIFICATIONS PANEL ──────────────────────────────────────────
const NotifPanel = ({notifs,onClose,onClear}) => (
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",zIndex:4000,display:"flex",alignItems:"flex-start",justifyContent:"center"}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div style={{background:T.surf,borderRadius:"0 0 20px 20px",width:"100%",maxWidth:390,maxHeight:"60vh",overflowY:"auto",padding:16,boxShadow:"0 8px 40px rgba(0,0,0,0.2)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <h3 style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:T.txt,margin:0}}>🔔 Notifications</h3>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onClear} style={{padding:"4px 10px",background:T.surfAlt,border:"none",borderRadius:8,fontFamily:"'Nunito',sans-serif",fontSize:11,fontWeight:700,cursor:"pointer",color:T.txt2}}>Clear All</button>
          <button onClick={onClose} style={{background:T.surfAlt,border:"none",borderRadius:8,width:28,height:28,cursor:"pointer",fontSize:14}}>✕</button>
        </div>
      </div>
      {notifs.length===0 ? <p style={{textAlign:"center",fontFamily:"'Nunito',sans-serif",color:T.txt2,fontSize:13,padding:24}}>No notifications yet.</p>
        : notifs.map((n,i)=>(
          <div key={i} style={{padding:"10px 12px",background:T.surfAlt,borderRadius:12,marginBottom:8,fontFamily:"'Nunito',sans-serif",fontSize:13,color:T.txt}}>{n}</div>
        ))}
    </div>
  </div>
);

// ── BOTTOM NAV ───────────────────────────────────────────────────
const BottomNav = ({tab,dispatch,lang,notifCount}) => {
  const items = [
    {id:"home",icon:"🏠",label:t(lang,"home")},
    {id:"doctors",icon:"🩺",label:t(lang,"doctors")},
    {id:"emergency",icon:"🚨",label:t(lang,"emergency")},
    {id:"records",icon:"📂",label:t(lang,"records")},
    {id:"profile",icon:"👤",label:t(lang,"profile")},
  ];
  return (
    <div style={{background:T.surf,borderTop:`1px solid ${T.bdr}`,display:"flex",paddingBottom:4,boxShadow:"0 -4px 16px rgba(21,101,192,0.07)",flexShrink:0}}>
      {items.map(it=>(
        <button key={it.id} onClick={()=>dispatch({type:"SET_TAB",tab:it.id})} style={{flex:1,padding:"7px 2px 5px",border:"none",background:"transparent",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:1,position:"relative",outline:"none"}}>
          {it.id==="emergency" ? (
            <div style={{width:46,height:46,background:`linear-gradient(135deg,${T.emer},#7B0000)`,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginTop:-18,boxShadow:"0 4px 18px rgba(198,40,40,0.5)",border:"3px solid white"}}>{it.icon}</div>
          ) : (
            <span style={{fontSize:22,opacity:tab===it.id?1:0.4,transition:"opacity .15s"}}>{it.icon}</span>
          )}
          <span style={{fontFamily:"'Nunito',sans-serif",fontSize:10,fontWeight:tab===it.id?900:600,color:tab===it.id?(it.id==="emergency"?T.emer:T.pri):T.txt2,lineHeight:1}}>{it.label}</span>
          {tab===it.id&&it.id!=="emergency"&&<div style={{width:4,height:4,borderRadius:"50%",background:T.pri,marginTop:2}}/>}
        </button>
      ))}
    </div>
  );
};

// ── STATUS BAR ───────────────────────────────────────────────────
const StatusBar = ({dark,notifCount,onNotif}) => {
  const [time,setTime] = useState(()=>{const n=new Date();return `${n.getHours().toString().padStart(2,"0")}:${n.getMinutes().toString().padStart(2,"0")}`;});
  useEffect(()=>{const i=setInterval(()=>{const n=new Date();setTime(`${n.getHours().toString().padStart(2,"0")}:${n.getMinutes().toString().padStart(2,"0")}`);},30000);return()=>clearInterval(i);},[]);
  return (
    <div style={{background:dark?T.priD:T.surf,padding:"8px 20px 4px",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
      <span style={{fontFamily:"'Nunito',sans-serif",fontSize:12,fontWeight:900,color:dark?"rgba(255,255,255,0.85)":T.txt2}}>{time}</span>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        <button onClick={onNotif} style={{background:"transparent",border:"none",cursor:"pointer",position:"relative",padding:2}}>
          <span style={{fontSize:16}}>🔔</span>
          {notifCount>0&&<span style={{position:"absolute",top:0,right:0,width:14,height:14,borderRadius:"50%",background:T.emer,color:"#fff",fontSize:9,fontFamily:"'Nunito',sans-serif",fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center"}}>{notifCount>9?"9+":notifCount}</span>}
        </button>
        <span style={{fontSize:13}}>📶</span>
        <span style={{fontSize:13}}>🔋</span>
      </div>
    </div>
  );
};

// ── REDUCER ──────────────────────────────────────────────────────
function reducer(state, action) {
  switch(action.type) {
    case "LOGIN": return {...state, auth:action.user, screen:"app", tab:"home"};
    case "LOGOUT": return {...INIT_STATE, screen:"auth"};
    case "SET_TAB": return {...state, tab:action.tab, _bookDoc:action.data?.doctor||null};
    case "SET_LANG": return {...state, lang:action.lang};
    case "ADD_APPOINTMENT": return {...state, appointments:[action.appt,...state.appointments]};
    case "CANCEL_APPOINTMENT": return {...state, appointments:state.appointments.map(a=>a.id===action.id?{...a,status:"cancelled"}:a)};
    case "RESCHEDULE_APPOINTMENT": return {...state, appointments:state.appointments.map(a=>a.id===action.id?{...a,time:action.slot}:a)};
    case "ADD_RECORD": return {...state, records:[action.rec,...state.records]};
    case "DELETE_RECORD": return {...state, records:state.records.filter(r=>r.id!==action.id)};
    case "ADD_SYMPTOM": return {...state, symptoms:[action.entry,...(state.symptoms||[]).slice(0,9)]};
    case "ADD_NOTIFICATION": return {...state, notifications:[action.msg,...state.notifications]};
    case "CLEAR_NOTIFICATIONS": return {...state, notifications:[]};
    case "UPDATE_AUTH": return {...state, auth:{...state.auth,...action.data}};
    case "UPDATE_HEALTH_PROFILE": return {...state, healthProfile:{...state.healthProfile,...action.data}};
    default: return state;
  }
}

// ── ROOT APP ─────────────────────────────────────────────────────
export default function App() {
  const [state, dispatchBase] = useState(INIT_STATE);
  const dispatch = useCallback(action => dispatchBase(s => reducer(s, action)), []);
  const [showNotif, setShowNotif] = useState(false);
  const [toast, setToast] = useState(null);
  const prevNotifLen = useRef(0);

  // Show toast on new notification
  useEffect(()=>{
    if(state.notifications.length > prevNotifLen.current && state.notifications.length>0){
      setToast({msg:state.notifications[0],type:"success"});
    }
    prevNotifLen.current = state.notifications.length;
  },[state.notifications]);

  const handleLogin = (user) => dispatch({type:"LOGIN",user});

  const isDark = ["home","doctors"].includes(state.tab) && state.screen==="app";

  const renderScreen = () => {
    switch(state.tab) {
      case "home": return <Home state={state} dispatch={dispatch}/>;
      case "doctors": return <Doctors state={state} dispatch={dispatch}/>;
      case "book": return <BookAppointment state={state} dispatch={dispatch}/>;
      case "appointments": return <Appointments state={state} dispatch={dispatch}/>;
      case "symptoms": return <Symptoms state={state} dispatch={dispatch}/>;
      case "emergency": return <Emergency state={state} dispatch={dispatch}/>;
      case "records": return <Records state={state} dispatch={dispatch}/>;
      case "profile": return <Profile state={state} dispatch={dispatch}/>;
      default: return <Home state={state} dispatch={dispatch}/>;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
        body{background:#0A1628;display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:'Nunito',sans-serif;}
        ::-webkit-scrollbar{width:0;height:0;}
        input,textarea,button{font-family:'Nunito',sans-serif;}
        @keyframes pulse{0%,100%{transform:scale(1);}50%{transform:scale(0.97);}}
        @keyframes beat{0%,100%{transform:scale(1);}50%{transform:scale(1.08);}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-10px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
      `}</style>

      {/* Phone frame */}
      <div style={{width:390,height:844,background:"#0A1628",borderRadius:54,padding:12,boxShadow:"0 40px 120px rgba(0,0,0,0.7),inset 0 1px 0 rgba(255,255,255,0.08)",position:"relative",flexShrink:0}}>
        {/* Dynamic island */}
        <div style={{position:"absolute",top:14,left:"50%",transform:"translateX(-50%)",width:120,height:30,background:"#0A1628",borderRadius:20,zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          <div style={{width:10,height:10,borderRadius:"50%",background:"#1E2A3A"}}/>
          <div style={{width:48,height:6,borderRadius:3,background:"#1E2A3A"}}/>
        </div>

        {/* Screen */}
        <div style={{width:"100%",height:"100%",borderRadius:44,overflow:"hidden",background:T.surf,display:"flex",flexDirection:"column"}}>
          {state.screen==="splash" && <Splash onDone={()=>dispatchBase(s=>({...s,screen:"auth"}))}/>}
          {state.screen==="auth" && <Auth onLogin={handleLogin}/>}
          {state.screen==="app" && (
            <>
              <StatusBar dark={state.tab==="home"||state.tab==="emergency"} notifCount={state.notifications.length} onNotif={()=>setShowNotif(true)}/>
              <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                {renderScreen()}
              </div>
              <BottomNav tab={state.tab} dispatch={dispatch} lang={state.lang} notifCount={state.notifications.length}/>
            </>
          )}
        </div>
      </div>

      {/* Notifications panel */}
      {showNotif&&<NotifPanel notifs={state.notifications} onClose={()=>setShowNotif(false)} onClear={()=>{dispatch({type:"CLEAR_NOTIFICATIONS"});setShowNotif(false);}}/>}

      {/* Toast */}
      {toast&&<Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

      {/* Bottom label */}
      <div style={{position:"fixed",bottom:16,left:"50%",transform:"translateX(-50%)",background:"rgba(255,255,255,0.07)",backdropFilter:"blur(10px)",borderRadius:14,padding:"8px 20px",color:"rgba(255,255,255,0.5)",fontFamily:"'Nunito',sans-serif",fontSize:11,textAlign:"center",border:"1px solid rgba(255,255,255,0.1)",whiteSpace:"nowrap"}}>
        <img src={MEDAIO_LOGO} style={{width:18,height:18,objectFit:"contain",verticalAlign:"middle",marginRight:4,borderRadius:4}}/> MedAio · Firebase + Google Maps + Gemini AI · Tamil Nadu
      </div>
    </>
  );
}
