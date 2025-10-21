import React from 'react';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Filter, X } from 'lucide-react';

export function FilterBar({
  filters,
  onFilterChange,
  students = [],
  classes = [],
  onReset
}) {
  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const datePresets = [
    { label: 'Bugün', days: 0 },
    { label: 'Son 7 Gün', days: 7 },
    { label: 'Son 30 Gün', days: 30 },
    { label: 'Son 90 Gün', days: 90 },
  ];

  const handlePreset = (days) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    onFilterChange({
      ...filters,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
    });
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Filtreler</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <X className="w-4 h-4 mr-1" />
          Temizle
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sınıf Seçimi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sınıf
          </label>
          <Select
            value={filters.sinif || ''}
            onChange={(e) => handleChange('sinif', e.target.value)}
          >
            <option value="">Tüm Sınıflar</option>
            {classes.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </Select>
        </div>

        {/* Öğrenci Seçimi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Öğrenci
          </label>
          <Select
            value={filters.student_id || ''}
            onChange={(e) => handleChange('student_id', e.target.value)}
          >
            <option value="">Tüm Öğrenciler</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.ad} {student.soyad} ({student.sinif})
              </option>
            ))}
          </Select>
        </div>

        {/* Başlangıç Tarihi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Başlangıç Tarihi
          </label>
          <Input
            type="date"
            value={filters.start_date || ''}
            onChange={(e) => handleChange('start_date', e.target.value)}
          />
        </div>

        {/* Bitiş Tarihi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bitiş Tarihi
          </label>
          <Input
            type="date"
            value={filters.end_date || ''}
            onChange={(e) => handleChange('end_date', e.target.value)}
          />
        </div>
      </div>

      {/* Tarih Presetleri */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-gray-600 flex items-center">Hızlı Seçim:</span>
        {datePresets.map((preset) => (
          <Button
            key={preset.label}
            variant="outline"
            size="sm"
            onClick={() => handlePreset(preset.days)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
