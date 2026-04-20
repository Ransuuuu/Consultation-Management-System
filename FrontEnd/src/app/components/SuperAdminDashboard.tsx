import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  GraduationCap,
  BookOpen,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  UserCog,
  TrendingUp,
  LogOut,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  X,
  UserX,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AccountStatus } from '../types';
import { dashboardApi, overridesApi, usersApi } from '../../api/client';

export function SuperAdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'admins' | 'faculty' | 'students' | 'analytics' | 'audit'>('admins');
  const [showAdminForm, setShowAdminForm] = useState(false);
  
  // Use state for dynamic data
  const [admins, setAdmins] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalRequests: 0,
    pendingRequests: 0,
    completedRequests: 0,
    openSlots: 0,
  });
  const [overrideStats, setOverrideStats] = useState({ total: 0, pending: 0 });

  // Admin form
  const [adminForm, setAdminForm] = useState({
    full_name: '',
    email: '',
    password: 'changeme123',
    role_type: '',
    admin_level: 'Level 1' as 'Level 1' | 'Level 2' | 'Level 3',
  });

  // Initialize and load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [allUsersRes, statsRes, auditRes, overridesRes] = await Promise.all([
        usersApi.getAll(),
        dashboardApi.getStats(),
        dashboardApi.getAuditLogs(100, 0),
        overridesApi.getAll(),
      ]);

      const allUsers = allUsersRes.data || [];
      const adminsData = allUsers.filter((u: any) => u.RoleName === 'Secretary');
      const facultyData = allUsers.filter((u: any) => u.RoleName === 'Professor');
      const studentsData = allUsers.filter((u: any) => u.RoleName === 'Student');

      setAdmins(adminsData.map((u: any) => ({
        admin_id: `admin${u.UserID}`,
        user_id: u.UserID,
        full_name: u.DisplayName,
        email: u.Email,
        role_type: u.RoleType || 'Secretary',
        admin_level: u.AdminLevel || 'Level 1',
        account_status: u.IsActive ? 'Active' : 'Inactive',
      })));

      setFaculty(facultyData.map((u: any) => ({
        faculty_id: `fac${u.ProfessorID || u.UserID}`,
        user_id: u.UserID,
        employee_number: u.ProfessorID ? `PROF-${u.ProfessorID}` : '-',
        full_name: u.DisplayName,
        institutional_email: u.Email,
        department: u.DepartmentName || 'N/A',
        account_status: u.IsActive ? 'Active' : 'Inactive',
      })));

      setStudents(studentsData.map((u: any) => ({
        student_id: `stu${u.StudentID || u.UserID}`,
        user_id: u.UserID,
        student_number: u.StudentID ? `${u.StudentID}` : '-',
        full_name: u.DisplayName,
        institutional_email: u.Email,
        program: 'N/A',
        year_level: u.YearLevel || '-',
        enrollment_status: u.IsActive ? 'Active' : 'Inactive',
      })));

      setStats({
        totalRequests: statsRes.data?.totalRequests || 0,
        pendingRequests: statsRes.data?.pendingRequests || 0,
        completedRequests: statsRes.data?.completedRequests || 0,
        openSlots: statsRes.data?.openSlots || 0,
      });

      setActivityLogs(auditRes.data || []);
      const overrides = overridesRes.data || [];
      setOverrideStats({
        total: overrides.length,
        pending: overrides.filter((o: any) => o.approval_status === 'Pending').length,
      });
    } catch (err) {
      console.error('Failed to load super admin dashboard data', err);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await usersApi.create({
        email: adminForm.email,
        password: adminForm.password,
        roleName: 'Secretary',
        displayName: adminForm.full_name,
        adminLevel: adminForm.admin_level,
        roleType: adminForm.role_type || 'Secretary',
      });
      alert('Admin account created successfully!');
      setShowAdminForm(false);
      setAdminForm({
        full_name: '',
        email: '',
        password: 'changeme123',
        role_type: '',
        admin_level: 'Level 1',
      });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create admin account');
    }
  };

  const handleDeleteAdmin = async (userId: number) => {
    const admin = admins.find(a => a.user_id === userId);
    if (!admin) return;

    const confirmMsg = `Are you sure you want to PERMANENTLY delete ${admin.full_name}'s account? This action cannot be undone!`;
    
    if (confirm(confirmMsg)) {
      try {
        await usersApi.delete(userId);
        alert('Admin account deleted permanently!');
        loadData();
      } catch (err) {
        alert('Failed to delete admin account. If user has related records, deactivate instead.');
      }
    }
  };

  const handleToggleAdminStatus = async (userId: number, currentStatus: AccountStatus) => {
    const admin = admins.find(a => a.user_id === userId);
    if (!admin) return;

    const action = currentStatus === 'Active' ? 'deactivate' : 'activate';
    const confirmMsg = `Are you sure you want to ${action} ${admin.full_name}'s account?`;
    
    if (confirm(confirmMsg)) {
      try {
        await usersApi.update(userId, { isActive: currentStatus !== 'Active' });
        loadData();
        alert(`Admin account ${action}d successfully!`);
      } catch (err) {
        alert('Failed to update admin status');
      }
    }
  };

  const getPrivilegeDescription = (level: 'Level 1' | 'Level 2' | 'Level 3') => {
    const privileges = {
      'Level 1': 'View only access - Can view reports and consultations',
      'Level 2': 'Standard access - Can manage consultations and student accounts',
      'Level 3': 'Full access - Can manage all accounts and system settings',
    };
    return privileges[level];
  };

  const getPrivilegeColor = (level: 'Level 1' | 'Level 2' | 'Level 3') => {
    const colors = {
      'Level 1': 'bg-blue-500/20 text-blue-400 border-blue-400',
      'Level 2': 'bg-yellow-500/20 text-yellow-400 border-yellow-400',
      'Level 3': 'bg-red-500/20 text-red-400 border-red-400',
    };
    return colors[level];
  };

  // Calculate analytics
  const totalConsultations = stats.totalRequests;
  const pendingConsultations = stats.pendingRequests;
  const completedConsultations = stats.completedRequests;
  const pendingOverrides = overrideStats.pending;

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
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-1 sm:mb-2 truncate">SuperAdmin Dashboard</h1>
                <p className="text-sm sm:text-base lg:text-lg opacity-90 truncate">
                  Welcome, <span className="font-bold">{user?.DisplayName || 'SuperAdmin'}</span>
                </p>
                <p className="text-xs sm:text-sm opacity-75">System Administrator • Full Access</p>
              </div>
              <Shield className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 opacity-20 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 lg:mb-8">
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border-2 border-lime-500/50 shadow-lg shadow-lime-500/20">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-10 h-10 text-lime-400" />
              <span className="text-4xl font-black text-lime-400">{admins.length}</span>
            </div>
            <h3 className="text-lime-400/80 font-bold">Admins</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border-2 border-green-500/50 shadow-lg shadow-green-500/20">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-10 h-10 text-green-400" />
              <span className="text-4xl font-black text-green-400">{faculty.length}</span>
            </div>
            <h3 className="text-green-400/80 font-bold">Faculty</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border-2 border-emerald-500/50 shadow-lg shadow-emerald-500/20">
            <div className="flex items-center justify-between mb-2">
              <GraduationCap className="w-10 h-10 text-emerald-400" />
              <span className="text-4xl font-black text-emerald-400">{students.length}</span>
            </div>
            <h3 className="text-emerald-400/80 font-bold">Students</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-6 border-2 border-cyan-500/50 shadow-lg shadow-cyan-500/20">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-10 h-10 text-cyan-400" />
              <span className="text-4xl font-black text-cyan-400">{totalConsultations}</span>
            </div>
            <h3 className="text-cyan-400/80 font-bold">Consultations</h3>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setShowAdminForm(true)}
            className="px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add New Admin
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl shadow-2xl border-2 border-green-500/50">
          <div className="grid grid-cols-5 border-b border-green-500/30">
            {['admins', 'faculty', 'students', 'analytics', 'audit'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-4 font-bold transition capitalize ${
                  activeTab === tab
                    ? 'bg-lime-500/20 text-lime-400 border-b-2 border-lime-400'
                    : 'text-green-400/60 hover:text-green-400 hover:bg-green-500/10'
                }`}
              >
                {tab === 'audit' ? <Activity className="w-5 h-5 mx-auto mb-1" /> : null}
                {tab === 'audit' ? 'Audit Logs' : tab}
              </button>
            ))}
          </div>

          {/* Admins Tab */}
          {activeTab === 'admins' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Admin Accounts</h2>
              <div className="space-y-3">
                {admins.map((admin) => (
                  <div
                    key={admin.admin_id}
                    className="border-2 border-green-500/30 rounded-xl p-5 hover:border-lime-400/50 transition bg-black/40"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-green-400">{admin.full_name}</h3>
                        <p className="text-sm text-green-400/60">{admin.email}</p>
                        <div className="flex gap-3 mt-2">
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400 border border-green-400">
                            {admin.role_type}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getPrivilegeColor(admin.admin_level)}`}>
                            {admin.admin_level}
                          </span>
                        </div>
                        <p className="text-xs text-green-400/50 mt-2">{getPrivilegeDescription(admin.admin_level)}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          admin.account_status === 'Active'
                            ? 'bg-lime-500/20 text-lime-400 border border-lime-400'
                            : 'bg-gray-500/20 text-gray-400 border border-gray-400'
                        }`}>
                          {admin.account_status}
                        </span>
                        <button
                          onClick={() => handleToggleAdminStatus(admin.user_id, admin.account_status)}
                          className={`px-4 py-2 rounded-lg transition font-bold text-sm ${
                            admin.account_status === 'Active'
                              ? 'bg-yellow-600 text-white hover:bg-yellow-500 shadow-lg shadow-yellow-500/30'
                              : 'bg-lime-600 text-black hover:bg-lime-500 shadow-lg shadow-lime-500/30'
                          }`}
                        >
                          {admin.account_status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDeleteAdmin(admin.user_id)}
                          className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition shadow-lg shadow-red-500/30"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Faculty Tab */}
          {activeTab === 'faculty' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Faculty Accounts</h2>
              <div className="space-y-3">
                {faculty.map((fac) => (
                  <div
                    key={fac.faculty_id}
                    className="border-2 border-green-500/30 rounded-xl p-5 bg-black/40"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-green-400">{fac.full_name}</h3>
                        <p className="text-sm text-green-400/60">{fac.institutional_email}</p>
                        <div className="flex gap-4 mt-2 text-xs">
                          <span className="text-green-400/60">
                            Emp No: <span className="text-green-300">{fac.employee_number}</span>
                          </span>
                          <span className="text-green-400/60">
                            Department: <span className="text-green-300">{fac.department}</span>
                          </span>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        fac.account_status === 'Active'
                          ? 'bg-lime-500/20 text-lime-400 border border-lime-400'
                          : 'bg-gray-500/20 text-gray-400 border border-gray-400'
                      }`}>
                        {fac.account_status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-4">Student Accounts</h2>
              <div className="space-y-3">
                {students.map((student) => (
                  <div
                    key={student.student_id}
                    className="border-2 border-green-500/30 rounded-xl p-5 bg-black/40"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-green-400">{student.full_name}</h3>
                        <p className="text-sm text-green-400/60">{student.institutional_email}</p>
                        <div className="flex gap-4 mt-2 text-xs">
                          <span className="text-green-400/60">
                            Student No: <span className="text-green-300">{student.student_number}</span>
                          </span>
                          <span className="text-green-400/60">
                            Program: <span className="text-green-300">{student.program}</span>
                          </span>
                          <span className="text-green-400/60">
                            Year: <span className="text-green-300">{student.year_level}</span>
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs bg-lime-500/20 text-lime-400 border border-lime-400">
                        {student.enrollment_status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="p-6">
              <h2 className="text-2xl font-black text-green-400 mb-6">System Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border-2 border-green-500/30 rounded-xl p-6 bg-black/40">
                  <h3 className="text-xl font-bold text-green-400 mb-4">Consultation Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-green-400/80">Total:</span>
                      <span className="text-2xl font-black text-lime-400">{totalConsultations}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-green-400/80">Pending:</span>
                      <span className="text-2xl font-black text-yellow-400">{pendingConsultations}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-green-400/80">Completed:</span>
                      <span className="text-2xl font-black text-green-400">{completedConsultations}</span>
                    </div>
                  </div>
                </div>

                <div className="border-2 border-green-500/30 rounded-xl p-6 bg-black/40">
                  <h3 className="text-xl font-bold text-green-400 mb-4">Override Requests</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-green-400/80">Total:</span>
                      <span className="text-2xl font-black text-lime-400">{overrideStats.total}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-green-400/80">Pending:</span>
                      <span className="text-2xl font-black text-yellow-400">{pendingOverrides}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === 'audit' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-black text-green-400">Database Audit Logs</h2>
                  <p className="text-sm text-green-400/60 mt-1">{activityLogs.length} entries loaded</p>
                </div>
                <button
                  onClick={loadData}
                  className="px-4 py-2 bg-lime-500/20 text-lime-400 rounded-lg hover:bg-lime-500/30 transition font-bold border border-lime-400"
                >
                  Refresh
                </button>
              </div>

              {activityLogs.length === 0 ? (
                <div className="text-center py-12 text-green-400/60">
                  <Activity className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No audit log entries yet</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  {activityLogs.map((log) => (
                    <div
                      key={log.AuditID}
                      className="border border-green-500/30 rounded-xl p-4 bg-black/40 hover:border-lime-400/50 transition"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          {/* Action badge + user */}
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold whitespace-nowrap ${
                              log.Action?.toLowerCase().includes('created')    ? 'bg-lime-500/20 text-lime-400' :
                              log.Action?.toLowerCase().includes('deleted')    ? 'bg-red-500/20 text-red-400' :
                              log.Action?.toLowerCase().includes('completed')  ? 'bg-green-500/20 text-green-400' :
                              log.Action?.toLowerCase().includes('cancelled')  ? 'bg-red-500/20 text-red-400' :
                              log.Action?.toLowerCase().includes('approved')   ? 'bg-cyan-500/20 text-cyan-400' :
                              log.Action?.toLowerCase().includes('feedback')   ? 'bg-yellow-500/20 text-yellow-400' :
                              log.Action?.toLowerCase().includes('status')     ? 'bg-purple-500/20 text-purple-400' :
                              'bg-green-500/20 text-green-400'
                            }`}>
                              {log.Action}
                            </span>
                            <span className="text-xs text-green-400/70">
                              by <span className="text-green-300 font-semibold">{log.UserName || log.Email}</span>
                            </span>
                          </div>

                          {/* Details row */}
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-green-400/60 mt-1">
                            {log.RequestID && (
                              <span>Request ID: <span className="text-green-300">#{log.RequestID}</span></span>
                            )}
                            {log.Email && (
                              <span>Email: <span className="text-green-300">{log.Email}</span></span>
                            )}
                            {log.IPAddress && (
                              <span>IP: <span className="text-green-300">{log.IPAddress}</span></span>
                            )}
                          </div>

                          {/* Old → New value diff */}
                          {(log.OldValue || log.NewValue) && (
                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                              {log.OldValue && (
                                <span className="px-2 py-0.5 rounded bg-red-900/30 text-red-300 border border-red-500/20">
                                  Before: {log.OldValue}
                                </span>
                              )}
                              {log.NewValue && (
                                <span className="px-2 py-0.5 rounded bg-green-900/30 text-green-300 border border-green-500/20">
                                  After: {log.NewValue}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Timestamp */}
                        <div className="text-xs text-green-400/50 flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                          <Clock className="w-3 h-3" />
                          {new Date(log.Timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Admin Form Modal */}
      {showAdminForm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserPlus className="w-6 h-6" />
                <h2 className="text-2xl font-black">Create New Admin</h2>
              </div>
              <button
                onClick={() => setShowAdminForm(false)}
                className="p-2 hover:bg-black/20 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Full Name</label>
                <input
                  type="text"
                  value={adminForm.full_name}
                  onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Email Address</label>
                <input
                  type="email"
                  value={adminForm.email}
                  onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  placeholder="admin@institution.edu"
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Default Password</label>
                <input
                  type="password"
                  value={adminForm.password}
                  onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  required
                />
                <p className="text-xs text-green-400/60 mt-1">User will be required to change password on first login</p>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Role Type</label>
                <input
                  type="text"
                  value={adminForm.role_type}
                  onChange={(e) => setAdminForm({ ...adminForm, role_type: e.target.value })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  placeholder="e.g., Secretary, Assistant Admin"
                  required
                />
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Admin Level</label>
                <select
                  value={adminForm.admin_level}
                  onChange={(e) => setAdminForm({ ...adminForm, admin_level: e.target.value as 'Level 1' | 'Level 2' | 'Level 3' })}
                  className="w-full px-4 py-3 bg-black/60 border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  required
                >
                  <option value="Level 1">Level 1 - View Only</option>
                  <option value="Level 2">Level 2 - Standard Access</option>
                  <option value="Level 3">Level 3 - Full Access</option>
                </select>
                <p className="text-xs text-green-400/60 mt-1">{getPrivilegeDescription(adminForm.admin_level)}</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAdminForm(false)}
                  className="flex-1 px-6 py-3 bg-gray-700 text-green-400 rounded-xl hover:bg-gray-600 transition font-bold border border-green-500/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30"
                >
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}