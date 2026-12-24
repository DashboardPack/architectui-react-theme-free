// How many children each animation of loaders.css is made for (its demo/demo.html)
const childCounts = {
  'ball-pulse': 3,
  'ball-grid-pulse': 9,
  'ball-clip-rotate': 1,
  'ball-clip-rotate-pulse': 2,
  'square-spin': 1,
  'ball-clip-rotate-multiple': 2,
  'ball-pulse-rise': 5,
  'ball-rotate': 1,
  'cube-transition': 2,
  'ball-zig-zag': 2,
  'ball-zig-zag-deflect': 2,
  'ball-triangle-path': 3,
  'ball-scale': 1,
  'line-scale': 5,
  'line-scale-party': 4,
  'ball-scale-multiple': 3,
  'ball-pulse-sync': 3,
  'ball-beat': 3,
  'line-scale-pulse-out': 5,
  'line-scale-pulse-out-rapid': 5,
  'ball-scale-ripple': 1,
  'ball-scale-ripple-multiple': 3,
  'ball-spin-fade-loader': 8,
  'line-spin-fade-loader': 8,
  'triangle-skew-spin': 1,
  pacman: 5,
  'ball-grid-beat': 9,
  'semi-circle-spin': 1,
};

/**
 * CSS-only drop-in replacement for `react-loaders`. The heavy lifting (the
 * animations themselves) is done by the `loaders.css` package that's already
 * imported at the entry point — this component just emits the DOM shape
 * those keyframes expect (`.loader-inner.<type>` with a fixed number of children).
 *
 * Accepts the same props the original did so consumer sites don't have to
 * change markup:
 *
 *   type     — loaders.css animation class name (e.g. "ball-pulse")
 *   active   — when false, renders nothing
 *   color    — inline background color applied to each pulse child
 *   innerClassName — pass-through for custom styling
 */
function Loader({
  type = 'ball-pulse',
  active = true,
  color,
  innerClassName,
  children: _ignored,
  ...rest
}) {
  if (!active) return null;

  const dotStyle = color ? { backgroundColor: color } : undefined;

  return (
    <div className="loader" role="status" aria-live="polite" {...rest}>
      <span className="visually-hidden">Loading…</span>
      <div className={`loader-inner ${type}${innerClassName ? ` ${innerClassName}` : ''}`}>
        {Array.from({ length: childCounts[type] ?? 1 }, (_, i) => (
          <div key={i} style={dotStyle} />
        ))}
      </div>
    </div>
  );
}

/**
 * Animation names exposed by `loaders.css`. Used by demos that render a
 * dropdown of every available loader; matches the shape `react-loaders`
 * exported so `Object.keys(Types).map(...)` keeps working unchanged.
 */
export const Types = Object.fromEntries(Object.keys(childCounts).map((name) => [name, name]));

export { Loader };
export default Loader;
