import { Glossary, ProgressSummary, SavedAndNotes, Tracks } from '@/components/StudyDesk';
import { architects, buildings, tracks, imageFor } from '@/lib/data';
import { glossary, reading } from '@/data/extras';

export const metadata = { title: 'Study desk' };

export default function Study() {
  const names = Object.fromEntries([...buildings.map((b) => [`b:${b.id}`, b.name]), ...architects.map((a) => [`a:${a.id}`, a.name])]);
  return (
    <div className="wrap page">
      <p className="eyebrow">Study</p>
      <h1>Your study desk</h1>
      <p className="lede">Follow a track, mark what you have studied, keep notes, and look things up.</p>

      <ProgressSummary totalBuildings={buildings.length} totalArchitects={architects.length} />

      <section className="section">
        <h2>Study tracks</h2>
        <p className="muted">Ordered reading lists through the building analyses. Open one to see the sequence.</p>
        <Tracks tracks={tracks} names={names} thumbs={Object.fromEntries(buildings.map((b) => [b.id, imageFor(b)?.thumb || null]))} />
      </section>

      <section className="section">
        <h2>Saved and notes</h2>
        <SavedAndNotes names={names} />
      </section>

      <section className="section">
        <h2>How to analyse a building</h2>
        <ol className="method">
          <li><strong>Context.</strong> Who commissioned it, when, for what, and on what kind of site?</li>
          <li><strong>Idea.</strong> State the concept in one sentence. If you can draw it as a small diagram, better.</li>
          <li><strong>Plan and section.</strong> How is it organised? Where do you enter, and what is the route? Where does light come from?</li>
          <li><strong>Structure.</strong> What holds it up, and is that shown or hidden?</li>
          <li><strong>Material and detail.</strong> What is it made of, and how do the pieces meet?</li>
          <li><strong>Experience.</strong> What would it feel like to walk through: scale, sound, temperature, light?</li>
          <li><strong>Judgement.</strong> What worked, what failed, who benefited, and what did it change?</li>
        </ol>
      </section>

      <section className="section">
        <h2>Reading list</h2>
        <table className="works reading">
          <tbody>
            {reading.map((r) => (
              <tr key={r.title}>
                <td className="num">{r.year}</td>
                <td><strong>{r.title}</strong><br /><span className="muted small">{r.author} · {r.level}</span></td>
                <td>{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2>Glossary</h2>
        <Glossary terms={glossary} />
      </section>
    </div>
  );
}
