import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  TrendingUp,
  BookOpen,
  User,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { consultationsApi, referenceApi, schedulesApi } from '../../api/client';

export function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [consultations, setConsultations] = useState<any[]>([]);
  const [professors, setProfessors] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showNewConsultation, setShowNewConsultation] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [formData, setFormData] = useState({
    professorId: '',
    categoryId: '',
    scheduleId: '',
    specificConcern: '',
    consultationDate: '',
  });

  // Fetch all data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [consRes, profRes, catRes] = await Promise.all([
          consultationsApi.getAll(),
          referenceApi.getProfessors(),
          referenceApi.getCategories(),
        ]);
        setConsultations(consRes.data || []);
        setProfessors(profRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const refreshConsultations = async () => {
    try {
      const res = await consultationsApi.getAll();
      setConsultations(res.data || []);
    } catch (err) {
      console.error('Failed to refresh consultations:', err);
    }
  };

  // Fetch schedules when professor is selected
  useEffect(() => {
    if (!formData.professorId) {
      setSchedules([]);
      return;
    }

    const fetchSchedules = async () => {
      try {
        const res = await schedulesApi.getAll({
          professorId: parseInt(formData.professorId, 10),
          status: 'Open',
        });
        setSchedules(res.data || []);
      } catch (err) {
        console.error('Failed to load schedules:', err);
        setSchedules([]);
      }
    };

    fetchSchedules();
  }, [formData.professorId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const selectedSchedule = schedules.find(s => s.ScheduleID.toString() === formData.scheduleId);
      const consultationDate = selectedSchedule 
        ? (typeof selectedSchedule.AvailableDate === 'string' 
            ? selectedSchedule.AvailableDate.split('T')[0] 
            : new Date(selectedSchedule.AvailableDate).toISOString().split('T')[0])
        : '';

      await consultationsApi.create({
        professorId: parseInt(formData.professorId),
        scheduleId: parseInt(formData.scheduleId),
        categoryId: parseInt(formData.categoryId),
        specificConcern: formData.specificConcern,
        consultationDate: consultationDate,
      });
      alert('Consultation request submitted! Faculty will be notified.');
      setShowNewConsultation(false);
      setFormData({ professorId: '', categoryId: '', scheduleId: '', specificConcern: '', consultationDate: '' });
      // Refresh consultations
      await refreshConsultations();
    } catch (err: any) {
      alert(err.message || 'Failed to submit request');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: any; label: string; description: string }> = {
      Pending: {
        bg: 'bg-yellow-400/20 border-yellow-400',
        text: 'text-yellow-400',
        icon: Clock,
        label: 'Pending Faculty Review',
        description: 'Waiting for faculty response',
      },
      Approved: {
        bg: 'bg-lime-400/20 border-lime-400',
        text: 'text-lime-400',
        icon: CheckCircle,
        label: 'Approved',
        description: 'Faculty approved - consultation scheduled',
      },
      Rejected: {
        bg: 'bg-red-400/20 border-red-400',
        text: 'text-red-400',
        icon: XCircle,
        label: 'Rejected',
        description: 'Faculty rejected this request',
      },
      Completed: {
        bg: 'bg-green-400/20 border-green-400',
        text: 'text-green-400',
        icon: CheckCircle,
        label: 'Completed',
        description: 'Consultation finished',
      },
      Cancelled: {
        bg: 'bg-red-400/20 border-red-400',
        text: 'text-red-400',
        icon: XCircle,
        label: 'Cancelled',
        description: 'Consultation cancelled',
      },
    };
    const config = statusConfig[status] || statusConfig['Pending'];
    const Icon = config.icon;
    return (
      <div className="flex flex-col items-end">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border ${config.bg} ${config.text}`}>
          <Icon className="w-3 h-3" />
          {config.label}
        </span>
        <span className="text-xs text-green-400/60 mt-1">{config.description}</span>
      </div>
    );
  };

  const pendingCount = consultations.filter(c => c.Status === 'Pending').length;
  const acceptedCount = consultations.filter(c => c.Status === 'Approved').length;
  const completedCount = consultations.filter(c => c.Status === 'Completed').length;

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
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600/80 text-white rounded-xl hover:bg-red-500 transition font-bold shadow-lg shadow-red-500/30 text-sm"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-2xl shadow-green-500/30">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-1 sm:mb-2">Student Dashboard</h1>
                <p className="text-sm sm:text-base lg:text-lg opacity-90">
                  Welcome back, <span className="font-bold">{user?.DisplayName}</span>
                </p>
                <p className="text-xs sm:text-sm opacity-75">{user?.Email}</p>
              </div>
              <User className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 opacity-20 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 lg:mb-8">
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 border-2 border-green-500/30 hover:border-green-400/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <User className="w-8 h-8 sm:w-10 sm:h-10 text-lime-400" />
              <span className="text-2xl sm:text-4xl font-black text-lime-400">{pendingCount}</span>
            </div>
            <h3 className="text-lime-400/80 font-bold text-sm sm:text-base">Pending</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 border-2 border-green-500/30 hover:border-green-400/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-green-400" />
              <span className="text-2xl sm:text-4xl font-black text-green-400">{acceptedCount}</span>
            </div>
            <h3 className="text-green-400/80 font-bold text-sm sm:text-base">Approved</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 border-2 border-green-500/30 hover:border-green-400/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-400" />
              <span className="text-2xl sm:text-4xl font-black text-cyan-400">{completedCount}</span>
            </div>
            <h3 className="text-cyan-400/80 font-bold text-sm sm:text-base">Completed</h3>
          </div>

          <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl p-4 sm:p-6 border-2 border-green-500/30 hover:border-green-400/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-400" />
              <span className="text-2xl sm:text-4xl font-black text-emerald-400">{consultations.length}</span>
            </div>
            <h3 className="text-emerald-400/80 font-bold text-sm sm:text-base">Total</h3>
          </div>
        </div>

        {/* New Consultation Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowNewConsultation(true)}
            className="w-full sm:w-auto px-6 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Consultation Request
          </button>
        </div>

        {/* Consultations List */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden border-2 border-green-500/30">
          <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4">
            <h2 className="text-2xl font-black flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              My Consultations
            </h2>
          </div>

          <div className="divide-y divide-green-500/20">
            {consultations.length === 0 ? (
              <div className="p-12 text-center text-green-400/60">
                <Calendar className="w-20 h-20 mx-auto mb-4 opacity-50" />
                <p>No consultations yet. Click "New Consultation" to get started.</p>
              </div>
            ) : (
              consultations.map((c) => (
                <div key={c.RequestID} className="p-6 hover:bg-green-500/5 transition border-l-4 border-transparent hover:border-green-400">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl text-green-400 mb-1">{c.CategoryName}</h3>
                      <p className="text-sm text-green-400/60">with {c.ProfessorName}</p>
                      {c.SpecificConcern && (
                        <p className="text-xs text-green-400/50 mt-1">{c.SpecificConcern}</p>
                      )}
                    </div>
                    {getStatusBadge(c.Status)}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    {/* Consultation Date removed as redundant */}
                    <div>
                      <span className="text-green-400/60">Schedule:</span>
                      <div className="mt-1 text-green-300">
                        {c.ScheduleStartTime ? `${c.ScheduleStartTime} - ${c.ScheduleEndTime}` : 'TBD'}
                      </div>
                    </div>
                    <div>
                      <span className="text-green-400/60">Requested:</span>
                      <div className="mt-1 text-green-300">
                        {new Date(c.DateRequested).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {c.Status === 'Completed' && (
                    <div className="mt-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                      <p className="text-sm text-green-300 mb-2">
                        Consultation completed. Faculty narrative has been recorded.
                      </p>
                      {/* Rating and Feedback UI */}
                      {(!c.FeedbackGiven) ? (
                        <RatingFeedbackForm consultationId={c.RequestID} onSubmit={refreshConsultations} />
                      ) : (
                        <div className="mt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-green-400">Your Rating:</span>
                            <StarDisplay rating={c.Rating} />
                          </div>
                          <div className="text-green-300 mt-1">
                            <span className="text-green-400">Your Feedback:</span> {c.Feedback}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
            </div>
          </div>
        </div>

        {/* New Consultation Modal */}
      {showNewConsultation && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-green-500/50">
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 sticky top-0 flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              <h2 className="text-2xl font-black">Request Consultation</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm mb-2 text-green-400">Faculty Member</label>
                <select
                  value={formData.professorId}
                  onChange={(e) => setFormData({ ...formData, professorId: e.target.value, scheduleId: '' })}
                  className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-green-400 transition"
                  required
                >
                  <option value="">Select Faculty</option>
                  {professors.map(p => (
                    <option key={p.ProfessorID} value={p.ProfessorID}>
                      {p.ProfessorName} - {p.DepartmentName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400">Category</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-green-400 transition"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.CategoryID} value={c.CategoryID}>
                      {c.CategoryName}
                    </option>
                  ))}
                </select>
              </div>

              {formData.professorId && (
                <div>
                  <label className="block text-sm mb-2 text-green-400">Available Schedule</label>
                  <select
                    value={formData.scheduleId}
                    onChange={(e) => setFormData({ ...formData, scheduleId: e.target.value })}
                    className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-green-400 transition"
                    required
                  >
                    <option value="">Select Schedule</option>
                    {schedules.length === 0 ? (
                      <option disabled>No available schedules</option>
                    ) : (
                      schedules.map(s => (
                        <option key={s.ScheduleID} value={s.ScheduleID}>
                          {new Date(s.AvailableDate).toLocaleDateString()} — {s.StartTime} to {s.EndTime}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Consultation Date input removed as redundant */}

              <div>
                <label className="block text-sm mb-2 text-green-400">Specific Concern (Optional)</label>
                <textarea
                  value={formData.specificConcern}
                  onChange={(e) => setFormData({ ...formData, specificConcern: e.target.value })}
                  className="w-full px-4 py-3 bg-black border-2 border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-green-400 transition resize-none"
                  placeholder="Describe your concern..."
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="flex-1 bg-gradient-to-r from-lime-500 to-green-500 text-black py-3 rounded-xl hover:from-lime-400 hover:to-green-400 transition font-bold shadow-lg shadow-green-500/50 disabled:opacity-50"
                >
                  {submitLoading ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewConsultation(false)}
                  className="flex-1 bg-gray-800 text-green-400 py-3 rounded-xl hover:bg-gray-700 transition border-2 border-green-500/30"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// --- Rating and Feedback Components ---
export function StarDisplay({ rating }: { rating: number }) {
  return (
    <span>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= rating ? '#facc15' : '#444' }}>★</span>
      ))}
    </span>
  );
}

export function RatingFeedbackForm({ consultationId, onSubmit }: { consultationId: number, onSubmit: () => void }) {
  const [rating, setRating] = React.useState(0);
  const [feedback, setFeedback] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { alert('Please select a star rating.'); return; }
    setSubmitting(true);
    try {
      await consultationsApi.submitFeedback(consultationId, { rating, feedback });
      onSubmit();
    } catch (err: any) {
      alert(err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <form onSubmit={handleSubmit} className="mt-2">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-green-400">Rate Faculty:</span>
        {[1,2,3,4,5].map(i => (
          <button type="button" key={i} onClick={() => setRating(i)} style={{ color: i <= rating ? '#facc15' : '#444', fontSize: 20, background: 'none', border: 'none', cursor: 'pointer' }}>★</button>
        ))}
      </div>
      <textarea
        className="w-full px-3 py-2 rounded border border-green-400/30 bg-black/40 text-green-200 mb-2"
        placeholder="Leave feedback for your faculty..."
        value={feedback}
        onChange={e => setFeedback(e.target.value)}
        rows={2}
        required
      />
      <button type="submit" className="px-4 py-2 bg-lime-500 text-black rounded hover:bg-lime-400 font-bold" disabled={submitting || rating === 0}>
        {submitting ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </form>
  );
}
