'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, Award, GraduationCap, Users } from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';

export default function VisitorAboutPage() {
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch('/api/visitor/cms')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.config) {
          setCms(data.config);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const branding = cms?.branding || {
    title: 'BDPS Computer Education',
    shortName: 'BDPS',
    tagline: 'Empowering Kakinada with professional computer applications and programming literacy since 2006.',
    establishedYear: 2006
  };

  const stats = cms?.stats || [
    { label: 'Years of Legacy', value: '20', suffix: '+', description: 'Years of IT education' },
    { label: 'Trained Students', value: '12,000', suffix: '+', description: 'Students graduated & trained' },
    { label: 'Hiring Partners', value: '800', suffix: '+', description: 'Registered hiring partners' },
    { label: 'Career Success', value: '94', suffix: '%', description: 'Career placement success rate' }
  ];

  const values = [
    {
      title: 'Practical, Real-Time Training',
      desc: 'We focus heavily on desktop configurations, spreadsheets, data structures, and real-world project modules rather than mere syntax memorisation. Every lesson involves writing actual code.',
      icon: <GraduationCap size={24} style={{ color: 'var(--brand-orange)' }} />
    },
    {
      title: 'Industry Veteran Mentors',
      desc: `Our trainers have over 10+ years of professional technical training experience, specialized in computer diplomas, database systems, and networking tracks.`,
      icon: <Users size={24} style={{ color: 'var(--brand-orange)' }} />
    },
    {
      title: 'Dedicated Placement Support',
      desc: 'We assist with technical resume building, mock viva-voce presentation preparation, and coordinate referrals directly with hiring companies.',
      icon: <Award size={24} style={{ color: 'var(--brand-orange)' }} />
    }
  ];

  return (
    <div className="visitor-theme" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <VisitorHeader />

      {/* Page Title Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '50px 24px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px 0' }}>About {branding.shortName}</h1>
          <p style={{ color: '#E2E8F0', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            Empowering tech aspirants with computing skills and career launchpads.
          </p>
        </div>
      </section>

      {/* Core Values Section */}
      <main style={{ maxWidth: '1024px', margin: '0 auto', width: '100%', padding: '60px 24px', display: 'flex', flexDirection: 'column', gap: '50px' }}>
        
        {/* Legacy Block */}
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }} className="legacy-block">
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 16px 0' }}>
              Over {new Date().getFullYear() - branding.establishedYear} Years of Software Training Excellence
            </h2>
            <p style={{ color: 'var(--text)', fontSize: '15px', lineHeight: 1.6, margin: '0 0 16px 0' }}>
              {branding.title} ({branding.shortName}) has grown to become Kakinada's premier training hub for computer applications and software programming. We have successfully trained and graduated thousands of students, transitioning them into administrative, accounting, and software roles.
            </p>
            <p style={{ color: 'var(--text)', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>
              Through structured interactive study plans, direct mentor guidance, and practical desktop configurations in our labs, we deliver a learning platform that bridges the gap between college curricula and local business/enterprise demands.
            </p>
          </div>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: '12px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.03)',
            border: '1px solid rgba(15, 118, 110, 0.05)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            textAlign: 'center'
          }}>
            {stats.slice(0, 4).map((s, idx) => (
              <div key={idx}>
                <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand-orange)', marginBottom: '4px' }}>{s.value}{s.suffix}</div>
                <div style={{ fontSize: '13px', color: 'var(--brand-blue)', fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Beliefs Grid */}
        <section>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 30px 0', textAlign: 'center' }}>
            Our Core Beliefs
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            {values.map((v, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: '#ffffff',
                  padding: '24px',
                  borderRadius: '10px',
                  border: '1px solid rgba(15, 118, 110, 0.05)',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(180, 83, 9, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {v.icon}
                </div>
                <h3 style={{ fontSize: '16.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0 }}>
                  {v.title}
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

      </main>

      <VisitorFooter />

      {/* Legacy block grid layout responsive override */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .legacy-block {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
