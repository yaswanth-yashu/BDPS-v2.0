'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Users, BarChart3, Plus, ArrowRight, Layers, ShieldCheck, FileText, CheckSquare } from 'lucide-react';
import { T } from '@/lib/lms-data';
import { useMediaQuery, isMobileMQ } from '@/lib/useMediaQuery';
import { getCourses, getBatches, getNotifications, getCertificates } from '@/lib/frappe';

export default function AdminHomePage() {
  const router = useRouter();
  const isMobile = useMediaQuery(isMobileMQ);
  
  // Dashboard state
  const [stats, setStats] = useState({ courses: 0, batches: 0, students: 0, leads: 0, convertedLeads: 0 });
  const [activities, setActivities] = useState([]);
  const [unreadAlertCount, setUnreadAlertCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('next_jwt_token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    Promise.all([
      fetch('/api/admin/statistics', { headers }).then(res => res.json()),
      getNotifications().catch(() => [])
    ]).then(([data, alerts]) => {
      if (data.success) {
        setStats(data.stats || { courses: 0, batches: 0, students: 0, leads: 0, convertedLeads: 0 });
        setActivities(data.activities || []);
      }
      setUnreadAlertCount(alerts.filter(a => !a.read).length);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const containerPadding = isMobile ? '70px 16px 32px 16px' : '40px';

  const kpis = [
    { title: 'Enrolled Students', count: stats.students, route: '/admin/users', color: T.purple, Icon: Users, unit: 'students' },
    { title: 'Cohort Batches', count: stats.batches, route: '/admin/batches', color: T.accent, Icon: Layers, unit: 'cohorts' },
    { title: 'Syllabus Courses', count: stats.courses, route: '/admin/courses', color: T.green, Icon: BookOpen, unit: 'courses' },
    { title: 'CRM Lead Conversion', count: stats.leads ? Math.round((stats.convertedLeads / stats.leads) * 100) : 0, route: '/admin/leads', color: T.amber, Icon: BarChart3, unit: '%' }
  ];

  const shortcuts = [
    { title: 'Create batch group', desc: 'Deploy new student batches.', route: '/admin/batches', Icon: Plus },
    { title: 'Syllabus builder', desc: 'Structure programs and topics.', route: '/admin/courses', Icon: BookOpen },
    { title: 'Certificate registry', desc: 'Manage issued credentials.', route: '/admin/certs', Icon: ShieldCheck },
    { title: 'Leads Inbox', desc: 'Process pending counseling inquiries.', route: '/admin/leads', Icon: FileText }
  ];

  return (
    <div style={{
      padding: containerPadding,
      maxWidth: 1150,
      margin: '0 auto',
      fontFamily: 'var(--font-outfit), sans-serif'
    }}>
      {/* Header section */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 28
      }}>
        <div>
          <h1 style={{
            color: T.text,
            fontSize: isMobile ? 22 : 28,
            fontWeight: 700,
            margin: 0,
            letterSpacing: '-0.04em',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            Hey, Administrator 👋
          </h1>
          <p style={{ color: T.muted, fontSize: isMobile ? 13.5 : 14.5, marginTop: 4, margin: 0 }}>
            LMS Dashboard & operational console.
          </p>
        </div>

        <button
          onClick={() => router.push('/admin/courses')}
          style={{
            background: T.purple,
            color: '#fff',
            border: 'none',
            padding: '9px 16px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
          }}
        >
          <Plus size={16} /> New Course
        </button>
      </div>

      {/* Stats Summary Alert Banner */}
      {unreadAlertCount > 0 && (
        <div 
          onClick={() => router.push('/admin/alerts')}
          style={{
            background: 'rgba(155, 110, 248, 0.05)',
            border: `1px solid rgba(155, 110, 248, 0.15)`,
            borderRadius: 12,
            padding: '14px 18px',
            marginBottom: 24,
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            transition: 'border-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = T.purple}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(155, 110, 248, 0.15)'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: T.text }}>
            <span style={{ display: 'flex', width: 8, height: 8, background: T.purple, borderRadius: '50%' }} />
            <span>You have <strong>{unreadAlertCount}</strong> unread notifications and submissions waiting for review.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: T.purple, fontWeight: 600 }}>
            Review Alerts <ArrowRight size={14} />
          </div>
        </div>
      )}

      {/* KPI Banners Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)',
        gap: 16,
        marginBottom: 28
      }}>
        {kpis.map((kpi) => {
          const Icon = kpi.Icon;
          return (
            <div
              key={kpi.title}
              onClick={() => router.push(kpi.route)}
              style={{
                background: T.s1,
                border: `1px solid ${T.border}`,
                borderRadius: 14,
                padding: 20,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                gap: 12
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = kpi.color;
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = T.border;
                e.currentTarget.style.transform = 'none';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: T.muted, fontWeight: 600 }}>{kpi.title}</span>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: `${kpi.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={16} color={kpi.color} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span style={{ fontSize: '26px', fontWeight: 850, color: T.text, letterSpacing: '-0.04em' }}>
                  {loading ? '...' : kpi.count}
                </span>
                <span style={{ fontSize: '12px', color: T.muted }}>{kpi.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Activity Feed & Quick Actions */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '3fr 2fr',
        gap: 20
      }}>
        {/* Left: Recent Activity Feed */}
        <div style={{
          background: T.s1,
          border: `1px solid ${T.border}`,
          borderRadius: 14,
          padding: 24
        }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700, color: T.text }}>
            Recent Activity Log
          </h3>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: `3px solid ${T.border}`, borderTopColor: T.purple, animation: 'spin 1s linear infinite' }} />
            </div>
          ) : activities.length === 0 ? (
            <p style={{ color: T.muted, fontSize: '13px', margin: 0, textAlign: 'center', padding: '24px 0' }}>
              No operational events logged in the last 24 hours.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {activities.map((act) => (
                <div 
                  key={act.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: T.s2,
                    border: `1px solid ${T.border}`,
                    fontSize: '13px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 650, color: T.text, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ 
                        width: '6px', 
                        height: '6px', 
                        borderRadius: '50%', 
                        backgroundColor: act.type === 'conversion' ? T.green : act.type === 'enrollment' ? T.purple : T.accent
                      }} />
                      {act.title}
                    </div>
                    <div style={{ color: T.muted, fontSize: '12.5px', marginTop: '2px' }}>{act.desc}</div>
                  </div>
                  <div style={{ fontSize: '11px', color: T.muted, alignSelf: 'flex-start' }}>
                    {new Date(act.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Quick Tools */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{
            background: T.s1,
            border: `1px solid ${T.border}`,
            borderRadius: 14,
            padding: 24
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700, color: T.text }}>
              Quick Action Shortcuts
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
              {shortcuts.map((sc) => {
                const SIcon = sc.Icon;
                return (
                  <div
                    key={sc.title}
                    onClick={() => router.push(sc.route)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      cursor: 'pointer',
                      transition: 'border-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = T.purple}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = T.border}
                  >
                    <div style={{ color: T.purple }}>
                      <SIcon size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: T.text, fontSize: '13px' }}>{sc.title}</div>
                      <div style={{ color: T.muted, fontSize: '12px', marginTop: '2px' }}>{sc.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{
            background: T.s1,
            border: `1px solid ${T.border}`,
            borderRadius: 14,
            padding: 16,
            textAlign: 'center',
            color: T.muted,
            fontSize: '12px',
            lineHeight: 1.4
          }}>
            💡 Use the left sidebar navigation to drill down into active course contents, quizzes, assignments, and statistics.
          </div>
        </div>
      </div>
    </div>
  );
}
