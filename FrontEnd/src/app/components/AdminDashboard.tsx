import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  Plus,
  Calendar,
  Users,
  BookOpen,
  Printer,
  UserPlus,
  GraduationCap,
  Briefcase,
  LogOut,
  UserX,
  UserCheck,
  Trash2,
  FileText,
} from 'lucide-react';
import {
  useAuth
} from '../contexts/AuthContext';
import type { Reason, SeverityLevel, ReasonCategoryType } from '../types';
import { PrintReport } from './PrintReport';
import { CreateAccountModal } from './CreateAccountModal';
import { overridesApi, reasonsApi, referenceApi, usersApi, consultationsApi } from '../../api/client';

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'students' | 'overrides' | 'reasons' | 'accounts' | 'consultations'>('students');
  const [showReasonForm, setShowReasonForm] = useState(false);
  const [showPrintReport, setShowPrintReport] = useState(false);
  const [showCreateAccount, setShowCreateAccount] = useState<'Student' | 'Faculty' | null>(null);
  
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [overrides, setOverrides] = useState<any[]>([]);

  const [students, setStudents] = useState<any[]>([]);
  const [facultyCount, setFacultyCount] = useState(0);
  const [consultations, setConsultations] = useState<any[]>([]);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [studentsRes, facultyRes, reasonsRes, overridesRes, consultationsRes] = await Promise.all([
        referenceApi.getStudents(),
        usersApi.getAll({ role: 'Professor' }),
        reasonsApi.getAll(),
        overridesApi.getAll(),
        consultationsApi.getAll(),
      ]);
      setStudents(studentsRes.data || []);
      setFacultyCount((facultyRes.data || []).length);
      setReasons(reasonsRes.data || []);
      setOverrides(overridesRes.data || []);
      setConsultations(consultationsRes.data || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    }
  };

  // Reason form
  const [reasonForm, setReasonForm] = useState({
    reason_title: '',
    severity_level: 'Moderate' as SeverityLevel,
    category_name: 'Academic' as ReasonCategoryType,
  });

  const handleCreateReason = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await reasonsApi.create(reasonForm);
      await loadData();
      setShowReasonForm(false);
      setReasonForm({
        reason_title: '',
        severity_level: 'Moderate',
        category_name: 'Academic',
      });
      alert('Reason created successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to create reason');
    }
  };

  const handleToggleReason = async (reasonId: string) => {
    const reason = reasons.find(r => r.reason_id === reasonId);
    if (!reason) return;
    try {
      await reasonsApi.update(parseInt(reasonId.replace('r', ''), 10), {
        category_name: reason.reason_category_id === 'rc2' ? 'NonAcademic' : 'Academic',
        severity_level: reason.severity_level,
        is_active: !reason.is_active,
      });
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update reason');
    }
  };

  const handleApproveOverride = async (overrideId: string) => {
    try {
      await overridesApi.review(parseInt(overrideId.replace('ovr', ''), 10), 'Approved');
      await loadData();
      alert('Override approved!');
    } catch (err: any) {
      alert(err.message || 'Failed to approve override');
    }
  };

  const handleRejectOverride = async (overrideId: string) => {
    try {
      await overridesApi.review(parseInt(overrideId.replace('ovr', ''), 10), 'Rejected');
      await loadData();
      alert('Override rejected!');
    } catch (err: any) {
      alert(err.message || 'Failed to reject override');
    }
  };

  const handleToggleStudentStatus = async (userID: number, currentStatus: boolean) => {
    const student = students.find(s => s.UserID === userID);
    if (!student) return;

    const action = currentStatus ? 'deactivate' : 'activate';
    const confirmMsg = `Are you sure you want to ${action} ${student.StudentName}'s account?`;
    
    if (confirm(confirmMsg)) {
      try {
        await usersApi.update(userID, { isActive: !currentStatus });
        await loadData();
        alert(`Student account ${action}d successfully!`);
      } catch (err) {
        console.error(err);
        alert('Failed to update student status');
      }
    }
  };

  const handleDeleteStudent = async (userID: number) => {
    const student = students.find(s => s.UserID === userID);
    if (!student) return;

    const confirmMsg = `Are you sure you want to PERMANENTLY delete ${student.StudentName}'s account? This action cannot be undone!`;
    
    if (confirm(confirmMsg)) {
      try {
        await usersApi.delete(userID);
        alert('Student account deleted permanently!');
        await loadData();
      } catch (err: any) {
        alert('Failed to delete student account. If user has related records, deactivate instead.');
      }
    }
  };

  const getStatusColor = (status: 'Active' | 'Inactive' | 'Pending' | 'Approved' | 'Rejected') => {
    const colors = {
      Pending: 'text-yellow-400 bg-yellow-400/20 border border-yellow-400',
      Approved: 'text-lime-400 bg-lime-400/20 border border-lime-400',
      Rejected: 'text-red-400 bg-red-400/20 border border-red-400',
      Active: 'text-lime-400 bg-lime-400/20 border border-lime-400',
      Inactive: 'text-gray-400 bg-gray-400/20 border border-gray-400',
    };
    return colors[status] || colors.Pending;
  };

  const getSeverityColor = (severity: SeverityLevel) => {
    const colors = {
      Low: 'text-blue-400 bg-blue-400/20',
      Moderate: 'text-yellow-400 bg-yellow-400/20',
      High: 'text-orange-400 bg-orange-400/20',
      Critical: 'text-red-400 bg-red-400/20',
    };
    return colors[severity];
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated neon green background */}
      <div className="absolute top-0 right-0 md:right-1/4 w-64 h-64 md:w-96 md:h-96 bg-lime-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 md:left-1/4 w-64 h-64 md:w-96 md:h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[600px] md:h-[600px] bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 relative z-10">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-3 sm:gap-4 mb-4">
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600/80 text-white rounded-xl hover:bg-red-500 transition font-bold shadow-lg shadow-red-500/30 text-sm sm:text-base"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              Logout
            </button>
          </div>
          
          <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-2xl shadow-green-500/30">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-1 sm:mb-2 truncate">Admin Dashboard</h1>
                <p className="text-sm sm:text-base lg:text-lg opacity-90 truncate">
                  Welcome, <span className="font-bold">{user?.DisplayName || 'Administrator'}</span>
                </p>
                <p className="text-xs sm:text-sm opacity-75">{user?.RoleName || 'Secretary'} Administrator</p>
              </div>
              <Users className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 opacity-20 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-6">
          <button
            onClick={() => setShowCreateAccount('Student')}
            className="px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center gap-2"
          >
            <GraduationCap className="w-5 h-5" />
            Create Student Account
          </button>
          <button
            onClick={() => setShowCreateAccount('Faculty')}
            className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-500 transition font-bold shadow-lg shadow-green-500/30 flex items-center gap-2"
          >
            <Briefcase className="w-5 h-5" />
            Create Faculty Account
          </button>
          <button
            onClick={() => setShowPrintReport(true)}
            className="px-6 py-3 bg-cyan-600 text-white rounded-xl hover:bg-cyan-500 transition font-bold shadow-lg shadow-cyan-500/30 flex items-center gap-2"
          >
            <Printer className="w-5 h-5" />
            Print Report
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl shadow-2xl border-2 border-green-500/50">
          <div className="grid grid-cols-4 border-b border-green-500/30">
            <button
              onClick={() => setActiveTab('students')}
              className={`py-4 font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'students'
                  ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                  : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              Students
            </button>
            <button
              onClick={() => setActiveTab('overrides')}
              className={`py-4 font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'overrides'
                  ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                  : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
              }`}
            >
              <Calendar className="w-5 h-5" />
              Overrides
            </button>
            <button
              onClick={() => setActiveTab('reasons')}
              className={`py-4 font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'reasons'
                  ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                  : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Reasons
            </button>
            <button
              onClick={() => setActiveTab('accounts')}
              className={`py-4 font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'accounts'
                  ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                  : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
              }`}
            >
              <UserPlus className="w-5 h-5" />
              Accounts
            </button>
            <button
              onClick={() => setActiveTab('consultations')}
              className={`py-4 font-bold transition flex items-center justify-center gap-2 ${
                activeTab === 'consultations'
                  ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                  : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
              }`}
            >
              <FileText className="w-5 h-5" />
              Consultations
            </button>
          </div>

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-green-400">Registered Students</h2>
                <span className="text-green-400/60 text-sm">{students.length} total students</span>
              </div>

              {students.length === 0 ? (
                <div className="text-center py-12 text-green-400/60">
                  <GraduationCap className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No students registered yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {students.map((student) => (
                    <div
                      key={student.StudentID}
                      className="border-2 border-green-500/30 rounded-xl p-5 hover:border-lime-400/50 transition bg-black/40"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-green-400">{student.StudentName}</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm">
                            <div>
                              <span className="text-green-400/60">Student No:</span>
                              <div className="text-green-300 font-medium">{student.StudentNumber}</div>
                            </div>
                            <div>
                              <span className="text-green-400/60">Email:</span>
                              <div className="text-green-300 font-medium">{student.Email}</div>
                            </div>
                            <div>
                              <span className="text-green-400/60">Program:</span>
                              <div className="text-green-300 font-medium">{student.Program}</div>
                            </div>
                            <div>
                              <span className="text-green-400/60">Year Level:</span>
                              <div className="text-green-300 font-medium">{student.YearLevel}</div>
                            </div>
                          </div>
                          <div className="text-xs text-green-400/50 mt-2">
                            Created: {new Date(student.CreatedAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(student.IsActive ? 'Active' : 'Inactive')}`}>
                            {student.IsActive ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            onClick={() => handleToggleStudentStatus(student.UserID, student.IsActive)}
                            className={`p-2 rounded-lg transition font-bold text-sm flex items-center gap-2 ${
                              student.IsActive
                                ? 'bg-red-600 text-white hover:bg-red-500 shadow-lg shadow-red-500/30'
                                : 'bg-lime-600 text-black hover:bg-lime-500 shadow-lg shadow-lime-500/30'
                            }`}
                          >
                            {student.IsActive ? (
                              <>
                                <UserX className="w-4 h-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-4 h-4" />
                                Activate
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student.UserID)}
                            className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition shadow-lg shadow-red-500/30 ml-2"
                            title="Delete Account"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Overrides Tab */}
          {activeTab === 'overrides' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Faculty Status Override Requests</h2>
              <div className="space-y-3">
                {overrides.map((override) => {
                  return (
                    <div key={override.override_id} className="border-2 border-green-500/30 rounded-xl p-5 bg-black/40">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-lg font-bold text-green-400">{override.faculty_name || 'Unknown faculty'}</h4>
                          <p className="text-sm text-green-400/60">{override.department || 'N/A'}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(override.approval_status)}`}>
                          {override.approval_status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-green-400/60">Status Type:</span>
                          <div className="text-green-300 font-medium">{override.status_type}</div>
                        </div>
                        <div>
                          <span className="text-green-400/60">Duration:</span>
                          <div className="text-green-300 font-medium">
                            {new Date(override.start_datetime).toLocaleString()} - {new Date(override.end_datetime).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {override.remarks && (
                        <div className="mb-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                          <p className="text-sm text-green-300">
                            <strong className="text-green-400">Remarks:</strong> {override.remarks}
                          </p>
                        </div>
                      )}

                      {override.approval_status === 'Pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApproveOverride(override.override_id)}
                            className="flex-1 px-4 py-2 bg-lime-500 text-black rounded-lg hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectOverride(override.override_id)}
                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition font-bold shadow-lg shadow-red-500/30 flex items-center justify-center gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reasons Tab */}
          {activeTab === 'reasons' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-green-400">Consultation Reasons</h2>
                <button
                  onClick={() => setShowReasonForm(true)}
                  className="px-4 py-2 bg-lime-500 text-black rounded-lg hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Reason
                </button>
              </div>

              <div className="space-y-3">
                {reasons.map((reason) => {
                  const category = {
                    category_name: reason.reason_category_id === 'rc2' ? 'NonAcademic' : 'Academic',
                  };
                  return (
                    <div key={reason.reason_id} className="border-2 border-green-500/30 rounded-xl p-4 bg-black/40">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-green-400">{reason.reason_title}</h4>
                          <div className="flex gap-3 mt-2">
                            <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400 border border-green-400">
                              {category?.category_name}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getSeverityColor(reason.severity_level)}`}>
                              {reason.severity_level}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(reason.is_active ? 'Active' : 'Inactive')}`}>
                            {reason.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            onClick={() => handleToggleReason(reason.reason_id)}
                            className={`px-4 py-2 rounded-lg transition font-bold text-sm ${
                              reason.is_active
                                ? 'bg-red-600 text-white hover:bg-red-500'
                                : 'bg-lime-600 text-black hover:bg-lime-500'
                            }`}
                          >
                            {reason.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Accounts Tab */}
          {activeTab === 'accounts' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Account Management</h2>
              <p className="text-green-400/60 mb-4">
                Use the buttons above to create new student or faculty accounts. All created accounts will be saved and can be managed here.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-2 border-lime-500/30 rounded-xl p-6 bg-lime-500/10">
                  <GraduationCap className="w-12 h-12 text-lime-400 mb-3" />
                  <h3 className="text-xl font-bold text-lime-400 mb-2">Student Accounts</h3>
                  <p className="text-2xl font-black text-lime-300 mb-2">{students.length}</p>
                  <p className="text-sm text-green-400/60">Total registered students</p>
                </div>
                <div className="border-2 border-green-500/30 rounded-xl p-6 bg-green-500/10">
                  <Briefcase className="w-12 h-12 text-green-400 mb-3" />
                  <h3 className="text-xl font-bold text-green-400 mb-2">Faculty Accounts</h3>
                  <p className="text-2xl font-black text-green-300 mb-2">{facultyCount}</p>
                  <p className="text-sm text-green-400/60">Total faculty members</p>
                </div>
              </div>
            </div>
          )}

          {/* Consultations Tab */}
          {activeTab === 'consultations' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Consultations Status</h2>
              <div className="space-y-3">
                {consultations.length === 0 ? (
                  <div className="text-center py-12 text-green-400/60">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p>No consultations found</p>
                  </div>
                ) : (
                  consultations.map((c) => (
                    <div key={c.RequestID} className="border-2 border-green-500/30 rounded-xl p-5 bg-black/40">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-lg font-bold text-green-400">Student: {c.StudentName || 'N/A'}</h4>
                          <p className="text-sm text-green-400/60">Professor: {c.ProfessorName || 'N/A'}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm">
                            <div>
                              <span className="text-green-400/60">Date:</span>
                              <div className="text-green-300 font-medium">
                                {c.ConsultationDate ? new Date(c.ConsultationDate).toLocaleDateString() : 'TBD'}
                              </div>
                            </div>
                            <div>
                              <span className="text-green-400/60">Time:</span>
                              <div className="text-green-300 font-medium">
                                {c.ScheduleStartTime ? `${c.ScheduleStartTime} - ${c.ScheduleEndTime}` : 'TBD'}
                              </div>
                            </div>
                            <div>
                              <span className="text-green-400/60">Reason:</span>
                              <div className="text-green-300 font-medium">{c.CategoryName || 'N/A'}</div>
                            </div>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(c.Status)}`}>
                          {c.Status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reason Form Modal */}
      {showReasonForm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4">
              <h2 className="text-2xl font-black">Add New Reason</h2>
            </div>

            <form onSubmit={handleCreateReason} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Reason Title</label>
                <input
                  type="text"
                  value={reasonForm.reason_title}
                  onChange={(e) => setReasonForm({ ...reasonForm, reason_title: e.target.value })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  placeholder="e.g., Thesis Consultation"
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Category</label>
                <select
                  value={reasonForm.category_name}
                  onChange={(e) => setReasonForm({ ...reasonForm, category_name: e.target.value as ReasonCategoryType })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  required
                >
                  <option value="Academic">Academic</option>
                  <option value="NonAcademic">Non-Academic</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Severity Level</label>
                <select
                  value={reasonForm.severity_level}
                  onChange={(e) => setReasonForm({ ...reasonForm, severity_level: e.target.value as SeverityLevel })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowReasonForm(false)}
                  className="flex-1 px-6 py-3 bg-gray-700 text-green-400 rounded-xl hover:bg-gray-600 transition font-bold border border-green-500/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30"
                >
                  Create Reason
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {showCreateAccount && (
        <CreateAccountModal
          accountType={showCreateAccount}
          onClose={() => setShowCreateAccount(null)}
          onSuccess={loadData}
        />
      )}

      {/* Print Report Modal */}
      {showPrintReport && (
        <PrintReport onClose={() => setShowPrintReport(false)} />
      )}
    </div>
  );
}