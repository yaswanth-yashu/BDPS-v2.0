'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Star, Clock, User, Share2, ArrowRight, CheckCircle2, 
  Award, ShieldCheck, ChevronLeft, ChevronRight,
  TrendingUp, Code, Cloud, Database, ShieldAlert, Cpu, X
} from 'lucide-react';
import { useMediaQuery, isMobileMQ } from '@/lib/useMediaQuery';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';
import { getCourses } from '@/lib/frappe';

const DEFAULT_HERO_SLIDES = [
  {
    title: 'Post Graduate Diploma in Computer Applications',
    subtitle: 'Professional PGDCA Certification',
    desc: 'Comprehensive 1-year graduate diploma program covering office software, database systems, and foundational IT concepts.',
    bg: 'linear-gradient(135deg, #0F766E 0%, #0D5C56 100%)',
    image: 'https://picsum.photos/seed/course-pgdca/800/600'
  },
  {
    title: 'Core Java & Software Programming',
    subtitle: 'Object-Oriented Development',
    desc: 'Master object-oriented coding, collections framework, multi-threading, JDBC, and SQL databases with hands-on practice.',
    bg: 'linear-gradient(135deg, #B45309 0%, #92400E 100%)',
    image: 'https://picsum.photos/seed/course-java/800/600'
  },
  {
    title: 'Tally Prime & Financial Accounting',
    subtitle: 'GST & Commercial Bookkeeping',
    desc: 'Master commercial accounting, taxation (GST, TDS), payroll management, and generate professional balance sheets.',
    bg: 'linear-gradient(135deg, #2D3748 0%, #1A202C 100%)',
    image: 'https://picsum.photos/seed/course-tally/800/600'
  }
];

const DEFAULT_SERVICES = [
  {
    title: 'Classroom Training',
    desc: 'Traditional, interactive lecture and lab environment led by certified technical coaches at our physical campus.',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'Online Digital Campus',
    desc: 'Participate in fully synchronous & asynchronous live learning programs on our custom LMS workspace.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'Weekend Bootcamps',
    desc: 'Intense coding and technology workshops on weekends tailored for professionals and university students.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&auto=format&fit=crop&q=60'
  },
  {
    title: 'Academic Projects Lab',
    desc: 'Rigorous IEEE capstone project coaching and documentation guidance for B.Tech/M.Tech final reviews.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=60'
  }
];

const DEFAULT_WHY_CHOOSE_US = [
  {
    title: "Dedicated Instructor Support",
    description: "Receive classroom evaluations, interactive reviews, and coding support directly from experienced instructors and lab assistants."
  },
  {
    title: "Practical Desktop Labs",
    description: "Work on hands-on software platforms, build accounting ledgers in Tally, and deploy network wiring diagrams in actual labs."
  },
  {
    title: "Career Guidance & Referrals",
    description: "Our training support helps graduates find employment openings, preps them for technical testing, and coordinates local referrers."
  },
  {
    title: "Flexible Fee Installments",
    description: "Pay tuition in easy-to-manage installment layouts with transparent cash and digital receipts."
  }
];

const DEFAULT_STATS = [
  { label: 'Graduates Trained', value: '12,000', suffix: '+', description: 'Students educated since 2006' },
  { label: 'Lab Practice Hours', value: '1,500', suffix: '+', description: 'Hours of hands-on desktop runtime' },
  { label: 'Domain Courses', value: '6', suffix: '+', description: 'PGDCA, Java, Tally, and networking tracks' },
  { label: 'Verified Reviews', value: '80', suffix: '+', description: 'Highly recommended by local student alumni' }
];

const DOMAINS = [
  { icon: <Code size={28} />, name: 'Computer Diplomas (PGDCA)', count: '2 Programs' },
  { icon: <Cloud size={28} />, name: 'Software Development', count: '4 Courses' },
  { icon: <Database size={28} />, name: 'Financial Bookkeeping', count: '2 Courses' },
  { icon: <TrendingUp size={28} />, name: 'Systems Engineering', count: '2 Courses' },
  { icon: <Cpu size={28} />, name: 'Academic Projects Lab', count: '1 Program' },
  { icon: <ShieldAlert size={28} />, name: 'Hardware & Networking', count: '1 Course' }
];

