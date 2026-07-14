'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MapPin, Phone, Mail, Send, CheckCircle2, Clock } from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';

function ContactFormContent() {
  const searchParams = useSearchParams();
  const formType = searchParams.get('type') || 'student';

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
    email: 'bdpsdocs@gmail.com'
  };

  const branches = cms?.branches || [
    {
      name: 'Kakinada Campus (Corporate HQ)',
      address: 'Flat No. 1, Sai Prameela Apartment, B-Block, Backside Ulavacharu Restaurant, Nagamallithota Junction, Pithapuram Road, Kakinada - 533003',
      phone: '+91 83099 74799',
      email: 'bdpsdocs@gmail.com',
      mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.7196022838426!2d82.25141071112674!3d16.988220084364417!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3828414ca0cd97%3A0x88981e6992d9f2d1!2sNagamallithota%20Junction%2C%20Kakinada%2C%20Andhra%20Pradesh%20533003!5e0!3m2!1sen!2sin!4v1720000000000!5m2!1sen!2sin'
    }
  ];

  // Forms states
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    phone: '',
    course: 'General Inquiry',
    message: '',
    location: '',
    mode: 'Online'
  });

  const [collabForm, setCollabForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    collabType: 'Placement Partnership',
    message: '',
    location: ''
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: null
  });

  const handleStudentChange = (e) => {
    const { name, value } = e.target;
    setStudentForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCollabChange = (e) => {
    const { name, value } = e.target;
    setCollabForm(prev => ({ ...prev, [name]: value }));
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!studentForm.name || !studentForm.email || !studentForm.phone) {
      setStatus({ loading: false, success: false, error: 'Please enter Name, Email, and Phone number.' });
      return;
    }

    setStatus({ loading: true, success: false, error: null });

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: studentForm.name,
          email: studentForm.email,
          phone: studentForm.phone,
          interested_course: studentForm.course,
          message: studentForm.message,
          location: studentForm.location,
          mode: studentForm.mode
        })
      });

      if (!res.ok) {
        throw new Error('Failed to submit inquiry.');
      }

      setStatus({ loading: false, success: true, error: null });
      setStudentForm({ name: '', email: '', phone: '', course: 'General Inquiry', message: '', location: '', mode: 'Online' });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message || 'Something went wrong.' });
    }
  };

  const handleCollabSubmit = async (e) => {
    e.preventDefault();
    if (!collabForm.companyName || !collabForm.contactName || !collabForm.email || !collabForm.phone) {
      setStatus({ loading: false, success: false, error: 'Please fill in Company, Contact Person, Email, and Phone number.' });
      return;
    }

    setStatus({ loading: true, success: false, error: null });

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: collabForm.contactName,
          email: collabForm.email,
          phone: collabForm.phone,
          interested_course: `Collaboration: ${collabForm.collabType}`,
          message: `Company/Org: ${collabForm.companyName}\n\nCollaboration Proposals / Proposal details:\n${collabForm.message}`,
          location: collabForm.location,
          mode: 'Online'
        })
      });

      if (!res.ok) {
        throw new Error('Failed to submit collaboration request.');
      }

      setStatus({ loading: false, success: true, error: null });
      setCollabForm({ companyName: '', contactName: '', email: '', phone: '', collabType: 'Placement Partnership', message: '', location: '' });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message || 'Something went wrong.' });
    }
  };

  const isCollab = formType === 'collaboration';

  return (
    <>
      {/* Page Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '50px 24px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px 0' }}>
            {isCollab ? 'Collaboration & Corporate Partnership' : 'Contact Our Advisors'}
          </h1>
          <p style={{ color: '#E2E8F0', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            {isCollab 
              ? 'Partner with BDPS to recruit skilled software talent, execute corporate training bootcamps, or collaborate on final IEEE lab projects.'
              : 'Get in touch to clear course doubts, check batch timings, or request custom syllabus modules.'
            }
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <main style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        padding: '60px 24px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px'
      }} className="contact-grid">
        
        {/* Info Area & Map */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
              {isCollab ? 'Corporate Alliances' : 'Corporate Headquarters'}
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '14.5px', margin: 0, lineHeight: 1.5 }}>
              {isCollab
                ? 'BDPS works closely with software enterprises, local accounting firms, and universities to bridge academic preparation and employment needs.'
                : 'Visit our primary campus to review classroom setups, interact with mentors, or complete offline payment enrollments.'
              }
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <MapPin size={22} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>{branches[0]?.name || 'Kakinada Branch'}</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px', lineHeight: 1.5 }}>
                  {branches[0]?.address}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Phone size={20} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Phone & Tele-counseling</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px' }}>
                  {branding.phone} (9:00 AM - 7:00 PM IST)
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Mail size={20} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Email Correspondence</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px' }}>
                  {branding.email}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Clock size={20} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Office Timings</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px', lineHeight: 1.4 }}>
                  Monday - Saturday: 7:00 AM - 8:30 PM IST<br />
                  Sunday: 9:00 AM - 1:00 PM IST
                </p>
              </div>
            </div>
          </div>

          {/* Map Embed - Positioned beside the form */}
          {branches[0]?.mapEmbedUrl && (
            <div style={{ borderRadius: '12px', overflow: 'hidden', height: '350px', border: '1px solid rgba(15, 118, 110, 0.1)', marginTop: '10px' }}>
              <iframe 
                src={branches[0].mapEmbedUrl} 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen="" 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </section>

        {/* Contact Form card */}
        <section style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid rgba(15, 118, 110, 0.08)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
          padding: '30px 24px'
        }}>
          {status.success ? (
            <div style={{
              backgroundColor: 'rgba(72, 187, 120, 0.1)',
              border: '1px solid rgba(72, 187, 120, 0.2)',
              color: '#2F855A',
              borderRadius: '8px',
              padding: '30px 20px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              height: '100%',
              justifyContent: 'center'
            }}>
              <CheckCircle2 size={48} style={{ color: '#48BB78' }} />
              <h3 style={{ margin: 0, fontWeight: 800 }}>Inquiry Submitted!</h3>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6 }}>
                {isCollab 
                  ? 'Your partnership proposal has been received. Our executive director will review the information and contact you shortly.'
                  : `Your message has been captured. A training counselor from ${branding.shortName} will contact you shortly to assist with your educational goals.`
                }
              </p>
              <button
                onClick={() => setStatus(prev => ({ ...prev, success: false }))}
                style={{
                  backgroundColor: 'var(--brand-blue)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 24px',
                  borderRadius: '30px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '13.5px',
                  boxShadow: '0 4px 10px rgba(15,118,110,0.1)'
                }}
              >
                Submit another message
              </button>
            </div>
          ) : isCollab ? (
            // COLLABORATION FORM
            <form onSubmit={handleCollabSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h3 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 4px 0', textAlign: 'center' }}>
                Corporate & Organization Alliances
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', margin: '0 0 10px 0' }}>
                Submit a collaboration inquiry below to get in touch with our institutional partnerships team.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Company / Organization Name *</label>
                <input
                  type="text"
                  name="companyName"
                  value={collabForm.companyName}
                  onChange={handleCollabChange}
                  placeholder="e.g. Acme Tech Solutions"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Contact Person Name *</label>
                <input
                  type="text"
                  name="contactName"
                  value={collabForm.contactName}
                  onChange={handleCollabChange}
                  placeholder="Enter your name"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Official Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={collabForm.email}
                  onChange={handleCollabChange}
                  placeholder="hr@acmetech.com"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Contact Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={collabForm.phone}
                  onChange={handleCollabChange}
                  placeholder="e.g. +91 9999999999"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Collaboration Type *</label>
                <select
                  name="collabType"
                  value={collabForm.collabType}
                  onChange={handleCollabChange}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                >
                  <option value="Placement Partnership">Placement & Recruitment Partnership</option>
                  <option value="Corporate Training">Corporate Bootcamp / Training Program</option>
                  <option value="Project Lab Collaboration">Academic Project Lab Collaboration</option>
                  <option value="Guest Lecture / Workshop">Guest Lecture / Workshop Hosting</option>
                  <option value="Other">Other Strategic Collaboration</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Location (City/Region)</label>
                <input
                  type="text"
                  name="location"
                  value={collabForm.location}
                  onChange={handleCollabChange}
                  placeholder="e.g. Kakinada, Hyderabad"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Proposal Details / Collaboration Goals *</label>
                <textarea
                  name="message"
                  value={collabForm.message}
                  onChange={handleCollabChange}
                  placeholder="Describe your collaboration requirements or placement vacancies..."
                  rows={4}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD',
                    resize: 'none'
                  }}
                  required
                />
              </div>

              {status.error && (
                <div style={{ fontSize: '13px', color: 'var(--red)', fontWeight: 500 }}>
                  {status.error}
                </div>
              )}

              <button
                type="submit"
                disabled={status.loading}
                style={{
                  backgroundColor: 'var(--brand-orange)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '30px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: status.loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(180, 83, 9, 0.25)',
                  transition: 'background-color 0.2s',
                  marginTop: '10px'
                }}
                onMouseEnter={(e) => { if (!status.loading) e.target.style.backgroundColor = 'var(--brand-orange-hover)'; }}
                onMouseLeave={(e) => { if (!status.loading) e.target.style.backgroundColor = 'var(--brand-orange)'; }}
              >
                {status.loading ? 'Submitting Proposal...' : 'Submit Partnership Proposal'}
                <Send size={16} />
              </button>
            </form>
          ) : (
            // STUDENT INQUIRY FORM (DEFAULT)
            <form onSubmit={handleStudentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h3 style={{ fontSize: '19px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 4px 0', textAlign: 'center' }}>
                Leave a Message
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', margin: '0 0 10px 0' }}>
                Fill out this quick form and we will get back to you within 24 hours.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={studentForm.name}
                  onChange={handleStudentChange}
                  placeholder="Enter your name"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={studentForm.email}
                  onChange={handleStudentChange}
                  placeholder="name@email.com"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={studentForm.phone}
                  onChange={handleStudentChange}
                  placeholder="e.g. +91 9999999999"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Interested Program</label>
                <select
                  name="course"
                  value={studentForm.course}
                  onChange={handleStudentChange}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                >
                  <option value="General Inquiry">General Counseling / Inquiry</option>
                  <option value="PGDCA Diploma">Post Graduate Diploma in Computer Applications (PGDCA)</option>
                  <option value="Java Programming">Core Java Programming</option>
                  <option value="Tally Prime">Tally Prime & Financial Accounting</option>
                  <option value="C & Web Dev">C Language & Foundational Web Dev</option>
                  <option value="Hardware Network">Hardware Maintenance & Computer IT Networking</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Location</label>
                <input
                  type="text"
                  name="location"
                  value={studentForm.location}
                  onChange={handleStudentChange}
                  placeholder="e.g. Kakinada, Remote"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Preferred Mode of Study</label>
                <select
                  name="mode"
                  value={studentForm.mode}
                  onChange={handleStudentChange}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                >
                  <option value="Online">Online Sessions (Live Interactive)</option>
                  <option value="Offline">Offline Classroom (Physical Campus)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Message</label>
                <textarea
                  name="message"
                  value={studentForm.message}
                  onChange={handleStudentChange}
                  placeholder="Tell us what you'd like to achieve..."
                  rows={4}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(15, 118, 110, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD',
                    resize: 'none'
                  }}
                />
              </div>

              {status.error && (
                <div style={{ fontSize: '13px', color: 'var(--red)', fontWeight: 500 }}>
                  {status.error}
                </div>
              )}

              <button
                type="submit"
                disabled={status.loading}
                style={{
                  backgroundColor: 'var(--brand-orange)',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '30px',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: status.loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(180, 83, 9, 0.25)',
                  transition: 'background-color 0.2s',
                  marginTop: '10px'
                }}
                onMouseEnter={(e) => { if (!status.loading) e.target.style.backgroundColor = 'var(--brand-orange-hover)'; }}
                onMouseLeave={(e) => { if (!status.loading) e.target.style.backgroundColor = 'var(--brand-orange)'; }}
              >
                {status.loading ? 'Submitting...' : 'Submit Message'}
                <Send size={16} />
              </button>
            </form>
          )}
        </section>

      </main>
    </>
  );
}

export default function VisitorContactPage() {
  return (
    <div className="visitor-theme" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <VisitorHeader />
      <Suspense fallback={
        <div style={{ display: 'flex', flex: 1, height: '300px', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
          Loading Contact Details...
        </div>
      }>
        <ContactFormContent />
      </Suspense>
      <VisitorFooter />

      {/* Responsive layout override */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .contact-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
