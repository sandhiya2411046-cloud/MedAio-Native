import React, { useState, useEffect, useRef, useCallback, useReducer } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Modal,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { 
  FadeInUp, 
  FadeInDown, 
  BounceIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence
} from 'react-native-reanimated';
import Svg, { Path, Circle } from 'react-native-svg';

// ── Theme ────────────────────────────────────────────────────────
export const T = {
  pri: "#1565C0", priL: "#1976D2", priD: "#0D47A1", priXL: "#E3F2FD",
  acc: "#00ACC1", accL: "#26C6DA", accD: "#00838F",
  emer: "#C62828", emerL: "#EF5350",
  ok: "#2E7D32", okL: "#43A047",
  warn: "#E65100", warnL: "#FF6D00",
  bg: "#F0F4FF", surf: "#FFFFFF", surfAlt: "#EEF2FB",
  txt: "#0D1B2A", txt2: "#546E7A", txt3: "#90A4AE",
  bdr: "#D0DCEE",
};

// ── Initial App State ────────────────────────────────────────────
export const INIT_STATE = {
  auth: null, // {uid, name, email, phone, role, avatar}
  screen: "splash", // splash|auth|app
  tab: "home",
  lang: "en",
  notifications: [],
  appointments: [
    {id:"a1",doctorId:2,doctor:"Dr. Rajesh Murugan",spec:"Neurologist",date:"2026-03-20",time:"10:30",status:"upcoming",type:"video",fee:900,notes:"",meetLink:"https://meet.google.com/xyz-abc-123",reminder:true},
    {id:"a2",doctorId:3,doctor:"Dr. Lakshmi Sundaram",spec:"Pediatrician",date:"2026-02-15",time:"09:30",status:"completed",type:"in-person",fee:600,notes:"Regular checkup. All vitals normal.",meetLink:""},
    {id:"a3",doctorId:1,doctor:"Dr. Priya Venkatesh",spec:"Cardiologist",date:"2026-01-10",time:"11:00",status:"completed",type:"video",fee:800,notes:"ECG reviewed. BP slightly elevated.",meetLink:""},
  ],
  records: [
    {id:"r1",type:"Prescription",name:"Amlodipine 5mg – Dr. Priya",date:"2026-01-10",size:"245 KB",format:"PDF",icon:"💊",extracted:"Patient: Arun Kumar | Drug: Amlodipine 5mg"},
    {id:"r2",type:"Lab Report",name:"Complete Blood Count",date:"2026-02-01",size:"1.2 MB",format:"PDF",icon:"🧪",extracted:"Hemoglobin: 13.8 g/dL | WBC: 7,200/µL"},
  ],
  symptoms: [],
  healthProfile: {bloodGroup:"O+",age:32,gender:"Male",height:175,weight:72,allergies:["Penicillin"],conditions:["Hypertension"],emergencyContact:{name:"Priya Kumar",relation:"Wife",phone:"+91 98765 11111"}},
  vitals: [{date:"2026-03-01",bp:"128/82",hr:74,spo2:98,temp:98.4},{date:"2026-02-15",bp:"132/85",hr:78,spo2:97,temp:98.6}],
};

// ── Shared Utils ──────────────────────────────────────────────────
export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toISOString().split("T")[0];
export const fmt = (d: string | number | Date) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// Placeholder for Logo
const MEDAIO_LOGO = "https://cdn-icons-png.flaticon.com/512/822/822143.png"; 

