import pool from '../config/database.js';
import { getIP } from '../middleware/auth.js';

// ---- shared joined SELECT ----
const WITH_DETAILS = `
  SELECT
    cr.*,
    s.StudentName, su.Email AS StudentEmail,
    p.ProfessorName, pu.Email AS ProfessorEmail,
    cc.CategoryName,
    cs.SubjectCode, cs.SubjectName,
    ps.StartTime AS ScheduleStartTime, ps.EndTime AS ScheduleEndTime,
    COALESCE(si.RoleType, 'Secretary') AS AdminName,
    au.Email AS AdminEmail
  FROM CONSULTATION_REQUEST cr
  JOIN STUDENT   s  ON s.StudentID   = cr.StudentID
  JOIN USER_ACCOUNT su ON su.UserID  = s.UserID
  JOIN PROFESSOR p  ON p.ProfessorID = cr.ProfessorID
  JOIN USER_ACCOUNT pu ON pu.UserID  = p.UserID
  JOIN CONSULTATION_CATEGORY cc ON cc.CategoryID = cr.CategoryID
  LEFT JOIN CURRICULUM_SUBJECT cs ON cs.SubjectID  = cr.SubjectID
  LEFT JOIN PROFESSOR_SCHEDULE ps ON ps.ScheduleID = cr.ScheduleID
  LEFT JOIN USER_ACCOUNT au       ON au.UserID      = cr.AdminID
  LEFT JOIN SECRETARY_INFO si     ON si.UserID       = cr.AdminID
`;

