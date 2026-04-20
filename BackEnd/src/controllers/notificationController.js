import pool from '../config/database.js';

// GET /api/notifications  - get current user's notifications
export const getNotifications = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT nl.*, cr.ConsultationDate,
              p.ProfessorName, s.StudentName
       FROM NOTIFICATION_LOG nl
       JOIN CONSULTATION_REQUEST cr ON cr.RequestID = nl.RequestID
       LEFT JOIN PROFESSOR p ON p.ProfessorID = cr.ProfessorID
       LEFT JOIN STUDENT   s ON s.StudentID   = cr.StudentID
       WHERE nl.RecipientUserID = ?
       ORDER BY nl.SentAt DESC
       LIMIT 50`,
      [req.user.UserID]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/notifications/unread-count
export const getUnreadCount = async (req, res) => {
  try {
    const [[row]] = await pool.query(
      'SELECT COUNT(*) AS count FROM NOTIFICATION_LOG WHERE RecipientUserID = ? AND ReadAt IS NULL',
      [req.user.UserID]
    );
    res.json({ success: true, count: row.count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/notifications/:id/read
export const markRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE NOTIFICATION_LOG SET ReadAt = NOW() WHERE NotificationID = ? AND RecipientUserID = ?',
      [req.params.id, req.user.UserID]
    );
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/notifications/read-all
export const markAllRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE NOTIFICATION_LOG SET ReadAt = NOW() WHERE RecipientUserID = ? AND ReadAt IS NULL',
      [req.user.UserID]
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
