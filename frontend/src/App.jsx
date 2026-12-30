import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, ClipboardList, HeartPulse, LayoutDashboard, Plus, Search, Stethoscope, Users, Wifi, WifiOff, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api').replace(/\/$/, '');
const initialPatients = [
  { id: 'DEMO-1001', fullName: 'Aarav Sharma', age: 34, gender: 'Male', phone: '+91 90000 10001', status: 'Active' },
  { id: 'DEMO-1002', fullName: 'Ananya Reddy', age: 28, gender: 'Female', phone: '+91 90000 10002', status: 'Active' },
  { id: 'DEMO-1003', fullName: 'Rohan Kumar', age: 51, gender: 'Male', phone: '+91 90000 10003', status: 'Follow-up' }
];

const nav = [
  ['Overview', LayoutDashboard], ['Patients', Users], ['Appointments', CalendarDays],
  ['Doctors', Stethoscope], ['Medical records', ClipboardList]
];

function App() {
  const [page, setPage] = useState('Overview');
  const [patients, setPatients] = useState(initialPatients);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [connected, setConnected] = useState(false);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ fullName: '', dateOfBirth: '', gender: 'Female', phone: '', email: '' });
  const [notice, setNotice] = useState('');

  async function request(path, options = {}) {
    const response = await fetch(API + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error((await response.text()) || `Request failed (${response.status})`);
    if (response.status === 204) return null;
    return response.json();
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [health, p, d, a, mr] = await Promise.all([
          request('/health'), request('/patients'), request('/doctors'), request('/appointments'), request('/medical-records')
        ]);
        if (!active) return;
        setConnected(health.status === 'UP');
        setPatients(Array.isArray(p) ? p : p.data || []);
        setDoctors(Array.isArray(d) ? d : d.data || []);
        setAppointments(Array.isArray(a) ? a : a.data || []);
        setRecords(Array.isArray(mr) ? mr : mr.data || []);
      } catch {
        if (active) setConnected(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const visiblePatients = useMemo(() => patients.filter(p =>
    [p.fullName, p.patientId, p.id, p.phone].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())
  ), [patients, search]);

  async function addPatient(event) {
    event.preventDefault();
    try {
      const created = await request('/patients', { method: 'POST', body: JSON.stringify(form) });
      setPatients(current => [created, ...current]);
      setShowAdd(false);
      setForm({ fullName: '', dateOfBirth: '', gender: 'Female', phone: '', email: '' });
      setNotice('Patient registered successfully.');
    } catch (error) {
      setNotice(`Could not save patient: ${error.message}. Check MuleSoft API connectivity.`);
    }
  }

  const stats = [
    { label: 'Total patients', value: patients.length.toString(), change: 'Patient directory', icon: Users, color: 'blue' },
    { label: 'Appointments', value: appointments.length.toString(), change: 'Scheduled visits', icon: CalendarDays, color: 'violet' },
    { label: 'Doctors', value: doctors.length.toString(), change: 'Care providers', icon: Stethoscope, color: 'teal' },
    { label: 'Clinical records', value: records.length.toString(), change: 'Patient records', icon: ClipboardList, color: 'orange' }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><HeartPulse size={22}/></span><span>careflow<small>HEALTHCARE PLATFORM</small></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={page === label ? 'nav-item active' : 'nav-item'} onClick={() => setPage(label)}><Icon size={18}/>{label}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><Activity size={17}/><span>Care starts with<br/><b>connected systems.</b></span></div><div className="profile"><div className="avatar">AD</div><div><b>Admin workspace</b><small>Healthcare operations</small></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">HEALTHCARE / WORKSPACE</span><h1>{page}</h1></div><div className="top-actions"><span className={connected ? 'connection online' : 'connection offline'}>{connected ? <Wifi size={15}/> : <WifiOff size={15}/>} {connected ? 'API connected' : 'Demo / API offline'}</span><div className="avatar">AD</div></div></header>
      <div className="content">
        {notice && <div className="notice">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
        {page === 'Overview' && <>
          <section className="welcome"><div><span className="eyebrow light">CARE OPERATIONS AT A GLANCE</span><h2>Good morning, Admin <span>✦</span></h2><p>Here’s what’s happening across your healthcare workspace.</p></div><div className="welcome-art"><HeartPulse size={88}/></div></section>
          <div className="section-heading"><div><h3>Overview</h3><p>A snapshot of your care operations</p></div><button className="primary" onClick={() => { setPage('Patients'); setShowAdd(true); }}><Plus size={16}/> Register patient</button></div>
          <div className="stats-grid">{stats.map(s => <article className="stat-card" key={s.label}><div className={`stat-icon ${s.color}`}><s.icon size={20}/></div><span>{s.label}</span><strong>{s.value}</strong><small>{s.change}</small></article>)}</div>
          <section className="panel"><div className="panel-head"><div><h3>Recent patients</h3><p>Latest patient directory entries</p></div><button className="text-button" onClick={() => setPage('Patients')}>View all patients →</button></div><PatientTable patients={patients.slice(0, 5)}/></section>
        </>}
        {page === 'Patients' && <section className="panel"><div className="panel-head"><div><h3>Patient directory</h3><p>Manage patient profiles and contact details</p></div><button className="primary" onClick={() => setShowAdd(true)}><Plus size={16}/> Register patient</button></div><div className="toolbar"><div className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients by name, ID or phone"/></div><span>{visiblePatients.length} records</span></div><PatientTable patients={visiblePatients}/></section>}
        {page === 'Appointments' && <section className="panel"><div className="panel-head"><div><h3>Appointments</h3><p>Upcoming and recent scheduled visits</p></div></div><DataTable rows={appointments} columns={['appointmentId','patientName','doctorName','appointmentDate','status']}/></section>}
        {page === 'Doctors' && <section className="panel"><div className="panel-head"><div><h3>Care providers</h3><p>Doctor directory and specialties</p></div></div><DataTable rows={doctors} columns={['doctorId','fullName','specialty','department','phone']}/></section>}
        {page === 'Medical records' && <section className="panel"><div className="panel-head"><div><h3>Clinical records</h3><p>Patient-linked diagnoses and clinical notes</p></div></div><DataTable rows={records} columns={['recordId','patientId','recordDate','diagnosis','providerName']}/><p className="helper">Clinical records are read-only in this initial delivery. Add role-based access and audit logging before using real patient information.</p></section>}
      </div>
    </main>
    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><form className="modal" onSubmit={addPatient} onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">PATIENT DIRECTORY</span><h2>Register a patient</h2></div><button type="button" className="icon-button" onClick={() => setShowAdd(false)}><X size={19}/></button></div><label>Full name<input required value={form.fullName} onChange={e => setForm({...form, fullName:e.target.value})}/></label><div className="form-row"><label>Date of birth<input required type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth:e.target.value})}/></label><label>Gender<select value={form.gender} onChange={e => setForm({...form, gender:e.target.value})}><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label></div><label>Phone<input required value={form.phone} onChange={e => setForm({...form, phone:e.target.value})}/></label><label>Email<input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label><button className="primary full" type="submit">Save patient</button></form></div>}
  </div>;
}

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const beforeBirthday = today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
}

function PatientTable({ patients }) {
  if (!patients.length) return <div className="empty">No patient records found.</div>;
  return <div className="table-wrap"><table><thead><tr><th>PATIENT</th><th>PATIENT ID</th><th>AGE / GENDER</th><th>CONTACT</th><th>STATUS</th></tr></thead><tbody>{patients.map((p, i) => <tr key={p.patientId || p.id || i}><td><div className="person"><span className="person-avatar">{(p.fullName || 'P').split(' ').map(x=>x[0]).slice(0,2).join('')}</span><b>{p.fullName}</b></div></td><td>{p.patientId || p.id || '—'}</td><td>{(p.age ?? calculateAge(p.dateOfBirth)) !== null && (p.age ?? calculateAge(p.dateOfBirth)) !== undefined ? `${p.age ?? calculateAge(p.dateOfBirth)} / ` : '— / '}{p.gender || '—'}</td><td>{p.phone || '—'}</td><td><span className="status">{p.status || 'Active'}</span></td></tr>)}</tbody></table></div>;
}
function DataTable({ rows, columns }) {
  if (!rows?.length) return <div className="empty">No records available yet.</div>;
  return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c}>{c.replace(/[A-Z]/g, x => ' '+x).toUpperCase()}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.id || r.appointmentId || r.doctorId || i}>{columns.map(c=><td key={c}>{r[c] ?? '—'}</td>)}</tr>)}</tbody></table></div>;
}
export default App;
