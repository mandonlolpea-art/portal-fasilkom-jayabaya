// Komponen Peta Kampus Pulomas Universitas Jayabaya (Google Maps Embed gratis tanpa API Key)
import { Compass, Navigation } from 'lucide-react';

const CAMPUS_NAME = 'Kampus Universitas Jayabaya — Pulomas';
const CAMPUS_ADDRESS =
  'Jl. Pulomas Selatan Kav. 23, Kayu Putih, Pulo Gadung, Jakarta Timur 13210';
const CAMPUS_MAPS_LINK =
  'https://www.google.com/maps/search/?api=1&query=Universitas+Jayabaya+Jl.+Pulomas+Selatan+Kav.+23+Jakarta+Timur';
const CAMPUS_EMBED_URL =
  'https://maps.google.com/maps?q=Universitas+Jayabaya+Jl.+Pulomas+Selatan+Kav.+23+Jakarta+Timur&t=&z=16&ie=UTF8&iwloc=&output=embed';

export function CampusLocationMap() {
  return (
    <div data-testid="campus-location-map" className="space-y-4">
      <div className="relative h-[340px] sm:h-[380px] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs">
        <iframe
          title="Peta Lokasi Kampus Pulomas Universitas Jayabaya"
          src={CAMPUS_EMBED_URL}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[var(--color-soft)]/55 border border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-slate-900">{CAMPUS_NAME}</p>
            <p className="text-slate-600 leading-relaxed">{CAMPUS_ADDRESS}</p>
          </div>
        </div>

        <a
          href={CAMPUS_MAPS_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-lift inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-[var(--color-primary-dark)] bg-[var(--color-accent)] hover:bg-[#ffc43d] hover:shadow-md rounded-full whitespace-nowrap shrink-0"
        >
          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Petunjuk Arah Google Maps</span>
        </a>
      </div>
    </div>
  );
}
