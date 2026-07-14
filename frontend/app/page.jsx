'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Star, Clock, User, Share2, ArrowRight, CheckCircle2, 
  Award, ShieldCheck, GraduationCap, ChevronLeft, ChevronRight,
  TrendingUp, Code, Cloud, Database, ShieldAlert, Cpu
} from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';
import { getCourses } from '@/lib/frappe';

const HERO_SLIDES = [
  {
    title: 'Python Full Stack & Gen AI',
    subtitle: 'Placement Assistance Program',
    desc: 'Master python coding, generative AI tools, LLMs, and agentic workflows with hands-on labs and placement support.',
    bg: 'linear-gradient(135deg, #0A2A73 0%, #1A3E93 100%)',
    image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=60'
  },
  {
    title: 'DevOps & Site Reliability Engineering',
    subtitle: 'Multi-Cloud Certification Course',
    desc: 'Learn Kubernetes, Docker, Terraform, AWS, Azure, CI/CD pipelines, and infrastructure as code from industry veterans.',
    bg: 'linear-gradient(135deg, #0E3524 0%, #1A543A 100%)',
    image: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=600&auto=format&fit=crop&q=60'
  },
  {
    title: 'Data Science & Machine Learning',
    subtitle: 'NASSCOM Approved Program',
    desc: 'Build models, utilize numpy/pandas, clean large datasets, and master predictive analytics and neural networks.',
    bg: 'linear-gradient(135deg, #4A154B 0%, #682A6A 100%)',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60'
  }
];

const TRAINING_SERVICES = [
  {
    title: 'Real-Time Projects',
    desc: 'Work on active commercial and enterprise projects, mirroring the real work environment in top tech companies.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'NASSCOM Internships',
    desc: 'Obtain certified, government-recognized software internships in generative AI, mobile development, and data analytics.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'Weekend Bootcamps',
    desc: 'Intense 2-day coding workshops on weekends tailored for working professionals seeking skill transitions.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'Corporate Training',
    desc: 'Custom-tailored IT curricula delivered on-site or online for teams and corporations looking to upskill.',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&auto=format&fit=crop&q=60'
  }
];

const DOMAINS = [
  { icon: <Code size={28} />, name: 'Programming Languages', count: '14 Courses' },
  { icon: <Cloud size={28} />, name: 'Cloud Computing', count: '8 Courses' },
  { icon: <Database size={28} />, name: 'Data & Databases', count: '6 Courses' },
  { icon: <TrendingUp size={28} />, name: 'DevOps & SRE', count: '5 Courses' },
  { icon: <Cpu size={28} />, name: 'Data Science & AI', count: '9 Courses' },
  { icon: <ShieldAlert size={28} />, name: 'Cyber Security', count: '4 Courses' }
];

const PARTNERS = [
  'Google', 'Amazon', 'Microsoft', 'TCS', 'Infosys', 'Cognizant', 'Capgemini', 'Wipro', 'Accenture', 'Tech Mahindra'
];

const TESTIMONIALS = [
  {
    text: "The Python Full Stack course at Naresh IT changed my career completely. Coming from a non-CS background, the practical labs and excellent instructors helped me secure a software developer job within 5 months.",
    name: "Ramesh Kumar",
    role: "Associate Engineer, TCS",
    rating: 5
  },
  {
    text: "I attended the DevOps Multi-Cloud training on weekends. The mentor support was top-notch, and the real-time project exercises gave me the confidence to pass my AWS DevOps certification easily.",
    name: "Sneha Reddy",
    role: "Cloud Specialist, Accenture",
    rating: 5
  },
  {
    text: "Highly recommended software institute. The NASSCOM-approved internship structure is very professional, and they provide exceptional placement support with dedicated resume building sessions.",
    name: "Amit Sharma",
    role: "Data Analyst, Capgemini",
    rating: 5
  }
];

