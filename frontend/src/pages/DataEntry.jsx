import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { studentsApi, examsApi } from '@/lib/api';
import { EXAM_TYPES } from '@/lib/utils';
import { Save, Plus, Trash2 } from 'lucide-react';

const DERSLER = ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Türkçe', 'Tarih', 'Coğrafya', 'İngilizce'];

export function DataEntry() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    student_id: '',
    exam_type: 'deneme',
    tarih: new Date().toISOString().split('T')[0],
    ders: '',
    konu: '',
    alt_konu: '',
    dogru: 0,
    yanlis: 0,
    bos: 0,
  });

  // Fetch students
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const response = await studentsApi.getAll();
      return response.data;
    },
  });

  // Create exam mutation
  const createExamMutation = useMutation({
    mutationFn: async (data) => {
      const { exam_type, ...examData } = data;
      return await examsApi.create(exam_type, examData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['analytics']);
      alert('Sınav kaydı başarıyla eklendi!');
      // Reset form
      setFormData({
        student_id: formData.student_id,
        exam_type: formData.exam_type,
        tarih: new Date().toISOString().split('T')[0],
        ders: '',
        konu: '',
        alt_konu: '',
        dogru: 0,
        yanlis: 0,
        bos: 0,
      });
    },
    onError: (error) => {
      alert('Hata: ' + (error.response?.data?.error || 'Sınav kaydı eklenemedi'));
    },
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.student_id) {
      alert('Lütfen bir öğrenci seçin');
      return;
    }

    if (!formData.ders) {
      alert('Lütfen bir ders seçin');
      return;
    }

    createExamMutation.mutate({
      ...formData,
      dogru: parseInt(formData.dogru) || 0,
      yanlis: parseInt(formData.yanlis) || 0,
      bos: parseInt(formData.bos) || 0,
    });
  };

  const handleReset = () => {
    setFormData({
      student_id: '',
      exam_type: 'deneme',
      tarih: new Date().toISOString().split('T')[0],
      ders: '',
      konu: '',
      alt_konu: '',
      dogru: 0,
      yanlis: 0,
      bos: 0,
    });
  };

  const totalQuestions = parseInt(formData.dogru || 0) + parseInt(formData.yanlis || 0) + parseInt(formData.bos || 0);
  const successRate = totalQuestions > 0 ? ((parseInt(formData.dogru || 0) / totalQuestions) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Veri Girişi</h1>
        <p className="text-gray-600 mt-1">Sınav sonuçlarını sisteme kaydedin</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Sınav Bilgileri</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Öğrenci ve Sınav Türü */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Öğrenci *
                    </label>
                    <Select
                      value={formData.student_id}
                      onChange={(e) => handleChange('student_id', e.target.value)}
                      required
                    >
                      <option value="">Öğrenci Seçin</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.ad} {student.soyad} ({student.sinif})
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sınav Türü *
                    </label>
                    <Select
                      value={formData.exam_type}
                      onChange={(e) => handleChange('exam_type', e.target.value)}
                      required
                    >
                      {Object.entries(EXAM_TYPES).map(([key, config]) => (
                        <option key={key} value={key}>
                          {config.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                {/* Tarih */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tarih *
                  </label>
                  <Input
                    type="date"
                    value={formData.tarih}
                    onChange={(e) => handleChange('tarih', e.target.value)}
                    required
                  />
                </div>

                {/* Ders Bilgileri */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ders *
                    </label>
                    <Select
                      value={formData.ders}
                      onChange={(e) => handleChange('ders', e.target.value)}
                      required
                    >
                      <option value="">Ders Seçin</option>
                      {DERSLER.map((ders) => (
                        <option key={ders} value={ders}>
                          {ders}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Konu
                    </label>
                    <Input
                      type="text"
                      value={formData.konu}
                      onChange={(e) => handleChange('konu', e.target.value)}
                      placeholder="Ör: Cebir"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alt Konu
                    </label>
                    <Input
                      type="text"
                      value={formData.alt_konu}
                      onChange={(e) => handleChange('alt_konu', e.target.value)}
                      placeholder="Ör: Denklemler"
                    />
                  </div>
                </div>

                {/* Soru Sayıları */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Soru Dağılımı</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-green-700 mb-2">
                        Doğru
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={formData.dogru}
                        onChange={(e) => handleChange('dogru', e.target.value)}
                        className="border-green-300 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-red-700 mb-2">
                        Yanlış
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={formData.yanlis}
                        onChange={(e) => handleChange('yanlis', e.target.value)}
                        className="border-red-300 focus:border-red-500 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Boş
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={formData.bos}
                        onChange={(e) => handleChange('bos', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <Button type="submit" className="flex-1" disabled={createExamMutation.isPending}>
                    <Save className="w-4 h-4 mr-2" />
                    {createExamMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleReset}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Temizle
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Özet</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Toplam Soru:</span>
                <span className="font-bold text-lg">{totalQuestions}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-green-600">Doğru:</span>
                <span className="font-bold text-lg text-green-600">{formData.dogru || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-red-600">Yanlış:</span>
                <span className="font-bold text-lg text-red-600">{formData.yanlis || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-600">Boş:</span>
                <span className="font-bold text-lg text-gray-600">{formData.bos || 0}</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-primary/10 rounded-lg px-3">
                <span className="font-semibold text-primary">Başarı Oranı:</span>
                <span className="font-bold text-xl text-primary">{successRate}%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bilgi</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Tüm zorunlu alanları doldurun</li>
                <li>• Doğru, yanlış ve boş sayılarını girin</li>
                <li>• Toplam soru sayısı otomatik hesaplanır</li>
                <li>• Kayıtlar anında dashboard'a yansır</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
