import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FilterBar } from '@/components/FilterBar';
import { analyticsApi, studentsApi } from '@/lib/api';
import { Users, Award, TrendingUp, TrendingDown } from 'lucide-react';

export function Analytics() {
  const [filters, setFilters] = useState({
    sinif: '',
    start_date: '',
    end_date: '',
  });

  // Fetch students and classes
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const response = await studentsApi.getAll();
      return response.data;
    },
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const response = await studentsApi.getClasses();
      return response.data;
    },
  });

  // Fetch student comparison data
  const { data: comparison = [], isLoading } = useQuery({
    queryKey: ['analytics', 'comparison', filters],
    queryFn: async () => {
      const response = await analyticsApi.getStudentComparison(filters);
      return response.data;
    },
  });

  // Fetch subject performance
  const { data: subjectData = [] } = useQuery({
    queryKey: ['analytics', 'subjects', filters],
    queryFn: async () => {
      const response = await analyticsApi.getBySubject(filters);
      return response.data;
    },
  });

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({
      sinif: '',
      start_date: '',
      end_date: '',
    });
  };

  // Prepare comparison chart data
  const comparisonChartData = comparison.map(student => ({
    name: `${student.ad} ${student.soyad}`,
    dogru: student.totalDogru,
    yanlis: student.totalYanlis,
    bos: student.totalBos,
    basariOrani: student.totalDogru + student.totalYanlis + student.totalBos > 0
      ? ((student.totalDogru / (student.totalDogru + student.totalYanlis + student.totalBos)) * 100).toFixed(1)
      : 0,
  }));

  // Find top performers
  const topPerformers = [...comparison]
    .sort((a, b) => {
      const rateA = a.totalDogru + a.totalYanlis + a.totalBos > 0
        ? a.totalDogru / (a.totalDogru + a.totalYanlis + a.totalBos)
        : 0;
      const rateB = b.totalDogru + b.totalYanlis + b.totalBos > 0
        ? b.totalDogru / (b.totalDogru + b.totalYanlis + b.totalBos)
        : 0;
      return rateB - rateA;
    })
    .slice(0, 5);

  // Calculate class average
  const classAverage = comparison.length > 0
    ? comparison.reduce((sum, student) => {
        const total = student.totalDogru + student.totalYanlis + student.totalBos;
        const rate = total > 0 ? (student.totalDogru / total) * 100 : 0;
        return sum + rate;
      }, 0) / comparison.length
    : 0;

  // Prepare radar chart data for subjects
  const radarData = subjectData.map(subject => ({
    subject: subject.ders,
    basari: subject.totalDogru + subject.totalYanlis + subject.totalBos > 0
      ? ((subject.totalDogru / (subject.totalDogru + subject.totalYanlis + subject.totalBos)) * 100).toFixed(1)
      : 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Detaylı Analiz</h1>
        <p className="text-gray-600 mt-1">Öğrenci performanslarını karşılaştırın ve analiz edin</p>
      </div>

      {/* Filters */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        students={students}
        classes={classes}
        onReset={handleResetFilters}
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-600">
              Toplam Öğrenci
            </CardTitle>
            <Users className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{comparison.length}</div>
            <p className="text-xs text-gray-500 mt-1">Analiz edilen öğrenci sayısı</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-600">
              Sınıf Ortalaması
            </CardTitle>
            <Award className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classAverage.toFixed(1)}%</div>
            <p className="text-xs text-gray-500 mt-1">Genel başarı oranı</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-gray-600">
              En Yüksek Başarı
            </CardTitle>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {topPerformers.length > 0
                ? ((topPerformers[0].totalDogru / (topPerformers[0].totalDogru + topPerformers[0].totalYanlis + topPerformers[0].totalBos)) * 100).toFixed(1)
                : 0}%
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {topPerformers.length > 0 ? `${topPerformers[0].ad} ${topPerformers[0].soyad}` : '-'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle>En Başarılı Öğrenciler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topPerformers.map((student, index) => {
              const total = student.totalDogru + student.totalYanlis + student.totalBos;
              const rate = total > 0 ? ((student.totalDogru / total) * 100).toFixed(1) : 0;

              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {student.ad} {student.soyad}
                      </p>
                      <p className="text-sm text-gray-500">{student.sinif}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{rate}%</p>
                    <p className="text-xs text-gray-500">
                      {student.totalDogru} / {total} doğru
                    </p>
                  </div>
                </div>
              );
            })}
            {topPerformers.length === 0 && (
              <p className="text-center py-8 text-gray-500">
                Veri bulunamadı. Lütfen filtreleri kontrol edin.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comparison Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Öğrenci Karşılaştırması</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={comparisonChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={120}
                interval={0}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="dogru" fill="#10b981" name="Doğru" />
              <Bar dataKey="yanlis" fill="#ef4444" name="Yanlış" />
              <Bar dataKey="bos" fill="#94a3b8" name="Boş" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Subject Performance Radar */}
      {radarData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ders Bazlı Başarı Analizi</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Başarı Oranı (%)"
                  dataKey="basari"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Detailed Student Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detaylı Öğrenci Raporu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Öğrenci</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Sınıf</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Sınav Sayısı</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Doğru</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Yanlış</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Boş</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Başarı</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((student) => {
                  const total = student.totalDogru + student.totalYanlis + student.totalBos;
                  const rate = total > 0 ? ((student.totalDogru / total) * 100).toFixed(1) : 0;

                  return (
                    <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {student.ad} {student.soyad}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {student.sinif}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-gray-600">
                        {student.totalExams}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {student.totalDogru}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {student.totalYanlis}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {student.totalBos}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-semibold ${
                          rate >= 70 ? 'text-green-600' :
                          rate >= 50 ? 'text-orange-600' : 'text-red-600'
                        }`}>
                          {rate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {comparison.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Veri bulunamadı. Lütfen filtreleri kontrol edin.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
