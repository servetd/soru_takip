import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export function StatCard({ title, value, subtitle, icon: Icon, trend, className }) {
  return (
    <Card className={cn('', className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        {Icon && (
          <Icon className="w-5 h-5 text-gray-400" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-1">
            {subtitle}
          </p>
        )}
        {trend && (
          <div className={cn(
            'text-xs mt-2 flex items-center',
            trend > 0 ? 'text-green-600' : 'text-red-600'
          )}>
            <span>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>
            <span className="text-gray-500 ml-1">önceki döneme göre</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
