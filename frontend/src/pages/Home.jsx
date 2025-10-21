import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Users, FileText, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const features = [
  {
    icon: BarChart3,
    title: 'Dashboard',
    description: 'Detaylı performans analizleri ve grafikler',
    href: '/dashboard',
    color: 'text-blue-500',
  },
  {
    icon: Users,
    title: 'Öğrenci Yönetimi',
    description: 'Öğrenci ekleme, düzenleme ve silme işlemleri',
    href: '/students',
    color: 'text-green-500',
  },
  {
    icon: FileText,
    title: 'Veri Girişi',
    description: 'Sınav sonuçlarını hızlıca kaydedin',
    href: '/data-entry',
    color: 'text-orange-500',
  },
  {
    icon: TrendingUp,
    title: 'Analiz',
    description: 'Detaylı performans karşılaştırmaları',
    href: '/analytics',
    color: 'text-purple-500',
  },
];

export function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          Öğrenci Soru Takip ve Analiz Sistemi
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Öğrencilerinizin farklı kaynaklardan çözdükleri soruların detaylı analizlerini yapın,
          performanslarını takip edin ve gelişimlerini izleyin.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.title} to={feature.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <Icon className={`w-12 h-12 ${feature.color} mb-2`} />
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    Görüntüle
                  </Button>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Çoklu Veri Kaynağı</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Deneme, online deneme, görev ve kitap görevleri olmak üzere farklı kaynaklardan
              veri toplayın ve analiz edin.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Detaylı Filtreleme</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Sınıf, öğrenci, ders ve tarih bazlı filtreleme ile istediğiniz verilere
              kolayca ulaşın.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Görsel Raporlar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              İnteraktif grafikler ve tablolar ile öğrenci performanslarını
              görselleştirin ve karşılaştırın.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CTA Section */}
      <Card className="bg-primary text-white mt-12">
        <CardContent className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Hemen Başlayın</h2>
          <p className="text-lg mb-6 text-primary-foreground">
            Öğrenci ekleme ve veri girişi yaparak sistemin tüm özelliklerinden faydalanmaya başlayın.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/students">
              <Button variant="secondary" size="lg">
                Öğrenci Ekle
              </Button>
            </Link>
            <Link to="/data-entry">
              <Button variant="secondary" size="lg">
                Veri Girişi Yap
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
