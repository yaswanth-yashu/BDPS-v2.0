'use client';

import { useState, useEffect } from 'react';
import { 
  Users, Mail, Phone, BookOpen, Calendar, MessageSquare, AlertCircle, CheckCircle, Clock, Edit2, Trash2, Plus, Download, X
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

  // Add Lead Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCourse, setNewCourse] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newMode, setNewMode] = useState('Online');
  const [newMessage, setNewMessage] = useState('');
  const [newStatus, setNewStatus] = useState('Pending');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');

  // Export leads to CSV local helper
  const handleExportCSV = () => {
    if (filteredLeads.length === 0) {
      alert("No leads available to export.");
      return;
    }
    const headers = ['Full Name', 'Email', 'Phone', 'Course Interest', 'Location', 'Mode', 'Message', 'Status', 'Date Created'];
    const rows = filteredLeads.map(l => [
      l.full_name,
      l.email,
      l.phone || '',
      l.interested_course || '',
      l.location || '',
      l.mode || 'Online',
      l.message || '',
      l.status,
      l.creation ? new Date(l.creation).toLocaleDateString() : ''
    ]);

    // Force UTF-8 and double quote string fields to prevent commas from breaking CSV
    const csvContent = "\ufeff" + [
      headers.join(','), 
      ...rows.map(r => r.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Delete lead API caller
  const handleDeleteLead = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this lead?')) {
      return;
    }
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/admin/leads?id=${id}`, {
        method: 'DELETE',
        headers
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete lead.');
      }

      fetchLeads();
    } catch (err) {
      alert(err.message);
    }
  };

  // Add lead API caller
  const handleAddLeadSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError('');

    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const res = await fetch('/api/admin/leads', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          full_name: newName,
          email: newEmail,
          phone: newPhone,
          interested_course: newCourse,
          location: newLocation,
          mode: newMode,
          message: newMessage,
          status: newStatus
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add new lead.');
      }

      // Clear input fields
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewCourse('');
      setNewLocation('');
      setNewMode('Online');
      setNewMessage('');
      setNewStatus('Pending');
      
      setAddModalOpen(false);
      fetchLeads();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAddLoading(false);
    }
  };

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
      case 'Converted':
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

  const countPending = leads.filter(l => l.status === 'Pending').length;
  const countContacted = leads.filter(l => l.status === 'Contacted').length;
  const countConverted = leads.filter(l => l.status === 'Converted' || l.status === 'Enrolled').length;

  return (
    <div style={{ padding: '30px 24px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'var(--font-outfit), sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '-0.03em' }}>
            <Users style={{ color: 'var(--accent)' }} /> Lead Counseling CRM
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '13.5px', marginTop: '4px', margin: 0 }}>
            Manage incoming visitor program requests, schedule counseling calls, and convert leads.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleExportCSV}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'transparent',
              color: 'var(--text)',
              fontSize: '13px',
              fontWeight: 650,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'var(--accent)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 650,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      {/* CRM Funnel Count Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>Pending Inquiries</span>
          <span style={{ fontSize: '26px', fontWeight: 850, color: 'var(--text)', letterSpacing: '-0.03em' }}>{countPending}</span>
        </div>
        <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>Active Contacted Leads</span>
          <span style={{ fontSize: '26px', fontWeight: 850, color: 'var(--text)', letterSpacing: '-0.03em' }}>{countContacted}</span>
        </div>
        <div style={{ backgroundColor: 'var(--s1)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>Converted Students</span>
          <span style={{ fontSize: '26px', fontWeight: 850, color: 'var(--text)', letterSpacing: '-0.03em' }}>{countConverted}</span>
        </div>
      </div>

      {/* Filter and Table Header Tools */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ fontSize: '14px', color: 'var(--muted)', fontWeight: 500 }}>
          Showing {filteredLeads.length} counseling logs
        </div>
        {/* Filter Widget */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Pending', 'Contacted', 'Converted'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                border: '1px solid var(--border)',
                fontSize: '12.5px',
                fontWeight: 650,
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

                  const isCollab = lead.interested_course && lead.interested_course.includes('Collaboration');

                  return (
                    <tr 
                      key={lead.name || lead.id} 
                      style={{ 
                        borderBottom: '1px solid var(--border)', 
                        color: 'var(--text)', 
                        transition: 'background-color 0.15s',
                        backgroundColor: isCollab ? 'rgba(16, 185, 129, 0.04)' : 'transparent',
                        borderLeft: isCollab ? '4px solid #10B981' : 'none'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--s2)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isCollab ? 'rgba(16, 185, 129, 0.04)' : 'transparent'}
                    >
                      <td style={{ padding: '16px 20px', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          {lead.full_name}
                          {isCollab && (
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: 700,
                              backgroundColor: '#10B981',
                              color: '#ffffff'
                            }}>
                              Collaboration Partner
                            </span>
                          )}
                        </div>
                      </td>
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
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
                          <button
                            onClick={() => handleDeleteLead(lead.name || lead.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#E53E3E',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}
                            title="Delete Lead"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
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

      {/* Add Lead Modal Overlay */}
      {addModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(3px)'
        }}>
          <div style={{
            backgroundColor: 'var(--s1)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            width: '460px',
            padding: '28px',
            boxShadow: '0 12px 36px rgba(0,0,0,0.18)',
            color: 'var(--text)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Add New Lead Manually</h3>
              <button 
                onClick={() => setAddModalOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--dim)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddLeadSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>FULL NAME</label>
                    <input 
                      type="text" 
                      required 
                      value={newName} 
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Rajesh Kumar"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>EMAIL ADDRESS</label>
                    <input 
                      type="email" 
                      required 
                      value={newEmail} 
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="e.g. rajesh@gmail.com"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>PHONE NUMBER</label>
                    <input 
                      type="text" 
                      value={newPhone} 
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="e.g. +91 9876543210"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>INTERESTED COURSE</label>
                    <input 
                      type="text" 
                      value={newCourse} 
                      onChange={(e) => setNewCourse(e.target.value)}
                      placeholder="e.g. Python Fundamentals"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>LOCATION</label>
                    <input 
                      type="text" 
                      value={newLocation} 
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="e.g. HYD"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDY MODE</label>
                    <select 
                      value={newMode} 
                      onChange={(e) => setNewMode(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>COUNSELING STATUS</label>
                    <select 
                      value={newStatus} 
                      onChange={(e) => setNewStatus(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', cursor: 'pointer' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>MESSAGE / COUNSELING NOTE</label>
                  <textarea 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Enter visitor requirements or query details..."
                    rows={3}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--s2)', color: 'var(--text)', fontSize: '13.5px', resize: 'none', fontFamily: 'inherit' }}
                  />
                </div>
              </div>

              {addError && (
                <div style={{ color: '#E53E3E', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                  <AlertCircle size={14} /> {addError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  disabled={addLoading}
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
                  disabled={addLoading}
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
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Plus size={16} />
                  {addLoading ? 'Adding...' : 'Add Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
