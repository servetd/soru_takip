import express from 'express';
import pool from '../config/database.js';
import { body, validationResult } from 'express-validator';

const router = express.Router();

const EXAM_TYPES = ['deneme', 'online', 'gorev', 'kitap'];

// Sınav türüne göre tablo adı belirle
const getTableName = (type) => {
  if (!EXAM_TYPES.includes(type)) {
    throw new Error('Geçersiz sınav türü');
  }
  return `exams_${type}`;
};

// Sınav kayıtlarını getir
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { student_id, ders, start_date, end_date } = req.query;

    const tableName = getTableName(type);
    let query = `SELECT e.*, s.ad, s.soyad, s.sinif
                 FROM ${tableName} e
                 JOIN students s ON e.student_id = s.id
                 WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (student_id) {
      query += ` AND e.student_id = $${paramIndex}`;
      params.push(student_id);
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

    query += ' ORDER BY e.tarih DESC, s.soyad, s.ad';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Sınavlar getirilirken hata:', error);
    res.status(500).json({ error: 'Sınavlar getirilemedi', message: error.message });
  }
});

// Yeni sınav kaydı ekle
router.post('/:type',
  [
    body('student_id').isInt().withMessage('Geçerli öğrenci ID gerekli'),
    body('tarih').isDate().withMessage('Geçerli tarih gerekli'),
    body('ders').notEmpty().trim().withMessage('Ders gerekli'),
    body('dogru').isInt({ min: 0 }).withMessage('Doğru sayısı geçersiz'),
    body('yanlis').isInt({ min: 0 }).withMessage('Yanlış sayısı geçersiz'),
    body('bos').isInt({ min: 0 }).withMessage('Boş sayısı geçersiz'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { type } = req.params;
      const { student_id, tarih, ders, konu, alt_konu, dogru, yanlis, bos } = req.body;

      const tableName = getTableName(type);
      const result = await pool.query(
        `INSERT INTO ${tableName} (student_id, tarih, ders, konu, alt_konu, dogru, yanlis, bos)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [student_id, tarih, ders, konu, alt_konu, dogru, yanlis, bos]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Sınav eklenirken hata:', error);
      res.status(500).json({ error: 'Sınav eklenemedi', message: error.message });
    }
  }
);

// Sınav kaydı güncelle
router.put('/:type/:id',
  [
    body('tarih').isDate().withMessage('Geçerli tarih gerekli'),
    body('ders').notEmpty().trim().withMessage('Ders gerekli'),
    body('dogru').isInt({ min: 0 }).withMessage('Doğru sayısı geçersiz'),
    body('yanlis').isInt({ min: 0 }).withMessage('Yanlış sayısı geçersiz'),
    body('bos').isInt({ min: 0 }).withMessage('Boş sayısı geçersiz'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { type, id } = req.params;
      const { tarih, ders, konu, alt_konu, dogru, yanlis, bos } = req.body;

      const tableName = getTableName(type);
      const result = await pool.query(
        `UPDATE ${tableName}
         SET tarih = $1, ders = $2, konu = $3, alt_konu = $4, dogru = $5, yanlis = $6, bos = $7, updated_at = CURRENT_TIMESTAMP
         WHERE id = $8 RETURNING *`,
        [tarih, ders, konu, alt_konu, dogru, yanlis, bos, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Sınav kaydı bulunamadı' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Sınav güncellenirken hata:', error);
      res.status(500).json({ error: 'Sınav güncellenemedi', message: error.message });
    }
  }
);

// Sınav kaydı sil
router.delete('/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;
    const tableName = getTableName(type);

    const result = await pool.query(`DELETE FROM ${tableName} WHERE id = $1 RETURNING *`, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sınav kaydı bulunamadı' });
    }

    res.json({ message: 'Sınav kaydı silindi', exam: result.rows[0] });
  } catch (error) {
    console.error('Sınav silinirken hata:', error);
    res.status(500).json({ error: 'Sınav silinemedi', message: error.message });
  }
});

export default router;
