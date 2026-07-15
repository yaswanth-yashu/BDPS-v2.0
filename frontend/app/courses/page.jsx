'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Star, Clock, User, Search, Filter, BookOpen } from 'lucide-react';
import VisitorHeader from '@/components/VisitorHeader';
import VisitorFooter from '@/components/VisitorFooter';
import { getCourses } from '@/lib/frappe';

const CATEGORIES = [
  'All',
  'Full Stack',
  'NASSCOM',
  'Job Placement',
  'Certification',
  'Trending',
  'Internships'
];

function VisitorCoursesCatalogContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [allCourses, setAllCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(true);

  // Synchronize URL params
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  // Load courses
  useEffect(() => {
    let role = null;
    let email = null;
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('frappe_user');
      if (stored) {
        try {
          const u = JSON.parse(stored);
          role = u?.role;
          email = u?.email;
        } catch (e) {}
      }
    }

    if (role === 'Student') {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      fetch('/api/student/courses', { headers })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setAllCourses(data.courses || []);
          }
        })
        .catch(err => console.error('Failed to fetch student courses:', err))
        .finally(() => setLoading(false));
    } else {
      getCourses()
        .then(data => {
          // Only show published courses on marketing catalog
          const published = data.filter(c => c.status === 'Published');
          setAllCourses(published);
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, []);

  // Filter and search logic
  useEffect(() => {
    let result = allCourses;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.title.toLowerCase().includes(q) || 
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q))
      );
    }

    // Category match
    if (selectedCategory !== 'All') {
      result = result.filter(c => {
        if (!c.category) return false;
        // Check partial or exact match e.g. "Full Stack Java" matches "Full Stack"
        return c.category.toLowerCase().includes(selectedCategory.toLowerCase());
      });
    }

    setFilteredCourses(result);
  }, [allCourses, searchQuery, selectedCategory]);

  return (
    <div className="visitor-theme" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <VisitorHeader />

      {/* Page Header */}
      <section style={{
        background: 'linear-gradient(135deg, var(--brand-blue-dark) 0%, var(--brand-blue) 100%)',
        color: '#ffffff',
        padding: '50px 24px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px 0' }}>Explore IT Training Programs</h1>
          <p style={{ color: '#E2E8F0', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            Browse professional certification curricula mapped to actual hiring requirements.
          </p>
        </div>
      </section>

      {/* Catalog Grid */}
      <main style={{
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%',
        padding: '40px 24px',
        display: 'grid',
        gridTemplateColumns: '240px 1fr',
        gap: '30px'
      }} className="catalog-container">
        
        {/* Left Side Filter Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Search Input widget */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '10px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
            border: '1px solid rgba(10, 42, 115, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h4 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Search size={16} style={{ color: 'var(--brand-orange)' }} /> Search Catalog
            </h4>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search course title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(10, 42, 115, 0.15)',
                  outline: 'none',
                  fontSize: '13px',
                  backgroundColor: '#F8F9FD'
                }}
              />
            </div>
          </div>

          {/* Categories select card */}
          <div style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '10px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
            border: '1px solid rgba(10, 42, 115, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h4 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Filter size={16} style={{ color: 'var(--brand-orange)' }} /> Categories
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {CATEGORIES.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: selectedCategory === cat ? 600 : 500,
                    backgroundColor: selectedCategory === cat ? 'rgba(255, 117, 24, 0.1)' : 'transparent',
                    color: selectedCategory === cat ? 'var(--brand-orange)' : 'var(--text)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategory !== cat) e.target.style.backgroundColor = 'rgba(10, 42, 115, 0.04)';
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== cat) e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Side Cards Grid */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--brand-orange)', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <>
              <div style={{ fontSize: '14px', color: 'var(--muted)', fontWeight: 500 }}>
                Showing {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} found
              </div>

              {filteredCourses.length === 0 ? (
                <div style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '10px',
                  padding: '60px 40px',
                  textAlign: 'center',
                  border: '1px solid rgba(10, 42, 115, 0.05)',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                  color: 'var(--muted)'
                }}>
                  <BookOpen size={48} style={{ color: 'var(--brand-orange)', margin: '0 auto 16px auto', opacity: 0.6 }} />
                  <h3>No courses match your selection</h3>
                  <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Try clearing the search query or selecting "All" categories.</p>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '24px'
                }}>
                  {filteredCourses.map((course) => (
                    <div
                      key={course.id}
                      style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '10px',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.02)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid rgba(10, 42, 115, 0.05)',
                        transition: 'all 0.3s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.02)';
                      }}
                    >
                      <div style={{ height: '160px', backgroundColor: 'var(--brand-blue)', position: 'relative' }}>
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
                          backgroundColor: 'rgba(255, 117, 24, 0.95)',
                          color: '#ffffff',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700
                        }}>
                          {course.category}
                        </span>
                      </div>

                      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, gap: '12px' }}>
                        <h3 style={{ fontSize: '16.5px', fontWeight: 700, color: 'var(--brand-blue)', margin: 0, minHeight: '44px', lineHeight: 1.3 }}>
                          {course.title}
                        </h3>
                        <p style={{ color: 'var(--muted)', fontSize: '13px', margin: 0, lineHeight: 1.4, height: '36px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {course.tagline || 'Expert-led hands-on developer training program.'}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={13} fill="#F6E05E" color="#F6E05E" />
                          ))}
                          <span style={{ fontSize: '12px', color: 'var(--muted)', marginLeft: '4px' }}>5.0 (4,230 reviews)</span>
                        </div>

                        <div style={{ borderTop: '1px solid rgba(10, 42, 115, 0.05)', paddingTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12.5px', color: 'var(--muted)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={13} style={{ color: 'var(--brand-orange)' }} />
                            <span>Duration: {course.id === '1' ? '6' : course.id === '2' ? '4' : '3'} Months</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <User size={13} style={{ color: 'var(--brand-orange)' }} />
                            <span>By: {course.instructor || 'Real-Time Expert'}</span>
                          </div>
                        </div>

                        <Link href={`/courses/${course.id}`} style={{
                          backgroundColor: 'var(--brand-blue)',
                          color: '#ffffff',
                          textDecoration: 'none',
                          textAlign: 'center',
                          padding: '10px 0',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '13px',
                          marginTop: '8px',
                          transition: 'background-color 0.2s'
                        }} onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--brand-orange)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--brand-blue)'}>
                          View Course Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

      </main>

      <VisitorFooter />

      {/* Responsive overriding */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .catalog-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
    </div>
  );
}

export default function VisitorCoursesCatalog() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
      </div>
    }>
      <VisitorCoursesCatalogContent />
    </Suspense>
  );
}