// ── Reducer ──────────────────────────────────────────────────────
export function reducer(state: any, action: any) {
  switch(action.type) {
    case "LOGIN": return {...state, auth:action.user, screen:"app", tab:"home"};
    case "LOGOUT": return {...INIT_STATE, screen:"auth"};
    case "SET_TAB": return {...state, tab:action.tab, _bookDoc:action.data?.doctor||null};
    case "SET_LANG": return {...state, lang:action.lang};
    case "ADD_APPOINTMENT": return {...state, appointments:[action.appt,...state.appointments]};
    case "CANCEL_APPOINTMENT": return {...state, appointments:state.appointments.map((a: any)=>a.id===action.id?{...a,status:"cancelled"}:a)};
    case "RESCHEDULE_APPOINTMENT": return {...state, appointments:state.appointments.map((a: any)=>a.id===action.id?{...a,time:action.slot}:a)};
    case "ADD_RECORD": return {...state, records:[action.rec,...state.records]};
    case "DELETE_RECORD": return {...state, records:state.records.filter((r: any)=>r.id!==action.id)};
    case "ADD_SYMPTOM": return {...state, symptoms:[action.entry,...(state.symptoms||[]).slice(0,9)]};
    case "ADD_NOTIFICATION": return {...state, notifications:[action.msg,...state.notifications]};
    case "CLEAR_NOTIFICATIONS": return {...state, notifications:[]};
    case "UPDATE_AUTH": return {...state, auth:{...state.auth,...action.data}};
    case "UPDATE_HEALTH_PROFILE": return {...state, healthProfile:{...state.healthProfile,...action.data}};
    case "HIDE_SPLASH": return {...state, screen: state.auth ? "app" : "auth"};
    default: return state;
  }
}

// ── Micro Components ─────────────────────────────────────────────
const Av = ({ s = "AK", sz = 44, c = T.pri, style }: { s?: string, sz?: number, c?: string, style?: any }) => (
  <View style={[{
    width: sz, height: sz, borderRadius: sz / 2,
    backgroundColor: c, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  }, style]}>
    <Text style={{ color: '#fff', fontWeight: '900', fontSize: sz * 0.33 }}>{s}</Text>
  </View>
);

const Card = ({ children, style, onPress }: { children: any, style?: any, onPress?: () => void }) => {
  const Comp = onPress ? TouchableOpacity : View;
  return (
    <Comp onPress={onPress} activeOpacity={0.8} style={[ss.card, style]}>
      {children}
    </Comp>
  );
};

const Btn = ({ label, icon, onPress, danger, outline, small, style, disabled }: { label: string, icon?: string, onPress?: () => void, danger?: boolean, outline?: boolean, small?: boolean, style?: any, disabled?: boolean }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.7}
    style={[
      ss.btn,
      danger && { backgroundColor: T.emer },
      outline && { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: T.pri },
      small && { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10 },
      disabled && { backgroundColor: '#CFD8DC' },
      style
    ]}
  >
    {icon && <Text style={{ marginRight: 6, fontSize: small ? 14 : 18 }}>{icon}</Text>}
    <Text style={[ss.btnText, outline && { color: T.pri }, small && { fontSize: 12 }, disabled && { color: '#888' }]}>{label}</Text>
  </TouchableOpacity>
);

const Chip = ({ label, c = T.pri, active, style }: { label: string, c?: string, active?: boolean, style?: any }) => (
  <View style={[ss.chip, { backgroundColor: active ? c : c + "18", borderColor: active ? c : c + "30" }, style]}>
    <Text style={[ss.chipText, { color: active ? "#fff" : c }]}>{label}</Text>
  </View>
);

const Input = ({ placeholder, value, onChange, type = "default", icon, multiline, numberOfLines, style }: { placeholder: string, value: string, onChange: (t: string) => void, type?: any, icon?: string, multiline?: boolean, numberOfLines?: number, style?: any }) => (
  <View style={ss.inputContainer}>
    {icon && <Text style={ss.inputIcon}>{icon}</Text>}
    <TextInput
      placeholder={placeholder}
      value={value}
      onChangeText={onChange}
      keyboardType={type}
      multiline={multiline}
      numberOfLines={numberOfLines}
      style={[ss.input, icon && { paddingLeft: 40 }, style]}
      placeholderTextColor={T.txt3}
    />
  </View>
);

