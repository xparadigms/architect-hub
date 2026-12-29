import { BuildingsExplorer } from '@/components/Explorers';
import { buildings, buildingCard } from '@/lib/data';

export const metadata = { title: 'Architecture: building analyses' };

export default function Buildings() {
  const items = [...buildings].sort((a, b) => Number(!!b.deep) - Number(!!a.deep)).map(buildingCard);
  return (
    <div className="wrap page">
      <p className="eyebrow">Architecture</p>
      <h1>Building analyses</h1>
      <p className="lede">
        {buildings.length} landmark works from the Pantheon to Azabudai Hills. Each analysis covers the idea, how it stands up, what it is made of, how it has been judged, and what to take from it.
      </p>
      <BuildingsExplorer items={items} />
    </div>
  );
}
