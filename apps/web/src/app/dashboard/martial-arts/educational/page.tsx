import { EducationalModules } from '@/components/educational/EducationalModules';

export default function EducationalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Módulos Educacionais</h1>
        <p className="text-gray-600 mt-2">
          Estude a teoria e fundamentos da sua arte marcial
        </p>
      </div>
      
      <EducationalModules />
    </div>
  );
}