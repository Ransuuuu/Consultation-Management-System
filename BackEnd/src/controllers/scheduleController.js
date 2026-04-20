import pool from '../config/database.js';
import { getIP } from '../middleware/auth.js';

// GET /api/schedules?professorId=&date=&status=
export const getSchedules = async (req, res) => {
  try {
    const { professorId, date, status } = req.query;
    const conditions = [];
    const params = [];

    // Professor sees only their own schedules
    if (req.user.RoleName === 'Professor') {
      const [[prof]] = await pool.query(
        'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
      );
      conditions.push('ps.ProfessorID = ?');
      params.push(prof.ProfessorID);
    } else if (professorId) {
      conditions.push('ps.ProfessorID = ?');
      params.push(professorId);
    }

    if (date)   { conditions.push('ps.AvailableDate = ?');      params.push(date); }
    if (status) { conditions.push('ps.AvailabilityStatus = ?'); params.push(status); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [rows] = await pool.query(
      `SELECT ps.*, p.ProfessorName, pu.Email AS ProfessorEmail,
              cu.Email AS CancelledByEmail
       FROM PROFESSOR_SCHEDULE ps
       JOIN PROFESSOR p ON p.ProfessorID = ps.ProfessorID
       JOIN USER_ACCOUNT pu ON pu.UserID = p.UserID
       LEFT JOIN USER_ACCOUNT cu ON cu.UserID = ps.CancelledBy
       ${where}
       ORDER BY ps.AvailableDate ASC, ps.StartTime ASC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/schedules  (Professor adds availability)
export const createSchedule = async (req, res) => {
  const { availableDate, startTime, endTime } = req.body;
  if (!availableDate || !startTime || !endTime) {
    return res.status(400).json({ success: false, message: 'Date, start time, and end time are required' });
  }

  try {
    const [[prof]] = await pool.query(
      'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
    );
    if (!prof) return res.status(404).json({ success: false, message: 'Professor profile not found' });

    // Prevent duplicate slots
    const [dupes] = await pool.query(
      `SELECT ScheduleID FROM PROFESSOR_SCHEDULE
       WHERE ProfessorID = ? AND AvailableDate = ? AND StartTime = ? AND AvailabilityStatus != 'Cancelled'`,
      [prof.ProfessorID, availableDate, startTime]
    );
    if (dupes.length) {
      return res.status(409).json({ success: false, message: 'A schedule slot already exists at this time' });
    }

    const [result] = await pool.query(
      `INSERT INTO PROFESSOR_SCHEDULE (ProfessorID, AvailableDate, StartTime, EndTime, AvailabilityStatus)
       VALUES (?, ?, ?, ?, 'Open')`,
      [prof.ProfessorID, availableDate, startTime, endTime]
    );

    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress) VALUES (?, 'Created schedule slot', ?, ?)`,
      [req.user.UserID, JSON.stringify({ availableDate, startTime, endTime }), getIP(req)]
    );

    res.status(201).json({ success: true, message: 'Schedule slot created', scheduleId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/schedules/:id/cancel
export const cancelSchedule = async (req, res) => {
  const { cancellationReason } = req.body;
  try {
    const [[sched]] = await pool.query(
      'SELECT * FROM PROFESSOR_SCHEDULE WHERE ScheduleID = ?', [req.params.id]
    );
    if (!sched) return res.status(404).json({ success: false, message: 'Schedule not found' });

    // Check ownership (professor or admin/superadmin)
    if (req.user.RoleName === 'Professor') {
      const [[prof]] = await pool.query(
        'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
      );
      if (sched.ProfessorID !== prof.ProfessorID) {
        return res.status(403).json({ success: false, message: 'Cannot cancel another professor\'s schedule' });
      }
    }

    await pool.query(
      `UPDATE PROFESSOR_SCHEDULE
       SET AvailabilityStatus = 'Cancelled', CancellationReason = ?, CancelledAt = NOW(), CancelledBy = ?
       WHERE ScheduleID = ?`,
      [cancellationReason || null, req.user.UserID, req.params.id]
    );

    // If a consultation was linked to this slot, cancel it too
    await pool.query(
      `UPDATE CONSULTATION_REQUEST
       SET Status = 'Cancelled', CancellationReason = 'Professor cancelled the schedule slot', CancelledBy = ?
       WHERE ScheduleID = ? AND Status IN ('Pending','Approved')`,
      [req.user.UserID, req.params.id]
    );

    res.json({ success: true, message: 'Schedule slot cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/schedules/:id  (only Open slots)
export const deleteSchedule = async (req, res) => {
  try {
    const [[sched]] = await pool.query(
      'SELECT * FROM PROFESSOR_SCHEDULE WHERE ScheduleID = ?', [req.params.id]
    );
    if (!sched) return res.status(404).json({ success: false, message: 'Schedule not found' });
    if (sched.AvailabilityStatus !== 'Open') {
      return res.status(400).json({ success: false, message: 'Only Open slots can be deleted' });
    }

    await pool.query('DELETE FROM PROFESSOR_SCHEDULE WHERE ScheduleID = ?', [req.params.id]);
    res.json({ success: true, message: 'Schedule slot deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
