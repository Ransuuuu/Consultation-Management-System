import pool from '../config/database.js';
import { getIP } from '../middleware/auth.js';

const ensureMetaTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS REASON_META (
      CategoryID INT PRIMARY KEY,
      ReasonCategoryName VARCHAR(30) NOT NULL DEFAULT 'Academic',
      SeverityLevel VARCHAR(20) NOT NULL DEFAULT 'Moderate',
      IsActive BOOLEAN NOT NULL DEFAULT TRUE,
      FOREIGN KEY (CategoryID) REFERENCES CONSULTATION_CATEGORY(CategoryID)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS FACULTY_STATUS_OVERRIDE (
      OverrideID INT AUTO_INCREMENT PRIMARY KEY,
      ProfessorID INT NOT NULL,
      StatusType VARCHAR(50) NOT NULL,
      StartDateTime DATETIME NOT NULL,
      EndDateTime DATETIME NOT NULL,
      Remarks VARCHAR(255),
      ApprovalStatus VARCHAR(30) NOT NULL DEFAULT 'Pending',
      ReviewedBy INT,
      ReviewedAt DATETIME,
      CreatedBy INT NOT NULL,
      CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ProfessorID) REFERENCES PROFESSOR(ProfessorID),
      FOREIGN KEY (ReviewedBy) REFERENCES USER_ACCOUNT(UserID),
      FOREIGN KEY (CreatedBy) REFERENCES USER_ACCOUNT(UserID)
    )
  `);
};

const mapReasonCategory = (name) => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('academic') || lower.includes('thesis') || lower.includes('grade')) return 'Academic';
  return 'NonAcademic';
};

const mapSeverity = (name) => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('thesis') || lower.includes('grade')) return 'High';
  if (lower.includes('personal')) return 'Moderate';
  return 'Low';
};

// GET /api/admin/reasons
export const getReasons = async (_req, res) => {
  try {
    await ensureMetaTables();
    const [rows] = await pool.query(`
      SELECT c.CategoryID, c.CategoryName,
             COALESCE(m.ReasonCategoryName, '') AS ReasonCategoryName,
             COALESCE(m.SeverityLevel, '') AS SeverityLevel,
             COALESCE(m.IsActive, TRUE) AS IsActive
      FROM CONSULTATION_CATEGORY c
      LEFT JOIN REASON_META m ON m.CategoryID = c.CategoryID
      ORDER BY c.CategoryName
    `);

    const data = rows.map((r) => ({
      reason_id: `r${r.CategoryID}`,
      reason_category_id: r.ReasonCategoryName === 'NonAcademic' ? 'rc2' : 'rc1',
      reason_title: r.CategoryName,
      severity_level: r.SeverityLevel || mapSeverity(r.CategoryName),
      is_active: !!r.IsActive,
    }));
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/admin/reasons
export const createReason = async (req, res) => {
  const { reason_title, category_name, severity_level } = req.body;
  if (!reason_title) {
    return res.status(400).json({ success: false, message: 'Reason title is required' });
  }

  try {
    await ensureMetaTables();
    const [insert] = await pool.query(
      'INSERT INTO CONSULTATION_CATEGORY (CategoryName) VALUES (?)',
      [reason_title]
    );
    const categoryId = insert.insertId;
    await pool.query(
      `INSERT INTO REASON_META (CategoryID, ReasonCategoryName, SeverityLevel, IsActive)
       VALUES (?, ?, ?, TRUE)`,
      [categoryId, category_name || mapReasonCategory(reason_title), severity_level || mapSeverity(reason_title)]
    );
    await pool.query(
      `INSERT INTO AUDIT_LOG (UserID, Action, NewValue, IPAddress) VALUES (?, ?, ?, ?)`,
      [req.user.UserID, 'Created consultation reason', JSON.stringify(req.body), getIP(req)]
    );
    res.status(201).json({ success: true, reasonId: `r${categoryId}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/admin/reasons/:id
export const updateReason = async (req, res) => {
  const categoryId = parseInt(req.params.id, 10);
  const { reason_title, category_name, severity_level, is_active } = req.body;

  try {
    await ensureMetaTables();
    if (reason_title) {
      await pool.query('UPDATE CONSULTATION_CATEGORY SET CategoryName = ? WHERE CategoryID = ?', [reason_title, categoryId]);
    }
    await pool.query(
      `INSERT INTO REASON_META (CategoryID, ReasonCategoryName, SeverityLevel, IsActive)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         ReasonCategoryName = VALUES(ReasonCategoryName),
         SeverityLevel = VALUES(SeverityLevel),
         IsActive = VALUES(IsActive)`,
      [categoryId, category_name || 'Academic', severity_level || 'Moderate', is_active !== false]
    );
    res.json({ success: true, message: 'Reason updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/admin/overrides
export const getOverrides = async (_req, res) => {
  try {
    await ensureMetaTables();
    const [rows] = await pool.query(`
      SELECT o.*, p.ProfessorName, d.DepartmentName
      FROM FACULTY_STATUS_OVERRIDE o
      JOIN PROFESSOR p ON p.ProfessorID = o.ProfessorID
      LEFT JOIN DEPARTMENT d ON d.DepartmentID = p.DepartmentID
      ORDER BY o.CreatedAt DESC
    `);

    const data = rows.map((o) => ({
      override_id: `ovr${o.OverrideID}`,
      faculty_id: `fac${o.ProfessorID}`,
      status_type: o.StatusType,
      start_datetime: o.StartDateTime,
      end_datetime: o.EndDateTime,
      remarks: o.Remarks,
      approval_status: o.ApprovalStatus,
      faculty_name: o.ProfessorName,
      department: o.DepartmentName,
    }));
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/admin/overrides/:id/status
export const reviewOverride = async (req, res) => {
  const overrideId = parseInt(req.params.id, 10);
  const { approval_status } = req.body;
  if (!['Approved', 'Rejected'].includes(approval_status)) {
    return res.status(400).json({ success: false, message: 'Invalid approval status' });
  }

  try {
    await ensureMetaTables();
    await pool.query(
      `UPDATE FACULTY_STATUS_OVERRIDE
       SET ApprovalStatus = ?, ReviewedBy = ?, ReviewedAt = NOW()
       WHERE OverrideID = ?`,
      [approval_status, req.user.UserID, overrideId]
    );
    res.json({ success: true, message: `Override ${approval_status.toLowerCase()}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
