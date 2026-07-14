'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BookOpen, Star, Clock, User, CheckCircle2, ChevronRight, Phone, Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';
import { getCourses, getCourseSyllabus } from '@/lib/frappe';

export default function VisitorCourseDetails() {
  const params = useParams();
  const router = useRouter();
  const id = decodeURIComponent(params.slug); // Using 'slug' folder parameter representing course ID

  const [course, setCourse] = useState(null);
  const [syllabus, setSyllabus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    location: '',
    mode: 'Online'
  });
  const [submitStatus, setSubmitStatus] = useState({
    loading: false,
    success: false,
    error: null
  });

  useEffect(() => {
    async function loadData() {
      try {
        const list = await getCourses();
        const found = list.find(c => c.id === id);
        if (found) {
          setCourse(found);
          const outline = await getCourseSyllabus(found.id).catch(() => null);
          setSyllabus(outline);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadData();
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      setSubmitStatus({ loading: false, success: false, error: 'Please fill in Name, Email, and Phone number.' });
      return;
    }

    setSubmitStatus({ loading: true, success: false, error: null });

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.name,
          email: formData.email,
          phone: formData.phone,
          interested_course: course?.id || id,
          message: formData.message,
          location: formData.location,
          mode: formData.mode
        })
      });

      if (!res.ok) {
        throw new Error('Failed to submit counseling lead.');
      }

      setSubmitStatus({ loading: false, success: true, error: null });
      setFormData({ name: '', email: '', phone: '', message: '', location: '', mode: 'Online' });
    } catch (err) {
      setSubmitStatus({ loading: false, success: false, error: err.message || 'Something went wrong.' });
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
        <VisitorHeader />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '100px 0' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--brand-orange)', animation: 'spin 1s linear infinite' }} />
        </div>
        <VisitorFooter />
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
        <VisitorHeader />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '100px 24px', textAlign: 'center' }}>
          <h2>Course not found</h2>
          <p style={{ color: 'var(--muted)', margin: '8px 0 20px 0' }}>The course you are looking for does not exist in our catalog.</p>
          <Link href="/courses" style={{
            backgroundColor: 'var(--brand-blue)',
            color: '#ffffff',
            textDecoration: 'none',
            padding: '10px 24px',
            borderRadius: '30px',
            fontWeight: 600
          }}>
            Back to Catalog
          </Link>
        </div>
        <VisitorFooter />
      </div>
    );
  }

  // Fallback default syllabus modules if none returned
  const syllabusModules = syllabus?.modules || [
    {
      title: 'Module 1: Foundations & Core Environment Setup',
      lessons: [
        { title: 'Overview of Course Objectives & Software Architecture' },
        { title: 'Local Toolchains, Compilers, and IDE Installations' },
        { title: 'Writing Your First Programs and Executable Scripts' }
      ]
    },
    {
      title: 'Module 2: Intermediate Implementation & Data Flow',
      lessons: [
        { title: 'Understanding Data Structuring and Object Mappings' },
        { title: 'Designing Modular, Reusable Classes and Utility Modules' },
        { title: 'Input Validation, Exception Handling, and Boundary Constraints' }
      ]
    },
    {
      title: 'Module 3: Advanced Systems Integration & Capstone Labs',
      lessons: [
        { title: 'Working with APIs, Web Services, and DB Interfaces' },
        { title: 'Security Architectures, Role Access, and RLS Compliance' },
        { title: 'Deploying Solutions to Production Environments' }
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
      <VisitorHeader />

      {/* Course Detail Hero Banner */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '60px 24px'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <Link href="/courses" style={{
            color: '#A0AEC0',
            textDecoration: 'none',
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            width: 'fit-content'
          }}>
            <ArrowLeft size={16} /> Back to Catalog
          </Link>
          <span style={{
            backgroundColor: 'var(--brand-orange)',
            color: '#ffffff',
            padding: '4px 10px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 700,
            width: 'fit-content',
            textTransform: 'uppercase'
          }}>
            {course.category}
          </span>
          <h1 style={{ fontSize: '36px', fontWeight: 800, margin: 0, lineHeight: 1.2 }}>{course.title}</h1>
          <p style={{ color: '#E2E8F0', fontSize: '16px', maxWidth: '800px', margin: 0, lineHeight: 1.5 }}>
            {course.tagline || 'Master high-demand industry skills through curated real-time labs led by coding experts.'}
          </p>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '24px',
            marginTop: '10px',
            fontSize: '14px',
            color: '#E2E8F0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} style={{ color: 'var(--brand-orange)' }} />
              <span>Duration: {course.id === '1' ? '6' : course.id === '2' ? '4' : '3'} Months</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={16} style={{ color: 'var(--brand-orange)' }} />
              <span>Instructor: {course.instructor || 'Real-Time Expert'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="#F6E05E" color="#F6E05E" />
              ))}
              <span style={{ marginLeft: '4px' }}>(5.0 rating)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        padding: '50px 24px',
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '40px'
      }} className="detail-layout">
        
        {/* Left Side: About & Syllabus */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 16px 0', borderBottom: '2px solid rgba(10, 42, 115, 0.05)', paddingBottom: '10px' }}>
              About the Course
            </h2>
            <p style={{ color: 'var(--text)', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>
              {course.description || 'This course offers an intensive, hands-on path to master all key facets of this domain. Ideal for both beginners looking to launch their career and professionals aiming to transition roles. The program focuses heavily on real-world projects, mentor feedback, and preparing you for placement exams and coding interviews.'}
            </p>
          </div>

          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 20px 0', borderBottom: '2px solid rgba(10, 42, 115, 0.05)', paddingBottom: '10px' }}>
              Course Syllabus
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {syllabusModules.map((mod, modIdx) => (
                <div
                  key={modIdx}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid rgba(10, 42, 115, 0.05)',
                    padding: '20px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.01)'
                  }}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <BookOpen size={18} style={{ color: 'var(--brand-orange)' }} /> {mod.title || mod.moduleTitle}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingLeft: '28px' }}>
                    {mod.lessons.map((les, lesIdx) => (
                      <div key={lesIdx} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', color: 'var(--muted)' }}>
                        <CheckCircle2 size={14} style={{ color: '#48BB78', flexShrink: 0 }} />
                        <span>{les.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Side: Lead Capture Form Widget */}
        <aside>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid rgba(10, 42, 115, 0.08)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
            padding: '30px 24px',
            position: 'sticky',
            top: '100px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 6px 0', textAlign: 'center' }}>
              Schedule Free counseling
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: '13px', textAlign: 'center', margin: '0 0 24px 0' }}>
              An expert advisor will call you to clarify course objectives and batch timings.
            </p>

            {submitStatus.success ? (
              <div style={{
                backgroundColor: 'rgba(72, 187, 120, 0.1)',
                border: '1px solid rgba(72, 187, 120, 0.2)',
                color: '#2F855A',
                borderRadius: '8px',
                padding: '20px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}>
                <CheckCircle2 size={36} style={{ color: '#48BB78' }} />
                <h4 style={{ margin: 0, fontWeight: 700 }}>Inquiry Captured!</h4>
                <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
                  Thank you. Your request was registered. An NIT counselor will contact you at the provided phone number.
                </p>
                <button
                  onClick={() => setSubmitStatus(prev => ({ ...prev, success: false }))}
                  style={{
                    marginTop: '10px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--brand-blue)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                  <label style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--brand-blue)' }}>Inquiry Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Any specific batch timings preference..."
                    rows={3}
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

                {submitStatus.error && (
                  <div style={{ fontSize: '13px', color: 'var(--red)', fontWeight: 500, margin: '4px 0' }}>
                    {submitStatus.error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitStatus.loading}
                  style={{
                    backgroundColor: 'var(--brand-orange)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '30px',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: submitStatus.loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(255, 117, 24, 0.25)',
                    transition: 'background-color 0.2s',
                    marginTop: '10px'
                  }}
                  onMouseEnter={(e) => { if (!submitStatus.loading) e.target.style.backgroundColor = 'var(--brand-orange-hover)'; }}
                  onMouseLeave={(e) => { if (!submitStatus.loading) e.target.style.backgroundColor = 'var(--brand-orange)'; }}
                >
                  {submitStatus.loading ? 'Submitting...' : 'Capture Counseling Inquiry'}
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>
        </aside>

      </main>

      <VisitorFooter />

      {/* Responsive layout overriding */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 900px) {
          .detail-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
