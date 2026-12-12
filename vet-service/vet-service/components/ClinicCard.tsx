// Карточка клиники в списках
import Link from 'next/link';
import type { Clinic } from '@prisma/client';
import { MapPinIcon, PhoneIcon } from './Icons';

export default function ClinicCard({ clinic }: { clinic: Clinic }) {
  return (
    <Link
      href={`/clinics/${clinic.id}`}
      className="card block transition hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">{clinic.name}</h3>
        <span className="badge shrink-0">{clinic.city}</span>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
        <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />
        {clinic.address}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
        <PhoneIcon className="h-4 w-4 shrink-0 text-slate-400" />
        {clinic.phone}
      </p>
      {clinic.workingHours && (
        <p className="mt-2 text-xs text-slate-400">{clinic.workingHours}</p>
      )}
    </Link>
  );
}
