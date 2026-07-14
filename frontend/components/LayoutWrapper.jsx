'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import AdminSidebar from './AdminSidebar';
import { T } from '@/lib/lms-data';

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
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
  const isVisitorPage = pathname === '/' || pathname === '/about' || pathname === '/contact' || pathname.startsWith('/courses');
  const isInstructorPage = pathname.startsWith('/instructor');

  // 1. Intercept student page views for onboarding completion
  const isOnboardingRequired = user && user.role === 'Student' && user.onboarding_complete === 0 && !isVisitorPage && !isAuthPage;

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
    return <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>{children}</div>;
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
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('Online');
  const [careerGoal, setCareerGoal] = useState('');
  const [background, setBackground] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/student/onboarding', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          location,
          mode,
          career_goal: careerGoal,
          background
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit onboarding.');
      }

      onComplete();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      maxWidth: '500px',
      width: '100%',
      backgroundColor: 'var(--s1)',
      border: '1px solid var(--border)',
      borderRadius: '16px',
      padding: '36px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0 }}>Welcome to Vyomanta LMS</h2>
        <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginTop: '6px' }}>Let's finish setting up your account profile.</p>
      </div>

      {error && (
        <div style={{ color: 'var(--red)', fontSize: '13px', padding: '10px', borderRadius: '8px', border: '1px solid rgba(245, 91, 107, 0.2)', backgroundColor: 'rgba(245, 91, 107, 0.05)', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {step === 1 ? (
        <div>
          <p style={{ fontSize: '14.5px', lineHeight: '1.6', color: 'var(--text)', marginBottom: '24px' }}>
            Hi <strong>{user.name || 'Student'}</strong>! To unlock your course dashboard and connect with instructors, please fill in your location and preferred method of study.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>YOUR CURRENT CITY / LOCATION</label>
              <input
                type="text"
                placeholder="e.g. Ameerpet, Hyderabad"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>STUDY MODE</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          </div>
          <button
            onClick={() => setStep(2)}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
          >
            Next
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>WHAT IS YOUR MAIN CAREER GOAL?</label>
              <input
                type="text"
                placeholder="e.g. Full-stack Python Developer"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>TELL US ABOUT YOUR ACADEMIC/PROFESSIONAL BACKGROUND</label>
              <textarea
                placeholder="e.g. Completed BCA in 2025, beginner in HTML/CSS."
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', resize: 'vertical' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'transparent', color: 'var(--text)', fontWeight: 600, cursor: 'pointer' }}
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'var(--accent)', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
            >
              {submitting ? 'Saving...' : 'Finish Setup'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
