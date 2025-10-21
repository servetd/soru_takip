import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { studentsApi } from '@/lib/api';
import { UserPlus, Edit2, Trash2, X, Check } from 'lucide-react';

const SINIFLAR = ['9-A', '9-B', '9-C', '10-A', '10-B', '10-C', '11-A', '11-B', '11-C', '12-A', '12-B', '12-C'];

export function Students() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    ad: '',
    soyad: '',
    sinif: '',
    numara: '',
  });
  const [filterSinif, setFilterSinif] = useState('');

  // Fetch students
  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students', filterSinif],
    queryFn: async () => {
      const params = filterSinif ? { sinif: filterSinif } : {};
      const response = await studentsApi.getAll(params);
      return response.data;
    },
  });

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: (data) => studentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['students']);
      handleCloseForm();
      alert('Öğrenci başarıyla eklendi!');
    },
    onError: (error) => {
      alert('Hata: ' + (error.response?.data?.error || 'Öğrenci eklenemedi'));
    },
  });

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }) => studentsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['students']);
      handleCloseForm();
      alert('Öğrenci başarıyla güncellendi!');
    },
    onError: (error) => {
      alert('Hata: ' + (error.response?.data?.error || 'Öğrenci güncellenemedi'));
    },
  });

  // Delete student mutation
  const deleteStudentMutation = useMutation({
    mutationFn: (id) => studentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['students']);
      alert('Öğrenci başarıyla silindi!');
    },
    onError: (error) => {
      alert('Hata: ' + (error.response?.data?.error || 'Öğrenci silinemedi'));
    },
  });

  const handleOpenForm = (student = null) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        ad: student.ad,
        soyad: student.soyad,
        sinif: student.sinif,
        numara: student.numara || '',
      });
    } else {
      setEditingStudent(null);
      setFormData({ ad: '', soyad: '', sinif: '', numara: '' });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStudent(null);
    setFormData({ ad: '', soyad: '', sinif: '', numara: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingStudent) {
      updateStudentMutation.mutate({ id: editingStudent.id, data: formData });
    } else {
      createStudentMutation.mutate(formData);
    }
  };

  const handleDelete = (student) => {
    if (window.confirm(`${student.ad} ${student.soyad} isimli öğrenciyi silmek istediğinize emin misiniz?`)) {
      deleteStudentMutation.mutate(student.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Öğrenci Yönetimi</h1>
          <p className="text-gray-600 mt-1">Öğrencileri ekleyin, düzenleyin ve yönetin</p>
        </div>
        <Button onClick={() => handleOpenForm()}>
          <UserPlus className="w-4 h-4 mr-2" />
          Yeni Öğrenci
        </Button>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editingStudent ? 'Öğrenci Düzenle' : 'Yeni Öğrenci Ekle'}</CardTitle>
              <button
                onClick={handleCloseForm}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ad *
                  </label>
                  <Input
                    value={formData.ad}
                    onChange={(e) => setFormData({ ...formData, ad: e.target.value })}
                    required
                    placeholder="Öğrenci adı"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Soyad *
                  </label>
                  <Input
                    value={formData.soyad}
                    onChange={(e) => setFormData({ ...formData, soyad: e.target.value })}
                    required
                    placeholder="Öğrenci soyadı"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sınıf *
                  </label>
                  <Select
                    value={formData.sinif}
                    onChange={(e) => setFormData({ ...formData, sinif: e.target.value })}
                    required
                  >
                    <option value="">Sınıf Seçin</option>
                    {SINIFLAR.map((sinif) => (
                      <option key={sinif} value={sinif}>
                        {sinif}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Numara
                  </label>
                  <Input
                    value={formData.numara}
                    onChange={(e) => setFormData({ ...formData, numara: e.target.value })}
                    placeholder="Öğrenci numarası (opsiyonel)"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">
                    <Check className="w-4 h-4 mr-2" />
                    {editingStudent ? 'Güncelle' : 'Ekle'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCloseForm}>
                    İptal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Sınıf Filtresi:</label>
            <Select
              value={filterSinif}
              onChange={(e) => setFilterSinif(e.target.value)}
              className="w-48"
            >
              <option value="">Tüm Sınıflar</option>
              {SINIFLAR.map((sinif) => (
                <option key={sinif} value={sinif}>
                  {sinif}
                </option>
              ))}
            </Select>
            <span className="text-sm text-gray-600">
              Toplam {students.length} öğrenci
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Öğrenci Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
          ) : students.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Henüz öğrenci eklenmemiş. Başlamak için "Yeni Öğrenci" butonuna tıklayın.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Ad</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Soyad</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-900">Sınıf</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-900">Numara</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-900">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{student.ad}</td>
                      <td className="py-3 px-4 font-medium text-gray-900">{student.soyad}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {student.sinif}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-gray-600">
                        {student.numara || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenForm(student)}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(student)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
