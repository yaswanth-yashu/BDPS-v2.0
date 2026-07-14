'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Send, CheckCircle2, Clock } from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';

export default function VisitorContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    course: 'General Inquiry',
    message: '',
    location: '',
    mode: 'Online'
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      setStatus({ loading: false, success: false, error: 'Please enter Name, Email, and Phone number.' });
      return;
    }

    setStatus({ loading: true, success: false, error: null });

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.name,
          email: formData.email,
          phone: formData.phone,
          interested_course: formData.course,
          message: formData.message,
          location: formData.location,
          mode: formData.mode
        })
      });

      if (!res.ok) {
        throw new Error('Failed to submit inquiry.');
      }

      setStatus({ loading: false, success: true, error: null });
      setFormData({ name: '', email: '', phone: '', course: 'General Inquiry', message: '', location: '', mode: 'Online' });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message || 'Something went wrong.' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
      <VisitorHeader />

      {/* Page Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '50px 24px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px 0' }}>Contact Our Advisors</h1>
          <p style={{ color: '#E2E8F0', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            Get in touch to clear course doubts, check batch timings, or request custom syllabus modules.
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
        
        {/* Info Area */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
              Corporate Headquarters
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '14.5px', margin: 0, lineHeight: 1.5 }}>
              Visit our primary campus in Ameerpet to review classroom setups, interact with mentors, or complete offline payment enrollments.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <MapPin size={22} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Ameerpet Branch</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px', lineHeight: 1.5 }}>
                  2nd Floor, Durga Bhavani Plaza, Ameerpet, Hyderabad, Telangana - 500016
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Phone size={20} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Phone & Tele-counseling</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px' }}>
                  +91 8179191999 (9:00 AM - 7:00 PM IST)
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Mail size={20} style={{ color: 'var(--brand-orange)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>Email Correspondence</h4>
                <p style={{ margin: 0, color: 'var(--text)', fontSize: '14px' }}>
                  info@nareshit.com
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
        </section>

        {/* Contact Form card */}
        <section style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid rgba(10, 42, 115, 0.08)',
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
                Your message has been captured. A training counselor from Naresh IT will contact you shortly to assist with your educational goals.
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
                  boxShadow: '0 4px 10px rgba(10,42,115,0.1)'
                }}
              >
                Submit another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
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
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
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
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="name@email.com"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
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
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. +91 9999999999"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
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
                  value={formData.course}
                  onChange={handleInputChange}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                >
                  <option value="General Inquiry">General Counseling / Inquiry</option>
                  <option value="Python Full Stack">Python Full Stack & Gen AI</option>
                  <option value="DevOps Multi-Cloud">DevOps with Multi Cloud</option>
                  <option value="Data Science & AI">Full Stack Data Science & AI</option>
                  <option value="Cyber Security">Cyber Security & Ethical Hacking</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g. Hyderabad, Remote"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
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
                  value={formData.mode}
                  onChange={handleInputChange}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
                    outline: 'none',
                    fontSize: '13.5px',
                    backgroundColor: '#F8F9FD'
                  }}
                >
                  <option value="Online">Online Sessions (Live Interactive)</option>
                  <option value="Offline">Offline Classroom (Ameerpet Campus)</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Message</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Tell us what you'd like to achieve..."
                  rows={4}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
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
                  boxShadow: '0 4px 12px rgba(255, 117, 24, 0.25)',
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
