'use client';

import { useState, useEffect } from 'react';
import { 
  Users, Mail, Phone, BookOpen, Calendar, MessageSquare, AlertCircle, CheckCircle, Clock, Edit2 
} from 'lucide-react';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  // Lead Conversion Modal state
  const [selectedLead, setSelectedLead] = useState(null);
  const [modalStatus, setModalStatus] = useState('Converted');
  const [password, setPassword] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState(null);

  const handleOpenModal = (lead) => {
    setSelectedLead(lead);
    setModalStatus(lead.status === 'Converted' ? 'Converted' : 'Contacted');
    setPassword('');
    setModalError('');
    setModalSuccess(null);
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token && token !== 'undefined' && token !== 'null') {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const res = await fetch('/api/admin/leads', {
        credentials: 'include', // send sid cookie set by login proxy
        headers,
      });
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Access Denied: You must be signed in as an Administrator to view leads.');
        }
        throw new Error('Failed to retrieve leads from repository.');
      }
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    if (modalStatus === 'Converted' && !password) {
      setModalError('Please generate or enter a password.');
      return;
    }
    setModalLoading(true);
    setModalError('');
    setModalSuccess(null);

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/admin/leads/convert', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          lead_id: selectedLead.name || selectedLead.id,
          email: selectedLead.email,
          full_name: selectedLead.full_name,
          course_id: selectedLead.interested_course,
          mode: selectedLead.mode || 'Online',
          location: selectedLead.location || '',
          password: modalStatus === 'Converted' ? password : '',
          status: modalStatus
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update lead.');
      }

      if (modalStatus === 'Converted') {
        setModalSuccess({
          email: selectedLead.email,
          password: password
        });
      } else {
        setSelectedLead(null);
      }

      // Refresh list
      fetchLeads();
    } catch (err) {
      setModalError(err.message || 'Failed to convert lead.');
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (statusFilter === 'All') {
      setFilteredLeads(leads);
    } else {
      setFilteredLeads(leads.filter(l => l.status === statusFilter));
    }
  }, [leads, statusFilter]);

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Retrieving CRM leads...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ color: 'var(--red)', margin: '0 auto 16px auto' }} />
        <h3 style={{ color: 'var(--text)' }}>Inquiry Vault Locked</h3>
        <p style={{ color: 'var(--muted)', marginTop: 8, fontSize: 14.5 }}>{error}</p>
      </div>
    );
  }

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Enrolled':
        return { backgroundColor: 'rgba(72, 187, 120, 0.1)', color: '#2F855A' };
      case 'Paid':
        return { backgroundColor: 'rgba(66, 153, 225, 0.1)', color: '#2B6CB0' };
      case 'Contacted':
        return { backgroundColor: 'rgba(236, 154, 41, 0.1)', color: '#B7791F' };
      default:
        return { backgroundColor: 'rgba(160, 174, 192, 0.1)', color: '#4A5568' };
    }
  };

  return (
    <div style={{ padding: '30px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users style={{ color: 'var(--accent)' }} /> Lead counseling CRM
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginTop: '4px' }}>
            Manage incoming visitor program requests and schedule counseling calls.
          </p>
        </div>

        {/* Filter Widget */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Pending', 'Contacted', 'Paid', 'Enrolled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                border: '1px solid var(--border)',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: statusFilter === status ? 'var(--accent)' : 'var(--s1)',
                color: statusFilter === status ? '#ffffff' : 'var(--text)',
                transition: 'all 0.2s'
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Table */}
      <div style={{
        backgroundColor: 'var(--s1)',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
        overflow: 'hidden'
      }}>
        {filteredLeads.length === 0 ? (
          <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--muted)' }}>
            <BookOpen size={48} style={{ margin: '0 auto 16px auto', opacity: 0.4 }} />
            <h3 style={{ margin: 0 }}>No leads found</h3>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px' }}>
              No student counseling queries match the status "{statusFilter}".
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--muted)', fontWeight: 600 }}>
                  <th style={{ padding: '16px 20px' }}>Visitor Name</th>
                  <th style={{ padding: '16px 20px' }}>Contact Info</th>
                  <th style={{ padding: '16px 20px' }}>Course Interest</th>
                  <th style={{ padding: '16px 20px' }}>Location</th>
                  <th style={{ padding: '16px 20px' }}>Mode</th>
                  <th style={{ padding: '16px 20px' }}>Message</th>
                  <th style={{ padding: '16px 20px' }}>Date</th>
                  <th style={{ padding: '16px 20px' }}>Status</th>
                  <th style={{ padding: '16px 20px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => {
                  const badge = getStatusBadgeStyle(lead.status);
                  const formattedDate = lead.creation 
                    ? new Date(lead.creation).toLocaleDateString()
                    : lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'Recent';

                  return (
                    <tr 
                      key={lead.name || lead.id} 
                      style={{ borderBottom: '1px solid var(--border)', color: 'var(--text)', transition: 'background-color 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--s2)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: 600 }}>{lead.full_name}</td>
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={12} style={{ color: 'var(--dim)' }} /> {lead.email}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={12} style={{ color: 'var(--dim)' }} /> {lead.phone}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 20px', fontWeight: 500 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <BookOpen size={12} style={{ color: 'var(--accent)' }} /> {lead.interested_course}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text)' }}>
                        {lead.location || 'Not Specified'}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '8px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: lead.mode === 'Offline' ? 'rgba(237, 137, 54, 0.15)' : 'rgba(66, 153, 225, 0.15)',
                          color: lead.mode === 'Offline' ? '#dd6b20' : '#3182ce'
                        }}>
                          {lead.mode || 'Online'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--muted)', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={lead.message}>
                        {lead.message || 'No additional note.'}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--dim)' }}>
                          <Calendar size={12} /> {formattedDate}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          ...badge
                        }}>
                          {lead.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        {lead.status !== 'Converted' && (
                          <button
                            onClick={() => handleOpenModal(lead)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--accent)',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}
                            title="Convert Lead to Student"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Conversion Modal */}
      {selectedLead && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{
            backgroundColor: 'var(--s1)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            width: '450px',
            padding: '28px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            color: 'var(--text)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 700 }}>Convert Lead to Student</h3>
            
            {modalSuccess ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#48BB78', marginBottom: '16px', fontWeight: 600 }}>
                  <CheckCircle size={20} /> Account successfully created!
                </div>
                <p style={{ fontSize: '14px', color: 'var(--muted)', margin: '0 0 16px 0' }}>
                  Share these credentials with the student so they can log in and complete onboarding:
                </p>
                <div style={{ backgroundColor: 'var(--s2)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border)', fontFamily: 'monospace', fontSize: '13.5px', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                  <div><strong>Email:</strong> {modalSuccess.email}</div>
                  <div><strong>Password:</strong> {modalSuccess.password}</div>
                </div>
                <button
                  onClick={() => {
                    setSelectedLead(null);
                    setModalSuccess(null);
                    setPassword('');
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleConvert}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDENT NAME</label>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{selectedLead.full_name}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDENT EMAIL</label>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{selectedLead.email}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>COURSE ENROLLMENT</label>
                    <div style={{ fontSize: '14px', fontWeight: 500 }}>{selectedLead.interested_course}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>LEAD COUNSELING STATUS</label>
                    <select
                      value={modalStatus}
                      onChange={(e) => setModalStatus(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--s2)',
                        color: 'var(--text)',
                        fontSize: '13.5px'
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted (Generate Student Account)</option>
                    </select>
                  </div>
                  {modalStatus === 'Converted' && (
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>SET SECURE PASSWORD</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter or generate password"
                          required={modalStatus === 'Converted'}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'var(--s2)',
                            color: 'var(--text)',
                            fontSize: '13.5px'
                          }}
                        />
                        <button
                          type="button"
                          onClick={generatePassword}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'var(--s2)',
                            color: 'var(--text)',
                            cursor: 'pointer',
                            fontSize: '12.5px',
                            fontWeight: 600
                          }}
                        >
                          Generate
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {modalError && (
                  <div style={{ color: 'var(--red)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                    <AlertCircle size={14} /> {modalError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLead(null);
                      setModalError('');
                      setPassword('');
                    }}
                    disabled={modalLoading}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'transparent',
                      color: 'var(--text)',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: 'var(--accent)',
                      color: '#fff',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {modalLoading ? 'Creating...' : 'Confirm'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
