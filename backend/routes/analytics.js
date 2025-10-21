import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

const EXAM_TYPES = ['deneme', 'online', 'gorev', 'kitap'];

// Genel istatistikler
router.get('/overview', async (req, res) => {
  try {
    const { student_id, sinif, start_date, end_date } = req.query;

    const stats = {
      totalStudents: 0,
      totalExams: 0,
      byType: {},
      bySubject: {},
    };

    // Toplam öğrenci sayısı
    let studentQuery = 'SELECT COUNT(*) as count FROM students';
    const studentParams = [];
    if (sinif) {
      studentQuery += ' WHERE sinif = $1';
      studentParams.push(sinif);
    }
    const studentResult = await pool.query(studentQuery, studentParams);
    stats.totalStudents = parseInt(studentResult.rows[0].count);

    // Her sınav türü için istatistikler
    for (const type of EXAM_TYPES) {
      let query = `
        SELECT
          COUNT(*) as total_exams,
          SUM(dogru) as total_dogru,
          SUM(yanlis) as total_yanlis,
          SUM(bos) as total_bos,
          AVG(dogru) as avg_dogru,
          AVG(yanlis) as avg_yanlis,
          AVG(bos) as avg_bos
        FROM exams_${type} e
        JOIN students s ON e.student_id = s.id
        WHERE 1=1
      `;
      const params = [];
      let paramIndex = 1;

      if (student_id) {
        query += ` AND e.student_id = $${paramIndex}`;
        params.push(student_id);
        paramIndex++;
      }

      if (sinif) {
        query += ` AND s.sinif = $${paramIndex}`;
        params.push(sinif);
        paramIndex++;
      }

      if (start_date) {
        query += ` AND e.tarih >= $${paramIndex}`;
        params.push(start_date);
        paramIndex++;
      }

      if (end_date) {
        query += ` AND e.tarih <= $${paramIndex}`;
        params.push(end_date);
        paramIndex++;
      }

      const result = await pool.query(query, params);
      const data = result.rows[0];

      stats.byType[type] = {
        totalExams: parseInt(data.total_exams) || 0,
        totalDogru: parseInt(data.total_dogru) || 0,
        totalYanlis: parseInt(data.total_yanlis) || 0,
        totalBos: parseInt(data.total_bos) || 0,
        avgDogru: parseFloat(data.avg_dogru) || 0,
        avgYanlis: parseFloat(data.avg_yanlis) || 0,
        avgBos: parseFloat(data.avg_bos) || 0,
      };

      stats.totalExams += stats.byType[type].totalExams;
    }

    res.json(stats);
  } catch (error) {
    console.error('İstatistikler getirilirken hata:', error);
    res.status(500).json({ error: 'İstatistikler getirilemedi', message: error.message });
  }
});

// Ders bazlı performans
router.get('/by-subject', async (req, res) => {
  try {
    const { student_id, sinif, type, start_date, end_date } = req.query;
    const types = type ? [type] : EXAM_TYPES;

    const subjectStats = {};

    for (const examType of types) {
      let query = `
        SELECT
          e.ders,
          COUNT(*) as exam_count,
          SUM(dogru) as total_dogru,
          SUM(yanlis) as total_yanlis,
          SUM(bos) as total_bos,
          AVG(dogru) as avg_dogru,
          AVG(yanlis) as avg_yanlis,
          AVG(bos) as avg_bos
        FROM exams_${examType} e
        JOIN students s ON e.student_id = s.id
        WHERE 1=1
      `;
      const params = [];
      let paramIndex = 1;

      if (student_id) {
        query += ` AND e.student_id = $${paramIndex}`;
        params.push(student_id);
        paramIndex++;
      }

      if (sinif) {
        query += ` AND s.sinif = $${paramIndex}`;
        params.push(sinif);
        paramIndex++;
      }

      if (start_date) {
        query += ` AND e.tarih >= $${paramIndex}`;
        params.push(start_date);
        paramIndex++;
      }

      if (end_date) {
        query += ` AND e.tarih <= $${paramIndex}`;
        params.push(end_date);
        paramIndex++;
      }

      query += ' GROUP BY e.ders ORDER BY e.ders';

      const result = await pool.query(query, params);

      result.rows.forEach(row => {
        if (!subjectStats[row.ders]) {
          subjectStats[row.ders] = {
            ders: row.ders,
            byType: {},
            totalExams: 0,
            totalDogru: 0,
            totalYanlis: 0,
            totalBos: 0,
          };
        }

        subjectStats[row.ders].byType[examType] = {
          examCount: parseInt(row.exam_count),
          totalDogru: parseInt(row.total_dogru) || 0,
          totalYanlis: parseInt(row.total_yanlis) || 0,
          totalBos: parseInt(row.total_bos) || 0,
          avgDogru: parseFloat(row.avg_dogru) || 0,
          avgYanlis: parseFloat(row.avg_yanlis) || 0,
          avgBos: parseFloat(row.avg_bos) || 0,
        };

        subjectStats[row.ders].totalExams += parseInt(row.exam_count);
        subjectStats[row.ders].totalDogru += parseInt(row.total_dogru) || 0;
        subjectStats[row.ders].totalYanlis += parseInt(row.total_yanlis) || 0;
        subjectStats[row.ders].totalBos += parseInt(row.total_bos) || 0;
      });
    }

    res.json(Object.values(subjectStats));
  } catch (error) {
    console.error('Ders bazlı istatistikler getirilirken hata:', error);
    res.status(500).json({ error: 'İstatistikler getirilemedi', message: error.message });
  }
});

