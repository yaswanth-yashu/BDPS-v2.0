'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sliders, Image, Link as LinkIcon, Save, Plus, Trash2, SlidersHorizontal, 
  MapPin, Phone, Mail, Award, CheckCircle, AlertCircle, FileText, Upload, PlusCircle, RefreshCw
} from 'lucide-react';
import { T } from '@/lib/lms-data';
import { useMediaQuery, isMobileMQ } from '@/lib/useMediaQuery';


export default function AdminCMSPage() {
  const router = useRouter();
  const isMobile = useMediaQuery(isMobileMQ);
  
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);

  // Form states
  const [branding, setBranding] = useState({
    title: '',
    shortName: '',
    tagline: '',
    establishedYear: 2006,
    email: '',
    phone: '',
    whatsapp: '',
    logoText: ''
  });
  
  const [heroSlides, setHeroSlides] = useState([]);
  const [stats, setStats] = useState([]);
  const [services, setServices] = useState([]);
  const [whyChooseUs, setWhyChooseUs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [partners, setPartners] = useState([]);
  const [branches, setBranches] = useState([]);
  const [advertisingPopup, setAdvertisingPopup] = useState({
    active: true,
    delay: 1500,
    slides: []
  });

  // Fetch CMS configurations on mount
  useEffect(() => {
    fetchCMSData();
  }, []);

  const fetchCMSData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/visitor/cms');
      const data = await res.json();
      if (data.success && data.config) {
        const c = data.config;
        if (c.branding) setBranding(c.branding);
        if (c.hero_slides) setHeroSlides(c.hero_slides);
        if (c.stats) setStats(c.stats);
        if (c.services) setServices(c.services);
        if (c.why_choose_us) setWhyChooseUs(c.why_choose_us);
        if (c.testimonials) setTestimonials(c.testimonials);
        if (c.partners) setPartners(c.partners);
        if (c.branches) setBranches(c.branches);
        if (c.advertising_popup) setAdvertisingPopup(c.advertising_popup);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch CMS settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncFrappe = async () => {
    try {
      setSyncLoading(true);
      setSyncMsg(null);
      setError(null);
      const token = localStorage.getItem('next_jwt_token');
      const res = await fetch('/api/admin/sync-frappe', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSyncMsg('✅ Frappe API synced! Course images are now live.');
      } else {
        setError('Sync failed: ' + (data.output || 'Unknown error'));
      }
      setTimeout(() => setSyncMsg(null), 5000);
    } catch (err) {
      setError('Sync error: ' + err.message);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSaveSection = async (sectionKey, sectionData) => {
    try {
      setSaveLoading(true);
      setError(null);
      setSuccessMsg(null);
      
      const token = localStorage.getItem('next_jwt_token');
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          key: sectionKey,
          value: sectionData
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update section.');
      }

      setSuccessMsg(`Section "${sectionKey.toUpperCase()}" saved successfully!`);
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaveLoading(false);
    }
  };

  // Image upload handler
  const handleImageUpload = async (e, callback) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setError(null);
      const token = localStorage.getItem('next_jwt_token');
      const res = await fetch('/api/admin/cms/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload image.');
      }

      callback(data.url);
    } catch (err) {
      setError(err.message);
    }
  };


  const containerPadding = isMobile ? '70px 16px 32px 16px' : '40px';

  // Tabs config
  const tabs = [
    { id: 'branding', label: 'Branding & Details' },
    { id: 'hero', label: 'Hero Slides' },
    { id: 'stats', label: 'Statistics' },
    { id: 'services', label: 'Services' },
    { id: 'why_choose_us', label: 'Why Choose Us' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'partners', label: 'Hiring Partners' },
    { id: 'branches', label: 'Campuses' },
    { id: 'ad_popup', label: 'Advertising Popup' }
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: `3px solid ${T.border}`, borderTopColor: T.purple, animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ padding: containerPadding, maxWidth: 1100, margin: '0 auto', fontFamily: 'var(--font-outfit), sans-serif' }}>
      
      {/* Title */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: T.text, fontSize: isMobile ? 22 : 28, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sliders size={28} color={T.purple} /> CMS (Visitor Settings)
          </h1>
          <p style={{ color: T.muted, fontSize: 14, marginTop: 4, margin: 0 }}>
            Manage layout styles, branding, campus coordinates, and landing page content shown to visitors.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <button
            id="btn-sync-frappe-api"
            onClick={handleSyncFrappe}
            disabled={syncLoading}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '9px 18px',
              borderRadius: 8,
              border: `1.5px solid ${T.purple}`,
              background: syncLoading ? `${T.purple}18` : `${T.purple}10`,
              color: T.purple,
              fontWeight: 700, fontSize: 13.5,
              cursor: syncLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
          >
            <RefreshCw size={15} style={{ animation: syncLoading ? 'spin 1s linear infinite' : 'none' }} />
            {syncLoading ? 'Syncing…' : 'Sync Frappe API'}
          </button>
          {syncMsg && (
            <span style={{ fontSize: 12, color: T.green, fontWeight: 600 }}>{syncMsg}</span>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div style={{ padding: '12px 16px', background: `${T.red}12`, border: `1px solid ${T.red}40`, borderRadius: 8, color: T.red, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}
      {successMsg && (
        <div style={{ padding: '12px 16px', background: `${T.green}12`, border: `1px solid ${T.green}40`, borderRadius: 8, color: T.green, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <CheckCircle size={16} /> {successMsg}
        </div>
      )}

      {/* Main Tabbed Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '220px 1fr', gap: 24 }}>
        
        {/* Navigation Sidebar */}
        <div style={{ display: 'flex', flexDirection: isMobile ? 'row' : 'column', gap: 6, overflowX: isMobile ? 'auto' : 'visible', whiteSpace: isMobile ? 'nowrap' : 'normal', paddingBottom: isMobile ? 8 : 0 }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                textAlign: 'left',
                padding: '10px 16px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: activeTab === tab.id ? `${T.purple}15` : 'transparent',
                color: activeTab === tab.id ? T.purple : T.muted,
                fontWeight: 600,
                fontSize: 13.5,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'inline-block'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Pane */}
        <div style={{ background: T.s1, border: `1px solid ${T.border}`, borderRadius: 14, padding: isMobile ? 18 : 28 }}>
          
          {/* BRANDING TAB */}
          {activeTab === 'branding' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>Branding & Core Info</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Full Institute Name</label>
                  <input
                    type="text"
                    value={branding.title}
                    onChange={e => setBranding({ ...branding, title: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Short Code Name (e.g. BDPS)</label>
                  <input
                    type="text"
                    value={branding.shortName}
                    onChange={e => setBranding({ ...branding, shortName: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Logo Text</label>
                <input
                  type="text"
                  value={branding.logoText}
                  onChange={e => setBranding({ ...branding, logoText: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Official Tagline</label>
                <textarea
                  value={branding.tagline}
                  onChange={e => setBranding({ ...branding, tagline: e.target.value })}
                  rows={3}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Contact Telephone</label>
                  <input
                    type="text"
                    value={branding.phone}
                    onChange={e => setBranding({ ...branding, phone: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Contact Email</label>
                  <input
                    type="email"
                    value={branding.email}
                    onChange={e => setBranding({ ...branding, email: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>WhatsApp Number (e.g. 918309974799)</label>
                  <input
                    type="text"
                    value={branding.whatsapp}
                    onChange={e => setBranding({ ...branding, whatsapp: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: T.muted, marginBottom: 6 }}>Established Year</label>
                  <input
                    type="number"
                    value={branding.establishedYear}
                    onChange={e => setBranding({ ...branding, establishedYear: parseInt(e.target.value) || 2006 })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none' }}
                  />
                </div>
              </div>

              <button
                onClick={() => handleSaveSection('branding', branding)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save branding details
              </button>
            </div>
          )}

          {/* HERO SLIDES TAB */}
          {activeTab === 'hero' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Hero Slides Carousel</h2>
                <button
                  onClick={() => setHeroSlides([...heroSlides, { title: 'New Slide Title', subtitle: 'Slide Subtitle', desc: 'Slide description details.', bg: 'linear-gradient(135deg, #0F766E 0%, #0D5C56 100%)', image: '' }])}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px dashed ${T.purple}`,
                    color: T.purple,
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Plus size={14} /> Add New Slide
                </button>
              </div>

              {heroSlides.map((slide, idx) => (
                <div key={idx} style={{ padding: 18, border: `1px solid ${T.border}`, borderRadius: 10, position: 'relative', backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <button
                    onClick={() => setHeroSlides(heroSlides.filter((_, sIdx) => sIdx !== idx))}
                    style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'none', color: T.red, cursor: 'pointer' }}
                    title="Delete slide"
                  >
                    <Trash2 size={16} />
                  </button>

                  <h3 style={{ fontSize: 13.5, fontWeight: 700, margin: '0 0 6px 0', color: T.purple }}>Slide #{idx + 1}</h3>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: T.muted, marginBottom: 4 }}>Main Title</label>
                      <input
                        type="text"
                        value={slide.title}
                        onChange={e => {
                          const updated = [...heroSlides];
                          updated[idx].title = e.target.value;
                          setHeroSlides(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: T.muted, marginBottom: 4 }}>Subtitle Tagline</label>
                      <input
                        type="text"
                        value={slide.subtitle}
                        onChange={e => {
                          const updated = [...heroSlides];
                          updated[idx].subtitle = e.target.value;
                          setHeroSlides(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: T.muted, marginBottom: 4 }}>Slide Description</label>
                    <textarea
                      value={slide.desc}
                      onChange={e => {
                        const updated = [...heroSlides];
                        updated[idx].desc = e.target.value;
                        setHeroSlides(updated);
                      }}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: T.muted, marginBottom: 4 }}>Background CSS (Color/Gradient)</label>
                      <input
                        type="text"
                        value={slide.bg}
                        placeholder="linear-gradient(135deg, #0F766E 0%, #0D5C56 100%)"
                        onChange={e => {
                          const updated = [...heroSlides];
                          updated[idx].bg = e.target.value;
                          setHeroSlides(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: T.muted, marginBottom: 4 }}>Slide Image URL</label>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={slide.image}
                          onChange={e => {
                            const updated = [...heroSlides];
                            updated[idx].image = e.target.value;
                            setHeroSlides(updated);
                          }}
                          style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                        />
                        <label style={{
                          backgroundColor: `${T.purple}15`,
                          color: T.purple,
                          padding: '8px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <Upload size={14} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageUpload(e, (url) => {
                              const updated = [...heroSlides];
                              updated[idx].image = url;
                              setHeroSlides(updated);
                            })}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('hero_slides', heroSlides)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save slides setup
              </button>
            </div>
          )}

          {/* STATISTICS TAB */}
          {activeTab === 'stats' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>Institute Counter Statistics</h2>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                {stats.map((stat, idx) => (
                  <div key={idx} style={{ padding: 14, border: `1px solid ${T.border}`, borderRadius: 10, backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h3 style={{ fontSize: 12.5, fontWeight: 700, margin: 0, color: T.purple }}>Stat Slot #{idx + 1}</h3>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 8 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Numeric value</label>
                        <input
                          type="text"
                          value={stat.value}
                          onChange={e => {
                            const updated = [...stats];
                            updated[idx].value = e.target.value;
                            setStats(updated);
                          }}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Suffix (e.g. +)</label>
                        <input
                          type="text"
                          value={stat.suffix}
                          onChange={e => {
                            const updated = [...stats];
                            updated[idx].suffix = e.target.value;
                            setStats(updated);
                          }}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Stat Label</label>
                      <input
                        type="text"
                        value={stat.label}
                        onChange={e => {
                          const updated = [...stats];
                          updated[idx].label = e.target.value;
                          setStats(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleSaveSection('stats', stats)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save statistics counters
              </button>
            </div>
          )}

          {/* TRAINING SERVICES TAB */}
          {activeTab === 'services' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Our Training Services</h2>
                <button
                  onClick={() => setServices([...services, { title: 'New Service', desc: 'Description of service.', image: '' }])}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px dashed ${T.purple}`,
                    color: T.purple,
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Plus size={14} /> Add Service
                </button>
              </div>

              {services.map((srv, idx) => (
                <div key={idx} style={{ padding: 18, border: `1px solid ${T.border}`, borderRadius: 10, position: 'relative', backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={() => setServices(services.filter((_, sIdx) => sIdx !== idx))}
                    style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'none', color: T.red, cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>

                  <h3 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: T.purple }}>Service Block #{idx + 1}</h3>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Service Title</label>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={e => {
                          const updated = [...services];
                          updated[idx].title = e.target.value;
                          setServices(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Service Image URL</label>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={srv.image}
                          onChange={e => {
                            const updated = [...services];
                            updated[idx].image = e.target.value;
                            setServices(updated);
                          }}
                          style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                        />
                        <label style={{
                          backgroundColor: `${T.purple}15`,
                          color: T.purple,
                          padding: '8px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <Upload size={14} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageUpload(e, (url) => {
                              const updated = [...services];
                              updated[idx].image = url;
                              setServices(updated);
                            })}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Short Description</label>
                    <textarea
                      value={srv.desc}
                      onChange={e => {
                        const updated = [...services];
                        updated[idx].desc = e.target.value;
                        setServices(updated);
                      }}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('services', services)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save service settings
              </button>
            </div>
          )}

          {/* WHY CHOOSE US TAB */}
          {activeTab === 'why_choose_us' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>Why Choose Us bullet points</h2>

              {whyChooseUs.map((reason, idx) => (
                <div key={idx} style={{ padding: 16, border: `1px solid ${T.border}`, borderRadius: 10, backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: T.purple }}>Reason Item #{idx + 1}</h3>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Bullet Title</label>
                    <input
                      type="text"
                      value={reason.title}
                      onChange={e => {
                        const updated = [...whyChooseUs];
                        updated[idx].title = e.target.value;
                        setWhyChooseUs(updated);
                      }}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Bullet Description</label>
                    <textarea
                      value={reason.description}
                      onChange={e => {
                        const updated = [...whyChooseUs];
                        updated[idx].description = e.target.value;
                        setWhyChooseUs(updated);
                      }}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('why_choose_us', whyChooseUs)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save details list
              </button>
            </div>
          )}

          {/* TESTIMONIALS TAB */}
          {activeTab === 'testimonials' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Student Testimonials</h2>
                <button
                  onClick={() => setTestimonials([...testimonials, { name: 'Student Name', courseName: 'Java', quote: 'Great training.', rating: 5, photo: '', company: 'Tech Inc', role: 'Developer' }])}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px dashed ${T.purple}`,
                    color: T.purple,
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Plus size={14} /> Add Testimonial
                </button>
              </div>

              {testimonials.map((t, idx) => (
                <div key={idx} style={{ padding: 18, border: `1px solid ${T.border}`, borderRadius: 10, position: 'relative', backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={() => setTestimonials(testimonials.filter((_, sIdx) => sIdx !== idx))}
                    style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'none', color: T.red, cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>

                  <h3 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: T.purple }}>Testimonial #{idx + 1}</h3>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Student Name</label>
                      <input
                        type="text"
                        value={t.name}
                        onChange={e => {
                          const updated = [...testimonials];
                          updated[idx].name = e.target.value;
                          setTestimonials(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Program / Course Name</label>
                      <input
                        type="text"
                        value={t.courseName}
                        onChange={e => {
                          const updated = [...testimonials];
                          updated[idx].courseName = e.target.value;
                          setTestimonials(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 100px', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Placement Company</label>
                      <input
                        type="text"
                        value={t.company}
                        onChange={e => {
                          const updated = [...testimonials];
                          updated[idx].company = e.target.value;
                          setTestimonials(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Placement Role</label>
                      <input
                        type="text"
                        value={t.role}
                        onChange={e => {
                          const updated = [...testimonials];
                          updated[idx].role = e.target.value;
                          setTestimonials(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Rating (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={t.rating}
                        onChange={e => {
                          const updated = [...testimonials];
                          updated[idx].rating = parseInt(e.target.value) || 5;
                          setTestimonials(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Student Portrait Image URL</label>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          type="text"
                          value={t.photo}
                          onChange={e => {
                            const updated = [...testimonials];
                            updated[idx].photo = e.target.value;
                            setTestimonials(updated);
                          }}
                          style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                        />
                        <label style={{
                          backgroundColor: `${T.purple}15`,
                          color: T.purple,
                          padding: '8px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <Upload size={14} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageUpload(e, (url) => {
                              const updated = [...testimonials];
                              updated[idx].photo = url;
                              setTestimonials(updated);
                            })}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Quote Content</label>
                    <textarea
                      value={t.quote || t.text}
                      onChange={e => {
                        const updated = [...testimonials];
                        updated[idx].quote = e.target.value;
                        updated[idx].text = e.target.value; // align backward compatibility
                        setTestimonials(updated);
                      }}
                      rows={3}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('testimonials', testimonials)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save testimonials list
              </button>
            </div>
          )}

          {/* HIRING PARTNERS TAB */}
          {activeTab === 'partners' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>Hiring Partners Ticker</h2>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: T.muted, marginBottom: 6 }}>Partners Names (Comma-separated list)</label>
                <textarea
                  value={partners.join(', ')}
                  onChange={e => {
                    const parsed = e.target.value.split(',').map(item => item.trim()).filter(item => item !== '');
                    setPartners(parsed);
                  }}
                  rows={4}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none', fontSize: 13.5, lineHeight: 1.5, resize: 'vertical' }}
                />
              </div>

              <button
                onClick={() => handleSaveSection('partners', partners)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save partners ticker list
              </button>
            </div>
          )}

          {/* CAMPUS BRANCHES TAB */}
          {activeTab === 'branches' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Campus Branches & Maps</h2>
                <button
                  onClick={() => setBranches([...branches, { name: 'Campus Name', address: 'Campus Address details', phone: branding.phone, email: branding.email, mapEmbedUrl: '' }])}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px dashed ${T.purple}`,
                    color: T.purple,
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Plus size={14} /> Add Campus
                </button>
              </div>

              {branches.map((b, idx) => (
                <div key={idx} style={{ padding: 18, border: `1px solid ${T.border}`, borderRadius: 10, position: 'relative', backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={() => setBranches(branches.filter((_, sIdx) => sIdx !== idx))}
                    style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'none', color: T.red, cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>

                  <h3 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: T.purple }}>Campus #{idx + 1}</h3>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Campus Name</label>
                    <input
                      type="text"
                      value={b.name}
                      onChange={e => {
                        const updated = [...branches];
                        updated[idx].name = e.target.value;
                        setBranches(updated);
                      }}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Full Address Details</label>
                    <textarea
                      value={b.address}
                      onChange={e => {
                        const updated = [...branches];
                        updated[idx].address = e.target.value;
                        setBranches(updated);
                      }}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Phone Contact</label>
                      <input
                        type="text"
                        value={b.phone}
                        onChange={e => {
                          const updated = [...branches];
                          updated[idx].phone = e.target.value;
                          setBranches(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Email Address</label>
                      <input
                        type="email"
                        value={b.email}
                        onChange={e => {
                          const updated = [...branches];
                          updated[idx].email = e.target.value;
                          setBranches(updated);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Google Map Embed iframe src URL</label>
                    <input
                      type="text"
                      placeholder="https://google.com/maps/embed/..."
                      value={b.mapEmbedUrl}
                      onChange={e => {
                        const updated = [...branches];
                        updated[idx].mapEmbedUrl = e.target.value;
                        setBranches(updated);
                      }}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                    />
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('branches', branches)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save campuses details
              </button>
            </div>
          )}

          {/* ADVERTISING POPUP TAB */}
          {activeTab === 'ad_popup' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Advertising Popup Settings</h2>
                  <p style={{ color: T.muted, fontSize: 12.5, margin: '4px 0 0' }}>Configure slides that show up when visitors open your homepage.</p>
                </div>
                <button
                  onClick={() => setAdvertisingPopup({
                    ...advertisingPopup,
                    slides: [...(advertisingPopup.slides || []), {
                      title: 'New Announcement',
                      description: 'Provide a compelling description details here.',
                      image: 'https://picsum.photos/seed/new-promo/600/400',
                      badge: 'Special Announcement',
                      ctaText: 'Learn More',
                      ctaUrl: '/contact?type=student'
                    }]
                  })}
                  style={{
                    backgroundColor: 'transparent',
                    border: `1px dashed ${T.purple}`,
                    color: T.purple,
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <Plus size={14} /> Add Slide
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', border: `1px solid ${T.border}`, borderRadius: 10, backgroundColor: T.s2 }}>
                <input
                  type="checkbox"
                  id="ad-popup-active"
                  checked={advertisingPopup.active}
                  onChange={e => setAdvertisingPopup({ ...advertisingPopup, active: e.target.checked })}
                  style={{ cursor: 'pointer', width: 16, height: 16 }}
                />
                <label htmlFor="ad-popup-active" style={{ fontSize: 13.5, fontWeight: 600, color: T.text, cursor: 'pointer' }}>
                  Enable Advertising Popup on Website Load
                </label>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, color: T.muted, marginBottom: 6 }}>Trigger Delay (in milliseconds - e.g. 1500 for 1.5s)</label>
                <input
                  type="number"
                  value={advertisingPopup.delay}
                  onChange={e => setAdvertisingPopup({ ...advertisingPopup, delay: parseInt(e.target.value) || 1500 })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, outline: 'none', fontSize: 13.5 }}
                />
              </div>

              <h3 style={{ fontSize: 14, fontWeight: 700, margin: '10px 0 0', color: T.text }}>Sliding Banners Queue (Total: {(advertisingPopup.slides || []).length})</h3>

              {(advertisingPopup.slides || []).map((slide, idx) => (
                <div key={idx} style={{ padding: 18, border: `1px solid ${T.border}`, borderRadius: 10, position: 'relative', backgroundColor: T.s2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button
                    onClick={() => setAdvertisingPopup({
                      ...advertisingPopup,
                      slides: advertisingPopup.slides.filter((_, sIdx) => sIdx !== idx)
                    })}
                    style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'none', color: T.red, cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>

                  <h4 style={{ fontSize: 13, fontWeight: 700, margin: 0, color: T.purple }}>Slide #{idx + 1}</h4>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Slide Main Title</label>
                      <input
                        type="text"
                        value={slide.title}
                        onChange={e => {
                          const updated = [...advertisingPopup.slides];
                          updated[idx].title = e.target.value;
                          setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Badge Text (e.g. Limited Offer)</label>
                      <input
                        type="text"
                        value={slide.badge}
                        onChange={e => {
                          const updated = [...advertisingPopup.slides];
                          updated[idx].badge = e.target.value;
                          setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Description Details Text</label>
                    <textarea
                      value={slide.description}
                      onChange={e => {
                        const updated = [...advertisingPopup.slides];
                        updated[idx].description = e.target.value;
                        setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                      }}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>CTA Button Text</label>
                      <input
                        type="text"
                        value={slide.ctaText}
                        onChange={e => {
                          const updated = [...advertisingPopup.slides];
                          updated[idx].ctaText = e.target.value;
                          setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>CTA Redirect Link (URL path, e.g. /contact?type=student)</label>
                      <input
                        type="text"
                        value={slide.ctaUrl}
                        onChange={e => {
                          const updated = [...advertisingPopup.slides];
                          updated[idx].ctaUrl = e.target.value;
                          setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, color: T.muted, marginBottom: 4 }}>Banner Slide Image URL</label>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        type="text"
                        value={slide.image}
                        onChange={e => {
                          const updated = [...advertisingPopup.slides];
                          updated[idx].image = e.target.value;
                          setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                        }}
                        style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: 13, outline: 'none' }}
                      />
                      <label style={{
                        padding: '8px 14px',
                        borderRadius: 6,
                        backgroundColor: T.purple,
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                      }}>
                        <Upload size={14} /> Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => handleImageUpload(e, (url) => {
                            const updated = [...advertisingPopup.slides];
                            updated[idx].image = url;
                            setAdvertisingPopup({ ...advertisingPopup, slides: updated });
                          })}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    {slide.image && (
                      <div style={{ marginTop: 10, borderRadius: 8, overflow: 'hidden', border: `1px solid ${T.border}`, maxWidth: 120 }}>
                        <img src={slide.image} alt="Preview" style={{ width: '100%', height: 'auto', display: 'block' }} />
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <button
                onClick={() => handleSaveSection('advertising_popup', advertisingPopup)}
                disabled={saveLoading}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: T.purple,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 12px rgba(155, 110, 248, 0.2)'
                }}
              >
                <Save size={16} /> Save advertising settings
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
