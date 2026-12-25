import { useEffect, useState } from 'react';

// Local replacement for reactstrap's `Carousel` / `UncontrolledCarousel`, which
// call `findDOMNode()` as soon as a slide changes. React 19 no longer has that
// function, so the page crashed. Same Bootstrap markup and classes.
//
// `items`: [{ key, src, altText, header, caption }]. Pass `renderItem(item)` to
// draw the inside of a slide yourself.

const defaultItem = ({ src, altText, header, caption }) => (
  <>
    {src && <img src={src} alt={altText} className="d-block w-100" />}
    {(header || caption) && (
      <div className="carousel-caption d-none d-md-block">
        {header && <h3>{header}</h3>}
        {caption && <p>{caption}</p>}
      </div>
    )}
  </>
);

export default function SimpleCarousel({
  items,
  interval = 5000,
  label = 'Slides',
  renderItem = defaultItem,
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  // `active` is a dependency so that every change of slide restarts the timer.
  useEffect(() => {
    if (!interval || paused || count < 2) return undefined;
    const timer = setTimeout(() => setActive((active + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [active, count, interval, paused]);

  return (
    <section
      className="carousel carousel-fade slide"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="carousel-indicators">
        {items.map((item, i) => (
          <button
            key={item.key}
            type="button"
            data-bs-target=""
            className={i === active ? 'active' : ''}
            aria-current={i === active}
            aria-label={item.altText}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
      <div className="carousel-inner">
        {items.map((item, i) => (
          <div
            key={item.key}
            className={`carousel-item d-block ${i === active ? 'active' : ''}`}
            aria-hidden={i !== active}
          >
            {renderItem(item)}
          </div>
        ))}
      </div>
      <button
        type="button"
        className="carousel-control-prev"
        onClick={() => setActive((active + count - 1) % count)}
      >
        <span className="carousel-control-prev-icon" aria-hidden="true" />
        <span className="visually-hidden">Previous</span>
      </button>
      <button
        type="button"
        className="carousel-control-next"
        onClick={() => setActive((active + 1) % count)}
      >
        <span className="carousel-control-next-icon" aria-hidden="true" />
        <span className="visually-hidden">Next</span>
      </button>
    </section>
  );
}
