'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import AdminSidebar from './AdminSidebar';
import { T } from '@/lib/lms-data';
import TidioChat from './TidioChat';

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isVisitorPage = pathname === '/' || pathname === '/about' || pathname === '/contact' || pathname.startsWith('/courses');
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!isVisitorPage);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sidebar_collapsed') === 'true';
      setSidebarCollapsed(stored);
    }
  }, []);

  const handleToggleCollapse = () => {
    const newState = !sidebarCollapsed;
    setSidebarCollapsed(newState);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar_collapsed', String(newState));
    }
  };

  useEffect(() => {
    // Synchronize frappe_sid from localStorage to the cookie for localhost:3000 API routes
    if (typeof window !== 'undefined') {
      const sid = localStorage.getItem('frappe_sid');
      if (sid && sid !== 'undefined' && sid !== 'null') {
        if (!document.cookie.includes(`sid=${sid}`)) {
          document.cookie = `sid=${sid}; path=/; max-age=86400; SameSite=Lax`;
        }
      }
    }

    // Read the user object synchronously from localStorage
    const storedUser = localStorage.getItem('frappe_user');
    let currentUser = null;
    if (storedUser) {
      try {
        currentUser = JSON.parse(storedUser);
      } catch (e) {
        localStorage.removeItem('frappe_user');
      }
    }

    const isAuthPage = pathname === '/login' || pathname === '/users' || pathname === '/admin/login' || pathname.startsWith('/auth');
    const isVisitorPage = pathname === '/' || pathname === '/about' || pathname === '/contact' || pathname.startsWith('/courses');

    if (!currentUser) {
      if (!isAuthPage && !isVisitorPage) {
        // Redirect to unified login page if not logged in
        setUser(null);
        setLoading(true);
        router.replace('/login');
        return;
      }
    } else {
      // User is logged in
      if (pathname === '/users' || pathname === '/admin/login' || pathname === '/login') {
        // Redirect logged-in users away from auth pages
        setLoading(true);
        if (currentUser.role === 'Administrator') {
          router.replace('/admin');
        } else {
          router.replace('/lms');
        }
        return;
      } else {
        // Logged-in page validation
        if (currentUser.role === 'Administrator') {
          if (!pathname.startsWith('/admin') && !isVisitorPage) {
            setLoading(true);
            router.replace('/admin');
            return;
          }
        } else if (currentUser.role === 'Instructor') {
          if (!pathname.startsWith('/instructor') && !isVisitorPage) {
            setLoading(true);
            router.replace('/instructor');
            return;
          }
        } else {
          // Standard student
          if ((pathname.startsWith('/admin') || pathname.startsWith('/instructor')) && !isVisitorPage) {
            setLoading(true);
            router.replace('/lms');
            return;
          }
          if (pathname === '/') {
            setLoading(true);
            router.replace('/lms');
            return;
          }
          if (pathname === '/courses') {
            setLoading(true);
            router.replace('/lms/courses');
            return;
          }
        }
      }
    }

    // If no redirect is needed, set the local state and stop loading
    setUser(currentUser);
    setLoading(false);
  }, [pathname, router]);

  useEffect(() => {
    // Configure layout background dynamically matching theme
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.body.style.backgroundColor = theme === 'dark' ? '#07080F' : '#F9FAFB';
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        width: '100vw',
        minWidth: '100vw',
        minHeight: '100vh',
        background: 'var(--bg)',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text)',
        fontFamily: 'var(--font-outfit), sans-serif',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9999
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            border: '2px solid var(--border)',
            borderTopColor: 'var(--accent)',
            animation: 'spin 1s linear infinite'
          }} />
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Loading AI TUTOR Portal...</div>
        </div>
      </div>
    );
  }

  const isAuthPage = pathname === '/login' || pathname === '/users' || pathname === '/admin/login' || pathname.startsWith('/auth');
  const isInstructorPage = pathname.startsWith('/instructor');

  // 1. Intercept student page views for onboarding completion
  const isOnboardingRequired = user && user.role === 'Student' && (user.onboarding_complete == 0 || user.onboarding_complete === false || !user.onboarding_complete) && !isVisitorPage && !isAuthPage;

  if (isOnboardingRequired) {
    return (
      <div style={{
        display: 'flex',
        minHeight: '100vh',
        background: 'var(--bg)',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text)',
        padding: '20px',
        width: '100%'
      }}>
        <OnboardingOverlay user={user} onComplete={() => {
          const updatedUser = { ...user, onboarding_complete: 1 };
          localStorage.setItem('frappe_user', JSON.stringify(updatedUser));
          setUser(updatedUser);
        }} />
      </div>
    );
  }

  // Visitor pages, Auth pages, Instructor pages, or unauthenticated users render directly without a sidebar
  if (isVisitorPage || isAuthPage || isInstructorPage || !user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
        {children}
        {isVisitorPage && <TidioChat />}
      </div>
    );
  }

  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', width: '100%' }}>
      {isAdminRoute ? (
        <AdminSidebar isCollapsed={sidebarCollapsed} onToggleCollapse={handleToggleCollapse} />
      ) : (
        <Sidebar isCollapsed={sidebarCollapsed} onToggleCollapse={handleToggleCollapse} />
      )}
      <div className="sidebar-content-area" style={{ flex: 1, overflowY: 'auto', maxHeight: '100vh' }}>
        {children}
      </div>
    </div>
  );
}

