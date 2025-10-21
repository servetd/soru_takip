# Öğrenci Soru Takip ve Analiz Sistemi

Modern ve interaktif bir öğrenci performans takip sistemi. Öğrencilerin farklı kaynaklardan çözdükleri soruların analizlerini ve dağılımlarını görselleştirir.

## Özellikler

- **Çoklu Veri Kaynağı**: Deneme, Online Deneme, Görev, Kitap Görevleri
- **Detaylı Analiz**: Doğru, Yanlış, Boş soru takibi
- **Gelişmiş Filtreleme**: Sınıf, öğrenci, ders, konu bazlı filtreleme
- **Tarih Aralığı**: Günlük, haftalık veya özel tarih aralığı seçimi
- **İnteraktif Dashboard**: Modern grafikler ve istatistikler
- **Responsive Tasarım**: Mobil ve masaüstü uyumlu

## Teknoloji Stack

### Backend
- Node.js + Express
- PostgreSQL
- RESTful API

### Frontend
- React + Vite
- Tailwind CSS
- shadcn/ui
- Recharts
- React Query
- React Router

## Kurulum

### Backend
```bash
cd backend
npm install
cp .env.example .env
# .env dosyasını yapılandırın
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Veritabanı Şeması

- **students**: Öğrenci bilgileri
- **exams_deneme**: Deneme sınavları
- **exams_online**: Online denemeler
- **exams_gorev**: Görevler
- **exams_kitap**: Kitap görevleri

## Lisans

MIT
