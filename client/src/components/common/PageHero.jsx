import { useSite } from '../../context/siteContextValue';
import { backgroundParts } from '../../utils/background';
import BannerMedia from './BannerMedia';

/*
 * The top banner of a page. A background the admin set for this page in Page
 * Settings wins; otherwise the page's own background (its CMS hero) is used.
 */
export default function PageHero({ slug, fallback = {}, className = 'page-hero', style, children, ...rest }) {
  const { pages } = useSite();
  const admin = pages?.[slug]?.hero || {};

  const own = admin.url
    ? {
        url: admin.url,
        type: admin.type,
        position: admin.position || fallback.backgroundPosition,
        overlay: admin.overlay ?? fallback.overlay,
      }
    : {
        url: fallback.backgroundImage,
        type: fallback.backgroundType,
        position: fallback.backgroundPosition,
        overlay: fallback.overlay,
      };

  const bg = backgroundParts(own.url, own.type, own.position, own.overlay);

  return (
    <section className={className} style={{ ...style, ...bg.style }} {...rest}>
      <BannerMedia video={bg.video} />
      {bg.video ? <div style={{ position: 'relative', zIndex: 2 }}>{children}</div> : children}
    </section>
  );
}
