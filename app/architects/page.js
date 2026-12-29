import { Suspense } from 'react';
import { ArchitectsExplorer } from '@/components/Explorers';
import { architects, architectCard } from '@/lib/data';

export const metadata = { title: 'Architects and studios' };

export default function Architects() {
  return (
    <div className="wrap page">
      <p className="eyebrow">Architects & studios</p>
      <h1>{architects.length} architects and studios to know</h1>
      <p className="lede">
        From Gaudí and Wright to Tadao Ando, Heatherwick Studio and Francis Kéré. Each profile gives the background, the core ideas, key works and a prompt for what to study.
      </p>
      <Suspense fallback={null}>
        <ArchitectsExplorer items={architects.map(architectCard)} />
      </Suspense>
    </div>
  );
}
