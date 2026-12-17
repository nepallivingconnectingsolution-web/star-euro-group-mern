/* the video behind a banner and the dark layer over it (the banner's own content sits above both) */
export default function BannerMedia({ video }) {
  if (!video) return null;
  return (
    <>
      <video
        className="cms-pg-hero-media"
        src={video.src}
        autoPlay
        muted
        loop
        playsInline
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: video.position, zIndex: 0 }}
      />
      <div className="cms-pg-hero-shade" style={{ position: 'absolute', inset: 0, background: video.shade, zIndex: 1, pointerEvents: 'none' }} />
    </>
  );
}
