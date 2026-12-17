import DOMPurify from 'dompurify';
import MediaSlider from './MediaSlider';

/* extra body content the admin added (text, image, video or slider blocks), in order */
export function ContentBlocks({ blocks }) {
  if (!Array.isArray(blocks)) return null;
  return blocks.map((block, index) => <ContentBlock key={index} block={block || {}} />);
}

/* admin-written HTML, sanitized before rendering */
export function CustomHtml({ html }) {
  if (!html) return null;
  return <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(String(html)) }} />;
}

function ContentBlock({ block }) {
  const type = block.type || 'text';

  if (type === 'image' && block.url) {
    return (
      <div className="content-block content-block-image reveal">
        <img src={block.url} alt={block.caption || ''} loading="lazy" decoding="async" />
        {block.caption && <div className="content-block-caption">{block.caption}</div>}
      </div>
    );
  }

  if (type === 'video' && block.url) {
    return (
      <div className="content-block content-block-video reveal">
        <video src={block.url} controls />
        {block.caption && <div className="content-block-caption">{block.caption}</div>}
      </div>
    );
  }

  if (type === 'slider' && Array.isArray(block.items) && block.items.length) {
    return (
      <div className="content-block reveal">
        <MediaSlider items={block.items} autoplay={block.autoplay !== false} />
      </div>
    );
  }

  if (type === 'text' && (block.heading || block.body)) {
    return (
      <div className="content-block content-block-text reveal">
        {block.heading && <h3>{block.heading}</h3>}
        {block.body && <p>{block.body}</p>}
      </div>
    );
  }

  return null;
}
