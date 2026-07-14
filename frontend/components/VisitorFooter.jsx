'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Youtube, Instagram, ArrowRight, ShieldCheck } from 'lucide-react';

export default function VisitorFooter() {
  const currentYear = new Date().getFullYear();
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
    phone: '+91 83099 74799',
    email: 'bdpsdocs@gmail.com',
    logoText: 'BDPS'
  };

  const branches = cms?.branches || [
    {
      name: 'Kakinada Campus (Corporate HQ)',
      address: 'Flat No. 1, Sai Prameela Apartment, B-Block, Backside Ulavacharu Restaurant, Nagamallithota Junction, Pithapuram Road, Kakinada - 533003',
      phone: '+91 83099 74799',
      email: 'bdpsdocs@gmail.com'
    }
  ];

  const courseLinks = [
    { label: 'PGDCA Diploma', href: '/courses' },
    { label: 'Core Java Certification', href: '/courses' },
    { label: 'Tally Prime Accounting', href: '/courses' },
    { label: 'C Language & Web Dev', href: '/courses' },
    { label: 'Academic Projects Lab', href: '/courses' }
  ];

  const quickLinks = [
    { label: 'Upcoming Batches', href: '/courses' },
    { label: `About ${branding.shortName}`, href: '/about' },
    { label: 'Services Offered', href: '/courses' },
    { label: 'Student Reviews', href: '/' },
    { label: 'Contact Us', href: '/contact' }
  ];

  return (
    <footer style={{
      backgroundColor: '#090E1A',
      color: '#A0AEC0',
      padding: '70px 24px 30px 24px',
      fontSize: '14px',
      borderTop: '4px solid var(--brand-orange)'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '40px',
        marginBottom: '50px'
      }}>
        {/* Column 1: Info & Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              backgroundColor: '#ffffff',
              color: 'var(--brand-blue)',
              padding: '6px 10px',
              borderRadius: '6px',
              fontWeight: 800,
              fontSize: '18px'
            }}>
              {branding.logoText.charAt(0)}<span style={{ color: 'var(--brand-orange)' }}>{branding.logoText.slice(1)}</span>
            </div>
            <span style={{ color: '#ffffff', fontSize: '18px', fontWeight: 800, letterSpacing: '0.5px' }}>{branding.title}</span>
          </div>
          <p style={{ lineHeight: 1.6, fontSize: '13.5px' }}>
            {branding.tagline}
          </p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            {[
              { icon: <Facebook size={18} />, href: 'https://facebook.com' },
              { icon: <Twitter size={18} />, href: 'https://twitter.com' },
              { icon: <Linkedin size={18} />, href: 'https://linkedin.com' },
              { icon: <Youtube size={18} />, href: 'https://youtube.com' },
              { icon: <Instagram size={18} />, href: 'https://instagram.com' }
            ].map((social, idx) => (
              <a
                key={idx}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--brand-orange)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Column 2: Popular Courses */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h4 style={{ color: '#ffffff', fontSize: '16px', fontWeight: 700, borderBottom: '2px solid rgba(255,255,255,0.06)', paddingBottom: '10px', width: 'fit-content' }}>
            Popular Programs
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {courseLinks.map((course, idx) => (
              <li key={idx}>
                <Link
                  href={course.href}
                  style={{
                    color: '#A0AEC0',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = '#ffffff';
                    e.target.style.paddingLeft = '6px';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = '#A0AEC0';
                    e.target.style.paddingLeft = '0px';
                  }}
                >
                  <ArrowRight size={12} style={{ color: 'var(--brand-orange)' }} /> {course.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Quick Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h4 style={{ color: '#ffffff', fontSize: '16px', fontWeight: 700, borderBottom: '2px solid rgba(255,255,255,0.06)', paddingBottom: '10px', width: 'fit-content' }}>
            Quick Links
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {quickLinks.map((link, idx) => (
              <li key={idx}>
                <Link
                  href={link.href}
                  style={{
                    color: '#A0AEC0',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = '#ffffff';
                    e.target.style.paddingLeft = '6px';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = '#A0AEC0';
                    e.target.style.paddingLeft = '0px';
                  }}
                >
                  <ArrowRight size={12} style={{ color: 'var(--brand-orange)' }} /> {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Address Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h4 style={{ color: '#ffffff', fontSize: '16px', fontWeight: 700, borderBottom: '2px solid rgba(255,255,255,0.06)', paddingBottom: '10px', width: 'fit-content' }}>
            Contact HQ
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <MapPin size={18} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <p style={{ margin: 0, lineHeight: 1.5 }}>
                {branches[0]?.address}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Phone size={16} style={{ color: 'var(--brand-orange)' }} />
              <a href={`tel:${branding.phone}`} style={{ color: '#A0AEC0', textDecoration: 'none' }}>{branding.phone}</a>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Mail size={16} style={{ color: 'var(--brand-orange)' }} />
              <a href={`mailto:${branding.email}`} style={{ color: '#A0AEC0', textDecoration: 'none' }}>{branding.email}</a>
            </div>
            <div style={{
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
              backgroundColor: 'rgba(255,255,255,0.03)',
              padding: '10px 14px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.05)',
              marginTop: '10px'
            }}>
              <ShieldCheck size={18} style={{ color: '#48BB78' }} />
              <span style={{ fontSize: '12px', color: '#ffffff', fontWeight: 500 }}>ISO 9001:2015 Accredited</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        paddingTop: '30px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '20px',
        fontSize: '13px'
      }}>
        <p style={{ margin: 0 }}>
          &copy; {currentYear} {branding.title}. All Rights Reserved.
        </p>
        <div style={{ display: 'flex', gap: '20px' }}>
          <Link href="/about" style={{ color: '#A0AEC0', textDecoration: 'none' }}>Privacy Policy</Link>
          <Link href="/about" style={{ color: '#A0AEC0', textDecoration: 'none' }}>Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