export default function VisitorHomepage() {
  const [courses, setCourses] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Auto transition hero slide
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Fetch courses dynamically from LMS cache/database
  useEffect(() => {
    getCourses()
      .then(data => {
        // Filter published and slice first 4 for home page newly launched section
        const published = data.filter(c => c.status === 'Published');
        setCourses(published.slice(0, 4));
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingCourses(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#F8F9FD' }}>
      <VisitorHeader />

      {/* Hero Section */}
      <section style={{ position: 'relative', overflow: 'hidden', height: '520px' }}>
        <AnimatePresence mode="wait">
          {HERO_SLIDES.map((slide, idx) => idx === activeSlide && (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: slide.bg,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                padding: '40px 24px'
              }}
            >
              <div style={{
                maxWidth: '1280px',
                margin: '0 auto',
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '40px',
                alignItems: 'center'
              }} className="hero-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <motion.span
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                      color: 'var(--brand-orange)',
                      fontWeight: 700,
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      fontSize: '14px'
                    }}
                  >
                    {slide.subtitle}
                  </motion.span>
                  <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    style={{ fontSize: '42px', fontWeight: 800, margin: 0, lineHeight: 1.1 }}
                  >
                    {slide.title}
                  </motion.h1>
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    style={{ color: '#E2E8F0', fontSize: '16px', lineHeight: 1.5, margin: 0 }}
                  >
                    {slide.desc}
                  </motion.p>
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    style={{ display: 'flex', gap: '16px', marginTop: '10px' }}
                  >
                    <Link href="/courses" style={{
                      backgroundColor: 'var(--brand-orange)',
                      color: '#ffffff',
                      textDecoration: 'none',
                      padding: '12px 28px',
                      borderRadius: '30px',
                      fontWeight: 600,
                      fontSize: '14.5px',
                      boxShadow: '0 4px 15px rgba(255, 117, 24, 0.4)',
                      transition: 'background-color 0.2s'
                    }} onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--brand-orange-hover)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--brand-orange)'}>
                      Explore Courses
                    </Link>
                    <Link href="/contact" style={{
                      border: '2px solid #ffffff',
                      color: '#ffffff',
                      textDecoration: 'none',
                      padding: '10px 28px',
                      borderRadius: '30px',
                      fontWeight: 600,
                      fontSize: '14.5px',
                      transition: 'background-color 0.2s'
                    }} onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                      Free Counseling
                    </Link>
                  </motion.div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }} className="hero-img-container">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    style={{
                      width: '100%',
                      maxWidth: '460px',
                      height: '300px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
                      position: 'relative'
                    }}
                  >
                    <img src={slide.image} alt={slide.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Carousel controls */}
        <div style={{
          position: 'absolute',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '8px',
          zIndex: 10
        }}>
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              style={{
                width: idx === activeSlide ? '32px' : '10px',
                height: '10px',
                borderRadius: '5px',
                border: 'none',
                backgroundColor: idx === activeSlide ? 'var(--brand-orange)' : 'rgba(255, 255, 255, 0.4)',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            />
          ))}
        </div>
      </section>

      {/* Newly Launched Courses Section */}
      <section style={{ padding: '80px 24px 60px 24px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
              Newly Launched <span style={{ color: 'var(--brand-orange)' }}>Courses</span>
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '15px', margin: 0 }}>
              Kickstart your career with our newly structured dynamic IT learning programs.
            </p>
          </div>
          <Link href="/courses" style={{
            color: 'var(--brand-orange)',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '14.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            Explore All Courses <ChevronRight size={18} />
          </Link>
        </div>

        {loadingCourses ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--brand-orange)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px'
          }}>
            {courses.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                No active courses published in the directory.
              </div>
            ) : (
              courses.map((course, idx) => (
                <div
                  key={course.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid rgba(10, 42, 115, 0.06)',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.04)';
                  }}
                >
                  <div style={{ height: '180px', backgroundColor: 'var(--brand-blue)', position: 'relative' }}>
                    {course.image ? (
                      <img src={course.image} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '24px', fontWeight: 800 }}>
                        {course.title.charAt(0)}
                      </div>
                    )}
                    <span style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(255, 117, 24, 0.9)',
                      color: '#ffffff',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700
                    }}>
                      {course.category}
                    </span>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, gap: '14px' }}>
                    <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0, minHeight: '44px', lineHeight: 1.3 }}>
                      {course.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      {[...Array(5)].map((_, starIdx) => (
                        <Star key={starIdx} size={14} fill="#F6E05E" color="#F6E05E" />
                      ))}
                      <span style={{ fontSize: '12.5px', color: 'var(--muted)', marginLeft: '6px' }}>5.0 (4,230 ratings)</span>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(10, 42, 115, 0.05)', paddingTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: 'var(--muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>Duration: {course.id === '1' ? '6' : course.id === '2' ? '4' : '3'} Months</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>By: {course.instructor || 'Real-Time Expert'}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      <Link href={`/courses/${course.id}`} style={{
                        flex: 1,
                        backgroundColor: 'var(--brand-blue)',
                        color: '#ffffff',
                        textDecoration: 'none',
                        textAlign: 'center',
                        padding: '10px 0',
                        borderRadius: '6px',
                        fontWeight: 600,
                        fontSize: '13px',
                        transition: 'background-color 0.2s'
                      }} onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--brand-orange)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--brand-blue)'}>
                        View Details
                      </Link>
                      <button style={{
                        width: '40px',
                        height: '38px',
                        borderRadius: '6px',
                        border: '1px solid rgba(10, 42, 115, 0.1)',
                        backgroundColor: '#ffffff',
                        color: 'var(--brand-blue)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 117, 24, 0.1)'; e.currentTarget.style.color = 'var(--brand-orange)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.color = 'var(--brand-blue)'; }}>
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Services Section */}
      <section style={{ backgroundColor: '#ffffff', padding: '80px 24px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
              Our Training <span style={{ color: 'var(--brand-orange)' }}>Services</span>
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '15.5px', maxWidth: '600px', margin: '0 auto' }}>
              From Basic to Advanced... We Offer Classroom, Online, Weekend, and Corporate Training on a Wide Range of Software Courses.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '30px'
          }}>
            {TRAINING_SERVICES.map((srv, idx) => (
              <div
                key={idx}
                style={{
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)',
                  border: '1px solid rgba(10, 42, 115, 0.05)',
                  backgroundColor: '#ffffff'
                }}
              >
                <div style={{ height: '160px', overflow: 'hidden' }}>
                  <img src={srv.image} alt={srv.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'} onMouseLeave={(e) => e.target.style.transform = 'scale(1)'} />
                </div>
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h4 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0 }}>{srv.title}</h4>
                  <p style={{ color: 'var(--muted)', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>{srv.desc}</p>
                  <Link href="/courses" style={{
                    color: 'var(--brand-orange)',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginTop: '10px',
                    width: 'fit-content'
                  }}>
                    Learn More <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value Legacy Banner */}
      <section style={{ backgroundColor: 'var(--brand-blue-dark)', color: '#ffffff', padding: '80px 24px', overflow: 'hidden' }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '40px',
          alignItems: 'center'
        }} className="values-grid">
          <div>
            <span style={{ color: 'var(--brand-orange)', fontWeight: 700, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Why Choose Us
            </span>
            <h2 style={{ fontSize: '32px', fontWeight: 800, margin: '10px 0 20px 0', lineHeight: 1.2 }}>
              Empowering Tech Talent for Over 22+ Years
            </h2>
            <p style={{ color: '#CBD5E0', fontSize: '15px', lineHeight: 1.6, marginBottom: '30px' }}>
              NareshIT, with over 22 years of training experience, offers hands-on training. With expert trainers and a mission to empower, we ensure successful placements and career advancement for our students.
            </p>
            <div style={{ display: 'flex', gap: '16px' }}>
              <Link href="/contact" style={{
                backgroundColor: 'var(--brand-orange)',
                color: '#ffffff',
                textDecoration: 'none',
                padding: '12px 28px',
                borderRadius: '30px',
                fontWeight: 600,
                fontSize: '14px',
                boxShadow: '0 4px 15px rgba(255, 117, 24, 0.3)'
              }}>
                Talk to Advisor
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {[
              { title: '22+ Years', desc: 'Industry training legacy' },
              { title: '10+ Lakhs', desc: 'Students graduated & trained' },
              { title: '95%+', desc: 'Career placement success rate' },
              { title: '800+ Companies', desc: 'Registered hiring partners' }
            ].map((stat, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  padding: '24px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  textAlign: 'center'
                }}
              >
                <div style={{ color: 'var(--brand-orange)', fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>{stat.title}</div>
                <div style={{ color: '#E2E8F0', fontSize: '13.5px', fontWeight: 500 }}>{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Domains */}
      <section style={{ padding: '80px 24px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
            Browse by <span style={{ color: 'var(--brand-orange)' }}>Domains</span>
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '15.5px', maxWidth: '600px', margin: '0 auto' }}>
            Explore trending technologies categorised by field of work to ease your career path.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px'
        }}>
          {DOMAINS.map((domain, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                padding: '30px 20px',
                borderRadius: '10px',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.02)',
                border: '1px solid rgba(10, 42, 115, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '16px',
                transition: 'all 0.3s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.borderColor = 'var(--brand-orange)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(255, 117, 24, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.borderColor = 'rgba(10, 42, 115, 0.05)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.02)';
              }}
            >
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(10, 42, 115, 0.04)',
                color: 'var(--brand-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {domain.icon}
              </div>
              <div>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 6px 0' }}>{domain.name}</h4>
                <span style={{ fontSize: '12.5px', color: 'var(--brand-orange)', fontWeight: 600 }}>{domain.count}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hiring Partners Logo Grid */}
      <section style={{ backgroundColor: '#ffffff', padding: '60px 24px', borderTop: '1px solid rgba(10, 42, 115, 0.05)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%', textAlign: 'center' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 30px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Our Graduates Work at Leading Global Brands
          </h3>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '40px',
            opacity: 0.65
          }}>
            {PARTNERS.map((partner, idx) => (
              <span key={idx} style={{ fontSize: '20px', fontWeight: 800, color: 'var(--brand-blue)', letterSpacing: '0.5px' }}>
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', textAlign: 'center' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 40px 0' }}>
          What Our <span style={{ color: 'var(--brand-orange)' }}>Students</span> Say
        </h2>
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '40px 30px',
          boxShadow: '0 6px 30px rgba(0, 0, 0, 0.03)',
          border: '1px solid rgba(10, 42, 115, 0.05)',
          minHeight: '220px',
          position: 'relative'
        }}>
          <AnimatePresence mode="wait">
            {TESTIMONIALS.map((t, idx) => idx === activeTestimonial && (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <p style={{ fontSize: '16px', lineHeight: 1.6, color: 'var(--text)', fontStyle: 'italic', margin: 0 }}>
                  "{t.text}"
                </p>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>{t.name}</h4>
                  <span style={{ fontSize: '13px', color: 'var(--brand-orange)', fontWeight: 600 }}>{t.role}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={() => setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            style={{
              position: 'absolute',
              left: '-20px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(10, 42, 115, 0.1)',
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--brand-blue)'
            }}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length)}
            style={{
              position: 'absolute',
              right: '-20px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(10, 42, 115, 0.1)',
              backgroundColor: '#ffffff',
              boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--brand-blue)'
            }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </section>

      <VisitorFooter />

      {/* Hero grid responsive override */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .hero-grid div {
            align-items: center;
          }
          .hero-img-container {
            display: none !important;
          }
          .values-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}