function OnboardingOverlay({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form States
  const [branch, setBranch] = useState('Hyderabad');
  const [courseName, setCourseName] = useState('PGDCA');
  const [passportPhoto, setPassportPhoto] = useState('');
  const [fullName, setFullName] = useState((user.full_name || '').toUpperCase());
  const [fatherHusbandName, setFatherHusbandName] = useState('');
  const [localAddress, setLocalAddress] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [sameAsLocal, setSameAsLocal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [nationality, setNationality] = useState('Indian');
  const [state, setState] = useState('Telangana');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [employmentStatus, setEmploymentStatus] = useState('Unemployed');
  const [maritalStatus, setMaritalStatus] = useState('Unmarried');
  
  // repeating table
  const [educationHistory, setEducationHistory] = useState([
    { examination: 'SSC', monthYear: '', marksOrClass: '' },
    { examination: 'Intermediate', monthYear: '', marksOrClass: '' },
    { examination: 'Degree', monthYear: '', marksOrClass: '' }
  ]);
  
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [place, setPlace] = useState('');
  const [applicationDate, setApplicationDate] = useState(new Date().toISOString().substring(0, 10));
  const [signature, setSignature] = useState('');

  // Webcam State
  const [useWebcam, setUseWebcam] = useState(false);
  const [webcamError, setWebcamError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Signature Canvas Drawing Pad
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Auto-fill permanent address if same as local
  useEffect(() => {
    if (sameAsLocal) {
      setPermanentAddress(localAddress);
    }
  }, [sameAsLocal, localAddress]);

  // Webcam Capture Logic
  const startWebcam = async () => {
    setWebcamError('');
    setUseWebcam(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setWebcamError('Unable to access camera. Please upload an image file instead.');
      setUseWebcam(false);
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUseWebcam(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setPassportPhoto(dataUrl);
    stopWebcam();
  };

  // Photo File Uploader
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPassportPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Signature Pad Event Handlers
  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY) || 0;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startSignatureDrawing = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = 'var(--text)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    
    const coords = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
  };

  const drawSignature = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const coords = getCanvasCoords(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopSignatureDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setSignature(canvas.toDataURL('image/png'));
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignature('');
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSignature(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Add/Remove Education Row
  const addEducationRow = () => {
    setEducationHistory([...educationHistory, { examination: '', monthYear: '', marksOrClass: '' }]);
  };

  const removeEducationRow = (index) => {
    const updated = [...educationHistory];
    updated.splice(index, 1);
    setEducationHistory(updated);
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...educationHistory];
    updated[index][field] = value;
    setEducationHistory(updated);
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!passportPhoto) {
        setError('Please upload or capture a Passport Photograph.');
        return;
      }
    } else if (step === 2) {
      if (!fullName.trim()) {
        setError('Please enter your Full Name.');
        return;
      }
      if (!fatherHusbandName.trim()) {
        setError("Please enter your Father's or Husband's Name.");
        return;
      }
      if (!localAddress.trim()) {
        setError('Please enter your Local Address.');
        return;
      }
      if (!phoneNumber.trim()) {
        setError('Please enter your Phone Number.');
        return;
      }
      if (!dob) {
        setError('Please select your Date of Birth.');
        return;
      }
    } else if (step === 3) {
      const valid = educationHistory.some(row => row.examination.trim() !== '');
      if (!valid) {
        setError('Please add at least one examination entry.');
        return;
      }
    }
    setStep(step + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!declarationAccepted) {
      setError('You must accept the declaration terms and conditions.');
      return;
    }
    if (!signature) {
      setError('Please provide your digital signature.');
      return;
    }
    if (!place.trim()) {
      setError('Please enter your Place.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const res = await fetch('/api/student/onboarding', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          branch,
          course_name: courseName,
          passport_photo: passportPhoto,
          father_husband_name: fatherHusbandName,
          local_address: localAddress,
          permanent_address: permanentAddress,
          phone_number: phoneNumber,
          nationality,
          state,
          dob,
          gender,
          employment_status: employmentStatus,
          marital_status: maritalStatus,
          education_history: JSON.stringify(educationHistory),
          place,
          application_date: applicationDate,
          signature,
          // Sync generic LMS onboarding fields with form
          location: branch,
          mode: 'Offline',
          career_goal: courseName,
          background: `Educated up to: ${educationHistory[0]?.examination || 'SSC'}`,
          highest_qualification: educationHistory[0]?.examination || 'SSC',
          passing_year: educationHistory[0]?.monthYear || '',
          institution: educationHistory[0]?.marksOrClass || ''
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save admission onboarding data.');
      }

      onComplete();
    } catch (err) {
      setError(err.message || 'Something went wrong while submitting onboarding form.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      maxWidth: '650px',
      width: '100%',
      backgroundColor: 'var(--s1)',
      border: '1px solid var(--border)',
      borderRadius: '16px',
      padding: '30px 24px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
      fontFamily: 'var(--font-outfit), sans-serif',
      color: 'var(--text)'
    }}>
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: 'var(--accent)' }}>BDPS Admission Form</h2>
        <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginTop: '6px', margin: 0 }}>Please fill in the onboarding details to complete your admission.</p>
        
        {/* Step Indicator Banners */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px' }}>
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              style={{
                width: '45px',
                height: '4px',
                borderRadius: '2px',
                backgroundColor: step >= s ? 'var(--accent)' : 'var(--border)',
                transition: 'background-color 0.3s'
              }}
            />
          ))}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, marginTop: '8px', textTransform: 'uppercase' }}>
          Step {step} of 4: {
            step === 1 ? 'Branch & Course Selection' : 
            step === 2 ? 'Personal Details' : 
            step === 3 ? 'Educational History' : 
            'Declaration & Sign-Off'
          }
        </div>
      </div>

      {error && (
        <div style={{ color: 'var(--red)', fontSize: '13px', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(245, 91, 107, 0.2)', backgroundColor: 'rgba(245, 91, 107, 0.05)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: BRANCH, COURSE & PHOTO */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Branch</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Secunderabad">Secunderabad</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Course Enrolling For</label>
              <select
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
              >
                <option value="PGDCA">PGDCA (Post Graduate Diploma)</option>
                <option value="DCA">DCA (Diploma in Computer Applications)</option>
                <option value="Tally Prime">Tally Prime & GST</option>
                <option value="MS Office">MS Office & Desktop Operations</option>
                <option value="Core Java">Core Java & Programming</option>
                <option value="Programming">Other Programming Track</option>
              </select>
            </div>
          </div>

          <div style={{ border: '1px dashed var(--border)', borderRadius: '12px', padding: '16px', textAlign: 'center', backgroundColor: 'var(--s2)' }}>
            <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '10px', textTransform: 'uppercase' }}>Passport Photograph</label>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              {passportPhoto ? (
                <div style={{ position: 'relative' }}>
                  <img src={passportPhoto} alt="Passport Photo Preview" style={{ width: '120px', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--border)' }} />
                  <button 
                    type="button" 
                    onClick={() => setPassportPhoto('')}
                    style={{ position: 'absolute', top: '-8px', right: '-8px', width: '22px', height: '22px', borderRadius: '50%', backgroundColor: 'var(--red)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold' }}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div style={{ width: '120px', height: '140px', border: '1px dashed var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--s1)', color: 'var(--muted)', fontSize: '12px' }}>
                  No Photo Chosen
                </div>
              )}

              {useWebcam ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <video ref={videoRef} autoPlay playsInline style={{ width: '240px', height: '180px', objectFit: 'cover', borderRadius: '8px', transform: 'scaleX(-1)' }} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={capturePhoto} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>Capture Snapshot</button>
                    <button type="button" onClick={stopWebcam} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} id="photo-upload-input" />
                  <label htmlFor="photo-upload-input" style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s1)', color: 'var(--text)', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>
                    Upload File
                  </label>
                  <button type="button" onClick={startWebcam} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}>
                    Take Snapshot
                  </button>
                </div>
              )}
              {webcamError && <span style={{ color: 'var(--red)', fontSize: '11px', marginTop: '4px' }}>{webcamError}</span>}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextStep}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer', marginTop: '10px' }}
          >
            Next: Personal Details
          </button>
        </div>
      )}

      {/* STEP 2: PERSONAL DETAILS */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Full Name (As on Certificate - BLOCK LETTERS)</label>
            <input
              type="text"
              placeholder="E.G. JOHN DOE"
              value={fullName}
              onChange={(e) => setFullName(e.target.value.toUpperCase())}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Father's / Husband's Name</label>
              <input
                type="text"
                placeholder="Name"
                value={fatherHusbandName}
                onChange={(e) => setFatherHusbandName(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Phone Number</label>
              <input
                type="tel"
                placeholder="Mobile Number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Nationality</label>
              <input
                type="text"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>State</label>
              <input
                type="text"
                placeholder="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Employment Status</label>
              <div style={{ display: 'flex', gap: '16px', padding: '10px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', cursor: 'pointer' }}>
                  <input type="radio" value="Employed" checked={employmentStatus === 'Employed'} onChange={() => setEmploymentStatus('Employed')} style={{ cursor: 'pointer' }} />
                  Employed
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', cursor: 'pointer' }}>
                  <input type="radio" value="Unemployed" checked={employmentStatus === 'Unemployed'} onChange={() => setEmploymentStatus('Unemployed')} style={{ cursor: 'pointer' }} />
                  Unemployed
                </label>
              </div>
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Marital Status</label>
              <div style={{ display: 'flex', gap: '16px', padding: '10px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', cursor: 'pointer' }}>
                  <input type="radio" value="Married" checked={maritalStatus === 'Married'} onChange={() => setMaritalStatus('Married')} style={{ cursor: 'pointer' }} />
                  Married
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', cursor: 'pointer' }}>
                  <input type="radio" value="Unmarried" checked={maritalStatus === 'Unmarried'} onChange={() => setMaritalStatus('Unmarried')} style={{ cursor: 'pointer' }} />
                  Unmarried
                </label>
              </div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Local Address</label>
            <textarea
              placeholder="Enter current address"
              value={localAddress}
              onChange={(e) => setLocalAddress(e.target.value)}
              rows={2}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase' }}>Permanent Address</label>
              <label style={{ fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--accent)', fontWeight: 600 }}>
                <input type="checkbox" checked={sameAsLocal} onChange={(e) => setSameAsLocal(e.target.checked)} style={{ cursor: 'pointer' }} />
                Same as Local Address
              </label>
            </div>
            <textarea
              placeholder="Enter permanent address"
              value={permanentAddress}
              onChange={(e) => setPermanentAddress(e.target.value)}
              disabled={sameAsLocal}
              rows={2}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: sameAsLocal ? 'var(--s1)' : 'var(--s2)', color: sameAsLocal ? 'var(--muted)' : 'var(--text)', fontSize: '13.5px', resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
            >
              Next: Educational Details
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: EDUCATIONAL HISTORY */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '13.5px', color: 'var(--muted)', margin: '0 0 4px 0' }}>Enter details of last examination passed or appeared. You can add multiple rows.</p>
          
          <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--s2)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--s1)' }}>
                  <th style={{ padding: '10px', textAlign: 'left', fontWeight: 600, color: 'var(--muted)', width: '40%' }}>Examination</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontWeight: 600, color: 'var(--muted)', width: '25%' }}>Month & Year</th>
                  <th style={{ padding: '10px', textAlign: 'left', fontWeight: 600, color: 'var(--muted)', width: '25%' }}>Class / Marks</th>
                  <th style={{ padding: '10px', textAlign: 'center', width: '10%' }}></th>
                </tr>
              </thead>
              <tbody>
                {educationHistory.map((edu, idx) => (
                  <tr key={idx} style={{ borderBottom: idx < educationHistory.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '8px' }}>
                      <input
                        type="text"
                        placeholder="e.g. SSC, Inter, Degree"
                        value={edu.examination}
                        onChange={(e) => handleEducationChange(idx, 'examination', e.target.value)}
                        style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--s1)', color: 'var(--text)', fontSize: '13px' }}
                      />
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input
                        type="text"
                        placeholder="e.g. Mar 2022"
                        value={edu.monthYear}
                        onChange={(e) => handleEducationChange(idx, 'monthYear', e.target.value)}
                        style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--s1)', color: 'var(--text)', fontSize: '13px' }}
                      />
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input
                        type="text"
                        placeholder="e.g. 85%, First"
                        value={edu.marksOrClass}
                        onChange={(e) => handleEducationChange(idx, 'marksOrClass', e.target.value)}
                        style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--s1)', color: 'var(--text)', fontSize: '13px' }}
                      />
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>
                      <button 
                        type="button" 
                        onClick={() => removeEducationRow(idx)}
                        disabled={educationHistory.length <= 1}
                        style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: educationHistory.length <= 1 ? 'not-allowed' : 'pointer', fontSize: '16px', opacity: educationHistory.length <= 1 ? 0.3 : 1 }}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={addEducationRow}
            style={{ alignSelf: 'flex-start', padding: '6px 14px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >
            + Add Another Exam Row
          </button>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
            >
              Next: Sign-Off
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: DECLARATION & SIGNATURE */}
      {step === 4 && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '14px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--s2)', fontSize: '12.5px', lineHeight: '1.6', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span>•</span>
              <span>Fees once paid will not be refunded in either full or part under any circumstances.</span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span>•</span>
              <span>I agree to abide by the Rules & Regulations of the Institution now in force and as amended or altered from time to time.</span>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', cursor: 'pointer', userSelect: 'none', padding: '4px 0' }}>
            <input 
              type="checkbox" 
              checked={declarationAccepted} 
              onChange={(e) => setDeclarationAccepted(e.target.checked)} 
              style={{ marginTop: '3px', cursor: 'pointer' }} 
            />
            <span style={{ fontWeight: 600 }}>I agree to the rules and regulations of the institution (Required)</span>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Place</label>
              <input
                type="text"
                placeholder="e.g. Hyderabad"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Date</label>
              <input
                type="date"
                value={applicationDate}
                onChange={(e) => setApplicationDate(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
          </div>

          <div style={{ border: '1px dashed var(--border)', borderRadius: '12px', padding: '16px', backgroundColor: 'var(--s2)' }}>
            <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, display: 'block', marginBottom: '10px', textTransform: 'uppercase' }}>Applicant Signature</label>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              {signature ? (
                <div style={{ position: 'relative' }}>
                  <img src={signature} alt="Signature Preview" style={{ width: '220px', height: '70px', objectFit: 'contain', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  <button 
                    type="button" 
                    onClick={() => setSignature('')}
                    style={{ position: 'absolute', top: '-8px', right: '-8px', width: '22px', height: '22px', borderRadius: '50%', backgroundColor: 'var(--red)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold' }}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100%' }}>
                  <canvas 
                    ref={canvasRef}
                    width={360}
                    height={100}
                    onMouseDown={startSignatureDrawing}
                    onMouseMove={drawSignature}
                    onMouseUp={stopSignatureDrawing}
                    onMouseLeave={stopSignatureDrawing}
                    onTouchStart={startSignatureDrawing}
                    onTouchMove={drawSignature}
                    onTouchEnd={stopSignatureDrawing}
                    style={{ width: '100%', maxWidth: '360px', height: '100px', backgroundColor: '#fff', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'crosshair', touchAction: 'none' }}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={clearSignature} style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontSize: '12px', cursor: 'pointer' }}>
                      Clear Drawing
                    </button>
                    <input type="file" accept="image/*" onChange={handleSignatureUpload} style={{ display: 'none' }} id="sig-upload-input" />
                    <label htmlFor="sig-upload-input" style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--s1)', color: 'var(--text)', fontSize: '12px', cursor: 'pointer', fontWeight: 600 }}>
                      Upload Signature Image
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => setStep(3)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {submitting ? (
                <>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 1s linear infinite' }} />
                  <span>Submitting Admission...</span>
                </>
              ) : 'Submit Admission'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
