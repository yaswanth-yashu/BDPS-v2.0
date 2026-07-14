'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  GraduationCap, Users, BookOpen, LogOut, AlertCircle, CheckCircle, ChevronRight, BarChart 
} from 'lucide-react';

export default function InstructorPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [roster, setRoster] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [error, setError] = useState(null);

  // Authenticated user check
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('frappe_user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser(parsed);
        } catch (e) {}
      } else {
        router.replace('/login');
      }
    }
  }, [router]);

  // Load instructor batches
  useEffect(() => {
    if (user) {
      async function fetchBatches() {
        try {
          const res = await fetch('/api/instructor/batches');
          if (!res.ok) {
            if (res.status === 403) {
              throw new Error('Access Denied: You must be logged in as an Instructor.');
            }
            throw new Error('Failed to retrieve assigned batches.');
          }
          const data = await res.json();
          setBatches(data.batches || []);
          if (data.batches && data.batches.length > 0) {
            setSelectedBatch(data.batches[0].name);
          }
        } catch (err) {
          setError(err.message);
        } finally {
          setLoadingBatches(false);
        }
      }
      fetchBatches();
    }
  }, [user]);

  // Load roster when selected batch changes
  useEffect(() => {
    if (selectedBatch) {
      async function fetchRoster() {
        setLoadingRoster(true);
        try {
          const res = await fetch(`/api/instructor/batches?batch_id=${encodeURIComponent(selectedBatch)}`);
          if (!res.ok) {
            throw new Error('Failed to retrieve student roster.');
          }
          const data = await res.json();
          setRoster(data.roster || []);
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingRoster(false);
        }
      }
      fetchRoster();
    }
  }, [selectedBatch]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('frappe_user');
      localStorage.removeItem('frappe_sid');
    }
    router.replace('/login');
  };

  if (loadingBatches) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifycontent: 'center', color: 'var(--text)', backgroundColor: 'var(--bg)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, margin: '0 auto' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Loading assigned batches...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header Bar */}
      <header style={{
        backgroundColor: 'var(--s1)',
        borderBottom: '1px solid var(--border)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            backgroundColor: 'var(--brand-blue)',
            color: '#ffffff',
            padding: '6px 10px',
            borderRadius: '6px',
            fontWeight: 800,
            fontSize: '16px'
          }}>
            NIT
          </div>
          <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: '15.5px' }}>Instructor Portal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ fontSize: '13.5px', color: 'var(--muted)', fontWeight: 600 }}>{user?.email}</span>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              backgroundColor: 'rgba(244, 63, 94, 0.1)',
              color: 'var(--red)',
              padding: '6px 14px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '13px'
            }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      {/* Main Panel Content */}
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        padding: '40px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
        flex: 1
      }}>
        {error ? (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <AlertCircle size={48} style={{ color: 'var(--red)', margin: '0 auto 16px auto' }} />
            <h3>Workspace Locked</h3>
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>{error}</p>
          </div>
        ) : (
          <>
            {/* Cohorts Picker */}
            <div style={{
              backgroundColor: 'var(--s1)',
              padding: '24px',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 15px rgba(0,0,0,0.01)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <GraduationCap style={{ color: 'var(--accent)' }} /> Select Assigned Batch
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '13px', marginTop: '4px' }}>
                  Choose a cohort to review progress indices and grading roster sheets.
                </p>
              </div>

              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                style={{
                  padding: '10px 16px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                  outline: 'none',
                  fontSize: '14px',
                  backgroundColor: 'var(--s2)',
                  color: 'var(--text)',
                  fontWeight: 600,
                  minWidth: '260px'
                }}
              >
                {batches.map((batch) => (
                  <option key={batch.name} value={batch.name}>
                    {batch.title || batch.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Roster Table */}
            <div style={{
              backgroundColor: 'var(--s1)',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
              overflow: 'hidden'
            }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={18} style={{ color: 'var(--accent)' }} />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>Enrolled Student Roster</h3>
              </div>

              {loadingRoster ? (
                <div style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
                </div>
              ) : roster.length === 0 ? (
                <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--muted)' }}>
                  <BookOpen size={48} style={{ margin: '0 auto 16px auto', opacity: 0.4 }} />
                  <h4 style={{ margin: 0 }}>No students enrolled</h4>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>There are currently no active students mapped to this batch.</p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--muted)', fontWeight: 600 }}>
                        <th style={{ padding: '14px 20px' }}>Student Name</th>
                        <th style={{ padding: '14px 20px' }}>Email Address</th>
                        <th style={{ padding: '14px 20px' }}>Current Study Point</th>
                        <th style={{ padding: '14px 20px', width: '220px' }}>Progress Index</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roster.map((student, idx) => (
                        <tr 
                          key={idx} 
                          style={{ borderBottom: '1px solid var(--border)', color: 'var(--text)' }}
                        >
                          <td style={{ padding: '14px 20px', fontWeight: 600 }}>{student.member_name || 'Anonymous'}</td>
                          <td style={{ padding: '14px 20px', color: 'var(--muted)' }}>{student.member}</td>
                          <td style={{ padding: '14px 20px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <BookOpen size={12} style={{ color: 'var(--accent)' }} /> {student.current_lesson || 'Not Started'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ flex: 1, height: '6px', backgroundColor: 'var(--s3)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${student.progress || 0}%`, height: '100%', backgroundColor: 'var(--green)', borderRadius: '3px' }} />
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--green)', minWidth: '32px', textAlign: 'right' }}>
                                {student.progress || 0}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
