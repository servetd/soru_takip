import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const EXAM_TYPES = {
  deneme: { label: 'Deneme', color: 'bg-blue-500' },
  online: { label: 'Online Deneme', color: 'bg-green-500' },
  gorev: { label: 'Görev', color: 'bg-orange-500' },
  kitap: { label: 'Kitap Görevleri', color: 'bg-purple-500' },
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('tr-TR');
};

export const calculateTotal = (dogru, yanlis, bos) => {
  return (dogru || 0) + (yanlis || 0) + (bos || 0);
};

export const calculateSuccessRate = (dogru, yanlis, bos) => {
  const total = calculateTotal(dogru, yanlis, bos);
  if (total === 0) return 0;
  return ((dogru / total) * 100).toFixed(1);
};
