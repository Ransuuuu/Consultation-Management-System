import pool from '../config/database.js';

// GET /api/dashboard/stats  - role-aware summary stats
export const getDashboardStats = async (req, res) => {
  try {
    const role = req.user.RoleName;

    if (role === 'SuperAdmin' || role === 'Secretary') {
      const [[totals]] = await pool.query(`
        SELECT
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST) AS totalRequests,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE Status = 'Pending')   AS pendingRequests,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE Status = 'Approved')  AS approvedRequests,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE Status = 'Completed') AS completedRequests,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE Status = 'Cancelled') AS cancelledRequests,
          (SELECT COUNT(*) FROM USER_ACCOUNT WHERE RoleID = (SELECT RoleID FROM ROLE WHERE RoleName='Student')   AND IsActive=1) AS activeStudents,
          (SELECT COUNT(*) FROM USER_ACCOUNT WHERE RoleID = (SELECT RoleID FROM ROLE WHERE RoleName='Professor') AND IsActive=1) AS activeProfessors,
          (SELECT COUNT(*) FROM PROFESSOR_SCHEDULE WHERE AvailabilityStatus='Open' AND AvailableDate >= CURDATE()) AS openSlots
      `);

      const [categoryBreakdown] = await pool.query(`
        SELECT cc.CategoryName, COUNT(*) AS count
        FROM CONSULTATION_REQUEST cr
        JOIN CONSULTATION_CATEGORY cc ON cc.CategoryID = cr.CategoryID
        GROUP BY cc.CategoryName ORDER BY count DESC
      `);

      const [monthlyTrend] = await pool.query(`
        SELECT DATE_FORMAT(DateRequested, '%Y-%m') AS month, COUNT(*) AS count
        FROM CONSULTATION_REQUEST
        GROUP BY month ORDER BY month DESC LIMIT 6
      `);

      const [recentRequests] = await pool.query(`
        SELECT cr.RequestID, cr.Status, cr.ConsultationDate,
               s.StudentName, p.ProfessorName, cc.CategoryName
        FROM CONSULTATION_REQUEST cr
        JOIN STUDENT s ON s.StudentID = cr.StudentID
        JOIN PROFESSOR p ON p.ProfessorID = cr.ProfessorID
        JOIN CONSULTATION_CATEGORY cc ON cc.CategoryID = cr.CategoryID
        ORDER BY cr.DateRequested DESC LIMIT 5
      `);

      return res.json({
        success: true,
        data: { ...totals, categoryBreakdown, monthlyTrend, recentRequests },
      });
    }

    if (role === 'Professor') {
      const [[prof]] = await pool.query(
        'SELECT ProfessorID FROM PROFESSOR WHERE UserID = ?', [req.user.UserID]
      );

      const [[stats]] = await pool.query(`
        SELECT
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE ProfessorID=? AND Status='Pending')   AS pending,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE ProfessorID=? AND Status='Approved')  AS approved,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE ProfessorID=? AND Status='Completed') AS completed,
          (SELECT COUNT(*) FROM PROFESSOR_SCHEDULE    WHERE ProfessorID=? AND AvailabilityStatus='Open' AND AvailableDate >= CURDATE()) AS openSlots
      `, [prof.ProfessorID, prof.ProfessorID, prof.ProfessorID, prof.ProfessorID]);

      const [upcoming] = await pool.query(`
        SELECT cr.RequestID, cr.ConsultationDate, cr.Status,
               s.StudentName, cc.CategoryName,
               ps.StartTime, ps.EndTime
        FROM CONSULTATION_REQUEST cr
        JOIN STUDENT s ON s.StudentID = cr.StudentID
        JOIN CONSULTATION_CATEGORY cc ON cc.CategoryID = cr.CategoryID
        JOIN PROFESSOR_SCHEDULE ps ON ps.ScheduleID = cr.ScheduleID
        WHERE cr.ProfessorID = ? AND cr.ConsultationDate >= CURDATE() AND cr.Status IN ('Pending','Approved')
        ORDER BY cr.ConsultationDate ASC LIMIT 5
      `, [prof.ProfessorID]);

      return res.json({ success: true, data: { ...stats, upcoming } });
    }

    if (role === 'Student') {
      const [[stu]] = await pool.query(
        'SELECT StudentID FROM STUDENT WHERE UserID = ?', [req.user.UserID]
      );

      const [[stats]] = await pool.query(`
        SELECT
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE StudentID=?) AS total,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE StudentID=? AND Status='Pending')   AS pending,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE StudentID=? AND Status='Approved')  AS approved,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE StudentID=? AND Status='Completed') AS completed,
          (SELECT COUNT(*) FROM CONSULTATION_REQUEST WHERE StudentID=? AND Status='Cancelled') AS cancelled
      `, Array(5).fill(stu.StudentID));

      const [recent] = await pool.query(`
        SELECT cr.RequestID, cr.Status, cr.ConsultationDate,
               p.ProfessorName, cc.CategoryName, ps.StartTime, ps.EndTime
        FROM CONSULTATION_REQUEST cr
        JOIN PROFESSOR p ON p.ProfessorID = cr.ProfessorID
        JOIN CONSULTATION_CATEGORY cc ON cc.CategoryID = cr.CategoryID
        JOIN PROFESSOR_SCHEDULE ps ON ps.ScheduleID = cr.ScheduleID
        WHERE cr.StudentID = ?
        ORDER BY cr.DateRequested DESC LIMIT 5
      `, [stu.StudentID]);

      return res.json({ success: true, data: { ...stats, recent } });
    }

    res.json({ success: true, data: {} });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/dashboard/audit-logs  (SuperAdmin only)
export const getAuditLogs = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    const [rows] = await pool.query(
      `SELECT al.*, COALESCE(s.StudentName, p.ProfessorName, ua.Email) AS UserName, ua.Email
       FROM AUDIT_LOG al
       JOIN USER_ACCOUNT ua ON ua.UserID = al.UserID
       LEFT JOIN STUDENT   s ON s.UserID = ua.UserID
       LEFT JOIN PROFESSOR p ON p.UserID = ua.UserID
       ORDER BY al.Timestamp DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM AUDIT_LOG');
    res.json({ success: true, data: rows, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
