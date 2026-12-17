import { useLocation } from 'react-router-dom';
import { useSite } from '../../context/siteContextValue';
import { pageSlugFromPath } from '../../utils/country';
import { mapSrc } from '../../utils/map';
import { ContentBlocks } from './ContentBlocks';

/* the blocks and the map the admin added to this page in Page Settings, shown above the footer */
export default function PageExtraSections() {
  const { pages } = useSite();
  const { pathname } = useLocation();
  const page = pages?.[pageSlugFromPath(pathname)] || {};

  const blocks = Array.isArray(page.blocks) ? page.blocks.filter(hasBlockContent) : [];
  const map = page.map || {};
  const src = map.enabled ? mapSrc(map.embed) : '';

  return (
    <>
      {blocks.length > 0 && (
        <section className="section cms-extra-blocks">
          <div className="container">
            <ContentBlocks blocks={blocks} />
          </div>
        </section>
      )}

      {src && (
        <section className="section cms-page-map">
          <div className="container">
            {map.title && (
              <div className="section-head"><h2>{map.title}</h2></div>
            )}
            <div style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,.12)', height: Number(map.height) || 420 }}>
              <iframe
                src={src}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={map.title || 'Map'}
              />
            </div>
            {map.link && (
              <p style={{ marginTop: 12 }}>
                <a href={map.link} target="_blank" rel="noopener">Open in Google Maps &rarr;</a>
              </p>
            )}
          </div>
        </section>
      )}
    </>
  );
}

/* a block is shown only when it has something to show, as in the original site */
function hasBlockContent(block) {
  if (!block) return false;
  if (block.type === 'image' || block.type === 'video') return Boolean(block.url);
  if (block.type === 'slider') return Array.isArray(block.items) && block.items.length > 0;
  return Boolean(block.heading || block.body);
}