// Zaman bazlı trend analizi
router.get('/trends', async (req, res) => {
  try {
    const { student_id, sinif, type, ders, start_date, end_date, interval = 'day' } = req.query;
    const types = type ? [type] : EXAM_TYPES;

    const trends = [];

    for (const examType of types) {
      let dateFormat;
      switch (interval) {
        case 'week':
          dateFormat = "TO_CHAR(DATE_TRUNC('week', e.tarih), 'YYYY-MM-DD')";
          break;
        case 'month':
          dateFormat = "TO_CHAR(DATE_TRUNC('month', e.tarih), 'YYYY-MM-DD')";
          break;
        default:
          dateFormat = "TO_CHAR(e.tarih, 'YYYY-MM-DD')";
      }

      let query = `
        SELECT
          ${dateFormat} as date,
          COUNT(*) as exam_count,
          SUM(dogru) as total_dogru,
          SUM(yanlis) as total_yanlis,
          SUM(bos) as total_bos,
          AVG(dogru) as avg_dogru,
          AVG(yanlis) as avg_yanlis,
          AVG(bos) as avg_bos
        FROM exams_${examType} e
        JOIN students s ON e.student_id = s.id
        WHERE 1=1
      `;
      const params = [];
      let paramIndex = 1;

      if (student_id) {
        query += ` AND e.student_id = $${paramIndex}`;
        params.push(student_id);
        paramIndex++;
      }

      if (sinif) {
        query += ` AND s.sinif = $${paramIndex}`;
        params.push(sinif);
        paramIndex++;
      }

      if (ders) {
        query += ` AND e.ders = $${paramIndex}`;
        params.push(ders);
        paramIndex++;
      }

      if (start_date) {
        query += ` AND e.tarih >= $${paramIndex}`;
        params.push(start_date);
        paramIndex++;
      }

      if (end_date) {
        query += ` AND e.tarih <= $${paramIndex}`;
        params.push(end_date);
        paramIndex++;
      }

      query += ' GROUP BY date ORDER BY date';

      const result = await pool.query(query, params);

      result.rows.forEach(row => {
        trends.push({
          date: row.date,
          type: examType,
          examCount: parseInt(row.exam_count),
          totalDogru: parseInt(row.total_dogru) || 0,
          totalYanlis: parseInt(row.total_yanlis) || 0,
          totalBos: parseInt(row.total_bos) || 0,
          avgDogru: parseFloat(row.avg_dogru) || 0,
          avgYanlis: parseFloat(row.avg_yanlis) || 0,
          avgBos: parseFloat(row.avg_bos) || 0,
        });
      });
    }

    res.json(trends);
  } catch (error) {
    console.error('Trend analizi getirilirken hata:', error);
    res.status(500).json({ error: 'Trend analizi getirilemedi', message: error.message });
  }
});

// Öğrenci karşılaştırma
router.get('/student-comparison', async (req, res) => {
  try {
    const { sinif, type, start_date, end_date } = req.query;
    const types = type ? [type] : EXAM_TYPES;

    let studentQuery = 'SELECT id, ad, soyad, sinif FROM students';
    const studentParams = [];
    if (sinif) {
      studentQuery += ' WHERE sinif = $1';
      studentParams.push(sinif);
    }
    studentQuery += ' ORDER BY sinif, soyad, ad';

    const students = await pool.query(studentQuery, studentParams);
    const comparison = [];

    for (const student of students.rows) {
      const studentData = {
        id: student.id,
        ad: student.ad,
        soyad: student.soyad,
        sinif: student.sinif,
        byType: {},
        totalExams: 0,
        totalDogru: 0,
        totalYanlis: 0,
        totalBos: 0,
      };

      for (const examType of types) {
        let query = `
          SELECT
            COUNT(*) as exam_count,
            SUM(dogru) as total_dogru,
            SUM(yanlis) as total_yanlis,
            SUM(bos) as total_bos,
            AVG(dogru) as avg_dogru,
            AVG(yanlis) as avg_yanlis,
            AVG(bos) as avg_bos
          FROM exams_${examType}
          WHERE student_id = $1
        `;
        const params = [student.id];
        let paramIndex = 2;

        if (start_date) {
          query += ` AND tarih >= $${paramIndex}`;
          params.push(start_date);
          paramIndex++;
        }

        if (end_date) {
          query += ` AND tarih <= $${paramIndex}`;
          params.push(end_date);
          paramIndex++;
        }

        const result = await pool.query(query, params);
        const data = result.rows[0];

        studentData.byType[examType] = {
          examCount: parseInt(data.exam_count) || 0,
          totalDogru: parseInt(data.total_dogru) || 0,
          totalYanlis: parseInt(data.total_yanlis) || 0,
          totalBos: parseInt(data.total_bos) || 0,
          avgDogru: parseFloat(data.avg_dogru) || 0,
          avgYanlis: parseFloat(data.avg_yanlis) || 0,
          avgBos: parseFloat(data.avg_bos) || 0,
        };

        studentData.totalExams += studentData.byType[examType].examCount;
        studentData.totalDogru += studentData.byType[examType].totalDogru;
        studentData.totalYanlis += studentData.byType[examType].totalYanlis;
        studentData.totalBos += studentData.byType[examType].totalBos;
      }

      comparison.push(studentData);
    }

    res.json(comparison);
  } catch (error) {
    console.error('Öğrenci karşılaştırması getirilirken hata:', error);
    res.status(500).json({ error: 'Karşılaştırma getirilemedi', message: error.message });
  }
});

export default router;
