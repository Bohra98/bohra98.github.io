import type { CSSProperties } from 'react'
import { allTechs } from '../../data/ecosystem'
import { CORE_RADIUS, NODE_RADIUS, SVG_VIEW, restingLayout } from '../../lib/ecosystemLayout'
import { setFocus } from '../../lib/ecosystemFocus'
import { markColours, techMark } from '../../lib/techIcons'

/**
 * The ecosystem as a line drawing: the same composition as the WebGL scene,
 * projected flat. Shown on phones, without WebGL, and while the stage loads.
 * Marks keep their brand colours (adjusted per theme); tapping one shows its note.
 */
// The resting composition never changes, so it is computed once per page load.
const { nodes, rings, links } = restingLayout()
const byId = new Map(nodes.map((n) => [n.id, n]))
const sorted = [...nodes].sort((a, b) => a.z - b.z)
const iconSize = NODE_RADIUS * 1.1

export function EcosystemDrawing() {

  return (
    <svg
      viewBox={`${-SVG_VIEW.w / 2} ${-SVG_VIEW.h / 2} ${SVG_VIEW.w} ${SVG_VIEW.h}`}
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <g fill="none" strokeWidth={0.012} className="stroke-ink/30">
        {rings.map((r) => (
          <polyline key={r.group} points={r.points.map(([x, y]) => `${x.toFixed(3)},${(-y).toFixed(3)}`).join(' ')} />
        ))}
      </g>

      <g fill="none" strokeWidth={0.01} strokeDasharray="0.04 0.03" className="stroke-accent/60">
        {links.map(([a, b]) => {
          const p = byId.get(a)!
          const q = byId.get(b)!
          const cx = (p.x + q.x) * 0.3
          const cy = (p.y + q.y) * 0.3
          return <path key={`${a}-${b}`} d={`M${p.x} ${-p.y} Q${cx} ${-cy} ${q.x} ${-q.y}`} />
        })}
      </g>

      {/* The core: shell, lattice and nucleus. */}
      <g className="stroke-accent" fill="none" strokeWidth={0.014}>
        <circle r={CORE_RADIUS * 0.93} className="fill-bg/70" />
        <ellipse rx={CORE_RADIUS * 1.22} ry={CORE_RADIUS * 0.38} transform="rotate(-14)" className="stroke-ink/40" />
        <ellipse rx={CORE_RADIUS * 0.42} ry={CORE_RADIUS * 1.3} transform="rotate(20)" className="stroke-ink/40" />
        <polygon
          points={[0, 1, 2, 3, 4, 5].map((i) => `${Math.cos((i / 6) * Math.PI * 2 + 0.5) * CORE_RADIUS * 0.6},${Math.sin((i / 6) * Math.PI * 2 + 0.5) * CORE_RADIUS * 0.6}`).join(' ')}
          strokeDasharray="0.03 0.025"
        />
        <polygon
          points={[0, 1, 2, 3, 4, 5].map((i) => `${Math.cos((i / 6) * Math.PI * 2) * CORE_RADIUS * 0.3},${Math.sin((i / 6) * Math.PI * 2) * CORE_RADIUS * 0.3}`).join(' ')}
          className="fill-accent/25"
        />
      </g>

      {sorted.map((n) => {
        const mark = techMark(allTechs.find((t) => t.id === n.id)!.icon)
        return (
          <g
            key={n.id}
            transform={`translate(${n.x} ${-n.y})`}
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              setFocus(n.id, 'touch')
            }}
          >
            <circle r={NODE_RADIUS} className="fill-elev stroke-accent/70" strokeWidth={0.016} />
            <circle r={NODE_RADIUS * 0.86} fill="none" className="stroke-accent/60" strokeWidth={0.008} />
            {mark.kind === 'path' ? (
              <path
                d={mark.path}
                transform={`translate(${-iconSize / 2} ${-iconSize / 2}) scale(${iconSize / 24})`}
                className="eco-mark"
                style={{ '--mark-light': markColours(mark.hex).light, '--mark-dark': markColours(mark.hex).dark } as CSSProperties}
              />
            ) : (
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={mark.text === 'OpenAI' ? 0.11 : 0.15}
                fontWeight={700}
                className="fill-ink"
              >
                {mark.text}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
