// Карточка клиники: адрес, телефон, сайт и режим работы
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { MapPinIcon, PhoneIcon, GlobeIcon, ClockIcon } from '@/components/Icons';

export default async function ClinicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clinicId = Number(id);
  if (!Number.isInteger(clinicId)) notFound();

  const clinic = await prisma.clinic.findUnique({ where: { id: clinicId } });
  if (!clinic) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/clinics" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Вернуться в каталог
      </Link>

      <div className="card mt-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900">{clinic.name}</h1>
          <span className="badge">{clinic.city}</span>
        </div>

        {clinic.description && (
          <p className="mt-3 leading-7 text-slate-600">{clinic.description}</p>
        )}

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-start gap-2.5">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <dt className="font-medium text-slate-900">Адрес</dt>
              <dd className="text-slate-600">
                г. {clinic.city}, {clinic.address}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <dt className="font-medium text-slate-900">Телефон</dt>
              <dd className="text-slate-600">
                <a href={`tel:${clinic.phone.replace(/[^\d+]/g, '')}`} className="hover:text-emerald-700">
                  {clinic.phone}
                </a>
              </dd>
            </div>
          </div>
          {clinic.website && (
            <div className="flex items-start gap-2.5">
              <GlobeIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <dt className="font-medium text-slate-900">Сайт</dt>
                <dd className="text-slate-600">
                  <a
                    href={`https://${clinic.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 hover:underline"
                  >
                    {clinic.website}
                  </a>
                </dd>
              </div>
            </div>
          )}
          {clinic.workingHours && (
            <div className="flex items-start gap-2.5">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <dt className="font-medium text-slate-900">Режим работы</dt>
                <dd className="text-slate-600">{clinic.workingHours}</dd>
              </div>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
