import { ImageResponse } from 'next/og';

export const alt = 'Morgonrost – nyrostat kaffe online';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Delningsbilden som visas när länken delas i t.ex. Slack eller LinkedIn. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#2a1d15',
          color: '#faf6f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: '#a94a22' }} />
          <div style={{ fontSize: 48, fontWeight: 700 }}>Morgonrost</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05 }}>Nyrostat kaffe,</div>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, color: '#e8a97f' }}>direkt från rosteriet.</div>
        </div>
        <div style={{ fontSize: 30, color: '#d9cbbd' }}>Rostat varje vecka · Fri frakt över 499 kr</div>
      </div>
    ),
    size
  );
}
