'use client';

import { useState, useEffect } from 'react';
import { 
  User, Mail, MapPin, Calendar, BookOpen, GraduationCap, Briefcase, Award, 
  CheckCircle, AlertCircle, Edit2, Save, X, Activity
} from 'lucide-react';
import { T } from '@/lib/lms-data';

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('lms');
  const [consumption, setConsumption] = useState(null);
  const [consumptionLoading, setConsumptionLoading] = useState(false);

  const fetchConsumption = async () => {
    setConsumptionLoading(true);
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch('/api/student/api-consumption', { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setConsumption(data.stats);
      }
    } catch (e) {
      console.error('Failed to load student consumption:', e);
    } finally {
      setConsumptionLoading(false);
    }
  };

  // Editable Form Fields
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('Online');
  const [careerGoal, setCareerGoal] = useState('');
  const [background, setBackground] = useState('');
  const [highestQualification, setHighestQualification] = useState('');
  const [passingYear, setPassingYear] = useState('');
  const [institution, setInstitution] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/student/onboarding', { headers });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to retrieve profile data.');
      }

      const u = data.user;
      setProfile(u);
      
      // Initialize edit fields
      setLocation(u.location || '');
      setMode(u.mode || 'Online');
      setCareerGoal(u.career_goal || '');
      setBackground(u.background || '');
      setHighestQualification(u.highest_qualification || '');
      setPassingYear(u.passing_year || '');
      setInstitution(u.institution || '');
      setDob(u.dob ? u.dob.slice(0, 10) : '');
      setGender(u.gender || 'Male');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchConsumption();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    setError('');
    setSuccessMsg('');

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
          location,
          mode,
          career_goal: careerGoal,
          background,
          highest_qualification: highestQualification,
          passing_year: passingYear,
          institution,
          dob: dob || null,
          gender
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save profile updates.');
      }

      setSuccessMsg('Your profile has been successfully updated!');
      setIsEditing(false);
      fetchProfile();
      
      // Clear success banner after 4 seconds
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Retrieving your LMS Profile...</div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: 'var(--red)', margin: '0 auto 16px auto' }} />
        <h3 style={{ color: 'var(--text)' }}>Failed to load Profile</h3>
        <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: 14 }}>{error}</p>
        <button onClick={fetchProfile} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', cursor: 'pointer', marginTop: '12px' }}>
          Retry
        </button>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div style={{ padding: '30px 24px', maxWidth: '900px', margin: '0 auto', fontFamily: 'var(--font-outfit), sans-serif', color: 'var(--text)' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '-0.03em' }}>
            <User style={{ color: 'var(--accent)' }} /> My LMS Profile
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginTop: '4px', margin: 0 }}>
            Manage your personal, educational, and program credentials.
          </p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 650,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Edit2 size={14} /> Edit Profile
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(false)}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'transparent',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 650,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <X size={14} /> Cancel
          </button>
        )}
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2F855A', backgroundColor: 'rgba(72, 187, 120, 0.1)', border: '1px solid rgba(72, 187, 120, 0.2)', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13.5px' }}>
          <CheckCircle size={16} /> {successMsg}
        </div>
      )}

      {/* Error Notification Banner */}
      {error && isEditing && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--red)', backgroundColor: 'rgba(245, 91, 107, 0.05)', border: '1px solid rgba(245, 91, 107, 0.2)', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13.5px' }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Profile Overview Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        {/* User Card */}
        <div style={{
          backgroundColor: 'var(--s1)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'var(--accent)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            fontWeight: 800
          }}>
            {getInitials(profile?.full_name)}
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>{profile?.full_name}</h2>
            <div style={{ display: 'flex', gap: '16px', marginTop: '6px', color: 'var(--muted)', fontSize: '13.5px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Mail size={14} /> {profile?.email}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={14} /> {profile?.location || 'No Location Saved'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--s2)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                {profile?.mode || 'Online'}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        {!isEditing && (
          <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '2px', width: '100%' }}>
            <button 
              onClick={() => setActiveTab('lms')}
              style={{ padding: '8px 16px', fontSize: '13.5px', fontWeight: 700, backgroundColor: 'transparent', border: 'none', borderBottom: activeTab === 'lms' ? '2.5px solid var(--accent)' : 'none', color: activeTab === 'lms' ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}
            >
              LMS Dashboard Profile
            </button>
            <button 
              onClick={() => setActiveTab('admission')}
              style={{ padding: '8px 16px', fontSize: '13.5px', fontWeight: 700, backgroundColor: 'transparent', border: 'none', borderBottom: activeTab === 'admission' ? '2.5px solid var(--accent)' : 'none', color: activeTab === 'admission' ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}
            >
              BDPS Admission Form
            </button>
            <button 
              onClick={() => setActiveTab('ai-quota')}
              style={{ padding: '8px 16px', fontSize: '13.5px', fontWeight: 700, backgroundColor: 'transparent', border: 'none', borderBottom: activeTab === 'ai-quota' ? '2.5px solid var(--accent)' : 'none', color: activeTab === 'ai-quota' ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s' }}
            >
              AI Tutoring Quota
            </button>
          </div>
        )}

        {/* Edit and View Grid */}
        {!isEditing ? (
          activeTab === 'lms' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', width: '100%' }}>
              {/* Column 1: Personal Details */}
              <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <User size={16} style={{ color: 'var(--accent)' }} /> Personal Details
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Gender</span>
                    <span style={{ fontWeight: 600 }}>{profile?.gender || 'Not Specified'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Date of Birth</span>
                    <span style={{ fontWeight: 600 }}>{profile?.dob ? new Date(profile.dob).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Not Specified'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Location</span>
                    <span style={{ fontWeight: 600 }}>{profile?.location || '-'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Study Mode</span>
                    <span style={{ fontWeight: 600 }}>{profile?.mode || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Column 2: Academic Details */}
              <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <GraduationCap size={16} style={{ color: 'var(--accent)' }} /> Academic Credentials
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Highest Qualification</span>
                    <span style={{ fontWeight: 600 }}>{profile?.highest_qualification || 'Not Specified'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Year of Passing</span>
                    <span style={{ fontWeight: 600 }}>{profile?.passing_year || 'Not Specified'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>University / College</span>
                    <span style={{ fontWeight: 600 }}>{profile?.institution || 'Not Specified'}</span>
                  </div>
                </div>
              </div>

              {/* Full-width Details: Goals and Background */}
              <div style={{ gridColumn: 'span 2', backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <Briefcase size={16} style={{ color: 'var(--accent)' }} /> Career Focus & Background
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', fontSize: '13.5px' }}>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>CAREER OBJECTIVES / GOALS</span>
                    <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.5 }}>{profile?.career_goal || 'No objective saved yet.'}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>TECHNICAL / ACADEMIC BACKGROUND</span>
                    <p style={{ margin: 0, fontWeight: 500, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{profile?.background || 'No background description saved yet.'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'admission' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '20px', width: '100%', alignItems: 'start' }}>
              {/* Left Column: Photo & Signature */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Passport Photograph</span>
                  {profile?.passport_photo ? (
                    <img src={profile.passport_photo} alt="Passport Photo" style={{ width: '130px', height: '150px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  ) : (
                    <div style={{ width: '130px', height: '150px', borderRadius: '8px', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--s2)', color: 'var(--muted)', fontSize: '12px' }}>No Photo</div>
                  )}
                  <div style={{ marginTop: '12px', fontSize: '13.5px', fontWeight: 'bold', color: 'var(--accent)' }}>
                    {profile?.course_name || 'No Course Chosen'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                    Branch: {profile?.branch || 'Not Specified'}
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>Signature</span>
                  {profile?.signature ? (
                    <img src={profile.signature} alt="Signature" style={{ width: '100%', height: '60px', objectFit: 'contain', backgroundColor: '#fff', padding: '4px', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  ) : (
                    <div style={{ width: '100%', height: '60px', borderRadius: '8px', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--s2)', color: 'var(--muted)', fontSize: '12px' }}>No Signature</div>
                  )}
                  <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--muted)', textAlign: 'center' }}>
                    Place: {profile?.place || '-'}<br />
                    Date: {profile?.application_date ? new Date(profile.application_date).toLocaleDateString() : '-'}
                  </div>
                </div>
              </div>

              {/* Right Column: Complete Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px', color: 'var(--accent)' }}>
                    Personal Admission Details
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '13.5px' }}>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>FATHER'S / HUSBAND'S NAME</span>
                      <span style={{ fontWeight: 650 }}>{profile?.father_husband_name || '-'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>PHONE NUMBER</span>
                      <span style={{ fontWeight: 650 }}>{profile?.phone_number || '-'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>NATIONALITY</span>
                      <span style={{ fontWeight: 650 }}>{profile?.nationality || 'Indian'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>STATE</span>
                      <span style={{ fontWeight: 650 }}>{profile?.state || '-'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>EMPLOYMENT STATUS</span>
                      <span style={{ fontWeight: 650 }}>{profile?.employment_status || '-'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>MARITAL STATUS</span>
                      <span style={{ fontWeight: 650 }}>{profile?.marital_status || '-'}</span>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>LOCAL ADDRESS</span>
                      <span style={{ fontWeight: 500, lineHeight: '1.4' }}>{profile?.local_address || '-'}</span>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 600 }}>PERMANENT ADDRESS</span>
                      <span style={{ fontWeight: 500, lineHeight: '1.4' }}>{profile?.permanent_address || '-'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px', color: 'var(--accent)' }}>
                    Educational Examination Records
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>
                          <th style={{ padding: '8px', fontWeight: 600 }}>Examination</th>
                          <th style={{ padding: '8px', fontWeight: 600 }}>Month & Year</th>
                          <th style={{ padding: '8px', fontWeight: 600 }}>Class / Marks Obtained</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          let list = [];
                          try {
                            list = JSON.parse(profile?.education_history || '[]');
                          } catch (e) {}
                          if (list.length === 0) {
                            return (
                              <tr>
                                <td colSpan="3" style={{ padding: '12px', textAlign: 'center', color: 'var(--muted)' }}>No academic records available.</td>
                              </tr>
                            );
                          }
                          return list.map((edu, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '8px', fontWeight: 600 }}>{edu.examination || '-'}</td>
                              <td style={{ padding: '8px' }}>{edu.monthYear || '-'}</td>
                              <td style={{ padding: '8px' }}>{edu.marksOrClass || '-'}</td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', width: '100%' }}>
              <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <Activity size={16} style={{ color: 'var(--accent)' }} /> AI Tutoring Usage & Quota
                </h3>
                
                {consumptionLoading ? (
                  <div style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', padding: '20px 0' }}>Loading AI quota usage details...</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '13.5px' }}>
                    
                    {/* Voice minute progress bar */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: 600 }}>
                        <span>Daily Tutoring Voice Cap</span>
                        <span style={{ color: 'var(--accent)' }}>
                          {Math.floor((consumption?.voice_seconds_used || 0) / 60)} / 30 mins used
                        </span>
                      </div>
                      <div style={{ flex: 1, height: '8px', backgroundColor: 'var(--s2)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.min(100, ((consumption?.voice_seconds_used || 0) / 1800) * 100)}%`, 
                          height: '100%', 
                          backgroundColor: ((consumption?.voice_seconds_used || 0) >= 1800) ? 'var(--red)' : 'var(--accent)', 
                          transition: 'width 0.4s ease' 
                        }} />
                      </div>
                    </div>

                    {/* Token usage counter */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '10px' }}>
                      <div style={{ backgroundColor: 'var(--s2)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>AI Questions Asked</span>
                        <span style={{ fontSize: '20px', fontWeight: 800, marginTop: '4px', display: 'block' }}>
                          {consumption?.api_calls || 0} calls
                        </span>
                      </div>
                      <div style={{ backgroundColor: 'var(--s2)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--muted)', display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Approx. Tokens Consumed</span>
                        <span style={{ fontSize: '20px', fontWeight: 800, marginTop: '4px', display: 'block' }}>
                          {consumption?.tokens_consumed?.toLocaleString() || 0} tokens
                        </span>
                      </div>
                    </div>

                    {/* Security limits info */}
                    <div style={{ backgroundColor: 'rgba(255, 179, 0, 0.05)', border: '1px solid rgba(255, 179, 0, 0.2)', padding: '14px', borderRadius: '12px', color: 'var(--text)', fontSize: '12.5px', marginTop: '10px' }}>
                      <strong>Daily Security Allowance Note:</strong> Access to the AI voice tutor has a soft limit of 30 minutes of voice stream activity per day to manage local hardware loads. Your transcript and chat memory context are automatically secure and private.
                    </div>

                  </div>
                )}
              </div>
            </div>
          )
        ) : (
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Card 1: Personal Form */}
              <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Personal Data</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>DATE OF BIRTH</label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>GENDER</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>LOCATION (CITY)</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDY MODE</label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Card 2: Academic Form */}
              <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Education</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>HIGHEST QUALIFICATION</label>
                      <input
                        type="text"
                        value={highestQualification}
                        onChange={(e) => setHighestQualification(e.target.value)}
                        placeholder="e.g. BCA, B.Tech"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>PASSING YEAR</label>
                      <input
                        type="text"
                        value={passingYear}
                        onChange={(e) => setPassingYear(e.target.value)}
                        placeholder="2025"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>COLLEGE / UNIVERSITY</label>
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Professional details fields */}
              <div style={{ gridColumn: 'span 2', backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Goals & Professional Background</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>CAREER OBJECTIVES / GOALS</label>
                    <input
                      type="text"
                      value={careerGoal}
                      onChange={(e) => setCareerGoal(e.target.value)}
                      placeholder="e.g. Full-stack Python Developer"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>EDUCATIONAL / TECHNICAL BACKGROUND DESCRIPTION</label>
                    <textarea
                      value={background}
                      onChange={(e) => setBackground(e.target.value)}
                      rows={4}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={saveLoading}
                style={{
                  padding: '10px 24px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'transparent',
                  color: 'var(--text)',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveLoading}
                style={{
                  padding: '10px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--accent)',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Save size={16} />
                {saveLoading ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
