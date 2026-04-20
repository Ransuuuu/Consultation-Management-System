import { Fragment, useMemo, useState } from 'react';
import { X, Printer, Download, BarChart3, Users, Calendar, FileText, AlertTriangle, ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import {
  mockConsultations,
  mockStudents,
  mockFaculty,
  mockReasons,
  mockReasonCategories,
  mockConsultationAnalytics,
  mockConsultationModes,
} from '../data/mockData';
import cpeLogo from 'figma:asset/e0bab06897ea064f8bae211b01bf75f166c439bd.png';

interface PrintReportProps {
  onClose: () => void;
  facultyFilterId?: string;
  reportOwnerName?: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type ConsultationRecord = (typeof mockConsultations)[number] & {
  online_channel?: string | null;
  reschedule_count?: number;
};

export function PrintReport({ onClose, facultyFilterId, reportOwnerName }: PrintReportProps) {
  const [expandedFacultyId, setExpandedFacultyId] = useState<string | null>(null);
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    alert('Report downloaded as PDF');
  };

  const consultationSource = useMemo(() => {
    const stored = localStorage.getItem('consultations');
    if (stored) {
      return JSON.parse(stored) as ConsultationRecord[];
    }
    return mockConsultations as ConsultationRecord[];
  }, []);

  const scopedConsultations = useMemo(
    () =>
      consultationSource.filter((c) =>
        facultyFilterId ? c.faculty_id === facultyFilterId : true
      ),
    [consultationSource, facultyFilterId]
  );

  const filteredConsultations = useMemo(
    () =>
      scopedConsultations.filter((c) => {
        const d = new Date(c.requested_datetime_start);
        return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
      }),
    [scopedConsultations, selectedMonth, selectedYear]
  );

  const availableYears = useMemo(() => {
    const years = Array.from(
      new Set(scopedConsultations.map((c) => new Date(c.requested_datetime_start).getFullYear()))
    ).sort((a, b) => b - a);
    return years.length > 0 ? years : [now.getFullYear()];
  }, [scopedConsultations, now]);

  const totalConsultations = filteredConsultations.length;
  const academicConsultations = filteredConsultations.filter(c => c.consultation_type === 'Academic').length;
  const nonAcademicConsultations = filteredConsultations.filter(c => c.consultation_type === 'NonAcademic').length;

  const statusCounts = useMemo(() => ({
    PendingFaculty: filteredConsultations.filter(c => c.status === 'PendingFaculty').length,
    Completed: filteredConsultations.filter(c => c.status === 'Completed').length,
    Rescheduled: filteredConsultations.filter(c => c.status === 'RescheduleProposed' || c.status === 'FacultyDeclined').length,
    Cancelled: filteredConsultations.filter(c => c.status === 'Cancelled').length,
  }), [filteredConsultations]);

  // Top reasons
  const reasonFrequency = filteredConsultations.reduce((acc, c) => {
    acc[c.reason_id] = (acc[c.reason_id] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topReasons = Object.entries(reasonFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([reasonId, count]) => ({
      reason: mockReasons.find(r => r.reason_id === reasonId),
      count,
    }));

  const facultyWorkload = useMemo(() => {
    const list = mockFaculty
      .filter((faculty) => (facultyFilterId ? faculty.faculty_id === facultyFilterId : true))
      .map((faculty) => ({
        faculty,
        consultations: filteredConsultations.filter(c => c.faculty_id === faculty.faculty_id).length,
      }))
      .filter((row) => row.consultations > 0)
      .sort((a, b) => b.consultations - a.consultations);
    return list;
  }, [filteredConsultations, facultyFilterId]);

  // Student risk analysis scoped to selected filters
  const analyticsForFilteredConsultations = mockConsultationAnalytics.filter((a) =>
    filteredConsultations.some((c) => c.consultation_id === a.consultation_id)
  );
  const highRiskStudents = analyticsForFilteredConsultations.filter(a => a.risk_level === 'High');
  const mediumRiskStudents = analyticsForFilteredConsultations.filter(a => a.risk_level === 'Medium');

  const completionRate = totalConsultations > 0 ? ((statusCounts.Completed / totalConsultations) * 100).toFixed(1) : '0.0';
  const highestLoadFaculty = facultyWorkload[0];
  const selectedMonthName = MONTHS[selectedMonth];
  const facultyCount = new Set(filteredConsultations.map(c => c.faculty_id)).size;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-y-auto border-2 border-green-500/50">
        {/* Header - No print */}
        <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 sticky top-0 z-10 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6" />
            <h2 className="text-2xl font-black">
              {facultyFilterId ? `My Consultation Report${reportOwnerName ? ` - ${reportOwnerName}` : ''}` : 'Analytics Report'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-black text-green-400 rounded-lg hover:bg-gray-800 transition flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-black text-green-400 rounded-lg hover:bg-gray-800 transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-black/20 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="p-8 bg-white text-black print:p-4">
          {/* Print Header */}
          <div className="hidden print:block mb-8 border-b-2 border-gray-300 pb-4">
            <div className="flex items-center justify-center mb-4">
              <div className="w-32 h-32 bg-gradient-to-br from-lime-500/80 to-green-600/80 rounded-2xl flex items-center justify-center shadow-xl p-6">
                <img src={cpeLogo} alt="CpE Logo" className="w-full h-full object-contain" />
              </div>
            </div>
            <h1 className="text-3xl font-black text-center mb-2">CpE Department</h1>
            <h2 className="text-xl text-center mb-2">Consultation Management System - Analytics Report</h2>
            <p className="text-center text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
          </div>

          {/* Executive Summary */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-4 text-green-700 flex items-center gap-2">
              <BarChart3 className="w-6 h-6" />
              Executive Summary
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 print:hidden">
              <div>
                <label className="block text-sm mb-2 text-green-700 font-semibold">Month</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-white border-2 border-green-300 text-green-800 rounded-xl focus:outline-none focus:border-green-500 transition"
                >
                  {MONTHS.map((month, index) => (
                    <option key={month} value={index}>{month}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2 text-green-700 font-semibold">Year</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-white border-2 border-green-300 text-green-800 rounded-xl focus:outline-none focus:border-green-500 transition"
                >
                  {availableYears.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-6 p-4 rounded-xl border border-green-300 bg-green-50">
              <p className="text-sm md:text-base text-green-900 leading-relaxed">
                For the month of {selectedMonthName} {selectedYear}, a total of {totalConsultations} consultation requests were recorded across {facultyCount} faculty members in the department. Of these, {statusCounts.Completed} were completed, {statusCounts.PendingFaculty} are pending, {statusCounts.Rescheduled} were rescheduled, and {statusCounts.Cancelled} were cancelled. The overall completion rate for this period is {completionRate}%. The faculty member with the highest consultation load was {highestLoadFaculty?.faculty.full_name || 'N/A'} with {highestLoadFaculty?.consultations || 0} requests.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-200">
                <div className="text-sm text-gray-600 mb-1">Total Consultations</div>
                <div className="text-3xl font-bold text-green-700">{totalConsultations}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border-2 border-blue-200">
                <div className="text-sm text-gray-600 mb-1">Academic</div>
                <div className="text-3xl font-bold text-blue-700">{academicConsultations}</div>
                <div className="text-xs text-gray-500">{totalConsultations > 0 ? ((academicConsultations / totalConsultations) * 100).toFixed(1) : '0.0'}%</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border-2 border-purple-200">
                <div className="text-sm text-gray-600 mb-1">Non-Academic</div>
                <div className="text-3xl font-bold text-purple-700">{nonAcademicConsultations}</div>
                <div className="text-xs text-gray-500">{totalConsultations > 0 ? ((nonAcademicConsultations / totalConsultations) * 100).toFixed(1) : '0.0'}%</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-xl border-2 border-orange-200">
                <div className="text-sm text-gray-600 mb-1">Completed</div>
                <div className="text-3xl font-bold text-orange-700">{statusCounts.Completed}</div>
                <div className="text-xs text-gray-500">{totalConsultations > 0 ? ((statusCounts.Completed / totalConsultations) * 100).toFixed(1) : '0.0'}%</div>
              </div>
            </div>
          </div>

          {/* Consultation Status Breakdown */}
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-green-700">Status Distribution</h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2">Status</th>
                    <th className="text-right py-2">Count</th>
                    <th className="text-right py-2">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(statusCounts).map(([status, count]) => (
                    <tr key={status} className="border-b border-gray-200">
                      <td className="py-2">{status.replace(/([A-Z])/g, ' $1').trim()}</td>
                      <td className="text-right py-2 font-bold">{count}</td>
                      <td className="text-right py-2 text-gray-600">
                        {totalConsultations > 0 ? ((count / totalConsultations) * 100).toFixed(1) : '0.0'}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Consultation Reasons */}
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-green-700 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Top Consultation Reasons
            </h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2">Rank</th>
                    <th className="text-left py-2">Reason</th>
                    <th className="text-left py-2">Type</th>
                    <th className="text-left py-2">Severity</th>
                    <th className="text-right py-2">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {topReasons.map((item, index) => {
                    const category = mockReasonCategories.find(
                      c => c.reason_category_id === item.reason?.reason_category_id
                    );
                    return (
                      <tr key={index} className="border-b border-gray-200">
                        <td className="py-2 font-bold">{index + 1}</td>
                        <td className="py-2">{item.reason?.reason_title}</td>
                        <td className="py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            category?.category_name === 'Academic' 
                              ? 'bg-blue-100 text-blue-700' 
                              : 'bg-purple-100 text-purple-700'
                          }`}>
                            {category?.category_name}
                          </span>
                        </td>
                        <td className="py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            item.reason?.severity_level === 'High'
                              ? 'bg-red-100 text-red-700'
                              : item.reason?.severity_level === 'Moderate'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {item.reason?.severity_level}
                          </span>
                        </td>
                        <td className="text-right py-2 font-bold">{item.count}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Faculty Workload Analysis */}
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-green-700 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Faculty Workload Distribution
            </h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="text-left py-2">Faculty Name</th>
                    <th className="text-left py-2">Department</th>
                    <th className="text-right py-2">Total Consultations</th>
                    <th className="text-right py-2">Workload</th>
                  </tr>
                </thead>
                <tbody>
                  {facultyWorkload.map((item, index) => {
                    const percentage = (item.consultations / totalConsultations) * 100;
                    const isExpanded = expandedFacultyId === item.faculty.faculty_id;
                    const facultyStudents = filteredConsultations
                      .filter(c => c.faculty_id === item.faculty.faculty_id)
                      .map((consultation) => {
                        const student = mockStudents.find((s: any) =>
                          s.student_id === consultation.student_id ||
                          `stu${s.StudentID}` === consultation.student_id
                        );
                        const reason = mockReasons.find(r => r.reason_id === consultation.reason_id);
                        const mode = mockConsultationModes.find(m => m.mode_id === consultation.mode_id);
                        const modeDisplay = mode?.mode_name === 'Online' && consultation.online_channel
                          ? `Online - ${consultation.online_channel}`
                          : mode?.mode_name || 'N/A';
                        return {
                          studentName: (student as any)?.full_name || (student as any)?.StudentName || 'Unknown Student',
                          studentNumber: (student as any)?.student_number || (student as any)?.StudentNumber || 'N/A',
                          program: (student as any)?.program || (student as any)?.Program || 'N/A',
                          reason: reason?.reason_title || 'N/A',
                          mode: modeDisplay,
                          date: new Date(consultation.requested_datetime_start).toLocaleDateString(),
                          status: consultation.status,
                        };
                      });

                    return (
                      <Fragment key={item.faculty.faculty_id}>
                        <tr className="border-b border-gray-200">
                          <td className="py-2">{item.faculty.full_name}</td>
                          <td className="py-2 text-gray-600">{item.faculty.department}</td>
                          <td className="text-right py-2 font-bold">{item.consultations}</td>
                          <td className="text-right py-2">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-green-500 rounded-full"
                                  style={{ width: `${totalConsultations > 0 ? percentage : 0}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-600">{totalConsultations > 0 ? percentage.toFixed(1) : '0.0'}%</span>
                            </div>
                            <div className="mt-2">
                              <button
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded border border-green-400 text-green-700 hover:bg-green-100 transition"
                                onClick={() => setExpandedFacultyId(isExpanded ? null : item.faculty.faculty_id)}
                              >
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                {isExpanded ? 'Hide Students' : 'View Students'}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-green-50/60 border-b border-gray-200">
                            <td colSpan={4} className="p-3">
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-gray-300 text-left">
                                      <th className="py-2">Student Name</th>
                                      <th className="py-2">Student Number</th>
                                      <th className="py-2">Program</th>
                                      <th className="py-2">Consultation Reason</th>
                                      <th className="py-2">Mode</th>
                                      <th className="py-2">Date</th>
                                      <th className="py-2">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {facultyStudents.map((row, studentIdx) => (
                                      <tr key={`${item.faculty.faculty_id}-${studentIdx}`} className="border-b border-gray-200">
                                        <td className="py-2">{row.studentName}</td>
                                        <td className="py-2">{row.studentNumber}</td>
                                        <td className="py-2">{row.program}</td>
                                        <td className="py-2">{row.reason}</td>
                                        <td className="py-2">{row.mode}</td>
                                        <td className="py-2">{row.date}</td>
                                        <td className="py-2">{row.status}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Faculty Narrative Reports */}
          {facultyFilterId && (
            <div className="mb-8 page-break-before">
              <h3 className="text-xl font-bold mb-4 text-green-700 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Consultation Narrative Reports
              </h3>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                {filteredConsultations.filter((c: any) => c.faculty_narrative).length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No narrative reports available for this period.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredConsultations
                      .filter((c: any) => c.faculty_narrative)
                      .map((consultation: any) => {
                        const student = mockStudents.find((s: any) =>
                          s.student_id === consultation.student_id ||
                          `stu${s.StudentID}` === consultation.student_id
                        );
                        const reason = mockReasons.find(r => r.reason_id === consultation.reason_id);
                        const mode = mockConsultationModes.find(m => m.mode_id === consultation.mode_id);

                        return (
                          <div key={consultation.consultation_id} className="border border-gray-300 rounded-lg p-4 bg-white">
                            <div className="mb-3 pb-2 border-b border-gray-200">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-bold text-green-700">
                                    {(student as any)?.full_name || (student as any)?.StudentName || 'Unknown Student'}
                                  </h4>
                                  <p className="text-sm text-gray-600">
                                    {(student as any)?.student_number || (student as any)?.StudentNumber || 'N/A'} • {(student as any)?.program || (student as any)?.Program || 'N/A'}
                                  </p>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {new Date(consultation.requested_datetime_start).toLocaleDateString()}
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                                <div>
                                  <span className="font-semibold">Type:</span> {consultation.consultation_type}
                                </div>
                                <div>
                                  <span className="font-semibold">Reason:</span> {reason?.reason_title || 'N/A'}
                                </div>
                                <div>
                                  <span className="font-semibold">Mode:</span> {mode?.mode_name || 'N/A'}
                                </div>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-green-700 mb-1">Faculty Narrative:</p>
                              <p className="text-sm text-gray-700 leading-relaxed">{consultation.faculty_narrative}</p>
                            </div>
                            {consultation.student_feedback && (
                              <div className="mt-3 pt-3 border-t border-gray-200">
                                <p className="text-sm font-semibold text-blue-700 mb-1">Student Learning Reflection:</p>
                                <p className="text-sm text-gray-700 leading-relaxed">{consultation.student_feedback}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Student Risk Analysis */}
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-green-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Student Risk Assessment
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-red-50 p-4 rounded-xl border-2 border-red-200">
                <div className="text-sm text-gray-600 mb-1">High Risk</div>
                <div className="text-3xl font-bold text-red-700">{highRiskStudents.length}</div>
                <div className="text-xs text-gray-500">Requires immediate attention</div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-xl border-2 border-yellow-200">
                <div className="text-sm text-gray-600 mb-1">Medium Risk</div>
                <div className="text-3xl font-bold text-yellow-700">{mediumRiskStudents.length}</div>
                <div className="text-xs text-gray-500">Monitor closely</div>
              </div>
              <div className="bg-green-50 p-4 rounded-xl border-2 border-green-200">
                <div className="text-sm text-gray-600 mb-1">Low Risk</div>
                <div className="text-3xl font-bold text-green-700">
                  {Math.max(analyticsForFilteredConsultations.length - highRiskStudents.length - mediumRiskStudents.length, 0)}
                </div>
                <div className="text-xs text-gray-500">On track</div>
              </div>
            </div>

            {highRiskStudents.length > 0 && (
              <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                <h4 className="font-bold mb-3 text-red-700">High Risk Students (Immediate Action Required)</h4>
                <div className="space-y-2">
                  {highRiskStudents.slice(0, 5).map((analytics, index) => {
                    const student = mockStudents.find(s => {
                      const studentConsultation = mockConsultations.find(
                        c => c.consultation_id === analytics.consultation_id
                      );
                      return studentConsultation && `stu${s.StudentID}` === studentConsultation.student_id;
                    });
                    return (
                      <div key={index} className="flex justify-between items-center bg-white p-3 rounded-lg">
                        <div>
                          <div className="font-medium">{student?.StudentName}</div>
                          <div className="text-sm text-gray-600">
                            {analytics.student_total_consultations} consultations • {analytics.academic_count} academic
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-bold">
                          High Risk
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="mb-8 page-break-before">
            <h3 className="text-xl font-bold mb-4 text-green-700">Recommendations</h3>
            <div className="bg-green-50 p-4 rounded-xl border border-green-200">
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Increase faculty availability during peak consultation periods (March-April)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Implement early intervention programs for {highRiskStudents.length} high-risk students</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Consider adding more faculty members to balance workload distribution</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Focus on top consultation reasons to develop preventive measures</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Monitor faculty response times to improve consultation acceptance rates</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-gray-500 border-t border-gray-300 pt-4 mt-8">
            <p className="font-bold text-gray-700 mb-2">CpE Department - Consultation Management System</p>
            <p className="text-xs mb-2">Developed by: Lance Kelly Manlangit, Jarren Gatdula, Venn Laurence Ruga, Ernest Ponce, Kristelle Evangelista</p>
            <p>Report Generated: {new Date().toLocaleString()}</p>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .bg-white, .bg-white * {
            visibility: visible;
          }
          .bg-white {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .page-break-before {
            page-break-before: always;
          }
        }
      `}</style>
    </div>
  );
}