'use client';

import { CheckCircle2, Award, GraduationCap, Users } from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';

export default function VisitorAboutPage() {
  const values = [
    {
      title: 'Practical, Real-Time Training',
      desc: 'We focus heavily on labs, assignments, and real-world project modules rather than mere syntax memorisation. Every lesson involves writing actual code.',
      icon: <GraduationCap size={24} style={{ color: 'var(--brand-orange)' }} />
    },
    {
      title: 'Industry Veteran Mentors',
      desc: 'Our trainers have over 10+ years of professional engineering experience working in top tier firms like Amazon, Microsoft, and TCS.',
      icon: <Users size={24} style={{ color: 'var(--brand-orange)' }} />
    },
    {
      title: 'Dedicated Placement Support',
      desc: 'We assist with resume building, mock interviews, placement tests, and coordinate directly with over 800+ hiring partners.',
      icon: <Award size={24} style={{ color: 'var(--brand-orange)' }} />
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
      <VisitorHeader />

      {/* Page Title Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '50px 24px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px 0' }}>About Naresh IT</h1>
          <p style={{ color: '#E2E8F0', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            Empowering tech aspirants with coding expertise and career launchpads.
          </p>
        </div>
      </section>

      {/* Core Values Section */}
      <main style={{ maxWidth: '1024px', margin: '0 auto', width: '100%', padding: '60px 24px', display: 'flex', flexDirection: 'column', gap: '50px' }}>
        
        {/* Legacy Block */}
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center' }} className="legacy-block">
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 16px 0' }}>
              Over 22+ Years of Software Training Excellence
            </h2>
            <p style={{ color: 'var(--text)', fontSize: '15px', lineHeight: 1.6, margin: '0 0 16px 0' }}>
              Founded in 2004, Naresh i Technologies (NareshIT) has grown to become India's leading training hub for software development. We have trained over 10+ lakh students, transitioning graduates and professionals into successful software careers.
            </p>
            <p style={{ color: 'var(--text)', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>
              Through structured interactive study plans, direct mentor guidance, and AI-assisted evaluations, we deliver a learning platform that bridges the gap between college curricula and enterprise demands.
            </p>
          </div>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '30px',
            borderRadius: '12px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.03)',
            border: '1px solid rgba(10, 42, 115, 0.05)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand-orange)', marginBottom: '4px' }}>22+</div>
              <div style={{ fontSize: '13px', color: 'var(--brand-blue)', fontWeight: 600 }}>Years of Legacy</div>
            </div>
            <div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand-orange)', marginBottom: '4px' }}>10L+</div>
              <div style={{ fontSize: '13px', color: 'var(--brand-blue)', fontWeight: 600 }}>Trained Students</div>
            </div>
            <div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand-orange)', marginBottom: '4px' }}>800+</div>
              <div style={{ fontSize: '13px', color: 'var(--brand-blue)', fontWeight: 600 }}>Hiring Partners</div>
            </div>
            <div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--brand-orange)', marginBottom: '4px' }}>95%+</div>
              <div style={{ fontSize: '13px', color: 'var(--brand-blue)', fontWeight: 600 }}>Career Success</div>
            </div>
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
                  border: '1px solid rgba(10, 42, 115, 0.05)',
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
                  backgroundColor: 'rgba(255, 117, 24, 0.08)',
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