// ── SPLASH ───────────────────────────────────────────────────────
const Splash = ({ onDone }: { onDone: () => void }) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(100, { duration: 2000 }, () => {
      onDone();
    });
  }, []);
  const animatedFill = useAnimatedStyle(() => ({ width: `${progress.value}%` }));
  return (
    <LinearGradient colors={[T.priD, T.pri, T.acc]} style={ss.splash}>
      <Animated.View entering={BounceIn.delay(200)} style={ss.logoContainer}>
        <Image source={{ uri: MEDAIO_LOGO }} style={ss.logo} />
      </Animated.View>
      <Text style={ss.splashTitle}>MedAio</Text>
      <Text style={ss.splashSub}>AI Healthcare · Tamil Nadu</Text>
      <View style={ss.progressBg}><Animated.View style={[ss.progressFill, animatedFill]} /></View>
      <Text style={ss.splashLoading}>Securing your health data…</Text>
    </LinearGradient>
  );
};

// ── AUTH ─────────────────────────────────────────────────────────
const Auth = ({ onLogin }: { onLogin: (u: any) => void }) => {
  const [mode, setMode] = useState("login");
  const [authType, setAuthType] = useState("email");
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  const [phone, setPhone] = useState(""); const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const doAuth = async () => {
    setLoading(true); await sleep(1000);
    onLogin({uid: uid(), name: "Arun Kumar", email: email || "arun@example.com", phone: phone || "9876543210", role, avatar: "AK"});
    setLoading(false);
  };

  return (
    <LinearGradient colors={[T.priD, T.pri, T.acc]} style={ss.auth}>
      <View style={ss.authHeader}>
        <View style={ss.logoSmall}><Image source={{ uri: MEDAIO_LOGO }} style={ss.logo} /></View>
        <Text style={ss.authTitle}>MedAio</Text>
      </View>
      <View style={ss.authCard}>
        <View style={ss.roleTabs}>
          {["patient", "doctor", "admin"].map(r => (
            <TouchableOpacity key={r} onPress={() => setRole(r)} style={[ss.roleTab, role === r && { backgroundColor: T.pri }]}>
              <Text style={[ss.roleText, role === r && { color: '#fff' }]}>{r.charAt(0).toUpperCase() + r.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          {authType === "email" ? (
            <>
              <Input placeholder="Email" value={email} onChange={setEmail} icon="📧" type="email-address" />
              <Input placeholder="Password" value={pass} onChange={setPass} icon="🔒" />
            </>
          ) : (
            <Input placeholder="Phone Number" value={phone} onChange={setPhone} icon="📱" type="phone-pad" />
          )}
          <Btn label={loading ? "Please wait..." : "Continue"} onPress={doAuth} disabled={loading} style={{ marginTop: 20 }} />
          <TouchableOpacity onPress={() => setAuthType(authType === "email" ? "phone" : "email")}>
            <Text style={ss.toggleAuth}>Use {authType === "email" ? "Phone OTP" : "Email Login"}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </LinearGradient>
  );
};

// ── BOTTOM NAV ───────────────────────────────────────────────────
const BottomNav = ({ tab, onSelect }: { tab: string, onSelect: (t: string) => void }) => {
  const items = [
    { id: "home", ic: "🏠", l: "Home" },
    { id: "doctors", ic: "🩺", l: "Doctors" },
    { id: "emergency", ic: "🚨", l: "Emergency" },
    { id: "records", ic: "📂", l: "Records" },
    { id: "profile", ic: "👤", l: "Profile" }
  ];
  return (
    <View style={ss.nav}>
      {items.map(it => (
        <TouchableOpacity key={it.id} onPress={() => onSelect(it.id)} style={ss.navItem}>
          <Text style={[ss.navIcon, tab === it.id && { color: T.pri }]}>{it.ic}</Text>
          <Text style={[ss.navLabel, tab === it.id && { color: T.pri, fontWeight: '900' }]}>{it.l}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ── STYLES ───────────────────────────────────────────────────────
const ss = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoContainer: { width: 100, height: 100, backgroundColor: '#fff', borderRadius: 24, padding: 10, justifyContent: 'center', alignItems: 'center' },
  logo: { width: '100%', height: '100%' },
  splashTitle: { color: '#fff', fontSize: 32, fontWeight: '900', marginTop: 16 },
  splashSub: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 },
  progressBg: { width: 200, height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, marginTop: 40, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#fff' },
  splashLoading: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 10 },
  auth: { flex: 1 },
  authHeader: { padding: 40, alignItems: 'center' },
  logoSmall: { width: 60, height: 60, backgroundColor: '#fff', borderRadius: 16, padding: 8 },
  authTitle: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 10 },
  authCard: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24 },
  roleTabs: { flexDirection: 'row', backgroundColor: '#F0F4FF', borderRadius: 12, padding: 4, marginBottom: 20 },
  roleTab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  roleText: { fontSize: 13, fontWeight: '800', color: '#546E7A' },
  inputContainer: { position: 'relative', marginBottom: 12 },
  inputIcon: { position: 'absolute', left: 12, top: 12, fontSize: 18, zIndex: 1 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D0DCEE', borderRadius: 12, padding: 12, paddingLeft: 12, fontSize: 14, color: '#0D1B2A' },
  btn: { backgroundColor: T.pri, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  toggleAuth: { textAlign: 'center', marginTop: 16, color: T.pri, fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  chip: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 11, fontWeight: '700' },
  nav: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#D0DCEE', paddingBottom: Platform.OS === 'ios' ? 20 : 10, paddingTop: 10 },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { fontSize: 22, color: '#90A4AE' },
  navLabel: { fontSize: 10, color: '#546E7A', marginTop: 2 },
  container: { flex: 1, backgroundColor: T.bg },
  header: { padding: 20, paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerGreet: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  headerName: { color: '#fff', fontSize: 22, fontWeight: '900' },
  headerLoc: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  statsRow: { flexDirection: 'row', marginTop: 20, gap: 10 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 10, alignItems: 'center' },
  statIcon: { fontSize: 18 },
  statVal: { color: '#fff', fontWeight: '900', fontSize: 16 },
  statLab: { color: 'rgba(255,255,255,0.7)', fontSize: 10 },
  content: { padding: 16, marginTop: -20 },
  emerBtn: { backgroundColor: T.emer, padding: 14, borderRadius: 16, alignItems: 'center', elevation: 5, shadowColor: T.emer, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, marginBottom: 20 },
  emerBtnText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  secTitle: { fontSize: 16, fontWeight: '900', color: T.txt, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  gridItem: { width: '48%', backgroundColor: '#fff', borderRadius: 16, padding: 14, elevation: 2 },
  gridIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  gridIcon: { fontSize: 22 },
  gridLabel: { fontWeight: '800', fontSize: 13, color: T.txt },
  searchBar: { padding: 16, backgroundColor: '#fff' },
  slotBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1.5, borderColor: T.bdr, backgroundColor: '#fff' },
  slotText: { fontWeight: '700', color: T.txt }
});

// ── HOME SCREEN ──────────────────────────────────────────────────
const Home = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const { auth, appointments } = state;
  const upcoming = appointments.find((a: any) => a.status === "upcoming");

  return (
    <ScrollView style={ss.container} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={[T.priD, T.pri]} style={ss.header}>
        <View style={ss.headerTop}>
          <View>
            <Text style={ss.headerGreet}>Good Morning 👋</Text>
            <Text style={ss.headerName}>{auth.name}</Text>
            <Text style={ss.headerLoc}>📍 Coimbatore, Tamil Nadu</Text>
          </View>
          <Av s={auth.avatar} sz={50} style={{ borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' }} />
        </View>
        <View style={ss.statsRow}>
          {[[upcoming ? "1" : "0", "📅", "Upcoming"], [state.records.length, "📋", "Records"], ["98%", "❤️", "Health"]].map(([v, ic, l]) => (
            <View key={l} style={ss.statBox}>
              <Text style={ss.statIcon}>{ic}</Text>
              <Text style={ss.statVal}>{v}</Text>
              <Text style={ss.statLab}>{l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={ss.content}>
        <TouchableOpacity 
          onPress={() => dispatch({ type: "SET_TAB", tab: "emergency" })}
          style={ss.emerBtn}
        >
          <Text style={ss.emerBtnText}>🚨 EMERGENCY – Tap for Help</Text>
        </TouchableOpacity>

        <Text style={ss.secTitle}>Quick Actions</Text>
        <View style={ss.grid}>
          {[
            { id: "doctors", ic: "🔍", l: "Find Doctor", c: T.pri },
            { id: "book", ic: "📅", l: "Book Appt", c: T.acc },
            { id: "symptoms", ic: "🤖", l: "AI Check", c: "#7B1FA2" },
            { id: "records", ic: "📂", l: "Records", c: T.ok }
          ].map(it => (
            <TouchableOpacity key={it.id} onPress={() => dispatch({ type: "SET_TAB", tab: it.id })} style={ss.gridItem}>
              <View style={[ss.gridIconBg, { backgroundColor: it.c + "18" }]}><Text style={ss.gridIcon}>{it.ic}</Text></View>
              <Text style={ss.gridLabel}>{it.l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={ss.secTitle}>Upcoming Appointment</Text>
        {upcoming ? (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Av s="DR" sz={44} c={T.acc} />
              <View style={{ marginLeft: 12 }}>
                <Text style={{ fontWeight: '900', color: T.txt }}>{upcoming.doctor}</Text>
                <Text style={{ fontSize: 12, color: T.txt2 }}>{upcoming.spec}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Chip label={fmt(upcoming.date)} style={{ marginRight: 8 }} />
              <Chip label={upcoming.time} />
            </View>
          </Card>
        ) : (
          <Card style={{ alignItems: 'center', padding: 20 }}>
            <Text style={{ fontSize: 32 }}>📅</Text>
            <Text style={{ color: T.txt2, marginVertical: 8 }}>No upcoming appointments</Text>
            <Btn label="Book Now" small onPress={() => dispatch({ type: "SET_TAB", tab: "book" })} />
          </Card>
        )}
      </View>
    </ScrollView>
  );
};

// ── DOCTORS SCREEN ───────────────────────────────────────────────
const Doctors = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const [q, setQ] = useState("");
  const list = [
    {id:1, name:"Dr. Priya Venkatesh", spec:"Cardiologist", hosp:"Apollo Hospitals", fee:800, rat:4.8, dist:2.1},
    {id:2, name:"Dr. Rajesh Murugan", spec:"Neurologist", hosp:"MIOT International", fee:900, rat:4.7, dist:3.4},
    {id:3, name:"Dr. Lakshmi Sundaram", spec:"Pediatrician", hosp:"Kauvery Hospital", fee:600, rat:4.9, dist:1.8},
  ];

  return (
    <View style={ss.container}>
      <View style={ss.searchBar}>
        <Input placeholder="Search doctors, hospitals..." value={q} onChange={setQ} icon="🔍" />
      </View>
      <FlatList
        data={list}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <Card onPress={() => dispatch({ type: "SET_TAB", tab: "book", data: { doctor: item } })}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Av s={item.name.split(" ")[1][0]} sz={50} c={T.pri} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: T.txt }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: T.txt2 }}>{item.spec} · {item.hosp}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <Text style={{ color: '#FFB300', fontSize: 12 }}>★ {item.rat}</Text>
                  <Text style={{ color: T.acc, fontSize: 11, marginLeft: 8 }}>📍 {item.dist} km</Text>
                </View>
                <Text style={{ color: T.pri, fontWeight: '900', marginTop: 4 }}>₹{item.fee}</Text>
              </View>
              <Btn label="Book" small onPress={() => dispatch({ type: "SET_TAB", tab: "book", data: { doctor: item } })} />
            </View>
          </Card>
        )}
      />
    </View>
  );
};

// ── BOOK APPOINTMENT ─────────────────────────────────────────────
const BookAppointment = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const doc = state._bookDoc || { name: "Select Doctor", spec: "General", fee: 500 };
  const [date, setDate] = useState(today());
  const [slot, setSlot] = useState("");
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    setLoading(true); await sleep(1500);
    dispatch({ type: "ADD_APPOINTMENT", appt: { id: uid(), doctor: doc.name, spec: doc.spec, date, time: slot, status: "upcoming", fee: doc.fee } });
    dispatch({ type: "ADD_NOTIFICATION", msg: `✅ Booked with ${doc.name}` });
    dispatch({ type: "SET_TAB", tab: "appointments" });
    setLoading(false);
  };

  return (
    <ScrollView style={ss.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={ss.secTitle}>Confirm Booking</Text>
      <Card>
        <Text style={{ fontWeight: '900', fontSize: 16 }}>{doc.name}</Text>
        <Text style={{ color: T.txt2 }}>{doc.spec}</Text>
        <Text style={{ color: T.pri, fontWeight: '900', marginTop: 8 }}>Fee: ₹{doc.fee}</Text>
      </Card>
      
      <Text style={ss.secTitle}>Select Time</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {["09:00", "10:30", "14:00", "16:00"].map(s => (
          <TouchableOpacity key={s} onPress={() => setSlot(s)} style={[ss.slotBtn, slot === s && { backgroundColor: T.pri }]}>
            <Text style={[ss.slotText, slot === s && { color: '#fff' }]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Btn label={loading ? "Processing..." : "Confirm & Pay"} onPress={confirm} disabled={!slot || loading} />
    </ScrollView>
  );
};

// ── APPOINTMENTS SCREEN ──────────────────────────────────────────
const Appointments = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const list = state.appointments;
  return (
    <View style={ss.container}>
      <FlatList
        data={list}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ fontWeight: '900', color: T.txt }}>{item.doctor}</Text>
                <Text style={{ fontSize: 12, color: T.txt2 }}>{item.spec}</Text>
              </View>
              <Chip label={item.status.toUpperCase()} active={item.status === "upcoming"} />
            </View>
            <View style={{ flexDirection: 'row', marginTop: 12, gap: 8 }}>
              <Text style={{ fontSize: 13, color: T.txt2 }}>📅 {fmt(item.date)}</Text>
              <Text style={{ fontSize: 13, color: T.txt2 }}>⏰ {item.time}</Text>
            </View>
            {item.status === "upcoming" && (
              <Btn label="Join Consultation" small style={{ marginTop: 12 }} onPress={() => {}} />
            )}
          </Card>
        )}
      />
    </View>
  );
};

// ── SYMPTOMS SCREEN ──────────────────────────────────────────────
const Symptoms = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<any>(null);

  const analyze = async () => {
    setLoading(true); await sleep(2000);
    setRes({ disease: "Viral Fever", risk: "medium", advice: "Rest and hydrate. Consult if fever persists." });
    setLoading(false);
  };

  return (
    <ScrollView style={ss.container} contentContainerStyle={{ padding: 16 }}>
      <Card>
        <Text style={ss.secTitle}>AI Symptom Checker</Text>
        <Input placeholder="Describe how you feel..." value={input} onChange={setInput} multiline numberOfLines={4} style={{ height: 100, textAlignVertical: 'top' }} />
        <Btn label={loading ? "Analyzing..." : "Analyze Symptoms"} onPress={analyze} disabled={loading || !input} style={{ marginTop: 16 }} />
      </Card>
      {res && (
        <Animated.View entering={FadeInUp} style={{ marginTop: 16 }}>
          <Card style={{ borderLeftWidth: 4, borderLeftColor: res.risk === "high" ? T.emer : T.warn }}>
            <Text style={{ fontWeight: '900', color: T.txt }}>Likely: {res.disease}</Text>
            <Text style={{ marginTop: 8, color: T.txt2 }}>{res.advice}</Text>
          </Card>
        </Animated.View>
      )}
    </ScrollView>
  );
};

// ── EMERGENCY SCREEN ─────────────────────────────────────────────
const Emergency = () => (
  <View style={[ss.container, { padding: 24, alignItems: 'center', justifyContent: 'center' }]}>
    <LinearGradient colors={[T.emerL, T.emer]} style={{ width: 180, height: 180, borderRadius: 90, alignItems: 'center', justifyContent: 'center', elevation: 10 }}>
      <Text style={{ fontSize: 60 }}>🆘</Text>
    </LinearGradient>
    <Text style={[ss.secTitle, { marginTop: 30, fontSize: 24 }]}>Emergency SOS</Text>
    <Text style={{ textAlign: 'center', color: T.txt2, marginBottom: 40 }}>Tap the button above to broadcast your location to nearby hospitals and your emergency contacts.</Text>
    <View style={{ width: '100%', gap: 12 }}>
      <Btn label="Call Ambulance (108)" danger icon="📞" />
      <Btn label="Call Hospital Directly" outline icon="🏥" />
    </View>
  </View>
);

// ── RECORDS SCREEN ───────────────────────────────────────────────
const Records = ({ state, dispatch }: { state: any, dispatch: any }) => (
  <View style={ss.container}>
    <View style={{ padding: 16, flexDirection: 'row', gap: 12 }}>
      <Btn label="Upload Record" outline small icon="📤" style={{ flex: 1 }} />
      <Btn label="Scan MRI/X-Ray" outline small icon="📷" style={{ flex: 1 }} />
    </View>
    <FlatList
      data={state.records}
      keyExtractor={item => item.id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 24 }}>{item.icon}</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontWeight: '900', color: T.txt }}>{item.name}</Text>
              <Text style={{ fontSize: 12, color: T.txt2 }}>{item.type} · {item.date} · {item.size}</Text>
            </View>
            <Text style={{ fontSize: 18, color: T.pri }}>⋯</Text>
          </View>
        </Card>
      )}
    />
  </View>
);

// ── PROFILE SCREEN ───────────────────────────────────────────────
const Profile = ({ state, dispatch }: { state: any, dispatch: any }) => {
  const { auth, healthProfile } = state;
  return (
    <ScrollView style={ss.container}>
      <View style={{ alignItems: 'center', padding: 30, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}>
        <Av s={auth.avatar} sz={100} />
        <Text style={{ fontSize: 22, fontWeight: '900', marginTop: 12 }}>{auth.name}</Text>
        <Text style={{ color: T.txt2 }}>{auth.email}</Text>
        <Chip label={auth.role.toUpperCase()} style={{ marginTop: 8 }} />
      </View>
      <View style={{ padding: 20 }}>
        <Text style={ss.secTitle}>Health Profile</Text>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View><Text style={{ color: T.txt2, fontSize: 12 }}>Blood Group</Text><Text style={{ fontWeight: '900' }}>{healthProfile.bloodGroup}</Text></View>
            <View><Text style={{ color: T.txt2, fontSize: 12 }}>Age</Text><Text style={{ fontWeight: '900' }}>{healthProfile.age} yrs</Text></View>
            <View><Text style={{ color: T.txt2, fontSize: 12 }}>Weight</Text><Text style={{ fontWeight: '900' }}>{healthProfile.weight} kg</Text></View>
          </View>
        </Card>
        <Btn label="Sign Out" outline danger style={{ marginTop: 40 }} onPress={() => dispatch({ type: "LOGOUT" })} />
      </View>
    </ScrollView>
  );
};

// ── MAIN APP ─────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, INIT_STATE);
  
  if (state.screen === "splash") return <Splash onDone={() => dispatch({ type: "HIDE_SPLASH" })} />;
  
  // Fake simple splash to auth transition
  useEffect(() => {
    if (state.screen === "splash") {
       // logic handled by onDone
    }
  }, [state.screen]);

  const onLogin = (user: any) => dispatch({ type: "LOGIN", user });

  if (!state.auth) return <Auth onLogin={onLogin} />;

  const renderContent = () => {
    switch (state.tab) {
      case "home": return <Home state={state} dispatch={dispatch} />;
      case "doctors": return <Doctors state={state} dispatch={dispatch} />;
      case "book": return <BookAppointment state={state} dispatch={dispatch} />;
      case "appointments": return <Appointments state={state} dispatch={dispatch} />;
      case "symptoms": return <Symptoms state={state} dispatch={dispatch} />;
      case "emergency": return <Emergency />;
      case "records": return <Records state={state} dispatch={dispatch} />;
      case "profile": return <Profile state={state} dispatch={dispatch} />;
      default: return <Home state={state} dispatch={dispatch} />;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={{ flex: 1 }}>
        <View style={{ height: 60, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderColor: T.bdr }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: T.pri }}>MedAio</Text>
        </View>
        {renderContent()}
      </View>
      <BottomNav tab={state.tab} onSelect={(t) => dispatch({ type: "SET_TAB", tab: t })} />
    </SafeAreaView>
  );
}
