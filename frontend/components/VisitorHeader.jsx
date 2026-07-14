'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Phone, Mail, Menu, X, ChevronDown, Search, Award, GraduationCap, Users, Calendar, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VisitorHeader() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('frappe_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    {
      title: 'All Courses',
      href: '/courses',
      dropdown: [
        { label: 'Full Stack Courses', href: '/courses?category=Full Stack' },
        { label: 'NASSCOM Approved', href: '/courses?category=NASSCOM' },
        { label: 'Job Placement Programs', href: '/courses?category=Job Placement' },
        { label: 'Certification Courses', href: '/courses?category=Certification' },
        { label: 'Trending Courses', href: '/courses?category=Trending' },
        { label: 'Internships', href: '/courses?category=Internships' }
      ]
    },
    {
      title: 'Services',
      href: '/courses',
      dropdown: [
        { label: 'Real-Time Projects', href: '/courses?service=projects' },
        { label: 'Internships Program', href: '/courses?service=internships' },
        { label: 'Workshops', href: '/courses?service=workshops' },
        { label: 'Weekend Training', href: '/courses?service=weekend' }
      ]
    },
    {
      title: 'Training',
      href: '/courses',
      dropdown: [
        { label: 'New Batches', href: '/courses?filter=new' },
        { label: 'Interview Questions', href: '/about' },
        { label: 'Technical Blogs', href: '/about' }
      ]
    },
    {
      title: 'About Us',
      href: '/about',
      dropdown: [
        { label: 'About Naresh IT', href: '/about' },
        { label: 'Trainers Profile', href: '/about' },
        { label: 'Our Legacy', href: '/about' }
      ]
    },
    { title: 'Contact', href: '/contact' }
  ];

  return (
    <>
      {/* Top Bar */}
      <div style={{
        backgroundColor: 'var(--brand-blue-dark)',
        color: '#ffffff',
        fontSize: '13px',
        padding: '8px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        zIndex: 1000,
        position: 'relative'
      }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <a href="tel:+918179191999" style={{ color: '#ffffff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--brand-orange)'} onMouseLeave={(e) => e.target.style.color = '#ffffff'}>
            <Phone size={14} style={{ color: 'var(--brand-orange)' }} /> +91 8179191999
          </a>
          <a href="mailto:info@nareshit.com" style={{ color: '#ffffff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--brand-orange)'} onMouseLeave={(e) => e.target.style.color = '#ffffff'}>
            <Mail size={14} style={{ color: 'var(--brand-orange)' }} /> info@nareshit.com
          </a>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }} className="top-bar-links">
          <Link href="/courses?filter=new" style={{ color: 'rgba(255, 255, 255, 0.85)', textDecoration: 'none', hover: { color: '#ffffff' } }}>New Batches</Link>
          <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>|</span>
          <Link href="/about" style={{ color: 'rgba(255, 255, 255, 0.85)', textDecoration: 'none' }}>Blogs</Link>
          <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>|</span>
          <Link href="/contact" style={{ color: 'rgba(255, 255, 255, 0.85)', textDecoration: 'none' }}>Hire From Us</Link>
        </div>
      </div>

      {/* Main Navbar */}
      <header style={{
        backgroundColor: '#ffffff',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        position: 'sticky',
        top: 0,
        zIndex: 999,
        padding: '14px 24px'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px'
        }}>
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'var(--brand-blue)',
              color: '#ffffff',
              padding: '8px 12px',
              borderRadius: '6px',
              fontWeight: 800,
              fontSize: '20px',
              letterSpacing: '0.5px',
              boxShadow: '0 4px 10px rgba(10, 42, 115, 0.2)'
            }}>
              N<span style={{ color: 'var(--brand-orange)' }}>IT</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--brand-blue)', lineHeight: 1.1 }}>Naresh i Technologies</span>
              <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '1px' }}>SOFTWARE TRAINING INSTITUTE</span>
            </div>
          </Link>

          {/* Search Form */}
          <form onSubmit={handleSearch} style={{
            flex: '0 1 380px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }} className="header-search-form">
            <input
              type="text"
              placeholder="Search courses (e.g. Java, Python)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 40px 10px 16px',
                borderRadius: '30px',
                border: '1px solid rgba(10, 42, 115, 0.15)',
                outline: 'none',
                fontSize: '14px',
                backgroundColor: 'var(--brand-bg)',
                transition: 'all 0.3s'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--brand-blue)';
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.boxShadow = '0 0 0 3px rgba(10, 42, 115, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(10, 42, 115, 0.15)';
                e.target.style.backgroundColor = 'var(--brand-bg)';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button type="submit" style={{
              position: 'absolute',
              right: '12px',
              background: 'none',
              border: 'none',
              color: 'var(--brand-blue)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Search size={18} />
            </button>
          </form>

          {/* Desktop Navigation links */}
          <nav style={{ display: 'flex', gap: '24px', alignItems: 'center' }} className="desktop-nav">
            {navLinks.map((link, idx) => (
              <div
                key={idx}
                style={{ position: 'relative' }}
                onMouseEnter={() => link.dropdown && setActiveDropdown(idx)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={link.href}
                  style={{
                    color: pathname === link.href ? 'var(--brand-orange)' : 'var(--brand-blue)',
                    textDecoration: 'none',
                    fontWeight: 600,
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '8px 0',
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (pathname !== link.href) e.target.style.color = 'var(--brand-orange)';
                  }}
                  onMouseLeave={(e) => {
                    if (pathname !== link.href) e.target.style.color = 'var(--brand-blue)';
                  }}
                >
                  {link.title}
                  {link.dropdown && <ChevronDown size={14} />}
                </Link>

                {/* Dropdown Menu */}
                {link.dropdown && activeDropdown === idx && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '240px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                    borderRadius: '8px',
                    padding: '10px 0',
                    border: '1px solid rgba(10, 42, 115, 0.08)',
                    zIndex: 1000
                  }}>
                    {link.dropdown.map((item, subIdx) => (
                      <Link
                        key={subIdx}
                        href={item.href}
                        style={{
                          display: 'block',
                          padding: '10px 20px',
                          color: 'var(--text)',
                          textDecoration: 'none',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = 'rgba(10, 42, 115, 0.05)';
                          e.target.style.color = 'var(--brand-orange)';
                          e.target.style.paddingLeft = '24px';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                          e.target.style.color = 'var(--text)';
                          e.target.style.paddingLeft = '20px';
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Login / Dashboard Button */}
            {user ? (
              <Link
                href={user.role === 'Administrator' ? '/admin' : '/lms'}
                style={{
                  backgroundColor: 'var(--brand-blue)',
                  color: '#ffffff',
                  padding: '10px 20px',
                  borderRadius: '30px',
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 10px rgba(10, 42, 115, 0.15)',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'var(--brand-orange)';
                  e.target.style.boxShadow = '0 6px 15px rgba(255, 117, 24, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'var(--brand-blue)';
                  e.target.style.boxShadow = '0 4px 10px rgba(10, 42, 115, 0.15)';
                }}
              >
                Go to Workspace <ArrowRight size={16} />
              </Link>
            ) : (
              <Link
                href="/login"
                style={{
                  backgroundColor: 'var(--brand-orange)',
                  color: '#ffffff',
                  padding: '10px 24px',
                  borderRadius: '30px',
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  boxShadow: '0 4px 10px rgba(255, 117, 24, 0.25)',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'var(--brand-orange-hover)';
                  e.target.style.boxShadow = '0 6px 15px rgba(255, 117, 24, 0.35)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'var(--brand-orange)';
                  e.target.style.boxShadow = '0 4px 10px rgba(255, 117, 24, 0.25)';
                }}
              >
                Student Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--brand-blue)',
              cursor: 'pointer'
            }}
            className="mobile-toggle"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {menuOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            backgroundColor: '#ffffff',
            borderBottom: '2px solid rgba(10, 42, 115, 0.08)',
            boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            zIndex: 998
          }}>
            {navLinks.map((link, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column' }}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    color: 'var(--brand-blue)',
                    textDecoration: 'none',
                    padding: '6px 0'
                  }}
                >
                  {link.title}
                </Link>
                {link.dropdown && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    paddingLeft: '16px',
                    borderLeft: '1px solid rgba(10, 42, 115, 0.1)',
                    marginTop: '4px',
                    gap: '8px'
                  }}>
                    {link.dropdown.slice(0, 4).map((item, subIdx) => (
                      <Link
                        key={subIdx}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        style={{
                          fontSize: '13px',
                          color: 'var(--muted)',
                          textDecoration: 'none'
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <form onSubmit={handleSearch} style={{ display: 'flex', position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 36px 8px 12px',
                    borderRadius: '20px',
                    border: '1px solid rgba(10, 42, 115, 0.15)',
                    outline: 'none',
                    fontSize: '13px'
                  }}
                />
                <button type="submit" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none' }}>
                  <Search size={16} />
                </button>
              </form>
              {user ? (
                <Link
                  href={user.role === 'Administrator' ? '/admin' : '/lms'}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    backgroundColor: 'var(--brand-blue)',
                    color: '#ffffff',
                    padding: '10px 0',
                    borderRadius: '20px',
                    textDecoration: 'none',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontSize: '14px'
                  }}
                >
                  Go to LMS
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  style={{
                    backgroundColor: 'var(--brand-orange)',
                    color: '#ffffff',
                    padding: '10px 0',
                    borderRadius: '20px',
                    textDecoration: 'none',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontSize: '14px'
                  }}
                >
                  Student Login
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Styled Responsive Classes (injecting a style block) */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 991px) {
          .desktop-nav, .header-search-form, .top-bar-links {
            display: none !important;
          }
          .mobile-toggle {
            display: block !important;
          }
        }
      `}} />
    </>
  );
}
