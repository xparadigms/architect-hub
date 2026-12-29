'use client';
import { useEffect, useRef, useState } from 'react';

const PAD = [
  ['turnL', '«', 'Turn left'], ['fwd', '↑', 'Walk forward'], ['turnR', '»', 'Turn right'],
  ['left', '←', 'Step left'], ['back', '↓', 'Walk back'], ['right', '→', 'Step right'],
];

// Interactive 3D study model. The 3D engine and the model are downloaded only when this scrolls into view.
export default function ModelViewer({ id, name, about }) {
  const frame = useRef(null);
  const host = useRef(null);
  const viewer = useRef(null);
  const [status, setStatus] = useState('idle');
  const [state, setState] = useState({ mode: 'orbit', view: 0 });
  const [info, setInfo] = useState({ views: [], toggles: [] });
  const [full, setFull] = useState(false);

  useEffect(() => {
    let disposed = false;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      if (viewer.current) return viewer.current.setActive(e.isIntersecting);
      if (!e.isIntersecting || started) return;
      started = true;
      setStatus('loading');
      import('@/models/engine')
        .then(({ createViewer }) => createViewer(host.current, id, (s) => !disposed && setState(s)))
        .then((v) => {
          if (disposed) return v.dispose();
          viewer.current = v;
          setInfo({ views: v.views, toggles: v.toggles });
          const wanted = Number(new URLSearchParams(window.location.search).get('view'));
          if (wanted && v.views[wanted]) v.goTo(wanted);
          setStatus('ready');
        })
        .catch((err) => {
          console.error(err);
          if (!disposed) setStatus('error');
        });
    }, { rootMargin: '300px' });
    io.observe(frame.current);
    const onFull = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener('fullscreenchange', onFull);
    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener('fullscreenchange', onFull);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [id]);

  const v = viewer.current;
  const current = info.views[state.view];
  const hold = (action) => ({
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); v?.press(action, true); },
    onPointerUp: () => v?.press(action, false),
    onPointerCancel: () => v?.press(action, false),
    onLostPointerCapture: () => v?.press(action, false),
  });
  const toggle = (i) => {
    const on = !info.toggles[i].on;
    v?.setToggle(i, on);
    setInfo((s) => ({ ...s, toggles: s.toggles.map((t, j) => (j === i ? { ...t, on } : t)) }));
  };

  return (
    <section className="model" id="model" aria-label={`3D model of ${name}`}>
      <div className="section-head">
        <h2>Walk through the model</h2>
        <span className="muted small">Schematic study model, not a survey</span>
      </div>
      <p className="muted model-about">{about}</p>
      <div className="model-frame" ref={frame}>
        <div className="model-canvas" ref={host} tabIndex={0} role="application" aria-label={`Interactive 3D model of ${name}. In walk mode use W A S D or the arrow keys to move.`} />
        {status !== 'ready' && (
          <p className="model-status" role="status">
            {status === 'error' ? 'This browser could not start 3D graphics (WebGL). The photographs and analysis are unaffected.' : 'Loading 3D model…'}
          </p>
        )}
        {status === 'ready' && (
          <>
            <div className="model-modes" role="group" aria-label="Navigation mode">
              <button type="button" className={state.mode === 'orbit' ? 'on' : ''} aria-pressed={state.mode === 'orbit'} onClick={() => v.setMode('orbit')}>Orbit</button>
              <button type="button" className={state.mode === 'walk' ? 'on' : ''} aria-pressed={state.mode === 'walk'} onClick={() => v.setMode('walk')}>Walk</button>
            </div>
            <button type="button" className="model-full" onClick={() => (full ? document.exitFullscreen() : frame.current.requestFullscreen?.())}>
              {full ? 'Exit full screen' : 'Full screen'}
            </button>
            {state.mode === 'walk' && (
              <div className="model-pad" role="group" aria-label="Movement">
                {PAD.map(([action, glyph, label]) => (
                  <button key={action} type="button" aria-label={label} title={label} {...hold(action)}>{glyph}</button>
                ))}
              </div>
            )}
            <p className="model-hint">
              {state.mode === 'walk'
                ? 'Drag to look around · W A S D or arrow keys to move · Shift to go faster'
                : 'Drag to rotate · scroll or pinch to zoom · right-drag to pan'}
            </p>
          </>
        )}
      </div>
      {status === 'ready' && (
        <div className="model-panel">
          <div className="chips" role="group" aria-label="Viewpoints">
            <span className="chips-label">Go to</span>
            {info.views.map((view, i) => (
              <button key={view.name} type="button" className={state.view === i ? 'chip on' : 'chip'} aria-pressed={state.view === i} onClick={() => v.goTo(i)}>
                {view.name}
                <span className="chip-mode">{view.mode === 'walk' ? 'walk' : 'orbit'}</span>
              </button>
            ))}
          </div>
          {current && <p className="model-note" aria-live="polite"><strong>{current.name}.</strong> {current.note}</p>}
          {info.toggles.map((t, i) => (
            <label key={t.label} className="model-toggle">
              <input type="checkbox" checked={t.on} onChange={() => toggle(i)} /> {t.label}
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
