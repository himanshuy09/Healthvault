import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Activity, FileText, User, Upload, 
  Clock, Search, CheckCircle, XCircle, AlertTriangle, 
  LogOut, Plus, ChevronRight, Save, Camera,
  Stethoscope, FlaskConical, Pill, Sun, Moon, Sunrise, 
  BadgeCheck, Download, Share2, Users, FileBadge, QrCode, Scan, Edit2, Send, Eye
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  GoogleAuthProvider,   
  signInWithPopup       
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp
} from 'firebase/firestore';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCFKc5jS-sQrlA8Pt0Rw9aHdNItJNkrb6g",
  authDomain: "healthvalt-beb55.firebaseapp.com",
  projectId: "healthvalt-beb55",
  storageBucket: "healthvalt-beb55.firebasestorage.app",
  messagingSenderId: "639774628954",
  appId: "1:639774628954:web:1ec4d274ebb442868b0c63",
  measurementId: "G-X91JFQ3KRP"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- MOCK DATA & CONSTANTS ---
const MOCK_PATIENT_ID = "pranav@healthvault";

// --- UI COMPONENTS ---
const cn = (...classes) => classes.filter(Boolean).join(" ");

const Button = ({ className, variant = "default", size = "default", children, ...props }) => {
  const variants = {
    default: "bg-slate-900 text-white hover:bg-slate-800 shadow-sm active:scale-95 transition-all",
    destructive: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
    outline: "border border-slate-200 bg-white hover:bg-slate-100 text-slate-900",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    ghost: "hover:bg-slate-100 text-slate-700",
    google: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-2 justify-center",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-8 rounded-md px-3 text-xs",
    lg: "h-12 rounded-xl px-8 text-lg",
    icon: "h-10 w-10 flex items-center justify-center",
  };
  return (
    <button 
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Card = ({ className, children, onClick }) => (
  <div onClick={onClick} className={cn("rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-sm hover:shadow-md transition-all", className)}>
    {children}
  </div>
);
const CardHeader = ({ className, children }) => <div className={cn("flex flex-col space-y-1.5 p-6", className)}>{children}</div>;
const CardTitle = ({ className, children }) => <h3 className={cn("font-bold leading-none tracking-tight", className)}>{children}</h3>;
const CardDescription = ({ className, children }) => <p className={cn("text-sm text-slate-500", className)}>{children}</p>;
const CardContent = ({ className, children }) => <div className={cn("p-6 pt-0", className)}>{children}</div>;
const CardFooter = ({ className, children }) => <div className={cn("flex items-center p-6 pt-0 bg-slate-50/50 rounded-b-2xl", className)}>{children}</div>;

const Badge = ({ variant = "default", className, children }) => {
  const variants = {
    default: "bg-slate-900 text-white",
    secondary: "bg-slate-100 text-slate-900",
    success: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    warning: "bg-amber-100 text-amber-700 border border-amber-200",
    outline: "text-slate-950 border-slate-200",
    destructive: "bg-red-100 text-red-700 border border-red-200",
  };
  return (
    <div className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors", variants[variant], className)}>
      {children}
    </div>
  );
};

const Avatar = ({ className, src, fallback, onClick }) => (
  <div onClick={onClick} className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-white shadow-sm bg-slate-100 cursor-pointer", className)}>
    {src ? <img src={src} className="aspect-square h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-600 font-bold">{fallback}</div>}
  </div>
);

const Input = ({ className, ...props }) => (
  <input
    className={cn(
      "flex h-11 w-full rounded-xl border border-slate-200 bg-slate-50/30 px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
);

const Label = ({ className, children }) => <label className={cn("text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 block", className)}>{children}</label>;

// Floating Scanner Button
const FloatingScanner = ({ onClick }) => (
  <button 
    onClick={onClick}
    className="fixed bottom-6 right-6 h-14 w-14 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-slate-800 hover:scale-105 transition-all z-50 border-4 border-white"
    title="Scan QR Code"
  >
    <Scan className="h-6 w-6" />
  </button>
);

// --- INITIAL MOCK DATA ---
const INITIAL_DOCS = [
  { id: 'd1', title: 'Blood Test Report', type: 'Lab Report', date: '2025-04-10', doctor: 'City Diagnostics', patientId: MOCK_PATIENT_ID, content: 'Hemoglobin: 14.2, WBC: 6500. All normal.', labName: 'City Diagnostics', viewedByDoctor: false },
  { id: 'd2', title: 'MRI Scan - Head', type: 'Radiology', date: '2025-03-15', doctor: 'City Diagnostics', patientId: MOCK_PATIENT_ID, content: 'No abnormalities detected in brain parenchyma.', labName: 'City Diagnostics', viewedByDoctor: true },
];

const INITIAL_PRESCRIPTIONS = [
  { 
    id: 'p1', 
    title: 'Viral Fever Treatment', 
    doctor: 'Dr. Sharma', 
    date: '2025-04-12', 
    patientId: MOCK_PATIENT_ID,
    medicines: [
      { name: 'Paracetamol 650', morning: 1, afternoon: 0, night: 1, timing: 'After Food', duration: '3 Days', remarks: 'Only if fever > 100F' },
      { name: 'Vitamin C', morning: 1, afternoon: 0, night: 0, timing: 'After Food', duration: '5 Days', remarks: '' }
    ],
    diagnosis: { disease: 'Viral Pyrexia', description: 'High fever with chills' },
    type: 'Prescription'
  }
];

// --- MAIN APP COMPONENT ---
export default function HealthVaultPro() {
  const [user, setUser] = useState(null);
  const [appState, setAppState] = useState('landing'); 
  const [role, setRole] = useState(null);
  const [activeTab, setActiveTab] = useState('home'); 

  // --- CENTRALIZED DATA ---
  const [patients, setPatients] = useState([
    { id: MOCK_PATIENT_ID, name: "Pranav Kumar", age: "24", gender: "Male", bloodGroup: "O+", phone: "+91 98765 43210", photo: null, lastVisit: "2025-04-15" }
  ]);
  
  const [documents, setDocuments] = useState([...INITIAL_DOCS, ...INITIAL_PRESCRIPTIONS]);
  const [myDoctors, setMyDoctors] = useState([
    { id: 'doc1', name: 'Dr. Sharma', specialization: 'General Physician', status: 'pending_approval', requestedDate: '2025-04-20' },
    { id: 'doc2', name: 'Dr. Singh', specialization: 'Neurologist', status: 'approved', expiry: '2 Days Left' }
  ]);
  
  // Auth & Forms
  const [regData, setRegData] = useState({ 
    name: '', email: '', password: '', 
    specialization: '', license: '', hospital: '', 
    labName: '', labLicense: '', labPhone: '', labAddress: '',
    photo: null, idProof: null, labPhoto: null
  });
  const [patientProfile, setPatientProfile] = useState({ name: "Pranav Kumar", age: "", gender: "", bloodGroup: "", phone: "", photo: null });
  
  // Doctor View State
  const [viewingPatient, setViewingPatient] = useState(null); 
  const [docTab, setDocTab] = useState('diagnosis');
  const [diagnosisHistory, setDiagnosisHistory] = useState([]);
  const [currentDiagnosis, setCurrentDiagnosis] = useState({ disease: '', description: '' });
  const [newPrescription, setNewPrescription] = useState({ 
    medicines: [{ name: '', morning: 1, afternoon: 0, night: 1, timing: 'After Food', remarks: '' }] 
  });

  // Lab View State
  const [labTab, setLabTab] = useState('pending');
  const [labUpload, setLabUpload] = useState({ title: '', type: 'Lab Report', file: null, patientId: MOCK_PATIENT_ID });

  // Patient View State
  const [notifications, setNotifications] = useState({ prescriptions: 1, doctors: 1 }); 
  const [selectedReportToShare, setSelectedReportToShare] = useState(null);
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const fileInputRef = useRef(null);
  const profilePicRef = useRef(null);
  const idProofRef = useRef(null);
  const labPhotoRef = useRef(null);

  // --- AUTH ---
  useEffect(() => {
    signInAnonymously(auth);
    onAuthStateChanged(auth, setUser);
  }, []);

  // --- HELPERS ---
  const getUnreadCount = (patientId) => documents.filter(d => d.patientId === patientId && !d.viewedByDoctor).length;

  // --- HANDLERS ---

  const handleGoogleSignup = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // User ka naam aur photo set kar rahe hain
      setRegData(prev => ({ 
        ...prev, 
        email: user.email, 
        name: user.displayName,
        photo: user.photoURL 
      }));

      // Patient profile bhi update kar dete hain
      if(role === 'patient') {
        setPatientProfile(prev => ({
            ...prev,
            name: user.displayName,
            photo: user.photoURL
        }));
      }

      // Logic wahi purana routing wala
      if (role === 'patient') {
        const existing = patients.find(p => p.id === MOCK_PATIENT_ID);
        if (!existing || !existing.age) setAppState('profile_setup'); 
        else setAppState('dashboard');
      } else {
        setAppState('dashboard');
      }

    } catch (error) {
      console.error(error);
      alert("Google Login Error: " + error.message);
    }
  };

  const handleLogin = () => {
      if (role === 'doctor') setRegData(prev => ({...prev, name: 'Dr. Sharma', specialization: 'General Physician', license: 'DOC-8822'}));
      if (role === 'lab') setRegData(prev => ({...prev, labName: 'City Diagnostics', license: 'LAB-9911', labAddress: 'New Delhi'}));
      setAppState('dashboard');
  }

  const handleSaveProfile = () => {
    if (role === 'patient') {
        // Update the central patients list correctly
        const newPatientData = {
            id: MOCK_PATIENT_ID,
            name: patientProfile.name || "Pranav Kumar",
            age: patientProfile.age,
            gender: patientProfile.gender,
            bloodGroup: patientProfile.bloodGroup,
            phone: patientProfile.phone,
            photo: patientProfile.photo
        };
        
        const exists = patients.find(p => p.id === MOCK_PATIENT_ID);
        if(exists) setPatients(patients.map(p => p.id === MOCK_PATIENT_ID ? newPatientData : p));
        else setPatients([...patients, newPatientData]);
        
        if (!patientProfile.age || !patientProfile.gender || !patientProfile.bloodGroup) {
             alert("Age, Gender and Blood Group are required!");
             return;
        }
    }
    if (role === 'doctor') {
        if (!regData.license || !regData.idProof) {
            alert("License Number and ID Proof are required!");
            return;
        }
    }
    if (role === 'lab') {
        if (!regData.labName || !regData.license) {
            alert("Lab Name and License are required!");
            return;
        }
    }
    if(appState === 'profile_setup') setAppState('dashboard');
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if(role === 'patient') setPatientProfile(prev => ({...prev, [field]: reader.result}));
        else setRegData(prev => ({...prev, [field]: reader.result}));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMedicine = () => {
    setNewPrescription({
      ...newPrescription,
      medicines: [...newPrescription.medicines, { name: '', morning: 1, afternoon: 0, night: 1, timing: 'After Food', remarks: '' }]
    });
  };

  const updateMedicine = (idx, field, value) => {
      const updatedMeds = [...newPrescription.medicines];
      updatedMeds[idx][field] = value;
      setNewPrescription({...newPrescription, medicines: updatedMeds});
  };

  const handleSaveDiagnosis = () => {
      if (!currentDiagnosis.disease) { alert("Disease Name Required"); return; }
      const newEntry = { ...currentDiagnosis, date: new Date().toISOString(), id: Date.now() };
      setDiagnosisHistory([newEntry, ...diagnosisHistory].slice(0, 10));
      alert("Diagnosis Saved to History");
  };

  const handleSendPrescription = () => {
    if (!viewingPatient) return;
    if (!currentDiagnosis.disease) { alert("Please add a Diagnosis first."); return; }
    
    const newRx = {
      id: Date.now().toString(),
      title: `Rx: ${currentDiagnosis.disease}`,
      doctor: regData.name || 'Dr. Sharma',
      date: new Date().toISOString().split('T')[0],
      patientId: viewingPatient.id,
      type: 'Prescription',
      medicines: newPrescription.medicines,
      diagnosis: currentDiagnosis,
      viewedByDoctor: true, 
      viewedByPatient: false
    };
    setDocuments([newRx, ...documents]);
    alert("Prescription sent to patient successfully!");
    setNewPrescription({ medicines: [{ name: '', morning: 1, afternoon: 0, night: 1, timing: 'After Food', remarks: '' }] });
  };

  const handleViewPatient = (patient) => {
      setViewingPatient(patient);
      // Mark docs as viewed by doc
      const updatedDocs = documents.map(d => d.patientId === patient.id ? { ...d, viewedByDoctor: true } : d);
      setDocuments(updatedDocs);
  };

  const handleLabSendReport = () => {
    if (!labUpload.title) { alert("Title is required"); return; }
    const newReport = {
      id: Date.now().toString(),
      title: labUpload.title,
      type: labUpload.type,
      doctor: regData.labName || 'City Diagnostics',
      labName: regData.labName || 'City Diagnostics',
      date: new Date().toISOString().split('T')[0],
      patientId: MOCK_PATIENT_ID,
      content: 'Report content generated via upload...',
      file: labUpload.file,
      status: 'sent',
      viewedByDoctor: false,
      viewedByPatient: false
    };
    setDocuments([newReport, ...documents]);
    alert("Report Sent to Patient's Portal!");
    setLabUpload({ title: '', type: 'Lab Report', file: null, patientId: MOCK_PATIENT_ID });
    setLabTab('sent');
  };

  const handleApproveDoctor = (docId) => {
    setMyDoctors(myDoctors.map(d => d.id === docId ? { ...d, status: 'approved', expiry: '3 Days Left' } : d));
    alert("Access approved for 3 days.");
    setNotifications(prev => ({...prev, doctors: Math.max(0, prev.doctors - 1)}));
  };

  const handleRevokeDoctor = (docId) => {
    setMyDoctors(myDoctors.map(d => d.id === docId ? { ...d, status: 'revoked', expiry: null } : d));
    alert("Access revoked.");
  };

  const handleShareReport = (doc, doctorId) => {
    alert(`Shared "${doc.title}" with ${myDoctors.find(d => d.id === doctorId)?.name}`);
    setSelectedReportToShare(null);
  };

  const handleDownload = (title) => {
      alert(`Downloading ${title}...`);
  };

  const handleScanner = () => {
      setIsScannerOpen(true);
      setTimeout(() => {
          setIsScannerOpen(false);
          alert("QR Code Scanned!");
          if(role === 'doctor') handleViewPatient(patients[0]); 
      }, 2000);
  };

  // --- VIEWS ---

  // 1. LANDING
  if (appState === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <Card className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden min-h-[600px] shadow-2xl">
          <div className="bg-slate-900 p-12 text-white flex flex-col justify-center relative">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-10 h-10 text-emerald-400" />
                <h1 className="text-3xl font-bold tracking-tight">HealthVault Pro</h1>
              </div>
              <h2 className="text-5xl font-black leading-tight mb-6">Secure Health<br/>Identity.</h2>
              <div className="space-y-4 text-slate-400 font-medium text-lg">
                <p className="flex items-center gap-3"><CheckCircle className="text-emerald-500 h-5 w-5"/> Patient Controlled Access</p>
                <p className="flex items-center gap-3"><CheckCircle className="text-emerald-500 h-5 w-5"/> Universal Health ID</p>
                <p className="flex items-center gap-3"><CheckCircle className="text-emerald-500 h-5 w-5"/> Secure Cloud Storage</p>
              </div>
            </div>
          </div>

          <div className="p-12 flex flex-col justify-center bg-white">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome</h2>
            <p className="text-slate-500 mb-8">Choose your portal to continue</p>
            
            <div className="space-y-4">
              {[
                { id: 'patient', icon: User, label: 'Patient Portal', desc: 'View records & prescriptions', color: 'blue' },
                { id: 'doctor', icon: Stethoscope, label: 'Doctor Portal', desc: 'Manage patients & treat', color: 'emerald' },
                { id: 'lab', icon: FlaskConical, label: 'Lab Portal', desc: 'Upload diagnostic reports', color: 'purple' }
              ].map((item) => (
                <button 
                  key={item.id}
                  onClick={() => { setRole(item.id); setAppState('auth'); }}
                  className={`w-full p-4 rounded-xl border-2 border-slate-100 hover:border-${item.color}-500 hover:bg-${item.color}-50 transition-all group flex items-center gap-4 text-left`}
                >
                  <div className={`h-12 w-12 rounded-full bg-${item.color}-100 flex items-center justify-center text-${item.color}-600`}>
                    <item.icon />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">{item.label}</div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // 2. AUTHENTICATION
  if (appState === 'auth') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 capitalize">{role} Sign In</h2>
            <p className="text-slate-500">Access your secure dashboard</p>
          </div>

          <Button variant="google" className="w-full mb-6" onClick={handleGoogleSignup}>
            <span className="font-bold text-lg">G</span> Continue with Google
          </Button>

          <div className="relative mb-6 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
            <div className="relative bg-white px-4 text-xs text-slate-400 uppercase font-bold">Or use Email</div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1"><Label>Email</Label><Input type="email" placeholder="name@example.com" /></div>
            <div className="space-y-1"><Label>Password</Label><Input type="password" placeholder="••••••••" /></div>
            <Button className="w-full mt-4" size="lg" onClick={handleLogin}>Login</Button>
          </div>
        </Card>
      </div>
    );
  }

  // 3. PROFILE COMPLETION
  if (appState === 'profile_setup') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Complete Your Profile</h2>
          
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="relative group cursor-pointer" onClick={() => profilePicRef.current?.click()}>
                <Avatar src={role === 'patient' ? patientProfile.photo : regData.photo} fallback="UP" className="h-24 w-24" />
                <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white h-6 w-6" />
                </div>
                <input type="file" ref={profilePicRef} className="hidden" onChange={(e) => handleFileChange(e, 'photo')} accept="image/*" />
              </div>
            </div>

            {role === 'patient' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Full Name *</Label><Input value={patientProfile.name} onChange={e => setPatientProfile({...patientProfile, name: e.target.value})} /></div>
                <div className="space-y-1"><Label>Age *</Label><Input type="number" value={patientProfile.age} onChange={e => setPatientProfile({...patientProfile, age: e.target.value})} /></div>
                <div className="space-y-1"><Label>Gender *</Label><select className="w-full h-11 border border-slate-200 rounded-xl px-3 bg-slate-50/30" value={patientProfile.gender} onChange={e => setPatientProfile({...patientProfile, gender: e.target.value})}><option value="">Select</option><option>Male</option><option>Female</option></select></div>
                <div className="space-y-1"><Label>Blood Group *</Label><Input value={patientProfile.bloodGroup} onChange={e => setPatientProfile({...patientProfile, bloodGroup: e.target.value})} placeholder="O+" /></div>
                <div className="space-y-1"><Label>Phone (Optional)</Label><Input value={patientProfile.phone} onChange={e => setPatientProfile({...patientProfile, phone: e.target.value})} /></div>
              </div>
            )}

            {(role === 'doctor' || role === 'lab') && (
              <div className="space-y-4">
                <div className="space-y-1"><Label>License Number *</Label><Input value={regData.license} onChange={e => setRegData({...regData, license: e.target.value})} /></div>
                
                {role === 'doctor' && (
                    <>
                        <div className="space-y-1"><Label>Specialization</Label><Input value={regData.specialization} onChange={e => setRegData({...regData, specialization: e.target.value})} /></div>
                        <div className="border border-dashed border-slate-300 p-4 rounded-xl text-center cursor-pointer hover:bg-slate-50 flex flex-col justify-center items-center" onClick={() => idProofRef.current?.click()}>
                            <FileBadge className="h-6 w-6 text-slate-400 mb-1"/>
                            <span className="text-xs text-slate-500">{regData.idProof ? 'ID Proof Uploaded ✅' : 'Upload ID Proof *'}</span>
                            <input type="file" ref={idProofRef} className="hidden" onChange={(e) => handleFileChange(e, 'idProof')} />
                        </div>
                    </>
                )}

                {role === 'lab' && (
                  <>
                    <div className="space-y-1"><Label>Lab Name *</Label><Input value={regData.labName} onChange={e => setRegData({...regData, labName: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Location</Label><Input value={regData.labAddress} onChange={e => setRegData({...regData, labAddress: e.target.value})} /></div>
                  </>
                )}
              </div>
            )}

            <Button className="w-full" onClick={handleSaveProfile}>Save & Continue</Button>
          </div>
        </Card>
      </div>
    );
  }

  // --- DOCTOR PORTAL ---
  if (role === 'doctor') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-white border-r h-screen sticky top-0 flex flex-col z-20">
          <div className="p-6 border-b flex items-center gap-3">
            <Avatar src={regData.photo} fallback="DR" />
            <div>
              <div className="font-bold text-sm text-slate-900">{regData.name || 'Dr. Sharma'}</div>
              <div className="text-xs text-slate-500">DOC-8821</div>
            </div>
          </div>
          <nav className="p-4 space-y-1">
            <Button variant={!viewingPatient && activeTab === 'home' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => {setViewingPatient(null); setActiveTab('home')}}>
              <Users className="mr-2 h-4 w-4"/> My Patients
            </Button>
            <Button variant={activeTab === 'profile' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => {setViewingPatient(null); setActiveTab('profile')}}>
              <User className="mr-2 h-4 w-4"/> Profile
            </Button>
          </nav>
          <div className="mt-auto p-4 border-t">
              <Button variant="ghost" className="w-full justify-start text-red-600" onClick={() => setAppState('landing')}>
                  <LogOut className="mr-2 h-4 w-4"/> Logout
              </Button>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 p-8 overflow-y-auto h-screen">
          {/* VIEW 1: MY PATIENTS */}
          {!viewingPatient && activeTab === 'home' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">My Patients</h1>
                  <p className="text-slate-500">Scan QR or Search Health ID</p>
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Search Health ID..." className="w-64 bg-white" />
                  <Button><Search className="h-4 w-4" /></Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {patients.map(p => {
                    const unreadCount = getUnreadCount(p.id);
                    return (
                        <Card key={p.id} className="cursor-pointer group border-l-4 border-l-emerald-500 shadow-sm hover:shadow-lg transition-all relative" onClick={() => handleViewPatient(p)}>
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                            <Avatar src={p.photo} fallback={p.name[0]} className="h-12 w-12 bg-blue-100 text-blue-700"/>
                            <Badge variant="outline" className="font-mono text-xs">{p.id}</Badge>
                            </div>
                            <CardTitle className="mt-2">{p.name}</CardTitle>
                            <CardDescription>Last Visit: {p.lastVisit}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {unreadCount > 0 && (
                                <div className="absolute top-4 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold animate-bounce">
                                    {unreadCount}
                                </div>
                            )}
                            <div className="flex gap-2 text-xs text-slate-500">
                            <span className="bg-slate-100 px-2 py-1 rounded">{p.gender}</span>
                            <span className="bg-slate-100 px-2 py-1 rounded">{p.age} Yrs</span>
                            <span className="bg-slate-100 px-2 py-1 rounded">{p.bloodGroup}</span>
                            </div>
                        </CardContent>
                        </Card>
                    );
                })}
              </div>
            </div>
          )}

          {/* VIEW 2: PATIENT DETAIL */}
          {viewingPatient && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border shadow-sm">
                <Button variant="ghost" size="icon" onClick={() => setViewingPatient(null)}>
                  <ChevronRight className="rotate-180 h-5 w-5"/>
                </Button>
                <Avatar src={viewingPatient.photo} fallback={viewingPatient.name[0]} className="h-12 w-12 bg-blue-100 text-blue-700" />
                <div>
                  <h1 className="text-xl font-bold">{viewingPatient.name}</h1>
                  <p className="text-sm text-slate-500">{viewingPatient.gender}, {viewingPatient.age} Years</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                {['diagnosis', 'reports', 'prescription'].map(tab => (
                  <button 
                    key={tab}
                    onClick={() => setDocTab(tab)}
                    className={cn(
                      "px-6 py-2 text-sm font-bold rounded-full transition-colors border",
                      docTab === tab ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Diagnosis */}
              {docTab === 'diagnosis' && (
                <div className="space-y-6">
                    <Card>
                    <CardHeader><CardTitle>Add Diagnosis</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1">
                        <Label>Disease Name</Label>
                        <Input placeholder="e.g. Viral Fever" value={currentDiagnosis.disease} onChange={e => setCurrentDiagnosis({...currentDiagnosis, disease: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                        <Label>Description / Symptoms</Label>
                        <textarea 
                            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/30 min-h-[100px] text-sm focus:outline-none focus:ring-2 focus:ring-slate-950"
                            placeholder="Patient reported high fever..."
                            value={currentDiagnosis.description}
                            onChange={e => setCurrentDiagnosis({...currentDiagnosis, description: e.target.value})}
                        />
                        </div>
                        <Button onClick={handleSaveDiagnosis}><Save className="mr-2 h-4 w-4"/> Save to History</Button>
                    </CardContent>
                    </Card>

                    <div className="space-y-3">
                        <h3 className="font-bold text-slate-700">Diagnosis History (Last 10)</h3>
                        {diagnosisHistory.length === 0 && <p className="text-slate-400 text-sm">No history yet.</p>}
                        {diagnosisHistory.map((d, i) => (
                            <div key={d.id} className="p-4 bg-white border rounded-xl shadow-sm flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-slate-800">{d.disease}</div>
                                    <div className="text-sm text-slate-500">{d.description}</div>
                                </div>
                                <div className="text-xs text-slate-400">{new Date(d.date).toLocaleDateString()}</div>
                            </div>
                        ))}
                    </div>
                </div>
              )}

              {/* Prescription Builder */}
              {docTab === 'prescription' && (
                <div className="space-y-6">
                  <Card className="border-emerald-200 bg-emerald-50/30">
                    <CardHeader><CardTitle className="text-emerald-900">New Prescription</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      {newPrescription.medicines.map((med, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-1"><Label>Medicine Name</Label><Input placeholder="Paracetamol" value={med.name} onChange={e => updateMedicine(idx, 'name', e.target.value)} /></div>
                             <div className="space-y-1"><Label>Timing</Label><select className="w-full h-11 rounded-xl border border-slate-200 px-3" onChange={e => updateMedicine(idx, 'timing', e.target.value)}><option>After Food</option><option>Before Food</option></select></div>
                          </div>
                          
                          <div className="space-y-1">
                             <Label>Dosage (Morning - Afternoon - Night)</Label>
                             <div className="flex gap-4 items-center">
                                <div className="flex items-center gap-2"><Sunrise size={16} className="text-amber-500"/><Input type="number" className="w-16 text-center" value={med.morning} onChange={e => updateMedicine(idx, 'morning', e.target.value)} /></div>
                                <div className="flex items-center gap-2"><Sun size={16} className="text-orange-500"/><Input type="number" className="w-16 text-center" value={med.afternoon} onChange={e => updateMedicine(idx, 'afternoon', e.target.value)} /></div>
                                <div className="flex items-center gap-2"><Moon size={16} className="text-slate-400"/><Input type="number" className="w-16 text-center" value={med.night} onChange={e => updateMedicine(idx, 'night', e.target.value)} /></div>
                             </div>
                          </div>

                          <div className="space-y-1">
                             <Label>Doctor Remarks</Label>
                             <Input placeholder="e.g. Take with warm water" value={med.remarks} onChange={e => updateMedicine(idx, 'remarks', e.target.value)} />
                          </div>
                        </div>
                      ))}
                      <Button variant="outline" onClick={handleAddMedicine} className="w-full border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50"><Plus className="h-4 w-4 mr-2"/> Add Medicine</Button>
                      <div className="flex justify-end pt-4">
                        <Button onClick={handleSendPrescription} className="bg-emerald-600 hover:bg-emerald-700"><Send className="h-4 w-4 mr-2"/> Send Prescription</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Reports */}
              {docTab === 'reports' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {documents.filter(d => d.patientId === viewingPatient.id && d.type !== 'Prescription').map(doc => (
                    <Card key={doc.id}>
                      <CardHeader className="pb-3">
                        <div className="flex justify-between">
                          <Badge variant="secondary">{doc.type}</Badge>
                          <span className="text-xs text-slate-400">{doc.date}</span>
                        </div>
                        <CardTitle className="text-base mt-2">{doc.title}</CardTitle>
                        <CardDescription>By {doc.labName || doc.doctor}</CardDescription>
                      </CardHeader>
                      <CardFooter className="justify-end">
                        <Button size="sm" variant="outline" onClick={() => alert("Opening Report Viewer...")}><Eye className="h-4 w-4 mr-2"/> View Report</Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DOCTOR PROFILE */}
          {!viewingPatient && activeTab === 'profile' && (
            <div className="max-w-2xl mx-auto">
              <Card>
                <CardHeader><CardTitle>Edit Profile</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-center">
                    <div className="relative group cursor-pointer" onClick={() => profilePicRef.current?.click()}>
                      <Avatar src={regData.photo} fallback="DR" className="h-24 w-24"/>
                      <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Camera className="text-white"/>
                      </div>
                      <input type="file" ref={profilePicRef} className="hidden" onChange={(e) => handleFileChange(e, 'photo')} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><Label>Name</Label><Input value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Specialization</Label><Input value={regData.specialization} onChange={e => setRegData({...regData, specialization: e.target.value})} /></div>
                    <div className="space-y-1"><Label>License</Label><Input value={regData.license} onChange={e => setRegData({...regData, license: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Hospital</Label><Input placeholder="Apollo Hospital" value={regData.hospital} onChange={e => setRegData({...regData, hospital: e.target.value})} /></div>
                  </div>
                  
                  {/* ID Proof Section */}
                  <div className="border-t pt-4">
                      <Label className="mb-2">Identity Proof</Label>
                      <div className="flex items-center justify-between p-3 border rounded-xl bg-slate-50">
                          <div className="flex items-center gap-3">
                              <FileBadge className="text-slate-400"/>
                              <span className="text-sm text-slate-600">{regData.idProof ? 'ID_Document.jpg' : 'No ID Uploaded'}</span>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => idProofRef.current?.click()}>Upload New</Button>
                          <input type="file" ref={idProofRef} className="hidden" onChange={(e) => handleFileChange(e, 'idProof')} />
                      </div>
                  </div>

                  <Button className="w-full" onClick={() => alert("Profile Updated!")}>Save Changes</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
        <FloatingScanner onClick={handleScanner} />
        {isScannerOpen && <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center text-white text-xl">Scanning...</div>}
      </div>
    );
  }

  // --- PATIENT PORTAL ---
  if (role === 'patient') {
    const patient = patients.find(p => p.id === MOCK_PATIENT_ID); 
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        {/* Patient Sidebar */}
        <aside className="w-full md:w-64 bg-white border-r h-screen sticky top-0 flex flex-col z-20">
          <div className="p-6 border-b flex items-center gap-3">
            <Avatar src={patient?.photo} fallback="PK" />
            <div>
              <div className="font-bold text-sm text-slate-900">{patient?.name || 'Pranav'}</div>
              <div className="text-xs text-slate-500">ID: {MOCK_PATIENT_ID}</div>
            </div>
          </div>
          <nav className="p-4 space-y-1">
            <Button variant={activeTab === 'records' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setActiveTab('records')}>
              <FileText className="mr-2 h-4 w-4"/> My Records
            </Button>
            <Button variant={activeTab === 'doctors' ? "secondary" : "ghost"} className="w-full justify-start relative" onClick={() => { setActiveTab('doctors'); setNotifications(prev => ({...prev, doctors: 0})) }}>
              <Stethoscope className="mr-2 h-4 w-4"/> My Doctors
              {notifications.doctors > 0 && <span className="absolute right-2 top-2 h-2 w-2 bg-red-500 rounded-full animate-pulse"/>}
            </Button>
            <Button variant={activeTab === 'prescriptions' ? "secondary" : "ghost"} className="w-full justify-start relative" onClick={() => { setActiveTab('prescriptions'); setNotifications(prev => ({...prev, prescriptions: 0})) }}>
              <Pill className="mr-2 h-4 w-4"/> Prescriptions
              {notifications.prescriptions > 0 && <span className="absolute right-2 top-2 h-2 w-2 bg-red-500 rounded-full animate-pulse"/>}
            </Button>
            <Button variant={activeTab === 'profile' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setActiveTab('profile')}>
              <User className="mr-2 h-4 w-4"/> Profile
            </Button>
          </nav>
          <div className="mt-auto p-4 border-t">
              <Button variant="ghost" className="w-full justify-start text-red-600" onClick={() => setAppState('landing')}>
                  <LogOut className="mr-2 h-4 w-4"/> Logout
              </Button>
          </div>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto h-screen">
          {/* 1. RECORDS */}
          {activeTab === 'records' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-slate-900">Medical Reports</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {documents.filter(d => d.type !== 'Prescription').map(doc => (
                  <Card key={doc.id}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <Badge variant="secondary">{doc.type}</Badge>
                        <span className="text-xs text-slate-400">{doc.date}</span>
                      </div>
                      <CardTitle className="text-base mt-2">{doc.title}</CardTitle>
                      <CardDescription>Source: {doc.labName || doc.doctor}</CardDescription>
                    </CardHeader>
                    <CardFooter className="gap-2">
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => handleDownload(doc.title)}>Download</Button>
                      <Button size="sm" variant="ghost" className="px-2" onClick={() => setSelectedReportToShare(doc)}><Share2 className="h-4 w-4 text-blue-600"/></Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 2. DOCTORS */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-slate-900">My Doctors</h1>
              <Card>
                <CardContent className="p-0">
                  {myDoctors.map(doc => (
                    <div key={doc.id} className="flex items-center justify-between p-6 border-b last:border-0">
                      <div className="flex items-center gap-4">
                        <Avatar fallback="DR" className="bg-emerald-100 text-emerald-700"/>
                        <div>
                          <div className="font-bold">{doc.name}</div>
                          <div className="text-xs text-slate-500">{doc.specialization}</div>
                          {doc.status === 'approved' && <div className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><Clock className="h-3 w-3"/> Expires in {doc.expiry}</div>}
                        </div>
                      </div>
                      <div>
                        {doc.status === 'pending_approval' ? (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50 border-red-200">Reject</Button>
                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApproveDoctor(doc.id)}>Approve</Button>
                          </div>
                        ) : doc.status === 'approved' ? (
                          <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleRevokeDoctor(doc.id)}>Revoke Access</Button>
                        ) : (
                          <Badge variant="outline">Revoked</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* 3. PRESCRIPTIONS */}
          {activeTab === 'prescriptions' && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-slate-900">Prescriptions</h1>
              {documents.filter(d => d.type === 'Prescription').map(doc => (
                <Card key={doc.id} className="border-l-4 border-l-blue-500 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setViewingPrescription(doc)}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <h3 className="font-bold text-lg">{doc.title}</h3>
                      <span className="text-xs text-slate-500">{doc.date}</span>
                    </div>
                    <p className="text-sm text-slate-500">{doc.doctor}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-blue-600 font-medium">Click to view medicine details</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* 4. PROFILE */}
          {activeTab === 'profile' && (
            <div className="max-w-xl mx-auto space-y-6">
              <Card>
                <CardHeader className="flex flex-row justify-between">
                    <CardTitle>Edit Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-center">
                    <div className="relative group cursor-pointer" onClick={() => profilePicRef.current?.click()}>
                      <Avatar src={patient?.photo} fallback="PK" className="h-24 w-24"/>
                      <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Camera className="text-white"/>
                      </div>
                      <input type="file" ref={profilePicRef} className="hidden" onChange={(e) => handleFileChange(e, 'photo', 'patient')}/>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><Label>Name</Label><Input value={patientProfile.name} onChange={e => setPatientProfile({...patientProfile, name: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Age</Label><Input value={patientProfile.age} onChange={e => setPatientProfile({...patientProfile, age: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Blood Group</Label><Input value={patientProfile.bloodGroup} onChange={e => setPatientProfile({...patientProfile, bloodGroup: e.target.value})} /></div>
                    <div className="space-y-1"><Label>Phone</Label><Input value={patientProfile.phone} onChange={e => setPatientProfile({...patientProfile, phone: e.target.value})} /></div>
                  </div>
                  <Button className="w-full" onClick={handleSaveProfile}>Save Changes</Button>
                </CardContent>
              </Card>
              
              <Card className="bg-slate-900 text-white">
                <CardContent className="flex flex-col items-center py-8">
                  <QrCode className="h-32 w-32 mb-4"/>
                  <div className="font-mono bg-white/10 px-3 py-1 rounded text-sm">{MOCK_PATIENT_ID}</div>
                  <p className="text-slate-400 text-xs mt-2">Show this to your Doctor or Lab</p>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
        <FloatingScanner onClick={handleScanner} />
        {/* Share Modal */}
        {selectedReportToShare && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
            <Card className="w-full max-w-sm">
              <CardHeader><CardTitle>Share Report</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-slate-500 mb-2">Select a connected doctor to share <strong>{selectedReportToShare.title}</strong> with:</p>
                {myDoctors.filter(d => d.status === 'approved').map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-3 border rounded-xl hover:bg-slate-50 cursor-pointer" onClick={() => handleShareReport(selectedReportToShare, doc.id)}>
                    <div className="flex items-center gap-3">
                      <Avatar fallback="DR" className="h-8 w-8 bg-emerald-100 text-emerald-700"/>
                      <div className="text-sm font-bold">{doc.name}</div>
                    </div>
                    <Send className="h-4 w-4 text-blue-600"/>
                  </div>
                ))}
                {myDoctors.filter(d => d.status === 'approved').length === 0 && <p className="text-sm text-slate-500 text-center p-4 bg-slate-50 rounded-lg">No connected doctors found. Approve access first.</p>}
              </CardContent>
              <CardFooter><Button variant="ghost" className="w-full" onClick={() => setSelectedReportToShare(null)}>Cancel</Button></CardFooter>
            </Card>
          </div>
        )}

        {/* Prescription Detail Modal */}
        {viewingPrescription && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in zoom-in-95">
                <Card className="w-full max-w-lg max-h-[80vh] flex flex-col">
                    <CardHeader className="flex flex-row justify-between items-start border-b">
                        <div>
                            <CardTitle className="text-xl text-blue-700">{viewingPrescription.title}</CardTitle>
                            <CardDescription>{viewingPrescription.date} • {viewingPrescription.doctor}</CardDescription>
                        </div>
                        <Button size="icon" variant="ghost" onClick={() => setViewingPrescription(null)}><XCircle className="h-5 w-5"/></Button>
                    </CardHeader>
                    <CardContent className="space-y-6 p-6 overflow-y-auto">
                        {viewingPrescription.diagnosis && (
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <h4 className="font-bold text-blue-900 mb-1 text-sm uppercase tracking-wide">Diagnosis</h4>
                                <p className="text-blue-800 font-semibold text-lg">{viewingPrescription.diagnosis.disease}</p>
                                <p className="text-blue-600 text-sm">{viewingPrescription.diagnosis.description}</p>
                            </div>
                        )}
                        <div className="space-y-4">
                            <h4 className="font-bold text-slate-700 flex items-center gap-2"><Pill className="h-4 w-4"/> Medicines</h4>
                            {viewingPrescription.medicines.map((med, idx) => (
                                <div key={idx} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm">
                                    <div className="flex justify-between mb-3">
                                        <div className="font-bold text-lg">{med.name}</div>
                                        <Badge variant="outline" className="h-6">{med.timing}</Badge>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-center mb-3 bg-slate-50 p-2 rounded-lg">
                                        <div className="flex flex-col items-center border-r border-slate-200">
                                            <Sunrise size={16} className="text-amber-500 mb-1"/>
                                            <span className="text-xs text-slate-500">Morning</span>
                                            <span className="font-bold text-slate-800">{med.morning || 0}</span>
                                        </div>
                                        <div className="flex flex-col items-center border-r border-slate-200">
                                            <Sun size={16} className="text-orange-500 mb-1"/>
                                            <span className="text-xs text-slate-500">Noon</span>
                                            <span className="font-bold text-slate-800">{med.afternoon || 0}</span>
                                        </div>
                                        <div className="flex flex-col items-center">
                                            <Moon size={16} className="text-indigo-400 mb-1"/>
                                            <span className="text-xs text-slate-500">Night</span>
                                            <span className="font-bold text-slate-800">{med.night || 0}</span>
                                        </div>
                                    </div>
                                    {med.remarks && <div className="text-xs text-slate-600 bg-yellow-50 p-2 rounded border border-yellow-100"><strong>Note:</strong> {med.remarks}</div>}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        )}
      </div>
    );
  }

  // --- LAB PORTAL ---
  if (role === 'lab') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        <aside className="w-full md:w-64 bg-white border-r h-screen sticky top-0 flex flex-col z-20">
          <div className="p-6 border-b flex items-center gap-3">
            <Avatar src={regData.photo} fallback="LB" className="bg-purple-100 text-purple-700"/>
            <div>
              <div className="font-bold text-sm text-slate-900">{regData.labName || 'City Labs'}</div>
              <div className="text-xs text-slate-500">Lic: {regData.license || 'L-992'}</div>
            </div>
          </div>
          <nav className="p-4 space-y-1">
            <Button variant={labTab === 'pending' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setLabTab('pending')}><Clock className="mr-2 h-4 w-4"/> Pending (12)</Button>
            <Button variant={labTab === 'sent' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setLabTab('sent')}><CheckCircle className="mr-2 h-4 w-4"/> Sent Reports</Button>
            <Button variant={labTab === 'upload' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setLabTab('upload')}><Upload className="mr-2 h-4 w-4"/> Upload New</Button>
            <Button variant={labTab === 'profile' ? "secondary" : "ghost"} className="w-full justify-start" onClick={() => setLabTab('profile')}><User className="mr-2 h-4 w-4"/> Lab Profile</Button>
          </nav>
          <div className="mt-auto p-4 border-t">
              <Button variant="ghost" className="w-full justify-start text-red-600" onClick={() => setAppState('landing')}>
                  <LogOut className="mr-2 h-4 w-4"/> Logout
              </Button>
          </div>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto h-screen">
          {labTab === 'pending' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold text-slate-900">Pending Requests</h1>
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold">P{i}</div>
                      <div>
                        <div className="font-bold text-sm">Pranav Kumar</div>
                        <div className="text-xs text-slate-500">Ref: Dr. Sharma • Full Body Checkup</div>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => setLabTab('upload')}>Upload</Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {labTab === 'sent' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-bold text-slate-900">Sent Reports</h1>
              <div className="space-y-4">
                {documents.filter(d => d.type === 'Lab Report' && d.status === 'sent').map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm opacity-75">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold"><CheckCircle size={20}/></div>
                      <div>
                        <div className="font-bold text-sm">{doc.title}</div>
                        <div className="text-xs text-slate-500">Sent on {doc.date}</div>
                      </div>
                    </div>
                    <Badge variant="success">Delivered</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {labTab === 'upload' && (
            <div className="max-w-xl mx-auto space-y-6">
              <h1 className="text-2xl font-bold text-slate-900">Upload Report</h1>
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-3">
                    <User className="h-5 w-5 text-blue-600"/>
                    <div>
                      <div className="text-xs text-blue-600 font-bold uppercase">Target Patient</div>
                      <div className="font-mono font-bold text-slate-800">{MOCK_PATIENT_ID}</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Report Title</Label>
                    <Input value={labUpload.title} onChange={e => setLabUpload({...labUpload, title: e.target.value})} placeholder="e.g. Thyroid Profile" />
                  </div>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center cursor-pointer hover:bg-slate-50" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="mx-auto h-8 w-8 text-slate-300 mb-2"/>
                    <p className="text-sm text-slate-500">Click to choose PDF/Image</p>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setLabUpload({...labUpload, file: e.target.files[0]})}/>
                    {labUpload.file && <div className="mt-2 text-xs font-bold text-emerald-600">{labUpload.file.name}</div>}
                  </div>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={handleLabSendReport}>Send Report to Patient</Button>
                </CardContent>
              </Card>
            </div>
          )}

          {labTab === 'profile' && (
            <div className="max-w-xl mx-auto">
                <Card>
                    <CardHeader><CardTitle>Lab Profile</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex justify-center">
                            <div className="relative group cursor-pointer" onClick={() => labPhotoRef.current?.click()}>
                                <Avatar src={regData.photo} fallback="LB" className="h-24 w-24 bg-purple-100 text-purple-700"/>
                                <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <Camera className="text-white"/>
                                </div>
                                <input type="file" ref={labPhotoRef} className="hidden" onChange={(e) => handleFileChange(e, 'photo')} />
                            </div>
                        </div>
                        <div className="space-y-1"><Label>Lab Name</Label><Input value={regData.labName || 'City Diagnostics'} onChange={e => setRegData({...regData, labName: e.target.value})}/></div>
                        <div className="space-y-1"><Label>License</Label><Input value={regData.license || 'L-992'} onChange={e => setRegData({...regData, license: e.target.value})}/></div>
                        <div className="space-y-1"><Label>Address</Label><Input value={regData.labAddress || '12 MG Road'} onChange={e => setRegData({...regData, labAddress: e.target.value})}/></div>
                        <Button className="w-full">Save Details</Button>
                    </CardContent>
                </Card>
            </div>
          )}
        </main>
        <FloatingScanner onClick={handleScanner} />
        {isScannerOpen && <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center text-white text-xl">Scanning...</div>}
      </div>
    );
  }

  return null;
}