const DEFAULT_TESTIMONIALS = [
  {
    name: "Amit Patel",
    courseName: "Core Java & Software Programming",
    quote: "The structural focus on writing clean programs and solving coding problems prepared me for actual interviews. The instructors guided me through every lab assignment. I successfully secured an IT career.",
    rating: 5,
    photo: "https://picsum.photos/seed/student-amit/200/200",
    company: "Local Tech Services",
    role: "Junior Java Developer"
  },
  {
    name: "Neha Kulkarni",
    courseName: "PGDCA Diploma",
    quote: "The PGDCA program is extremely thorough. It covers office automation, spreadsheets, and databases. I gained confidence and transitioned into administrative and systems operations.",
    rating: 5,
    photo: "https://picsum.photos/seed/student-neha/200/200",
    company: "Business Enterprise",
    role: "Systems Operator"
  },
  {
    name: "Vikram Sen",
    courseName: "Tally Prime & Financial Accounting",
    quote: "BDPS teaches Tally with real financial books and GST calculations. The lab assistants helped me clear all my accounting doubts immediately. I landed an accounting job locally.",
    rating: 5,
    photo: "https://picsum.photos/seed/student-vikram/200/200",
    company: "Finance Consulting Co.",
    role: "Junior Accountant"
  }
];

export default function VisitorHomepage() {
  const router = useRouter();
  const isMobile = useMediaQuery(isMobileMQ);
  const [courses, setCourses] = useState([]);
  const [allCoursesList, setAllCoursesList] = useState([]);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState('All');
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [cms, setCms] = useState(null);
  const [showAdPopup, setShowAdPopup] = useState(false);
  const [currentAdSlide, setCurrentAdSlide] = useState(0);

  const popupConfig = cms?.advertising_popup || {
    active: true,
    delay: 1500,
    slides: [
      {
        title: "Exclusive GenAI Bootcamp Included",
        description: "Get complimentary access to our specialized Generative AI & LangChain module when you enroll in any flagship cohort this week.",
        image: "/bdps-advetise.png",
        badge: "Limited Offer",
        ctaText: "Claim My Access",
        ctaUrl: "/contact?type=student"
      }
    ]
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && popupConfig.active) {
      const hasSeen = sessionStorage.getItem('has_seen_ad_popup');
      const isDev = localStorage.getItem('ad_popup_debug') === 'true';
      if (!hasSeen || isDev) {
        const delay = popupConfig.delay || 1500;
        const timer = setTimeout(() => {
          setShowAdPopup(true);
        }, delay);
        return () => clearTimeout(timer);
      }
    }
  }, [popupConfig.active, popupConfig.delay]);

  // Auto-rotate ad slides
  useEffect(() => {
    if (!showAdPopup || !popupConfig.slides || popupConfig.slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentAdSlide(prev => (prev + 1) % popupConfig.slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [showAdPopup, popupConfig.slides]);

  const handleCloseAd = () => {
    setShowAdPopup(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('has_seen_ad_popup', 'true');
    }
  };

  const handleCtaClick = (url) => {
    handleCloseAd();
    router.push(url);
  };

  // Fetch CMS settings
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

  // Fetch courses dynamically from LMS cache/database
  useEffect(() => {
    getCourses()
      .then(data => {
        const published = data.filter(c => c.status === 'Published');
        setCourses(published.slice(0, 4));
        setAllCoursesList(published);
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingCourses(false));
  }, []);

  const branding = cms?.branding || {
    title: "BDPS Computer Education",
    shortName: "BDPS",
    tagline: "Empowering Kakinada with professional computer applications and programming literacy since 2006.",
    phone: "+91 83099 74799",
    establishedYear: 2006
  };

  const heroSlides = cms?.hero_slides || DEFAULT_HERO_SLIDES;
  const services = cms?.services || DEFAULT_SERVICES;
  const whyChooseUs = cms?.why_choose_us || DEFAULT_WHY_CHOOSE_US;
  const testimonials = cms?.testimonials || DEFAULT_TESTIMONIALS;
  const partners = cms?.partners || ["TCS", "Infosys", "Wipro", "Cognizant", "Accenture", "Tech Mahindra", "HCL Tech", "Local IT Solutions", "Business Accounts Firms"];
  const stats = cms?.stats || DEFAULT_STATS;

  // Auto transition hero slide
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides]);

  return (
    <div className="visitor-theme" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <VisitorHeader />

      {/* Hero Section */}
      <section style={{ position: 'relative', overflow: 'hidden', height: '580px' }}>
        <AnimatePresence mode="wait">
          {heroSlides.map((slide, idx) => idx === activeSlide && (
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
                background: slide.bg || 'linear-gradient(135deg, #0F766E 0%, #0D5C56 100%)',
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
                      boxShadow: '0 4px 15px rgba(180, 83, 9, 0.4)',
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
                      Get Counseling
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
        {heroSlides.length > 1 && (
          <div style={{
            position: 'absolute',
            bottom: '140px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px',
            zIndex: 10
          }}>
            {heroSlides.map((_, idx) => (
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
        )}

        {/* Carousel arrows on edges */}
        {heroSlides.length > 1 && (
          <>
            <button
              onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
              style={{
                position: 'absolute',
                left: isMobile ? '12px' : '24px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: isMobile ? '36px' : '48px',
                height: isMobile ? '36px' : '48px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 15,
                transition: 'all 0.2s',
                backdropFilter: 'blur(4px)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
            >
              <ChevronLeft size={isMobile ? 20 : 24} />
            </button>

            <button
              onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
              style={{
                position: 'absolute',
                right: isMobile ? '12px' : '24px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: isMobile ? '36px' : '48px',
                height: isMobile ? '36px' : '48px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 15,
                transition: 'all 0.2s',
                backdropFilter: 'blur(4px)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
            >
              <ChevronRight size={isMobile ? 20 : 24} />
            </button>
          </>
        )}
      </section>

      {/* Overlapping Top 4 Latest Courses with Slide Up Animation */}
      <motion.section
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        style={{
          position: 'relative',
          top: '-100px',
          marginBottom: '-100px',
          zIndex: 20,
          padding: '0 24px',
          maxWidth: '1280px',
          margin: '0 auto',
          width: '100%'
        }}
      >
        {loadingCourses ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--brand-orange)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px'
          }}>
            {courses.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px 0', color: 'var(--muted)', background: '#fff', borderRadius: '12px', border: '1px solid var(--border)' }}>
                No active courses published in the directory.
              </div>
            ) : (
              courses.map((course) => (
                <div
                  key={`hero-${course.id}`}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid rgba(15, 118, 110, 0.06)',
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
                      backgroundColor: 'rgba(180, 83, 9, 0.9)',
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
                      <span style={{ fontSize: '12.5px', color: 'var(--muted)', marginLeft: '6px' }}>5.0 (120+ reviews)</span>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(15, 118, 110, 0.05)', paddingTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: 'var(--muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>Duration: {course.id.includes('pgdca') ? '1 Year' : '3-4 Months'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>By: {course.instructor || 'Certified Coach'}</span>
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
                        border: '1px solid rgba(15, 118, 110, 0.1)',
                        backgroundColor: '#ffffff',
                        color: 'var(--brand-blue)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(180, 83, 9, 0.1)'; e.currentTarget.style.color = 'var(--brand-orange)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.color = 'var(--brand-blue)'; }}>
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </motion.section>

      {/* Explore Our Courses Tabbed Section */}
      <section style={{ padding: '80px 24px 60px 24px', maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 10px 0' }}>
            Explore Our <span style={{ color: 'var(--brand-orange)' }}>Courses</span>
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '15.5px', margin: 0 }}>
            Choose from our premium job-oriented software and digital technologies curricula.
          </p>
        </div>

        {/* Categories Tabs Selector */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '40px'
        }}>
          {['All', ...new Set(allCoursesList.map(c => c.category).filter(Boolean))].map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedCategoryTab(cat)}
              style={{
                padding: '10px 24px',
                borderRadius: '30px',
                border: selectedCategoryTab === cat ? 'none' : '1.5px solid rgba(15, 118, 110, 0.2)',
                backgroundColor: selectedCategoryTab === cat ? 'var(--brand-orange)' : 'transparent',
                color: selectedCategoryTab === cat ? '#ffffff' : 'var(--brand-blue)',
                fontWeight: 600,
                fontSize: '13.5px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: selectedCategoryTab === cat ? '0 4px 15px rgba(180, 83, 9, 0.3)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (selectedCategoryTab !== cat) {
                  e.target.style.backgroundColor = 'rgba(15, 118, 110, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategoryTab !== cat) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              {cat}
            </button>
          ))}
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
            {(selectedCategoryTab === 'All' 
              ? allCoursesList 
              : allCoursesList.filter(c => c.category === selectedCategoryTab)
            ).length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                No active courses available under this category.
              </div>
            ) : (
              (selectedCategoryTab === 'All' 
                ? allCoursesList 
                : allCoursesList.filter(c => c.category === selectedCategoryTab)
              ).map((course) => (
                <div
                  key={`tab-${course.id}`}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid rgba(15, 118, 110, 0.06)',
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
                      backgroundColor: 'rgba(180, 83, 9, 0.9)',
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
                      <span style={{ fontSize: '12.5px', color: 'var(--muted)', marginLeft: '6px' }}>5.0 (120+ reviews)</span>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(15, 118, 110, 0.05)', paddingTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: 'var(--muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>Duration: {course.id.includes('pgdca') ? '1 Year' : '3-4 Months'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={14} style={{ color: 'var(--brand-orange)' }} />
                        <span>By: {course.instructor || 'Certified Coach'}</span>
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
                        border: '1px solid rgba(15, 118, 110, 0.1)',
                        backgroundColor: '#ffffff',
                        color: 'var(--brand-blue)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(180, 83, 9, 0.1)'; e.currentTarget.style.color = 'var(--brand-orange)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.color = 'var(--brand-blue)'; }}>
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
              From basics to advanced technical modules, we deliver structured classroom, weekend, and projects guides.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '30px'
          }}>
            {services.map((srv, idx) => (
              <div
                key={idx}
                style={{
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)',
                  border: '1px solid rgba(15, 118, 110, 0.05)',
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
              Empowering Students for Over 20 Years
            </h2>
            <p style={{ color: '#CBD5E0', fontSize: '15px', lineHeight: 1.6, marginBottom: '30px' }}>
              {branding.tagline} We deliver outcome-driven certifications, certified technical coaches, and structured desktop labs.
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
                boxShadow: '0 4px 15px rgba(180, 83, 9, 0.3)'
              }}>
                Talk to Advisor
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {stats.map((stat, idx) => (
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
                <div style={{ color: 'var(--brand-orange)', fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>{stat.value}{stat.suffix}</div>
                <div style={{ color: '#E2E8F0', fontSize: '13.5px', fontWeight: 500 }}>{stat.label}</div>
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
            Explore technical disciplines categorized by industry tracks.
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
                border: '1px solid rgba(15, 118, 110, 0.05)',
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
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(180, 83, 9, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.borderColor = 'rgba(15, 118, 110, 0.05)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.02)';
              }}
            >
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'rgba(15, 118, 110, 0.04)',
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
      <section style={{ backgroundColor: '#ffffff', padding: '60px 24px', borderTop: '1px solid rgba(15, 118, 110, 0.05)' }}>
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
            {partners.map((partner, idx) => (
              <span key={idx} style={{ fontSize: '20px', fontWeight: 800, color: 'var(--brand-blue)', letterSpacing: '0.5px' }}>
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--brand-blue)', margin: '0 0 40px 0' }}>
            What Our <span style={{ color: 'var(--brand-orange)' }}>Students</span> Say
          </h2>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '40px 30px',
            boxShadow: '0 6px 30px rgba(0, 0, 0, 0.03)',
            border: '1px solid rgba(15, 118, 110, 0.05)',
            minHeight: '220px',
            position: 'relative'
          }}>
            <AnimatePresence mode="wait">
              {testimonials.map((t, idx) => idx === activeTestimonial && (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
                >
                  <p style={{ fontSize: '16px', lineHeight: 1.6, color: 'var(--text)', fontStyle: 'italic', margin: 0 }}>
                    "{t.quote || t.text}"
                  </p>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--brand-blue)', margin: '0 0 4px 0' }}>{t.name}</h4>
                    <span style={{ fontSize: '13px', color: 'var(--brand-orange)', fontWeight: 600 }}>{t.role || t.courseName} - {t.company}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {testimonials.length > 1 && (
              <>
                <button
                  onClick={() => setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                  style={{
                    position: 'absolute',
                    left: '-20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    border: '1px solid rgba(15, 118, 110, 0.1)',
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
                  onClick={() => setActiveTestimonial((prev) => (prev + 1) % testimonials.length)}
                  style={{
                    position: 'absolute',
                    right: '-20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    border: '1px solid rgba(15, 118, 110, 0.1)',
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
              </>
            )}
          </div>
        </section>
      )}

      {/* Dynamic Advertising Popup Slider Modal */}
      {showAdPopup && popupConfig.slides && popupConfig.slides.length > 0 && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px',
          backdropFilter: 'blur(5px)'
        }}>
          {/* Backdrop Overlay to close */}
          <div 
            onClick={handleCloseAd}
            style={{ position: 'absolute', inset: 0 }}
          />

          {/* Modal Card */}
          <div style={{
            position: 'relative',
            maxWidth: '420px',
            width: '100%',
            maxHeight: '90vh',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'transparent'
          }}>
            {/* Close Button - absolute top right */}
            <button
              onClick={handleCloseAd}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.65)',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 40,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.8)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.65)'}
              aria-label="Dismiss banner"
            >
              <X size={18} />
            </button>

            {/* Banner Sliding Image Slider */}
            <div style={{ position: 'relative', width: '100%', display: 'flex', overflow: 'hidden' }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAdSlide}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  style={{ width: '100%' }}
                >
                  <img 
                    src={popupConfig.slides[currentAdSlide].image} 
                    alt={popupConfig.slides[currentAdSlide].title} 
                    onClick={() => handleCtaClick(popupConfig.slides[currentAdSlide].ctaUrl)}
                    style={{
                      width: '100%',
                      height: 'auto',
                      maxHeight: '85vh',
                      objectFit: 'contain',
                      display: 'block',
                      cursor: 'pointer',
                      borderRadius: '16px'
                    }} 
                  />
                </motion.div>
              </AnimatePresence>

              {/* Slider Chevrons - floating on top of image */}
              {popupConfig.slides.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); setCurrentAdSlide(prev => (prev - 1 + popupConfig.slides.length) % popupConfig.slides.length); }}
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.5)',
                      color: '#ffffff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 35,
                      transition: 'background-color 0.2s',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.8)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.5)'}
                    aria-label="Previous Slide"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setCurrentAdSlide(prev => (prev + 1) % popupConfig.slides.length); }}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.5)',
                      color: '#ffffff',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 35,
                      transition: 'background-color 0.2s',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.8)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.5)'}
                    aria-label="Next Slide"
                  >
                    <ChevronRight size={18} />
                  </button>

                  {/* Dot Indicators - centered at bottom overlay */}
                  <div style={{
                    position: 'absolute',
                    bottom: '16px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    gap: '6px',
                    zIndex: 35,
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    padding: '6px 10px',
                    borderRadius: '12px'
                  }}>
                    {popupConfig.slides.map((_, i) => (
                      <button
                        key={i}
                        onClick={(e) => { e.stopPropagation(); setCurrentAdSlide(i); }}
                        style={{
                          width: currentAdSlide === i ? '12px' : '6px',
                          height: '6px',
                          borderRadius: '3px',
                          border: 'none',
                          backgroundColor: currentAdSlide === i ? '#ffffff' : 'rgba(255,255,255,0.5)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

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
