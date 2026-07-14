'use client';

import { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, AlertCircle, Edit, MapPin, 
  BookOpen, Star, RefreshCw, X, Check, Save, Trash2 
} from 'lucide-react';
import { T } from '@/lib/lms-data';
import { useMediaQuery, isMobileMQ } from '@/lib/useMediaQuery';

export default function AdminUsersPage() {
  const isMobile = useMediaQuery(isMobileMQ);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Student'); // Default to Student as it is the primary target
  const [onboardingFilter, setOnboardingFilter] = useState('');

  // UI States
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Edit Form States
  const [editLocation, setEditLocation] = useState('');
  const [editMode, setEditMode] = useState('Online');
  const [editCareerGoal, setEditCareerGoal] = useState('');
  const [editBackground, setEditBackground] = useState('');
  const [editOnboardingComplete, setEditOnboardingComplete] = useState(false);
  const [editHighestQualification, setEditHighestQualification] = useState('');
  const [editPassingYear, setEditPassingYear] = useState('');
  const [editInstitution, setEditInstitution] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editGender, setEditGender] = useState('Male');
  const [newPassword, setNewPassword] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalLoadingCourses, setModalLoadingCourses] = useState(false);
  const [allCourses, setAllCourses] = useState([]);
  const [userCourses, setUserCourses] = useState([]);

  // Create User Drawer States
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [createEmail, setCreateEmail] = useState('');
  const [createFirstName, setCreateFirstName] = useState('');
  const [createLastName, setCreateLastName] = useState('');
  const [createRole, setCreateRole] = useState('Student');
  const [createPassword, setCreatePassword] = useState('');
  const [createLocation, setCreateLocation] = useState('');
  const [createMode, setCreateMode] = useState('Online');
  const [createCareerGoal, setCreateCareerGoal] = useState('');
  const [createBackground, setCreateBackground] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const params = new URLSearchParams();
      if (roleFilter) params.append('role', roleFilter);
      if (searchQuery) params.append('q', searchQuery);
      if (onboardingFilter) params.append('onboarding', onboardingFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, { headers });
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Access Denied: Administrator role is required.');
        }
        throw new Error('Failed to retrieve user accounts.');
      }

      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, onboardingFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pass);
  };

  const openEditModal = async (user) => {
    setSelectedUser(user);
    setEditLocation(user.location || '');
    setEditMode(user.mode || 'Online');
    setEditCareerGoal(user.career_goal || '');
    setEditBackground(user.background || '');
    setEditOnboardingComplete(user.onboarding_complete === 1);
    setEditHighestQualification(user.highest_qualification || '');
    setEditPassingYear(user.passing_year || '');
    setEditInstitution(user.institution || '');
    setEditDob(user.dob ? user.dob.slice(0, 10) : '');
    setEditGender(user.gender || 'Male');
    setNewPassword('');
    setModalError('');

    // Fetch user courses dynamically
    setModalLoadingCourses(true);
    setAllCourses([]);
    setUserCourses([]);
    try {
      const token = localStorage.getItem('next_jwt_token');
      const res = await fetch(`/api/admin/users?email=${encodeURIComponent(user.email)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllCourses(data.allCourses || []);
        setUserCourses(data.userCourses || []);
      }
    } catch (e) {
      console.error("Failed to fetch user courses:", e);
    } finally {
      setModalLoadingCourses(false);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError('');

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          email: selectedUser.email,
          location: editLocation,
          mode: editMode,
          career_goal: editCareerGoal,
          background: editBackground,
          onboarding_complete: editOnboardingComplete ? 1 : 0,
          password: newPassword || '',
          highest_qualification: editHighestQualification,
          passing_year: editPassingYear,
          institution: editInstitution,
          dob: editDob || null,
          gender: editGender,
          enrolled_courses: userCourses
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update user profile.');
      }

      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteUser = async (email) => {
    if (!window.confirm(`Are you sure you want to permanently delete user: ${email}? This action cannot be undone.`)) {
      return;
    }
    
    setModalLoading(true);
    setModalError('');
    try {
      const token = localStorage.getItem('next_jwt_token');
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete user.');
      }
      
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      setModalError(err.message || 'Failed to delete user.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!createEmail || !createFirstName || !createPassword) {
      setModalError('Please fill in all required fields (Email, First Name, Password).');
      return;
    }

    setModalLoading(true);
    setModalError('');

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: createEmail,
          first_name: createFirstName,
          last_name: createLastName,
          role: createRole,
          password: createPassword,
          location: createLocation,
          mode: createMode,
          career_goal: createCareerGoal,
          background: createBackground
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create user.');
      }

      setIsCreateDrawerOpen(false);
      fetchUsers();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  const containerPadding = isMobile ? '70px 16px 32px 16px' : '40px';

  return (
    <div style={{
      padding: containerPadding,
      maxWidth: 1200,
      margin: '0 auto',
      fontFamily: 'var(--font-outfit), sans-serif'
    }}>
      {/* Header Panel */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{
            color: T.text,
            fontSize: isMobile ? '22px' : '28px',
            fontWeight: 700,
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            letterSpacing: '-0.03em'
          }}>
            <Users size={28} style={{ color: T.purple }} /> Users Management
          </h1>
          <p style={{ color: T.muted, fontSize: '14px', marginTop: '4px', margin: 0 }}>
            Manage LMS Student, Instructor, and Admin profiles, onboarding completions, and roles.
          </p>
        </div>
        <button
          onClick={() => {
            setCreateEmail('');
            setCreateFirstName('');
            setCreateLastName('');
            setCreateRole('Student');
            setCreatePassword('');
            setCreateLocation('');
            setCreateMode('Online');
            setCreateCareerGoal('');
            setCreateBackground('');
            setModalError('');
            setIsCreateDrawerOpen(true);
          }}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: T.purple,
            color: '#fff',
            fontWeight: 650,
            cursor: 'pointer',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
            transition: 'opacity 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = 0.9}
          onMouseLeave={e => e.currentTarget.style.opacity = 1}
        >
          <Star size={14} fill="#fff" /> Add New User
        </button>
      </div>

      {/* Control / Filter Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: T.s1,
        border: `1px solid ${T.border}`,
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '24px'
      }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', flex: 1, minWidth: '280px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: T.muted }} />
            <input 
              type="text" 
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: '8px',
                border: `1px solid ${T.border}`,
                backgroundColor: T.s2,
                color: T.text,
                fontSize: '13.5px',
                outline: 'none'
              }}
            />
          </div>
          <button 
            type="submit"
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: T.purple,
              color: '#fff',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Search
          </button>
        </form>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {/* Role Filter dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12.5px', color: T.muted, fontWeight: 500 }}>Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: `1px solid ${T.border}`,
                backgroundColor: T.s2,
                color: T.text,
                fontSize: '13px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Roles</option>
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
              <option value="Admin">Administrator</option>
            </select>
          </div>

          {/* Onboarding Complete filter dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12.5px', color: T.muted, fontWeight: 500 }}>Onboarding:</span>
            <select
              value={onboardingFilter}
              onChange={(e) => setOnboardingFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: `1px solid ${T.border}`,
                backgroundColor: T.s2,
                color: T.text,
                fontSize: '13px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Statuses</option>
              <option value="1">Complete</option>
              <option value="0">Incomplete</option>
            </select>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setRoleFilter('Student');
              setOnboardingFilter('');
            }}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: `1px solid ${T.border}`,
              backgroundColor: 'transparent',
              color: T.text,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Reset Filters"
          >
            <RefreshCw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Main Table Content */}
      {error ? (
        <div style={{
          backgroundColor: 'rgba(229, 62, 62, 0.1)',
          border: '1px solid rgba(229, 62, 62, 0.2)',
          color: '#e53e3e',
          padding: '16px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px'
        }}>
          <AlertCircle size={18} /> {error}
        </div>
      ) : loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: `3px solid ${T.border}`, borderTopColor: T.purple, animation: 'spin 1s linear infinite' }} />
        </div>
      ) : users.length === 0 ? (
        <div style={{
          backgroundColor: T.s1,
          border: `1px solid ${T.border}`,
          borderRadius: '12px',
          padding: '60px 40px',
          textAlign: 'center',
          color: T.muted
        }}>
          <Users size={48} style={{ color: T.purple, margin: '0 auto 16px', opacity: 0.6 }} />
          <h3>No user profiles found</h3>
          <p style={{ fontSize: '13.5px', marginTop: '6px' }}>Try modifying your filters or search keywords.</p>
        </div>
      ) : (
        <div style={{
          backgroundColor: T.s1,
          border: `1px solid ${T.border}`,
          borderRadius: '12px',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.muted, fontWeight: 600 }}>
                  <th style={{ padding: '16px 20px' }}>User Details</th>
                  <th style={{ padding: '16px 20px' }}>Location</th>
                  <th style={{ padding: '16px 20px' }}>Mode</th>
                  <th style={{ padding: '16px 20px' }}>Career Goal</th>
                  <th style={{ padding: '16px 20px' }}>Onboarding</th>
                  <th style={{ padding: '16px 20px', width: '80px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr 
                    key={user.name || user.email}
                    style={{ borderBottom: `1px solid ${T.border}`, color: T.text, transition: 'background-color 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = T.s2}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>
                          {user.first_name ? `${user.first_name} ${user.last_name || ''}` : 'No Name'}
                        </span>
                        <span style={{ fontSize: '12px', color: T.muted, marginTop: '2px' }}>{user.email}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px' }}>{user.location || '-'}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: user.mode === 'Offline' ? 'rgba(237, 137, 54, 0.12)' : 'rgba(66, 153, 225, 0.12)',
                        color: user.mode === 'Offline' ? '#dd6b20' : '#3182ce'
                      }}>
                        {user.mode || 'Online'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.career_goal || '-'}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: user.onboarding_complete === 1 ? 'rgba(72, 187, 120, 0.12)' : 'rgba(160, 174, 192, 0.12)',
                        color: user.onboarding_complete === 1 ? '#38a169' : '#718096'
                      }}>
                        {user.onboarding_complete === 1 ? <Check size={10} /> : <X size={10} />}
                        {user.onboarding_complete === 1 ? 'Complete' : 'Incomplete'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          onClick={() => openEditModal(user)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: T.purple,
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${T.purple}15`}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          title="Edit User Profile"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.email)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: T.red,
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${T.red}15`}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          title="Delete User"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create User drawer */}
      {isCreateDrawerOpen && (
        <div 
          onClick={() => setIsCreateDrawerOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end',
            backdropFilter: 'blur(3px)'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '620px',
              backgroundColor: 'var(--bg)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
              position: 'relative',
              animation: 'slideIn 0.3s ease-out',
              color: T.text
            }}
          >
            {/* Drawer Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: `1px solid ${T.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Add New User</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: T.muted }}>Create a new student, instructor, or administrator profile.</p>
              </div>
              <button 
                onClick={() => setIsCreateDrawerOpen(false)} 
                style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form onSubmit={handleCreateUser} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }} className="no-scrollbar">
                {modalError && (
                  <div style={{ color: 'var(--red)', fontSize: '13px', padding: '10px', borderRadius: '8px', border: '1px solid rgba(245, 91, 107, 0.2)', backgroundColor: 'rgba(245, 91, 107, 0.05)' }}>
                    {modalError}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>FIRST NAME *</label>
                    <input 
                      type="text"
                      required
                      value={createFirstName}
                      onChange={(e) => setCreateFirstName(e.target.value)}
                      placeholder="Enter first name"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>LAST NAME</label>
                    <input 
                      type="text"
                      value={createLastName}
                      onChange={(e) => setCreateLastName(e.target.value)}
                      placeholder="Enter last name"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>EMAIL ADDRESS *</label>
                  <input 
                    type="email"
                    required
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    placeholder="name@example.com"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>PASSWORD *</label>
                    <input 
                      type="text"
                      required
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      placeholder="Enter password"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
                        let pass = '';
                        for (let i = 0; i < 10; i++) {
                          pass += chars.charAt(Math.floor(Math.random() * chars.length));
                        }
                        setCreatePassword(pass);
                      }}
                      style={{
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s1,
                        color: T.text,
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        height: '36px'
                      }}
                    >
                      Generate
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>ASSIGN ROLE *</label>
                    <select
                      value={createRole}
                      onChange={(e) => setCreateRole(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Student">Student</option>
                      <option value="Instructor">Instructor</option>
                      <option value="Admin">Administrator</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>STUDY MODE</label>
                    <select
                      value={createMode}
                      onChange={(e) => setCreateMode(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>STUDY LOCATION</label>
                  <input 
                    type="text"
                    value={createLocation}
                    onChange={(e) => setCreateLocation(e.target.value)}
                    placeholder="e.g. Ameerpet, Hyderabad"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>CAREER GOAL</label>
                  <input 
                    type="text"
                    value={createCareerGoal}
                    onChange={(e) => setCreateCareerGoal(e.target.value)}
                    placeholder="e.g. Full-stack Developer"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>EDUCATIONAL / TECHNICAL BACKGROUND</label>
                  <textarea
                    value={createBackground}
                    onChange={(e) => setCreateBackground(e.target.value)}
                    placeholder="Explain background details..."
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px',
                      resize: 'none',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div style={{
                padding: '16px 24px',
                borderTop: `1px solid ${T.border}`,
                backgroundColor: T.s1,
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                flexShrink: 0
              }}>
                <button
                  type="button"
                  onClick={() => setIsCreateDrawerOpen(false)}
                  disabled={modalLoading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: `1px solid ${T.border}`,
                    backgroundColor: 'transparent',
                    color: T.text,
                    fontWeight: 650,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: T.purple,
                    color: '#fff',
                    fontWeight: 650,
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Save size={15} />
                  {modalLoading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User drawer */}
      {selectedUser && (
        <div 
          onClick={() => setSelectedUser(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end',
            backdropFilter: 'blur(3px)'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '620px',
              backgroundColor: 'var(--bg)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
              position: 'relative',
              animation: 'slideIn 0.3s ease-out',
              color: T.text
            }}
          >
            {/* Drawer Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: `1px solid ${T.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Edit User Profile</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: T.muted }}>Manage student details and course allocations.</p>
              </div>
              <button 
                onClick={() => setSelectedUser(null)} 
                style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form onSubmit={handleUpdateUser} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }} className="no-scrollbar">
                {modalError && (
                  <div style={{ color: 'var(--red)', fontSize: '13px', padding: '10px', borderRadius: '8px', border: '1px solid rgba(245, 91, 107, 0.2)', backgroundColor: 'rgba(245, 91, 107, 0.05)' }}>
                    {modalError}
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>USER DETAILS</label>
                  <div style={{ fontSize: '14.5px', fontWeight: 600 }}>{selectedUser.first_name ? `${selectedUser.first_name} ${selectedUser.last_name || ''}` : 'No Name'}</div>
                  <div style={{ fontSize: '12px', color: T.muted, marginTop: '2px' }}>{selectedUser.email}</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>STUDY MODE</label>
                    <select
                      value={editMode}
                      onChange={(e) => setEditMode(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px', 
                      fontSize: '13px', 
                      fontWeight: 600,
                      cursor: 'pointer', 
                      userSelect: 'none',
                      height: '36px'
                    }}>
                      <input 
                        type="checkbox"
                        checked={editOnboardingComplete}
                        onChange={(e) => setEditOnboardingComplete(e.target.checked)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      Onboarding OK
                    </label>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>STUDY LOCATION</label>
                  <input 
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="e.g. Ameerpet, Hyderabad"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>DATE OF BIRTH</label>
                    <input 
                      type="date"
                      value={editDob}
                      onChange={(e) => setEditDob(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>GENDER</label>
                    <select 
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>HIGHEST QUALIFICATION</label>
                    <input 
                      type="text"
                      value={editHighestQualification}
                      onChange={(e) => setEditHighestQualification(e.target.value)}
                      placeholder="e.g. BCA, B.Tech"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>PASSING YEAR</label>
                    <input 
                      type="text"
                      value={editPassingYear}
                      onChange={(e) => setEditPassingYear(e.target.value)}
                      placeholder="2025"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>INSTITUTION / UNIVERSITY</label>
                  <input 
                    type="text"
                    value={editInstitution}
                    onChange={(e) => setEditInstitution(e.target.value)}
                    placeholder="e.g. Osmania University"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>CAREER GOAL</label>
                  <input 
                    type="text"
                    value={editCareerGoal}
                    onChange={(e) => setEditCareerGoal(e.target.value)}
                    placeholder="e.g. Full-stack Python Developer"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>RESET PASSWORD (LEAVE BLANK TO KEEP UNCHANGED)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter or generate new password"
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s2,
                        color: T.text,
                        fontSize: '13.5px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={generatePassword}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: `1px solid ${T.border}`,
                        backgroundColor: T.s1,
                        color: T.text,
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Generate
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '6px' }}>EDUCATIONAL / TECHNICAL BACKGROUND</label>
                  <textarea
                    value={editBackground}
                    onChange={(e) => setEditBackground(e.target.value)}
                    placeholder="Explain background details..."
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: `1px solid ${T.border}`,
                      backgroundColor: T.s2,
                      color: T.text,
                      fontSize: '13.5px',
                      resize: 'none',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>

                {/* Course Allocations Section */}
                <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: '16px', marginTop: '8px' }}>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '10px' }}>COURSE ALLOCATIONS</label>
                  
                  {modalLoadingCourses ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: T.muted }}>
                      <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
                      Loading enrollments...
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {allCourses.map(course => {
                        const isEnrolled = userCourses.includes(course.name);
                        return (
                          <div 
                            key={course.name}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '10px 14px',
                              borderRadius: '8px',
                              border: `1px solid ${isEnrolled ? T.purple + '30' : T.border}`,
                              backgroundColor: isEnrolled ? T.purple + '08' : T.s2,
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ flex: 1, minWidth: 0, paddingRight: '12px' }}>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.title}</div>
                              <div style={{ fontSize: '11px', color: T.muted, marginTop: '2px' }}>{course.category || 'IT Training'}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (isEnrolled) {
                                  setUserCourses(userCourses.filter(name => name !== course.name));
                                } else {
                                  setUserCourses([...userCourses, course.name]);
                                }
                              }}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '6px',
                                border: isEnrolled ? `1px solid ${T.red}30` : `1px solid ${T.border}`,
                                backgroundColor: isEnrolled ? `${T.red}12` : 'transparent',
                                color: isEnrolled ? T.red : T.text,
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s'
                              }}
                            >
                              {isEnrolled ? 'Unallocate' : 'Allocate'}
                            </button>
                          </div>
                        );
                      })}
                      {allCourses.length === 0 && (
                        <div style={{ fontSize: '12px', color: T.muted, fontStyle: 'italic' }}>No published courses available.</div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div style={{
                padding: '16px 24px',
                borderTop: `1px solid ${T.border}`,
                backgroundColor: T.s1,
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                flexShrink: 0
              }}>
                <button
                  type="button"
                  onClick={() => handleDeleteUser(selectedUser.email)}
                  disabled={modalLoading}
                  style={{
                    marginRight: 'auto',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: `1px solid ${T.red}40`,
                    backgroundColor: 'transparent',
                    color: T.red,
                    fontWeight: 650,
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = `${T.red}12`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <Trash2 size={14} />
                  Delete User
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  disabled={modalLoading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: `1px solid ${T.border}`,
                    backgroundColor: 'transparent',
                    color: T.text,
                    fontWeight: 650,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: T.purple,
                    color: '#fff',
                    fontWeight: 650,
                    cursor: 'pointer',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Save size={15} />
                  {modalLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      ` }} />
    </div>
  );
}