// GET /api/consultations
export const getAll = async (req, res) => {
  try {
    const { status, studentId, professorId, startDate, endDate } = req.query;
    const conditions = [];
    const params = [];

    // Students only see their own
    if (req.user.RoleName === 'Student') {
      const [[stu]] = await pool.query(
        'SELECT StudentID FROM STUDENT WHERE UserID = ?', [req.user.UserID]
      );
      conditions.push('cr.StudentID = ?');
      params.push(stu.StudentID);
    }
    // Professors only see their own
    else if (req.user.RoleName === 'Professor') {
      const [[prof]] = await pool.query(
        'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
      );
      conditions.push('cr.ProfessorID = ?');
      params.push(prof.ProfessorID);
    }

    if (status)      { conditions.push('cr.Status = ?');            params.push(status); }
    if (studentId)   { conditions.push('cr.StudentID = ?');         params.push(studentId); }
    if (professorId) { conditions.push('cr.ProfessorID = ?');       params.push(professorId); }
    if (startDate)   { conditions.push('cr.ConsultationDate >= ?'); params.push(startDate); }
    if (endDate)     { conditions.push('cr.ConsultationDate <= ?'); params.push(endDate); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    const [rows] = await pool.query(`${WITH_DETAILS} ${where} ORDER BY cr.DateRequested DESC`, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/consultations/:id
export const getOne = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `${WITH_DETAILS} WHERE cr.RequestID = ?`, [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/consultations  (Student creates)
export const create = async (req, res) => {
  const { professorId, scheduleId, categoryId, subjectId, specificConcern, consultationDate } = req.body;

  if (!professorId || !scheduleId || !categoryId || !consultationDate) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const [[stu]] = await pool.query(
      'SELECT StudentID FROM STUDENT WHERE UserID = ?', [req.user.UserID]
    );
    if (!stu) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // Check schedule availability
    const [[sched]] = await pool.query(
      "SELECT * FROM PROFESSOR_SCHEDULE WHERE ScheduleID = ? AND AvailabilityStatus = 'Open'",
      [scheduleId]
    );
    if (!sched) {
      return res.status(400).json({ success: false, message: 'Schedule is not available' });
    }

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      const [result] = await conn.query(
        `INSERT INTO CONSULTATION_REQUEST
         (StudentID, ProfessorID, ScheduleID, CategoryID, SubjectID, SpecificConcern, ConsultationDate, Status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [stu.StudentID, professorId, scheduleId, categoryId, subjectId || null, specificConcern || null, consultationDate]
      );

      // Mark schedule as Booked
      await conn.query(
        "UPDATE PROFESSOR_SCHEDULE SET AvailabilityStatus = 'Booked' WHERE ScheduleID = ?",
        [scheduleId]
      );

      // Audit log
      await conn.query(
        `INSERT INTO AUDIT_LOG (UserID, RequestID, Action, NewValue, IPAddress)
         VALUES (?, ?, 'Created consultation request', ?, ?)`,
        [req.user.UserID, result.insertId,
         JSON.stringify({ professorId, categoryId, consultationDate }),
         getIP(req)]
      );

      await conn.commit();
      conn.release();
      res.status(201).json({ success: true, message: 'Consultation request submitted', requestId: result.insertId });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/consultations/:id/status
export const updateStatus = async (req, res) => {
  const { status, cancellationReason, reschedDate, reschedTime, reschedReason } = req.body;
  const allowed = ['Approved', 'Rejected', 'Completed', 'Cancelled', 'Rescheduled'];

  if (!allowed.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  try {
    const [[req_row]] = await pool.query(
      'SELECT * FROM CONSULTATION_REQUEST WHERE RequestID = ?', [req.params.id]
    );
    if (!req_row) return res.status(404).json({ success: false, message: 'Request not found' });

    const oldStatus = req_row.Status;
    const updates = { Status: status };

    if (['Cancelled', 'Rejected'].includes(status)) {
      updates.CancellationReason = cancellationReason || null;
      updates.CancelledBy = req.user.UserID;

      // Free up the schedule slot
      await pool.query(
        "UPDATE PROFESSOR_SCHEDULE SET AvailabilityStatus = 'Open' WHERE ScheduleID = ?",
        [req_row.ScheduleID]
      );
    }

    if (status === 'Approved') {
      updates.AdminID = req.user.UserID;
      updates.IsStudentNotified = true;
      updates.NotifiedAt = new Date();

      // Send notification
      await pool.query(
        `INSERT INTO NOTIFICATION_LOG (RequestID, RecipientUserID, NotificationType, Message)
         SELECT ?, s.UserID, 'Consultation Approved',
                CONCAT('Your consultation request has been approved for ', cr.ConsultationDate)
         FROM CONSULTATION_REQUEST cr JOIN STUDENT s ON s.StudentID = cr.StudentID
         WHERE cr.RequestID = ?`,
        [req.params.id, req.params.id]
      );
    }

    if (status === 'Rescheduled') {
      if (!reschedDate || !reschedTime || !reschedReason) {
        return res.status(400).json({ success: false, message: 'Reschedule date, time, and reason are required' });
      }
      updates.ConsultationDate = reschedDate;
      updates.SpecificConcern = reschedReason;
      // Optionally, you can add a RescheduledAt timestamp or log
      // Optionally, update the schedule as well if needed
    }

    const setClauses = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    await pool.query(
      `UPDATE CONSULTATION_REQUEST SET ${setClauses} WHERE RequestID = ?`,
      [...Object.values(updates), req.params.id]
    );

    // Audit
    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, RequestID, Action, OldValue, NewValue, IPAddress)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.UserID, req.params.id,
       `Status changed to ${status}`,
       JSON.stringify({ Status: oldStatus }),
       JSON.stringify({ Status: status, cancellationReason, reschedDate, reschedTime, reschedReason }),
       getIP(req)]
    );

    res.json({ success: true, message: `Request ${status.toLowerCase()} successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/consultations/:id/minutes  (Professor submits minutes)
export const submitMinutes = async (req, res) => {
  const { attendanceConfirmed, topicsDiscussed, resolutionStatus, followUpRequired, followUpNotes } = req.body;

  if (!topicsDiscussed || !resolutionStatus) {
    return res.status(400).json({ success: false, message: 'Topics and resolution status are required' });
  }

  try {
    const [[prof]] = await pool.query(
      'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
    );

    const [[existing]] = await pool.query(
      'SELECT MinutesID FROM CONSULTATION_MINUTES WHERE RequestID = ?', [req.params.id]
    );

    if (existing) {
      // Update existing minutes
      await pool.query(
        `UPDATE CONSULTATION_MINUTES
         SET AttendanceConfirmed=?, TopicsDiscussed=?, ResolutionStatus=?,
             FollowUpRequired=?, FollowUpNotes=?, IsEditedAfterSubmission=TRUE, EditedAt=NOW()
         WHERE RequestID = ?`,
        [attendanceConfirmed ?? true, topicsDiscussed, resolutionStatus,
         followUpRequired ?? false, followUpNotes || null, req.params.id]
      );
    } else {
      await pool.query(
        `INSERT INTO CONSULTATION_MINUTES
         (RequestID, ProfessorID, AttendanceConfirmed, TopicsDiscussed, ResolutionStatus, FollowUpRequired, FollowUpNotes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.params.id, prof.ProfessorID,
         attendanceConfirmed ?? true, topicsDiscussed, resolutionStatus,
         followUpRequired ?? false, followUpNotes || null]
      );

      // Mark request as Completed
      await pool.query(
        "UPDATE CONSULTATION_REQUEST SET Status = 'Completed' WHERE RequestID = ?",
        [req.params.id]
      );

      // Notify student
      await pool.query(
        `INSERT INTO NOTIFICATION_LOG (RequestID, RecipientUserID, NotificationType, Message)
         SELECT ?, s.UserID, 'Consultation Completed', 'Your consultation has been completed. Minutes have been recorded.'
         FROM CONSULTATION_REQUEST cr JOIN STUDENT s ON s.StudentID = cr.StudentID
         WHERE cr.RequestID = ?`,
        [req.params.id, req.params.id]
      );
    }

    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, RequestID, Action, IPAddress) VALUES (?, ?, 'Submitted consultation minutes', ?)`,
      [req.user.UserID, req.params.id, getIP(req)]
    );

    res.json({ success: true, message: 'Minutes saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/consultations/:id/minutes
export const getMinutes = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT cm.*, p.ProfessorName
       FROM CONSULTATION_MINUTES cm
       JOIN PROFESSOR p ON p.ProfessorID = cm.ProfessorID
       WHERE cm.RequestID = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Minutes not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/consultations/:id/feedback  (Student submits feedback)
export const submitFeedback = async (req, res) => {
  const { rating, feedback } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating (1-5) is required' });
  }
  if (!feedback || !feedback.trim()) {
    return res.status(400).json({ success: false, message: 'Feedback text is required' });
  }

  try {
    // Verify the consultation belongs to this student and is Completed
    const [[stu]] = await pool.query(
      'SELECT StudentID FROM STUDENT WHERE UserID = ?', [req.user.UserID]
    );
    if (!stu) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const [[reqRow]] = await pool.query(
      `SELECT * FROM CONSULTATION_REQUEST WHERE RequestID = ? AND StudentID = ?`,
      [req.params.id, stu.StudentID]
    );
    if (!reqRow) return res.status(404).json({ success: false, message: 'Consultation not found' });
    if (reqRow.Status !== 'Completed') {
      return res.status(400).json({ success: false, message: 'Can only give feedback on completed consultations' });
    }
    if (reqRow.FeedbackGiven) {
      return res.status(400).json({ success: false, message: 'Feedback already submitted' });
    }

    // Save feedback
    await pool.query(
      `UPDATE CONSULTATION_REQUEST SET Rating = ?, Feedback = ?, FeedbackGiven = TRUE WHERE RequestID = ?`,
      [rating, feedback.trim(), req.params.id]
    );

    // Notify the professor
    await pool.query(
      `INSERT INTO NOTIFICATION_LOG (RequestID, RecipientUserID, NotificationType, Message)
       SELECT ?, p.UserID, 'Student Feedback Received',
              CONCAT('A student has submitted feedback (', ?, '/5 stars) for your consultation on ', cr.ConsultationDate, ': "', ?, '"')
       FROM CONSULTATION_REQUEST cr
       JOIN PROFESSOR p ON p.ProfessorID = cr.ProfessorID
       WHERE cr.RequestID = ?`,
      [req.params.id, rating, feedback.trim(), req.params.id]
    );

    // Audit
    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, RequestID, Action, NewValue, IPAddress) VALUES (?, ?, 'Student submitted feedback', ?, ?)`,
      [req.user.UserID, req.params.id, JSON.stringify({ rating, feedback }), getIP(req)]
    );

    res.json({ success: true, message: 'Feedback submitted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
