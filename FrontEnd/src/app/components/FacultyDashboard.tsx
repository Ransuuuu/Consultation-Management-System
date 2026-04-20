
  import React, { useState, useEffect } from 'react';
  import { useNavigate } from 'react-router';
  import {
    Calendar,
    Clock,
    CheckCircle,
    XCircle,
    TrendingUp,
    BookOpen,
    User,
    LogOut,
    AlertTriangle,
    BarChart3,
    Plus,
    CalendarClock,
    X,
    FileText,
    Trash2,
  } from 'lucide-react';
  import { useAuth } from '../contexts/AuthContext';
  import { consultationsApi, schedulesApi } from '../../api/client';

  // Move state and functions below imports

  export function FacultyDashboard() {
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState<any[]>([]);
    const [reportLoading, setReportLoading] = useState(false);
    const [reportError, setReportError] = useState('');

    const handleViewAllReports = async () => {
      setReportLoading(true);
      setReportError('');
      setShowReportModal(true);
  
      const completedConsultations = consultations.filter(c => c.Status === 'Completed');
  
      if (completedConsultations.length === 0) {
        setReportData([]);
        setReportLoading(false);
        return;
      }
  
      try {
        const reports = await Promise.all(
          completedConsultations.map(c =>
            consultationsApi.getMinutes(c.RequestID)
              .then(res => ({ ...res.data, StudentName: c.StudentName, ConsultationDate: c.ConsultationDate }))
              .catch(() => null)
          )
        );
        setReportData(reports.filter(r => r !== null));
      } catch (err: any) {
        setReportError(err.message || 'Failed to fetch reports');
        setReportData([]);
      } finally {
        setReportLoading(false);
      }
    };
  
    const handlePrintAllReports = () => {
      if (!reportData || reportData.length === 0) return;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Faculty Narrative Reports</title>');
        printWindow.document.write('<style>body { font-family: sans-serif; padding: 20px; } .report-card { border: 1px solid #ccc; padding: 15px; margin-bottom: 20px; border-radius: 8px; }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(`<h2>Faculty Narrative Reports</h2>`);
        printWindow.document.write(`<p><b>Professor:</b> ${user?.DisplayName || ''}</p>`);
        printWindow.document.write('<hr/>');
        
        reportData.forEach((report, index) => {
          printWindow.document.write('<div class="report-card">');
          printWindow.document.write(`<h3>Report #${index + 1} - Student: ${report.StudentName || 'Unknown'}</h3>`);
          printWindow.document.write(`<p><b>Date:</b> ${report.ConsultationDate ? new Date(report.ConsultationDate).toLocaleDateString() : 'N/A'}</p>`);
          printWindow.document.write(`<p><b>Attendance Confirmed:</b> ${report.AttendanceConfirmed ? 'Yes' : 'No'}</p>`);
          printWindow.document.write(`<p><b>Topics Discussed:</b><br>${report.TopicsDiscussed || ''}</p>`);
          printWindow.document.write(`<p><b>Resolution Status:</b> ${report.ResolutionStatus || ''}</p>`);
          if (report.FollowUpRequired) {
            printWindow.document.write(`<p><b>Follow Up Required:</b> Yes</p>`);
            printWindow.document.write(`<p><b>Follow Up Notes:</b> ${report.FollowUpNotes || ''}</p>`);
          }
          printWindow.document.write('</div>');
        });
        
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
      }
    };

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [consultations, setConsultations] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showNewSchedule, setShowNewSchedule] = useState(false);
  const [showNarrativeModal, setShowNarrativeModal] = useState(false);
  const [selectedConsultationId, setSelectedConsultationId] = useState<number | null>(null);
  const [narrative, setNarrative] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    availableDate: '',
    startTime: '',
    endTime: '',
  });

  const getTodayDate = () => new Date().toISOString().split('T')[0];

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 17 && minute > 0) break;
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        slots.push({ value: time, label: `${displayHour}:${minute.toString().padStart(2, '0')} ${period}` });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const fetchData = async () => {
    try {
      const [consRes, schedRes] = await Promise.all([
        consultationsApi.getAll(),
        schedulesApi.getAll(),
      ]);
      setConsultations(consRes.data || []);
      setSchedules(schedRes.data || []);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAccept = async (requestId: number) => {
    try {
      await consultationsApi.updateStatus(requestId, 'Approved');
      setSuccessMessage('✅ Consultation accepted! Student will be notified.');
      setShowSuccessModal(true);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to accept');
    }
  };

  const [showReschedModal, setShowReschedModal] = useState(false);
  const [reschedData, setReschedData] = useState<{ id: number | null, date: string, time: string, reason: string }>({ id: null, date: '', time: '', reason: '' });
  const handleResched = (requestId: number) => {
    setReschedData({ id: requestId, date: '', time: '', reason: '' });
    setShowReschedModal(true);
  };
  const submitResched = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // TODO: Replace with actual API call for rescheduling
      await consultationsApi.updateStatus(
        reschedData.id as number,
        'Rescheduled',
        `${reschedData.reason} (Rescheduled to ${reschedData.date} at ${reschedData.time})`
      );
      setSuccessMessage('Consultation rescheduled.');
      setShowSuccessModal(true);
      setShowReschedModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to reschedule');
    }
  };

  // Open the narrative modal, but do NOT mark as completed yet
  const handleMarkDone = (requestId: number) => {
    setSelectedConsultationId(requestId);
    setShowNarrativeModal(true);
  };

  const handleNarrativeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsultationId || !narrative.trim()) return;
    setSubmitLoading(true);
    try {
      await consultationsApi.submitMinutes(selectedConsultationId, {
        attendanceConfirmed: true,
        topicsDiscussed: narrative,
        resolutionStatus: 'Resolved',
      });
      setSuccessMessage('✅ Narrative report submitted successfully!');
      setShowSuccessModal(true);
      setShowNarrativeModal(false);
      setNarrative('');
      setSelectedConsultationId(null);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to submit narrative');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await schedulesApi.create({
        availableDate: scheduleForm.availableDate,
        startTime: scheduleForm.startTime + ':00',
        endTime: scheduleForm.endTime + ':00',
      });
      setSuccessMessage('✅ Schedule slot created successfully!');
      setShowSuccessModal(true);
      setShowNewSchedule(false);
      setScheduleForm({ availableDate: '', startTime: '', endTime: '' });
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to create schedule');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm('Delete this schedule slot?')) return;
    try {
      await schedulesApi.delete(scheduleId);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete schedule');
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string; label: string }> = {
      Pending:   { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'Pending Review' },
      Approved:  { bg: 'bg-lime-500/20',   text: 'text-lime-400',   label: 'Approved' },
      Rejected:  { bg: 'bg-red-500/20',    text: 'text-red-400',    label: 'Rejected' },
      Completed: { bg: 'bg-green-500/20',  text: 'text-green-400',  label: 'Completed' },
      Cancelled: { bg: 'bg-gray-500/20',   text: 'text-gray-400',   label: 'Cancelled' },
    };
    const c = config[status] || config['Pending'];
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${c.bg} ${c.text} border border-current`}>
        {c.label}
      </span>
    );
  };

  const pendingCount   = consultations.filter(c => c.Status === 'Pending').length;
  const acceptedCount  = consultations.filter(c => c.Status === 'Approved').length;
  const completedCount = consultations.filter(c => c.Status === 'Completed').length;
  const openSchedules  = schedules.filter(s => s.AvailabilityStatus === 'Open').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-green-400 text-xl animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <div className="absolute top-0 right-0 md:right-1/4 w-64 h-64 md:w-96 md:h-96 bg-lime-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 md:left-1/4 w-64 h-64 md:w-96 md:h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 relative z-10">

        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex justify-end mb-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/80 text-white rounded-xl hover:bg-red-500 transition font-bold shadow-lg shadow-red-500/30 text-sm"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black rounded-2xl p-6 lg:p-8 shadow-2xl shadow-green-500/30">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl lg:text-4xl font-black mb-2">Faculty Dashboard</h1>
                <p className="text-lg opacity-90">Welcome back, <span className="font-bold">{user?.DisplayName}</span></p>
                <p className="text-sm opacity-75">{user?.Email}</p>
              </div>
              <User className="w-16 h-16 lg:w-20 lg:h-20 opacity-20 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-900/80 rounded-xl p-6 border-2 border-yellow-500/50 shadow-lg shadow-yellow-500/20">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-10 h-10 text-yellow-400" />
              <span className="text-4xl font-black text-yellow-400">{pendingCount}</span>
            </div>
            <h3 className="text-yellow-400/80 font-bold">Pending</h3>
          </div>

          <div className="bg-gray-900/80 rounded-xl p-6 border-2 border-lime-500/50 shadow-lg shadow-lime-500/20">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-10 h-10 text-lime-400" />
              <span className="text-4xl font-black text-lime-400">{acceptedCount}</span>
            </div>
            <h3 className="text-lime-400/80 font-bold">Accepted</h3>
          </div>

          <div className="bg-gray-900/80 rounded-xl p-6 border-2 border-green-500/50 shadow-lg shadow-green-500/20">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-10 h-10 text-green-400" />
              <span className="text-4xl font-black text-green-400">{completedCount}</span>
            </div>
            <h3 className="text-green-400/80 font-bold">Completed</h3>
          </div>

          <div className="bg-gray-900/80 rounded-xl p-6 border-2 border-cyan-500/50 shadow-lg shadow-cyan-500/20">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-10 h-10 text-cyan-400" />
              <span className="text-4xl font-black text-cyan-400">{openSchedules}</span>
            </div>
            <h3 className="text-cyan-400/80 font-bold">Open Slots</h3>
          </div>
        </div>

        {/* Add Schedule Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowNewSchedule(true)}
            className="px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Available Schedule
          </button>
        </div>

        {/* My Schedules */}
        <div className="bg-gray-900/80 rounded-2xl shadow-2xl border-2 border-green-500/50 mb-8">
          <div className="bg-gradient-to-r from-lime-500/20 via-green-500/20 to-emerald-500/20 px-6 py-4 border-b border-green-500/30">
            <h2 className="text-2xl font-black text-green-400 flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              My Schedules
            </h2>
          </div>
          <div className="p-6">
            {schedules.length === 0 ? (
              <p className="text-center text-green-400/60 py-8">No schedules yet. Add your available slots!</p>
            ) : (
              <div className="space-y-3">
                {schedules.map(s => (
                  <div key={s.ScheduleID} className="flex items-center justify-between p-4 border border-green-500/30 rounded-xl bg-black/40">
                    <div>
                      <p className="text-green-400 font-bold">
                        {new Date(s.AvailableDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                      <p className="text-green-400/60 text-sm">{s.StartTime} — {s.EndTime}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        s.AvailabilityStatus === 'Open' ? 'bg-lime-500/20 text-lime-400 border-lime-400' :
                        s.AvailabilityStatus === 'Booked' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-400' :
                        'bg-red-500/20 text-red-400 border-red-400'
                      }`}>
                        {s.AvailabilityStatus}
                      </span>
                      {s.AvailabilityStatus === 'Open' && (
                        <button
                          onClick={() => handleDeleteSchedule(s.ScheduleID)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Consultation Requests */}
        <div className="bg-gray-900/80 rounded-2xl shadow-2xl border-2 border-green-500/50">
          <div className="bg-gradient-to-r from-lime-500/20 via-green-500/20 to-emerald-500/20 px-6 py-4 border-b border-green-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-green-400 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              Consultation Requests
            </h2>
            {completedCount > 0 && (
              <button
                onClick={handleViewAllReports}
                className="px-4 py-2 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 text-sm flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                View All Reports
              </button>
            )}
          </div>

          <div className="p-6">
            {consultations.length === 0 ? (
              <div className="text-center py-12 text-green-400/60">
                <Calendar className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>No consultation requests yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {consultations.map(c => (
                  <div key={c.RequestID} className="border-2 border-green-500/30 rounded-xl p-5 hover:border-lime-400/50 transition bg-black/40">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-green-400 mb-1">{c.StudentName}</h3>
                        <p className="text-sm text-green-400/60">{c.StudentEmail}</p>
                        <p className="text-sm text-green-400/60 mt-1">{c.CategoryName}</p>
                        {c.SpecificConcern && (
                          <p className="text-xs text-green-400/50 mt-1">{c.SpecificConcern}</p>
                        )}
                      </div>
                      {getStatusBadge(c.Status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-green-400/60">Date:</span>
                        <div className="text-green-300 mt-1">
                          {c.ConsultationDate ? new Date(c.ConsultationDate).toLocaleDateString() : 'TBD'}
                        </div>
                      </div>
                      <div>
                        <span className="text-green-400/60">Schedule:</span>
                        <div className="text-green-300 mt-1">
                          {c.ScheduleStartTime ? `${c.ScheduleStartTime} - ${c.ScheduleEndTime}` : 'TBD'}
                        </div>
                      </div>
                      <div>
                        <span className="text-green-400/60">Requested:</span>
                        <div className="text-green-300 mt-1">
                          {new Date(c.DateRequested).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {c.Status === 'Pending' && (
                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => handleAccept(c.RequestID)}
                          className="flex-1 px-4 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/50 flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleResched(c.RequestID)}
                          className="flex-1 px-4 py-3 bg-yellow-500 text-black rounded-xl hover:bg-yellow-400 transition font-bold flex items-center justify-center gap-2"
                        >
                          <Clock className="w-5 h-5" />
                          Resched
                        </button>
                            {/* Reschedule Modal */}
                            {showReschedModal && (
                              <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                                <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6 border-2 border-yellow-500/50">
                                  <h2 className="text-xl font-bold mb-4 text-yellow-400">Reschedule Consultation</h2>
                                  <form onSubmit={submitResched} className="space-y-4">
                                    <div>
                                      <label className="block text-sm mb-1 text-yellow-300">New Date</label>
                                      <input type="date" className="w-full px-3 py-2 rounded border border-yellow-400 bg-black text-yellow-200" required value={reschedData.date} onChange={e => setReschedData({ ...reschedData, date: e.target.value })} />
                                    </div>
                                    <div>
                                      <label className="block text-sm mb-1 text-yellow-300">New Time</label>
                                      <input type="time" className="w-full px-3 py-2 rounded border border-yellow-400 bg-black text-yellow-200" required value={reschedData.time} onChange={e => setReschedData({ ...reschedData, time: e.target.value })} />
                                    </div>
                                    <div>
                                      <label className="block text-sm mb-1 text-yellow-300">Reason for Rescheduling</label>
                                      <textarea className="w-full px-3 py-2 rounded border border-yellow-400 bg-black text-yellow-200" required value={reschedData.reason} onChange={e => setReschedData({ ...reschedData, reason: e.target.value })} />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                      <button type="submit" className="flex-1 px-4 py-2 bg-yellow-500 text-black rounded font-bold hover:bg-yellow-400">Submit</button>
                                      <button type="button" className="flex-1 px-4 py-2 bg-gray-700 text-white rounded font-bold hover:bg-gray-600" onClick={() => setShowReschedModal(false)}>Cancel</button>
                                    </div>
                                  </form>
                                </div>
                              </div>
                            )}
                      </div>
                    )}

                    {c.Status === 'Approved' && (
                      <div className="mt-4">
                        <button
                          onClick={() => handleMarkDone(c.RequestID)}
                          className="w-full px-4 py-3 bg-gradient-to-r from-lime-500 to-green-500 text-black rounded-xl hover:from-lime-400 hover:to-green-400 transition font-bold shadow-lg shadow-green-500/50 flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Mark as Done & Write Report
                        </button>
                      </div>
                    )}

                    {c.Status === 'Completed' && (
                      <div className="mt-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                        <div className="flex items-center gap-1 text-sm text-green-300 mb-2">
                          <CheckCircle className="w-4 h-4" />
                          Consultation completed
                        </div>
                        {c.FeedbackGiven ? (
                          <div className="mt-2 p-3 bg-yellow-500/10 border border-yellow-400/30 rounded-lg">
                            <p className="text-xs font-bold text-yellow-400 uppercase tracking-wide mb-1">Student Feedback</p>
                            <div className="flex items-center gap-1 mb-1">
                              {[1,2,3,4,5].map(i => (
                                <span key={i} style={{ color: i <= c.Rating ? '#facc15' : '#444', fontSize: 18 }}>★</span>
                              ))}
                              <span className="text-yellow-300 text-sm ml-1 font-bold">{c.Rating}/5</span>
                            </div>
                            <p className="text-sm text-yellow-200 italic">"{c.Feedback}"</p>
                          </div>
                        ) : (
                          <p className="text-xs text-green-400/50 italic mt-1">No student feedback yet.</p>
                        )}
                      </div>
                    )}
                        {/* Report Modal */}
                        {showReportModal && (
                          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                            <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full border-2 border-green-500/50">
                              <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-6 h-6" />
                                  <h2 className="text-2xl font-black">Narrative Report</h2>
                                </div>
                                <button onClick={() => { setShowReportModal(false); setReportData([]); setReportError(''); }} className="p-2 hover:bg-black/20 rounded-lg transition">
                                  <X className="w-5 h-5" />
                                </button>
                              </div>
                              <div className="p-6">
                                {reportLoading ? (
                                  <p className="text-green-400/80">Loading report...</p>
                                ) : reportError ? (
                                  <p className="text-red-400/80">{reportError}</p>
                                ) : reportData ? (
                                  <div className="max-h-96 overflow-y-auto pr-2 space-y-4">
                                    {reportData.map((report: any, idx: number) => (
                                      <div key={idx} className="bg-black/40 border border-green-500/30 p-4 rounded-xl">
                                        <h3 className="text-lime-400 font-bold mb-2">Student: {report.StudentName}</h3>
                                        <p className="text-sm text-green-300 mb-2">Date: {report.ConsultationDate ? new Date(report.ConsultationDate).toLocaleDateString() : 'N/A'}</p>
                                        <p className="text-sm mb-1"><b>Attendance Confirmed:</b> {report.AttendanceConfirmed ? 'Yes' : 'No'}</p>
                                        <p className="text-sm mb-1"><b>Topics Discussed:</b><br />{report.TopicsDiscussed}</p>
                                        <p className="text-sm mb-1"><b>Resolution Status:</b> {report.ResolutionStatus}</p>
                                        {report.FollowUpRequired && (
                                          <>
                                            <p className="text-sm mb-1"><b>Follow Up Required:</b> Yes</p>
                                            <p className="text-sm mb-1"><b>Follow Up Notes:</b> {report.FollowUpNotes}</p>
                                          </>
                                        )}
                                      </div>
                                    ))}
                                    <div className="flex gap-3 pt-4 border-t border-green-500/30 mt-4">
                                      <button
                                        onClick={handlePrintAllReports}
                                        disabled={!reportData || reportData.length === 0}
                                        className="flex-1 bg-lime-500 text-black py-3 rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50"
                                      >
                                        Print All Reports
                                      </button>
                                      <button
                                        onClick={() => { setShowReportModal(false); setReportData([]); setReportError(''); }}
                                        className="flex-1 bg-gray-800 text-green-400 py-3 rounded-xl hover:bg-gray-700 transition border-2 border-green-500/30"
                                      >
                                        Close
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-green-400/80">No report data found.</p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Schedule Modal */}
      {showNewSchedule && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-6 h-6" />
                <h2 className="text-2xl font-black">Add Schedule Slot</h2>
              </div>
              <button onClick={() => setShowNewSchedule(false)} className="p-2 hover:bg-black/20 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2 text-green-400">Available Date</label>
                <input
                  type="date"
                  value={scheduleForm.availableDate}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, availableDate: e.target.value })}
                  className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                  min={getTodayDate()}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2 text-green-400">Start Time</label>
                  <select
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                    className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                    required
                  >
                    <option value="">Select</option>
                    {timeSlots.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-2 text-green-400">End Time</label>
                  <select
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                    className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition"
                    required
                  >
                    <option value="">Select</option>
                    {timeSlots.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 bg-lime-500 text-black py-3 rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50"
                >
                  {submitLoading ? 'Saving...' : 'Add Slot'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewSchedule(false)}
                  className="flex-1 bg-gray-800 text-green-400 py-3 rounded-xl hover:bg-gray-700 transition border-2 border-green-500/30"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Narrative Modal */}
      {showNarrativeModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-6 h-6" />
                <h2 className="text-2xl font-black">Consultation Narrative Report</h2>
              </div>
              <button onClick={() => { setShowNarrativeModal(false); setNarrative(''); setSelectedConsultationId(null); }} className="p-2 hover:bg-black/20 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleNarrativeSubmit} className="p-6 space-y-4">
              <p className="text-green-400/80">Describe the topics discussed, concerns addressed, and recommendations given.</p>
              <textarea
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 transition resize-none"
                placeholder="Write your narrative report here..."
                rows={8}
                required
              />
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={!narrative.trim() || submitLoading}
                  className="flex-1 bg-lime-500 text-black py-3 rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitLoading ? 'Submitting...' : 'Submit Report'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowNarrativeModal(false); setNarrative(''); setSelectedConsultationId(null); }}
                  className="flex-1 bg-gray-800 text-green-400 py-3 rounded-xl hover:bg-gray-700 transition border-2 border-green-500/30"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 to-green-500 text-black px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-black">Success</h2>
              <button onClick={() => setShowSuccessModal(false)} className="p-2 hover:bg-black/20 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-green-400/80 mb-6">{successMessage}</p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}