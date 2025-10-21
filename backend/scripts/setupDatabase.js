import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const setupDatabase = async () => {
  try {
    console.log('Veritabanı tabloları oluşturuluyor...');

    // Öğrenci tablosu
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        ad VARCHAR(100) NOT NULL,
        soyad VARCHAR(100) NOT NULL,
        sinif VARCHAR(20) NOT NULL,
        numara VARCHAR(20) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ students tablosu oluşturuldu');

    // Deneme sınavları tablosu
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exams_deneme (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
        tarih DATE NOT NULL,
        ders VARCHAR(50) NOT NULL,
        konu VARCHAR(100),
        alt_konu VARCHAR(100),
        dogru INTEGER DEFAULT 0,
        yanlis INTEGER DEFAULT 0,
        bos INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ exams_deneme tablosu oluşturuldu');

    // Online deneme tablosu
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exams_online (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
        tarih DATE NOT NULL,
        ders VARCHAR(50) NOT NULL,
        konu VARCHAR(100),
        alt_konu VARCHAR(100),
        dogru INTEGER DEFAULT 0,
        yanlis INTEGER DEFAULT 0,
        bos INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ exams_online tablosu oluşturuldu');

    // Görev tablosu
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exams_gorev (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
        tarih DATE NOT NULL,
        ders VARCHAR(50) NOT NULL,
        konu VARCHAR(100),
        alt_konu VARCHAR(100),
        dogru INTEGER DEFAULT 0,
        yanlis INTEGER DEFAULT 0,
        bos INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ exams_gorev tablosu oluşturuldu');

    // Kitap görevleri tablosu
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exams_kitap (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
        tarih DATE NOT NULL,
        ders VARCHAR(50) NOT NULL,
        konu VARCHAR(100),
        alt_konu VARCHAR(100),
        dogru INTEGER DEFAULT 0,
        yanlis INTEGER DEFAULT 0,
        bos INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ exams_kitap tablosu oluşturuldu');

    // Örnek veriler ekle
    console.log('\\nÖrnek veriler ekleniyor...');

    // Örnek öğrenciler
    await pool.query(`
      INSERT INTO students (ad, soyad, sinif, numara) VALUES
      ('Ahmet', 'Yılmaz', '9-A', '101'),
      ('Ayşe', 'Demir', '9-A', '102'),
      ('Mehmet', 'Kaya', '9-B', '103'),
      ('Fatma', 'Şahin', '10-A', '201'),
      ('Ali', 'Çelik', '10-A', '202')
      ON CONFLICT (numara) DO NOTHING
    `);
    console.log('✓ Örnek öğrenciler eklendi');

    // Örnek deneme sınavı verileri
    await pool.query(`
      INSERT INTO exams_deneme (student_id, tarih, ders, konu, alt_konu, dogru, yanlis, bos) VALUES
      (1, '2025-10-15', 'Matematik', 'Cebir', 'Denklemler', 15, 3, 2),
      (1, '2025-10-18', 'Fizik', 'Hareket', 'Düzgün Hareket', 12, 5, 3),
      (2, '2025-10-15', 'Matematik', 'Cebir', 'Denklemler', 18, 2, 0),
      (2, '2025-10-19', 'Kimya', 'Atomun Yapısı', 'Periyodik Cetvel', 10, 7, 3)
    `);
    console.log('✓ Örnek deneme sınavı verileri eklendi');

    console.log('\\n✅ Veritabanı kurulumu başarıyla tamamlandı!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Veritabanı kurulumu hatası:', error);
    process.exit(1);
  }
};

setupDatabase();
