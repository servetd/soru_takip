import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, FileText, Target, BookOpen, Globe, ClipboardList, Book } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/StatCard';
import { FilterBar } from '@/components/FilterBar';
import { analyticsApi, studentsApi } from '@/lib/api';
import { EXAM_TYPES } from '@/lib/utils';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export function Dashboard() {
  const [filters, setFilters] = useState({
    sinif: '',
    student_id: '',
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

  // Fetch overview stats
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics', 'overview', filters],
    queryFn: async () => {
      const response = await analyticsApi.getOverview(filters);
      return response.data;
    },
  });

  // Fetch subject performance
  const { data: subjectData = [], isLoading: subjectLoading } = useQuery({
    queryKey: ['analytics', 'subjects', filters],
    queryFn: async () => {
      const response = await analyticsApi.getBySubject(filters);
      return response.data;
    },
  });

  // Fetch trends
  const { data: trends = [], isLoading: trendsLoading } = useQuery({
    queryKey: ['analytics', 'trends', filters],
    queryFn: async () => {
      const response = await analyticsApi.getTrends({
        ...filters,
        interval: 'day',
      });
      return response.data;
    },
  });

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({
      sinif: '',
      student_id: '',
      start_date: '',
      end_date: '',
    });
  };

  // Prepare exam type distribution data
  const examTypeData = overview ? Object.entries(overview.byType || {}).map(([type, data]) => ({
    name: EXAM_TYPES[type]?.label || type,
    value: data.totalExams,
    dogru: data.totalDogru,
    yanlis: data.totalYanlis,
    bos: data.totalBos,
  })) : [];

  // Prepare subject performance data
  const subjectChartData = subjectData.map(item => ({
    name: item.ders,
    dogru: item.totalDogru,
    yanlis: item.totalYanlis,
    bos: item.totalBos,
  }));

  // Group trends by date for line chart
  const trendsByDate = trends.reduce((acc, item) => {
    if (!acc[item.date]) {
      acc[item.date] = { date: item.date, dogru: 0, yanlis: 0, bos: 0 };
    }
    acc[item.date].dogru += item.totalDogru;
    acc[item.date].yanlis += item.totalYanlis;
    acc[item.date].bos += item.totalBos;
    return acc;
  }, {});

  const trendsChartData = Object.values(trendsByDate).sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Öğrenci performans analizleri ve istatistikler</p>
      </div>

      {/* Filters */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        students={students}
        classes={classes}
        onReset={handleResetFilters}
      />

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Toplam Öğrenci"
          value={overview?.totalStudents || 0}
          icon={Users}
          subtitle="Sistemde kayıtlı"
        />
        <StatCard
          title="Toplam Sınav"
          value={overview?.totalExams || 0}
          icon={FileText}
          subtitle="Tüm sınav türleri"
        />
        <StatCard
          title="Doğru Cevaplar"
          value={overview ? Object.values(overview.byType).reduce((sum, t) => sum + t.totalDogru, 0) : 0}
          icon={Target}
          subtitle="Toplam doğru sayısı"
        />
        <StatCard
          title="Başarı Oranı"
          value={
            overview
              ? (() => {
                  const totalDogru = Object.values(overview.byType).reduce((sum, t) => sum + t.totalDogru, 0);
                  const totalAll = Object.values(overview.byType).reduce(
                    (sum, t) => sum + t.totalDogru + t.totalYanlis + t.totalBos,
                    0
                  );
                  return totalAll > 0 ? `${((totalDogru / totalAll) * 100).toFixed(1)}%` : '0%';
                })()
              : '0%'
          }
          icon={TrendingUp}
          subtitle="Genel başarı oranı"
        />
      </div>

      {/* Exam Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sınav Türü Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={examTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {examTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Exam Type Stats */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              {Object.entries(EXAM_TYPES).map(([key, config]) => {
                const Icon = key === 'deneme' ? BookOpen : key === 'online' ? Globe : key === 'gorev' ? ClipboardList : Book;
                return (
                  <div key={key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Icon className="w-8 h-8 text-primary" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{config.label}</p>
                      <p className="text-lg font-bold text-primary">
                        {overview?.byType[key]?.totalExams || 0}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Subject Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Ders Bazlı Performans</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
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
      </div>

      {/* Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Performans Trendi</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendsChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => new Date(value).toLocaleDateString('tr-TR')}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(value) => new Date(value).toLocaleDateString('tr-TR')}
              />
              <Legend />
              <Line type="monotone" dataKey="dogru" stroke="#10b981" name="Doğru" strokeWidth={2} />
              <Line type="monotone" dataKey="yanlis" stroke="#ef4444" name="Yanlış" strokeWidth={2} />
              <Line type="monotone" dataKey="bos" stroke="#94a3b8" name="Boş" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Subject Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ders Detayları</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Ders</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Toplam Sınav</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Doğru</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Yanlış</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Boş</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Başarı Oranı</th>
                </tr>
              </thead>
              <tbody>
                {subjectData.map((subject, index) => {
                  const total = subject.totalDogru + subject.totalYanlis + subject.totalBos;
                  const successRate = total > 0 ? ((subject.totalDogru / total) * 100).toFixed(1) : 0;

                  return (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{subject.ders}</td>
                      <td className="py-3 px-4 text-center text-gray-600">{subject.totalExams}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {subject.totalDogru}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {subject.totalYanlis}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {subject.totalBos}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-semibold ${
                          successRate >= 70 ? 'text-green-600' :
                          successRate >= 50 ? 'text-orange-600' : 'text-red-600'
                        }`}>
                          {successRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {subjectData.length === 0 && (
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
