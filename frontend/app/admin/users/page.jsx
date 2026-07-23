'use client';

import { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, AlertCircle, Edit, MapPin, 
  BookOpen, Star, RefreshCw, X, Check, Save, Trash2, Printer 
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
  const [userConsumption, setUserConsumption] = useState(null);
  const [loadingUserConsumption, setLoadingUserConsumption] = useState(false);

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

  // Admission & Office-Use States
  const [editBranch, setEditBranch] = useState('Hyderabad');
  const [editCourseName, setEditCourseName] = useState('PGDCA');
  const [editPassportPhoto, setEditPassportPhoto] = useState('');
  const [editFatherHusbandName, setEditFatherHusbandName] = useState('');
  const [editLocalAddress, setEditLocalAddress] = useState('');
  const [editPermanentAddress, setEditPermanentAddress] = useState('');
  const [editPhoneNumber, setEditPhoneNumber] = useState('');
  const [editNationality, setEditNationality] = useState('Indian');
  const [editStateField, setEditStateField] = useState('');
  const [editEmploymentStatus, setEditEmploymentStatus] = useState('Unemployed');
  const [maritalStatusEdit, setMaritalStatusEdit] = useState('Unmarried');
  const [editEducationHistory, setEditEducationHistory] = useState([]);
  const [editPlace, setEditPlace] = useState('');
  const [editApplicationDate, setEditApplicationDate] = useState('');
  const [editSignature, setEditSignature] = useState('');

  const [editRegistrationNumber, setEditRegistrationNumber] = useState('');
  const [editReceiptNumber, setEditReceiptNumber] = useState('');
  const [editBatchTime, setEditBatchTime] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editDateOfAdmission, setEditDateOfAdmission] = useState('');
  const [editDateOfCommencement, setEditDateOfCommencement] = useState('');

  const [editTotalFees, setEditTotalFees] = useState(0.0);
  const [editRegistrationFees, setEditRegistrationFees] = useState(0.0);
  const [editInstallment1, setEditInstallment1] = useState(0.0);
  const [editInstallment2, setEditInstallment2] = useState(0.0);
  const [editInstallment3, setEditInstallment3] = useState(0.0);
  const [editInstallment4, setEditInstallment4] = useState(0.0);
  const [editInstallment5, setEditInstallment5] = useState(0.0);
  const [editInstallment6, setEditInstallment6] = useState(0.0);
  const [editInstallment7, setEditInstallment7] = useState(0.0);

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
    
    // Fetch user consumption statistics
    setLoadingUserConsumption(true);
    setUserConsumption(null);
    try {
      const token = localStorage.getItem('next_jwt_token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`/api/admin/users/consumption?userId=${user.email}`, { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setUserConsumption(data.stats);
      }
    } catch (err) {
      console.error('Failed to load user consumption:', err);
    } finally {
      setLoadingUserConsumption(false);
    }
    setEditMode(user.mode || 'Online');
    setEditCareerGoal(user.career_goal || '');
    setEditBackground(user.background || '');
    setEditOnboardingComplete(user.onboarding_complete == 1 || user.onboarding_complete === true);
    setEditHighestQualification(user.highest_qualification || '');
    setEditPassingYear(user.passing_year || '');
    setEditInstitution(user.institution || '');
    setEditDob(user.dob ? user.dob.slice(0, 10) : '');
    setEditGender(user.gender || 'Male');
    setNewPassword('');
    setModalError('');

    // Set Admission & Office States
    setEditBranch(user.branch || 'Hyderabad');
    setEditCourseName(user.course_name || 'PGDCA');
    setEditPassportPhoto(user.passport_photo || '');
    setEditFatherHusbandName(user.father_husband_name || '');
    setEditLocalAddress(user.local_address || '');
    setEditPermanentAddress(user.permanent_address || '');
    setEditPhoneNumber(user.phone_number || '');
    setEditNationality(user.nationality || 'Indian');
    setEditStateField(user.state || '');
    setEditEmploymentStatus(user.employment_status || 'Unemployed');
    setMaritalStatusEdit(user.marital_status || 'Unmarried');
    
    let parsedHistory = [];
    try {
      if (user.education_history) {
        parsedHistory = typeof user.education_history === 'string' ? JSON.parse(user.education_history) : user.education_history;
      }
    } catch(e) {}
    setEditEducationHistory(parsedHistory);

    setEditPlace(user.place || '');
    setEditApplicationDate(user.application_date ? user.application_date.slice(0, 10) : '');
    setEditSignature(user.signature || '');

    setEditRegistrationNumber(user.registration_number || '');
    setEditReceiptNumber(user.receipt_number || '');
    setEditBatchTime(user.batch_time || '');
    setEditDuration(user.duration || '');
    setEditDateOfAdmission(user.date_of_admission ? user.date_of_admission.slice(0, 10) : '');
    setEditDateOfCommencement(user.date_of_commencement ? user.date_of_commencement.slice(0, 10) : '');

    setEditTotalFees(user.total_fees || 0.0);
    setEditRegistrationFees(user.registration_fees || 0.0);
    setEditInstallment1(user.installment_1 || 0.0);
    setEditInstallment2(user.installment_2 || 0.0);
    setEditInstallment3(user.installment_3 || 0.0);
    setEditInstallment4(user.installment_4 || 0.0);
    setEditInstallment5(user.installment_5 || 0.0);
    setEditInstallment6(user.installment_6 || 0.0);
    setEditInstallment7(user.installment_7 || 0.0);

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
          enrolled_courses: userCourses,

          branch: editBranch,
          course_name: editCourseName,
          passport_photo: editPassportPhoto,
          father_husband_name: editFatherHusbandName,
          local_address: editLocalAddress,
          permanent_address: editPermanentAddress,
          phone_number: editPhoneNumber,
          nationality: editNationality,
          state: editStateField,
          employment_status: editEmploymentStatus,
          marital_status: maritalStatusEdit,
          education_history: JSON.stringify(editEducationHistory),
          place: editPlace,
          application_date: editApplicationDate || null,
          signature: editSignature,

          registration_number: editRegistrationNumber,
          receipt_number: editReceiptNumber,
          batch_time: editBatchTime,
          duration: editDuration,
          date_of_admission: editDateOfAdmission || null,
          date_of_commencement: editDateOfCommencement || null,

          total_fees: parseFloat(editTotalFees) || 0.0,
          registration_fees: parseFloat(editRegistrationFees) || 0.0,
          installment_1: parseFloat(editInstallment1) || 0.0,
          installment_2: parseFloat(editInstallment2) || 0.0,
          installment_3: parseFloat(editInstallment3) || 0.0,
          installment_4: parseFloat(editInstallment4) || 0.0,
          installment_5: parseFloat(editInstallment5) || 0.0,
          installment_6: parseFloat(editInstallment6) || 0.0,
          installment_7: parseFloat(editInstallment7) || 0.0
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

  const handlePrintPDF = (user) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    
    let eduList = [];
    try {
      if (user.education_history) {
        eduList = typeof user.education_history === 'string' ? JSON.parse(user.education_history) : user.education_history;
      }
    } catch(e) {}
    while (eduList.length < 3) {
      eduList.push({ examination: '', monthYear: '', marksOrClass: '' });
    }

    let dobStr = '';
    if (user.dob) {
      const d = new Date(user.dob);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = String(d.getFullYear());
      dobStr = dd + mm + yyyy;
    }
    const dobBoxes = dobStr.split('');
    while (dobBoxes.length < 8) {
      dobBoxes.push('');
    }

    const htmlContent = `
      <html>
        <head>
          <title>BDPS Admission Form - ${user.full_name || 'Student'}</title>
          <style>
            @media print {
              @page {
                size: A4 portrait;
                margin: 0;
              }
              body {
                margin: 0;
                padding: 10mm 15mm;
                -webkit-print-color-adjust: exact;
              }
            }
            body {
              font-family: 'Courier New', Courier, monospace;
              color: #000;
              font-size: 11.5px;
              line-height: 1.4;
              padding: 10px;
            }
            .form-container {
              border: 3px double #000;
              padding: 15px;
              min-height: 275mm;
              position: relative;
              box-sizing: border-box;
            }
            .header-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 10px;
            }
            .logo-title {
              font-size: 26px;
              font-weight: bold;
              font-family: Arial, Helvetica, sans-serif;
              letter-spacing: 1px;
            }
            .logo-sub {
              font-size: 10px;
              font-style: italic;
              margin-top: 2px;
            }
            .branch-label {
              font-size: 13px;
              text-align: right;
              vertical-align: top;
            }
            .office-table {
              border: 1.5px solid #000;
              border-collapse: collapse;
              width: 68%;
              margin-top: 5px;
            }
            .office-table td {
              border: 1px solid #000;
              padding: 4px;
              height: 24px;
              font-size: 9.5px;
              width: 33.3%;
            }
            .photo-box {
              border: 1.5px solid #000;
              width: 110px;
              height: 130px;
              text-align: center;
              font-size: 9px;
              position: absolute;
              right: 15px;
              top: 15px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              box-sizing: border-box;
            }
            .photo-box img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            .title-section {
              text-align: center;
              margin: 15px 0 10px 0;
            }
            .title-main {
              font-size: 18px;
              font-weight: bold;
              text-decoration: underline;
              letter-spacing: 0.5px;
            }
            .title-sub {
              font-size: 9.5px;
              margin-top: 4px;
            }
            .course-box {
              border: 1.5px solid #000;
              width: 100%;
              padding: 6px;
              font-weight: bold;
              margin-bottom: 12px;
              box-sizing: border-box;
            }
            .field-row {
              margin-bottom: 8px;
              display: flex;
              align-items: flex-end;
            }
            .field-label {
              font-weight: bold;
              white-space: nowrap;
            }
            .field-value {
              border-bottom: 1px solid #000;
              flex-grow: 1;
              padding-left: 10px;
              min-height: 16px;
              font-weight: bold;
            }
            .dob-container {
              display: flex;
              align-items: center;
              gap: 2px;
            }
            .dob-box {
              border: 1px solid #000;
              width: 16px;
              height: 16px;
              text-align: center;
              font-weight: bold;
              line-height: 16px;
              font-size: 11px;
            }
            .edu-table {
              width: 100%;
              border-collapse: collapse;
              border: 1.5px solid #000;
              margin: 10px 0;
            }
            .edu-table th, .edu-table td {
              border: 1px solid #000;
              padding: 5px;
              text-align: left;
            }
            .edu-table th {
              font-weight: bold;
              font-size: 10.5px;
            }
            .declaration-section {
              font-size: 10px;
              margin: 10px 0;
              line-height: 1.5;
            }
            .sign-section {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 25px;
            }
            .signature-image {
              max-width: 180px;
              max-height: 50px;
              object-fit: contain;
            }
            .fees-table {
              width: 100%;
              border-collapse: collapse;
              border: 1.5px solid #000;
              margin-top: 15px;
            }
            .fees-table th, .fees-table td {
              border: 1px solid #000;
              padding: 4px;
              text-align: center;
              font-size: 9.5px;
              height: 20px;
            }
            .fees-table th {
              font-weight: bold;
            }
            .footer-info {
              text-align: center;
              font-size: 8px;
              position: absolute;
              bottom: 10px;
              left: 15px;
              right: 15px;
              border-top: 1px solid #ccc;
              padding-top: 5px;
              line-height: 1.3;
            }
          </style>
        </head>
        <body>
          <div class="form-container">
            <table class="header-table">
              <tr>
                <td>
                  <div class="logo-title">BDPS</div>
                  <div style="font-size:10px; font-weight:bold; font-family:Arial;">COMPUTER EDUCATION</div>
                  <div class="logo-sub">always one step ahead...</div>
                </td>
                <td class="branch-label">
                  Branch: <strong>${user.branch || '_________________'}</strong>
                </td>
              </tr>
            </table>

            <table class="office-table">
              <tr>
                <td colspan="3" style="text-align:center; font-weight:bold; height:14px; font-size:8px;">FOR OFFICE USE ONLY</td>
              </tr>
              <tr>
                <td>Reg No: <strong>${user.registration_number || ''}</strong></td>
                <td>Batch Time: <strong>${user.batch_time || ''}</strong></td>
                <td>Date of Admission: <strong>${user.date_of_admission ? new Date(user.date_of_admission).toLocaleDateString() : ''}</strong></td>
              </tr>
              <tr>
                <td>Rec No: <strong>${user.receipt_number || ''}</strong></td>
                <td>Duration: <strong>${user.duration || ''}</strong></td>
                <td>Date of Commencement: <strong>${user.date_of_commencement ? new Date(user.date_of_commencement).toLocaleDateString() : ''}</strong></td>
              </tr>
            </table>

            <div class="photo-box">
              ${user.passport_photo ? `<img src="${user.passport_photo}" alt="Student Photo" />` : 'Affix Passport Size Photo Here'}
            </div>

            <div class="title-section">
              <div class="title-main">APPLICATION FOR ADMISSION</div>
              <div class="title-sub">(To be filled in by the applicant in BLOCK Letters)</div>
            </div>

            <div class="course-box">
              COURSE: ${user.course_name ? user.course_name.toUpperCase() : ''}
            </div>

            <div class="field-row">
              <span class="field-label">Name:</span>
              <div class="field-value">${(user.full_name || '').toUpperCase()}</div>
            </div>
            <div style="font-size: 8.5px; margin: -4px 0 6px 60px;">(Please give as it should appear on Certificate, block letters)</div>

            <div class="field-row">
              <span class="field-label">Father's/Husband's Name:</span>
              <div class="field-value">${user.father_husband_name || ''}</div>
            </div>

            <div class="field-row">
              <span class="field-label">Address Local:</span>
              <div class="field-value">${user.local_address || ''}</div>
            </div>

            <div class="field-row">
              <span class="field-label">Permanent:</span>
              <div class="field-value" style="flex-grow:0; width:65%;">${user.permanent_address || ''}</div>
              <span class="field-label" style="margin-left:15px;">Ph:</span>
              <div class="field-value">${user.phone_number || ''}</div>
            </div>

            <div class="field-row" style="align-items: center;">
              <span class="field-label">Nationality:</span>
              <div class="field-value" style="flex-grow:0; width:22%;">${user.nationality || 'Indian'}</div>
              <span class="field-label" style="margin-left:15px;">State:</span>
              <div class="field-value" style="flex-grow:0; width:22%;">${user.state || ''}</div>
              <span class="field-label" style="margin-left:15px;">Date of Birth:</span>
              <div class="dob-container" style="margin-left:8px;">
                ${dobBoxes.map(char => `<div class="dob-box">${char}</div>`).join('')}
              </div>
            </div>

            <div class="field-row" style="margin-top:12px;">
              <span class="field-label">Employed / Unemployed:</span>
              <div style="margin-left:10px; font-weight:bold;">[${user.employment_status === 'Employed' ? 'X' : ' '}] Employed &nbsp;&nbsp; [${user.employment_status === 'Unemployed' ? 'X' : ' '}] Unemployed</div>
              <span class="field-label" style="margin-left:40px;">Married / Unmarried:</span>
              <div style="margin-left:10px; font-weight:bold;">[${user.marital_status === 'Married' ? 'X' : ' '}] Married &nbsp;&nbsp; [${user.marital_status === 'Unmarried' ? 'X' : ' '}] Unmarried</div>
            </div>

            <div style="font-weight:bold; margin-top:15px;">Details of Last Examination Passed / Appeared :</div>
            <table class="edu-table">
              <thead>
                <tr>
                  <th style="width: 40%;">Examination</th>
                  <th style="width: 30%;">Month & Year</th>
                  <th style="width: 30%;">Class / Marks Obtained</th>
                </tr>
              </thead>
              <tbody>
                ${eduList.map(edu => `
                  <tr style="height:22px;">
                    <td><strong>${edu.examination || ''}</strong></td>
                    <td><strong>${edu.monthYear || ''}</strong></td>
                    <td><strong>${edu.marksOrClass || ''}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="declaration-section">
              <div style="display:flex; gap:6px;">
                <span>•</span>
                <span>Fees once paid will not be refund in either full or part under any circumstances.</span>
              </div>
              <div style="display:flex; gap:6px; margin-top:2px;">
                <span>•</span>
                <span>I agree to abide by the Rules & Regulations of the Institution now in force and as amended or altered from time to time.</span>
              </div>
            </div>

            <div class="sign-section">
              <div>
                <div style="margin-bottom:8px;">Place: <strong>${user.place || ''}</strong></div>
                <div>Date: <strong>${user.application_date ? new Date(user.application_date).toLocaleDateString() : ''}</strong></div>
              </div>
              <div style="text-align:center; min-width:180px;">
                ${user.signature ? `<img class="signature-image" src="${user.signature}" alt="Signature" />` : '<div style="height:40px; border-bottom:1px dashed #000; width:150px; margin:0 auto;"></div>'}
                <div style="margin-top:6px; font-weight:bold;">Signature of the Applicant</div>
              </div>
            </div>

            <table class="fees-table">
              <thead>
                <tr>
                  <th>Total Fees</th>
                  <th>Regd. Fees</th>
                  <th>Inst. 1</th>
                  <th>Inst. 2</th>
                  <th>Inst. 3</th>
                  <th>Inst. 4</th>
                  <th>Inst. 5</th>
                  <th>Inst. 6</th>
                  <th>Inst. 7</th>
                </tr>
              </thead>
              <tbody>
                <tr style="height:22px; font-weight:bold;">
                  <td>${user.total_fees || '0'}</td>
                  <td>${user.registration_fees || '0'}</td>
                  <td>${user.installment_1 || ''}</td>
                  <td>${user.installment_2 || ''}</td>
                  <td>${user.installment_3 || ''}</td>
                  <td>${user.installment_4 || ''}</td>
                  <td>${user.installment_5 || ''}</td>
                  <td>${user.installment_6 || ''}</td>
                  <td>${user.installment_7 || ''}</td>
                </tr>
              </tbody>
            </table>

            <div class="footer-info">
              H.O.: Mumbai, Kathak Bhavan, Ground Floor, Dadar Cross Road, Dadar (E) Mumbai - 400 014.<br />
              R.O.: 338, 3rd Floor, Chandralok Complex, Paradise, Secunderabad. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; P.T.O.
            </div>
          </div>
        </body>
      </html>
    `;

    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(htmlContent);
    iframe.contentWindow.document.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 500);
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
                        backgroundColor: (user.onboarding_complete == 1 || user.onboarding_complete === true) ? 'rgba(72, 187, 120, 0.12)' : 'rgba(160, 174, 192, 0.12)',
                        color: (user.onboarding_complete == 1 || user.onboarding_complete === true) ? '#38a169' : '#718096'
                      }}>
                        {(user.onboarding_complete == 1 || user.onboarding_complete === true) ? <Check size={10} /> : <X size={10} />}
                        {(user.onboarding_complete == 1 || user.onboarding_complete === true) ? 'Complete' : 'Incomplete'}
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

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: T.s1, padding: '12px 16px', borderRadius: '10px', border: `1px solid ${T.border}` }}>
                  <div>
                    <label style={{ fontSize: '10px', color: T.muted, fontWeight: 700, display: 'block', marginBottom: '2px', textTransform: 'uppercase' }}>User Account Info</label>
                    <div style={{ fontSize: '14.5px', fontWeight: 700 }}>{selectedUser.first_name ? `${selectedUser.first_name} ${selectedUser.last_name || ''}` : 'No Name'}</div>
                    <div style={{ fontSize: '11.5px', color: T.muted }}>{selectedUser.email}</div>
                  </div>
                  {selectedUser.email !== 'admin@lms.com' && selectedUser.email !== 'Administrator' && (
                    <button
                      type="button"
                      onClick={() => handlePrintPDF({
                        ...selectedUser,
                        branch: editBranch,
                        course_name: editCourseName,
                        passport_photo: editPassportPhoto,
                        father_husband_name: editFatherHusbandName,
                        local_address: editLocalAddress,
                        permanent_address: editPermanentAddress,
                        phone_number: editPhoneNumber,
                        nationality: editNationality,
                        state: editStateField,
                        employment_status: editEmploymentStatus,
                        marital_status: maritalStatusEdit,
                        education_history: editEducationHistory,
                        place: editPlace,
                        application_date: editApplicationDate,
                        signature: editSignature,
                        dob: editDob,
                        registration_number: editRegistrationNumber,
                        receipt_number: editReceiptNumber,
                        batch_time: editBatchTime,
                        duration: editDuration,
                        date_of_admission: editDateOfAdmission,
                        date_of_commencement: editDateOfCommencement,
                        total_fees: editTotalFees,
                        registration_fees: editRegistrationFees,
                        installment_1: editInstallment1,
                        installment_2: editInstallment2,
                        installment_3: editInstallment3,
                        installment_4: editInstallment4,
                        installment_5: editInstallment5,
                        installment_6: editInstallment6,
                        installment_7: editInstallment7
                      })}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#10B981',
                        color: '#fff',
                        fontSize: '12px',
                        fontWeight: 655,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.2)'
                      }}
                    >
                      <Printer size={14} /> Export/Print PDF
                    </button>
                  )}
                </div>

                {/* Section: AI Tutoring Consumption Stats */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: T.s1 }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    AI Tutoring Usage Statistics
                  </div>
                  {loadingUserConsumption ? (
                    <div style={{ fontSize: '12.5px', color: T.muted }}>Loading token usage metrics...</div>
                  ) : userConsumption ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', fontSize: '13px' }}>
                      <div style={{ backgroundColor: T.s2, padding: '10px 14px', borderRadius: '8px', border: `1px solid ${T.border}` }}>
                        <span style={{ fontSize: '10px', color: T.muted, display: 'block', fontWeight: 600 }}>API CALLS</span>
                        <span style={{ fontSize: '16px', fontWeight: 800 }}>{userConsumption.api_calls || 0}</span>
                      </div>
                      <div style={{ backgroundColor: T.s2, padding: '10px 14px', borderRadius: '8px', border: `1px solid ${T.border}` }}>
                        <span style={{ fontSize: '10px', color: T.muted, display: 'block', fontWeight: 600 }}>TOKENS CONSUMED</span>
                        <span style={{ fontSize: '16px', fontWeight: 800 }}>{userConsumption.tokens_consumed?.toLocaleString() || 0}</span>
                      </div>
                      <div style={{ backgroundColor: T.s2, padding: '10px 14px', borderRadius: '8px', border: `1px solid ${T.border}` }}>
                        <span style={{ fontSize: '10px', color: T.muted, display: 'block', fontWeight: 600 }}>TODAY'S VOICE TIME</span>
                        <span style={{ fontSize: '16px', fontWeight: 800 }}>{Math.floor((userConsumption.voice_seconds_used || 0) / 60)} / 30m</span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '12.5px', color: T.muted }}>No tutoring telemetry recorded for this student account.</div>
                  )}
                </div>

                {/* Section: Office Use Only */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Office Use Only (Admin Only)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>REGISTRATION NO. (REG NO.)</label>
                      <input 
                        type="text"
                        value={editRegistrationNumber}
                        onChange={(e) => setEditRegistrationNumber(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>RECEIPT NO. (REC NO.)</label>
                      <input 
                        type="text"
                        value={editReceiptNumber}
                        onChange={(e) => setEditReceiptNumber(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>BATCH TIME</label>
                      <input 
                        type="text"
                        value={editBatchTime}
                        onChange={(e) => setEditBatchTime(e.target.value)}
                        placeholder="e.g. 9:00 AM - 11:00 AM"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>DURATION</label>
                      <input 
                        type="text"
                        value={editDuration}
                        onChange={(e) => setEditDuration(e.target.value)}
                        placeholder="e.g. 6 Months"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>DATE OF ADMISSION</label>
                      <input 
                        type="date"
                        value={editDateOfAdmission}
                        onChange={(e) => setEditDateOfAdmission(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>DATE OF COMMENCEMENT</label>
                      <input 
                        type="date"
                        value={editDateOfCommencement}
                        onChange={(e) => setEditDateOfCommencement(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section: Admission Fields (Student Data) */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Admission Form Details (Student Fields)
                  </div>
                  
                  {/* Photo Preview & Branch */}
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px', alignItems: 'start' }}>
                    <div style={{ border: `1px solid ${T.border}`, borderRadius: '8px', padding: '6px', textAlign: 'center', backgroundColor: T.s2 }}>
                      <span style={{ fontSize: '9px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>Passport Photo</span>
                      {editPassportPhoto ? (
                        <img src={editPassportPhoto} style={{ width: '100px', height: '115px', objectFit: 'cover', borderRadius: '4px' }} alt="Student Photo" />
                      ) : (
                        <div style={{ width: '100px', height: '115px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted, fontSize: '11px' }}>No image</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>BRANCH</label>
                        <select
                          value={editBranch}
                          onChange={(e) => setEditBranch(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                        >
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Secunderabad">Secunderabad</option>
                          <option value="Mumbai">Mumbai</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>COURSE ENROLLED FOR</label>
                        <input 
                          type="text"
                          value={editCourseName}
                          onChange={(e) => setEditCourseName(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>FATHER'S / HUSBAND'S NAME</label>
                      <input 
                        type="text"
                        value={editFatherHusbandName}
                        onChange={(e) => setEditFatherHusbandName(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>PHONE NUMBER</label>
                      <input 
                        type="text"
                        value={editPhoneNumber}
                        onChange={(e) => setEditPhoneNumber(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>LOCAL ADDRESS</label>
                      <input 
                        type="text"
                        value={editLocalAddress}
                        onChange={(e) => setEditLocalAddress(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>PERMANENT ADDRESS</label>
                      <input 
                        type="text"
                        value={editPermanentAddress}
                        onChange={(e) => setEditPermanentAddress(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>NATIONALITY</label>
                      <input 
                        type="text"
                        value={editNationality}
                        onChange={(e) => setEditNationality(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>STATE</label>
                      <input 
                        type="text"
                        value={editStateField}
                        onChange={(e) => setEditStateField(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>EMPLOYMENT STATUS</label>
                      <select
                        value={editEmploymentStatus}
                        onChange={(e) => setEditEmploymentStatus(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      >
                        <option value="Employed">Employed</option>
                        <option value="Unemployed">Unemployed</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>MARITAL STATUS</label>
                      <select
                        value={maritalStatusEdit}
                        onChange={(e) => setMaritalStatusEdit(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      >
                        <option value="Married">Married</option>
                        <option value="Unmarried">Unmarried</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>DATE OF BIRTH</label>
                      <input 
                        type="date"
                        value={editDob}
                        onChange={(e) => setEditDob(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>GENDER</label>
                      <select 
                        value={editGender}
                        onChange={(e) => setEditGender(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>PLACE</label>
                      <input 
                        type="text"
                        value={editPlace}
                        onChange={(e) => setEditPlace(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>APPLICATION DATE</label>
                      <input 
                        type="date"
                        value={editApplicationDate}
                        onChange={(e) => setEditApplicationDate(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  {/* Signature Preview */}
                  <div style={{ marginTop: '6px' }}>
                    <span style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>DIGITAL SIGNATURE</span>
                    {editSignature ? (
                      <img src={editSignature} style={{ width: '220px', height: '60px', objectFit: 'contain', backgroundColor: '#fff', padding: '4px', borderRadius: '8px', border: `1px solid ${T.border}` }} alt="Signature" />
                    ) : (
                      <div style={{ width: '220px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted, fontSize: '11px', border: `1px dashed ${T.border}`, borderRadius: '8px', backgroundColor: T.s2 }}>No signature image</div>
                    )}
                  </div>
                </div>

                {/* Section: Academic History */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Educational Background
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>HIGHEST QUALIFICATION</label>
                      <input 
                        type="text"
                        value={editHighestQualification}
                        onChange={(e) => setEditHighestQualification(e.target.value)}
                        placeholder="e.g. BCA, B.Tech"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>PASSING YEAR</label>
                      <input 
                        type="text"
                        value={editPassingYear}
                        onChange={(e) => setEditPassingYear(e.target.value)}
                        placeholder="2025"
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>INSTITUTION / UNIVERSITY</label>
                    <input 
                      type="text"
                      value={editInstitution}
                      onChange={(e) => setEditInstitution(e.target.value)}
                      placeholder="e.g. Osmania University"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                    />
                  </div>
                </div>

                {/* Section: LMS Configurations */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    LMS Dashboard Settings
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDY MODE</label>
                      <select
                        value={editMode}
                        onChange={(e) => setEditMode(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      >
                        <option value="Online">Online</option>
                        <option value="Offline">Offline</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', height: '36px' }}>
                        <input 
                          type="checkbox"
                          checked={editOnboardingComplete}
                          onChange={(e) => setEditOnboardingComplete(e.target.checked)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        Onboarding Approved
                      </label>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>STUDY LOCATION</label>
                      <input 
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>CAREER GOAL</label>
                      <input 
                        type="text"
                        value={editCareerGoal}
                        onChange={(e) => setEditCareerGoal(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>BACKGROUND</label>
                    <textarea
                      value={editBackground}
                      onChange={(e) => setEditBackground(e.target.value)}
                      rows={2}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px', resize: 'none' }}
                    />
                  </div>
                </div>

                {/* Section: Fee Ledger (Admin Only) */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: T.purple, borderBottom: `1px solid ${T.border}`, paddingBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Fee Ledger & Payment Schedule
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>TOTAL FEES</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={editTotalFees}
                        onChange={(e) => setEditTotalFees(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '4px' }}>REGISTRATION FEES</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={editRegistrationFees}
                        onChange={(e) => setEditRegistrationFees(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '6px' }}>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 1</label>
                      <input type="number" step="0.01" value={editInstallment1} onChange={(e) => setEditInstallment1(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 2</label>
                      <input type="number" step="0.01" value={editInstallment2} onChange={(e) => setEditInstallment2(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 3</label>
                      <input type="number" step="0.01" value={editInstallment3} onChange={(e) => setEditInstallment3(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 4</label>
                      <input type="number" step="0.01" value={editInstallment4} onChange={(e) => setEditInstallment4(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 5</label>
                      <input type="number" step="0.01" value={editInstallment5} onChange={(e) => setEditInstallment5(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 6</label>
                      <input type="number" step="0.01" value={editInstallment6} onChange={(e) => setEditInstallment6(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '10px', color: T.muted, fontWeight: 600, display: 'block', marginBottom: '2px' }}>INSTALLMENT 7</label>
                      <input type="number" step="0.01" value={editInstallment7} onChange={(e) => setEditInstallment7(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '12.5px' }} />
                    </div>
                  </div>
                </div>

                {/* Section: Reset Password */}
                <div style={{ border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ fontSize: '11px', color: T.muted, fontWeight: 700, display: 'block', textTransform: 'uppercase' }}>RESET PASSWORD (LEAVE BLANK TO KEEP UNCHANGED)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter or generate new password"
                      style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s2, color: T.text, fontSize: '13px' }}
                    />
                    <button
                      type="button"
                      onClick={generatePassword}
                      style={{ padding: '8px 14px', borderRadius: '8px', border: `1px solid ${T.border}`, backgroundColor: T.s1, color: T.text, fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Generate
                    </button>
                  </div>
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
