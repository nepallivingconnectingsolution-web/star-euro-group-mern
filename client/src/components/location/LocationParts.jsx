import { isVideoUrl } from '../../utils/media';

/* paragraphs are separated by an empty line; a single line break stays a line break */
export function TextBlock({ text }) {
  const paragraphs = String(text || '').split(/\n{2,}|\r\n\r\n/).map((p) => p.trim()).filter(Boolean);
  return paragraphs.map((paragraph, i) => (
    <p key={i}>
      {paragraph.split(/\r?\n/).map((line, j, all) => (
        <span key={j}>{line}{j < all.length - 1 && <br />}</span>
      ))}
    </p>
  ));
}

/* a section of the location page; it is left out when it has nothing to show */
export function LocSection({ title, show, children }) {
  if (!show) return null;
  return (
    <section className="loc-detail-block reveal">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/* YouTube and Vimeo links become embeds; uploaded files play as video */
export function VideoBlock({ url }) {
  const raw = String(url || '').trim();
  if (!raw) return null;

  const youtube = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (youtube) {
    return (
      <div className="loc-video">
        <iframe
          src={`https://www.youtube.com/embed/${youtube[1]}`}
          title="Video"
          loading="lazy"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
        />
      </div>
    );
  }

  const vimeo = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) {
    return (
      <div className="loc-video">
        <iframe src={`https://player.vimeo.com/video/${vimeo[1]}`} title="Video" loading="lazy" allowFullScreen />
      </div>
    );
  }

  return (
    <div className="loc-video">
      <video src={raw} controls playsInline preload="metadata" />
    </div>
  );
}

/* a picture (opens full size in a new tab) or a video, from a topic section's media */
export function MediaItem({ url, alt }) {
  const raw = String(url || '').trim();
  if (!raw) return null;
  if (isVideoUrl(raw) || /youtube\.com|youtu\.be|vimeo\.com/i.test(raw)) return <VideoBlock url={raw} />;
  return (
    <a className="loc-photo-link" href={raw} target="_blank" rel="noopener">
      <img src={raw} alt={alt || ''} loading="lazy" />
    </a>
  );
}
