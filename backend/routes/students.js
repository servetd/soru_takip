import express from 'express';
import pool from '../config/database.js';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// Tüm öğrencileri getir
router.get('/', async (req, res) => {
  try {
    const { sinif } = req.query;
    let query = 'SELECT * FROM students ORDER BY sinif, soyad, ad';
    let params = [];

    if (sinif) {
      query = 'SELECT * FROM students WHERE sinif = $1 ORDER BY soyad, ad';
      params = [sinif];
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Öğrenciler getirilirken hata:', error);
    res.status(500).json({ error: 'Öğrenciler getirilemedi' });
  }
});

// Tek öğrenci getir
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM students WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Öğrenci bulunamadı' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Öğrenci getirilirken hata:', error);
    res.status(500).json({ error: 'Öğrenci getirilemedi' });
  }
});

// Yeni öğrenci ekle
router.post('/',
  [
    body('ad').notEmpty().trim().withMessage('Ad gerekli'),
    body('soyad').notEmpty().trim().withMessage('Soyad gerekli'),
    body('sinif').notEmpty().trim().withMessage('Sınıf gerekli'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { ad, soyad, sinif, numara } = req.body;
      const result = await pool.query(
        'INSERT INTO students (ad, soyad, sinif, numara) VALUES ($1, $2, $3, $4) RETURNING *',
        [ad, soyad, sinif, numara]
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Öğrenci eklenirken hata:', error);
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Bu numara zaten kullanımda' });
      }
      res.status(500).json({ error: 'Öğrenci eklenemedi' });
    }
  }
);

// Öğrenci güncelle
router.put('/:id',
  [
    body('ad').notEmpty().trim().withMessage('Ad gerekli'),
    body('soyad').notEmpty().trim().withMessage('Soyad gerekli'),
    body('sinif').notEmpty().trim().withMessage('Sınıf gerekli'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;
      const { ad, soyad, sinif, numara } = req.body;
      const result = await pool.query(
        'UPDATE students SET ad = $1, soyad = $2, sinif = $3, numara = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
        [ad, soyad, sinif, numara, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Öğrenci bulunamadı' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Öğrenci güncellenirken hata:', error);
      res.status(500).json({ error: 'Öğrenci güncellenemedi' });
    }
  }
);

// Öğrenci sil
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Öğrenci bulunamadı' });
    }

    res.json({ message: 'Öğrenci silindi', student: result.rows[0] });
  } catch (error) {
    console.error('Öğrenci silinirken hata:', error);
    res.status(500).json({ error: 'Öğrenci silinemedi' });
  }
});

// Sınıf listesi getir
router.get('/meta/classes', async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT sinif FROM students ORDER BY sinif');
    res.json(result.rows.map(row => row.sinif));
  } catch (error) {
    console.error('Sınıflar getirilirken hata:', error);
    res.status(500).json({ error: 'Sınıflar getirilemedi' });
  }
});

export default router;
