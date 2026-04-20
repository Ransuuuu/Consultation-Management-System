import { useState } from 'react';
import { X, User, Mail, Lock, GraduationCap, Briefcase, BookOpen, Hash } from 'lucide-react';
import { usersApi } from '../../api/client';

interface CreateAccountModalProps {
  onClose: () => void;
  accountType: 'Student' | 'Faculty';
  onSuccess?: () => void;
}

export function CreateAccountModal({ onClose, accountType, onSuccess }: CreateAccountModalProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    // Student specific
    studentNumber: '',
    program: '',
    yearLevel: '1',
    // Faculty specific
    department: '',
    position: '',
    employeeNumber: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (accountType === 'Student') {
        const studentNumRegex = /^\d{7}$/;
        if (!studentNumRegex.test(formData.studentNumber)) {
          setError('Student number must be 7 digits (Format: YYXXXXX)');
          setLoading(false);
          return;
        }

        await usersApi.create({
          email: formData.email,
          password: formData.password,
          roleName: 'Student',
          displayName: formData.fullName,
          yearLevel: parseInt(formData.yearLevel, 10),
          semester: 1,
        });
      } else {
        await usersApi.create({
          email: formData.email,
          password: formData.password,
          roleName: 'Professor',
          displayName: formData.fullName,
          departmentId: 1,
          specialization: formData.position || formData.department || null,
        });
      }
      
      alert(`${accountType} account created successfully!`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-900/95 rounded-2xl shadow-2xl max-w-2xl w-full border-2 border-green-500/50">
        {/* Header */}
        <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center gap-3">
            {accountType === 'Student' ? (
              <GraduationCap className="w-6 h-6" />
            ) : (
              <Briefcase className="w-6 h-6" />
            )}
            <h2 className="text-2xl font-black">Create {accountType} Account</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-black/20 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm mb-2 text-green-400 font-medium">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                placeholder="Juan Dela Cruz"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2 text-green-400 font-medium">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                placeholder="email@institution.edu"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2 text-green-400 font-medium">Default Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
            <p className="text-xs text-green-400/60 mt-1.5">User will be required to change password on first login</p>
          </div>

          {accountType === 'Student' && (
            <>
              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">
                  Student Number <span className="text-green-400/60 text-xs">(Format: YYXXXXX)</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                  <input
                    type="text"
                    value={formData.studentNumber}
                    onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                    placeholder="2410595"
                    maxLength={7}
                    required
                  />
                </div>
                <p className="text-xs text-green-400/50 mt-1.5">
                  Year enrolled (2 digits) + 10 + Sequence number (3 digits)
                </p>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Program</label>
                <div className="relative">
                  <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                  <select
                    value={formData.program}
                    onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition appearance-none"
                    required
                  >
                    <option value="">Select Program</option>
                    <option value="BS Computer Engineering">BS Computer Engineering</option>
                    <option value="BS Electrical Engineering">BS Electrical Engineering</option>
                    <option value="BS Electronics Engineering">BS Electronics Engineering</option>
                    <option value="BS Mechanical Engineering">BS Mechanical Engineering</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Year Level</label>
                <select
                  value={formData.yearLevel}
                  onChange={(e) => setFormData({ ...formData, yearLevel: e.target.value })}
                  className="w-full px-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition"
                  required
                >
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="5">5th Year</option>
                </select>
              </div>
            </>
          )}

          {accountType === 'Faculty' && (
            <>
              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Computer Engineering">Computer Engineering</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Electronics Engineering">Electronics Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Position</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition"
                  required
                >
                  <option value="">Select Position</option>
                  <option value="Instructor">Instructor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Professor">Professor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Employee Number</label>
                <input
                  type="text"
                  value={formData.employeeNumber}
                  onChange={(e) => setFormData({ ...formData, employeeNumber: e.target.value })}
                  className="w-full px-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                  placeholder="EMP-123456"
                />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3.5 bg-gray-800 text-green-400 rounded-xl hover:bg-gray-700 transition font-bold border border-green-500/30"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3.5 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : `Create ${accountType}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}