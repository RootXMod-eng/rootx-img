import Uploader from "@/components/Uploader";

const features = [
  {
    title: "Instant direct links",
    text: "Every upload returns a clean, hotlink-ready URL in seconds — perfect for forums, chats, Markdown and READMEs.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
        <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
      </svg>
    ),
  },
  {
    title: "Smart auto-optimization",
    text: "Large photos are automatically shrunk and converted to WebP in your browser before upload, so they load fast everywhere.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    ),
  },
  {
    title: "No signup, no expiry",
    text: "Upload anonymously — no account, no watermarks and no expiring links. Your image stays online as long as it exists.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 3v5c0 4.4-2.9 8.4-7 10-4.1-1.6-7-5.6-7-10V6l7-3z" />
        <path d="M9.2 12.2l2 2 3.6-3.9" />
      </svg>
    ),
  },
];

const faqs = [
  {
    q: "How do I upload an image?",
    a: "Drag and drop a file into the upload box, click it to browse your device, or simply paste an image from your clipboard with Ctrl + V (Cmd + V on Mac). You can add several images at once.",
  },
  {
    q: "What is the maximum file size?",
    a: "Images up to 4 MB are accepted. If your photo is larger than 3 MB, RootX Img automatically resizes and compresses it in your browser to keep it under the limit — the original file on your device is never modified.",
  },
  {
    q: "Which formats are supported?",
    a: "JPG, PNG, WEBP, GIF and AVIF. Animated GIFs keep their animation, and transparent PNG/WebP images keep their transparency.",
  },
  {
    q: "Do my links expire?",
    a: "No. Uploaded images are stored permanently and served from a fast global CDN, so the direct link keeps working. Keep the link safe — anyone with it can view the image.",
  },
  {
    q: "Is my upload private?",
    a: "Links are unlisted: images aren't listed anywhere on the site or indexed with your name. However, anyone who has the direct URL can open it, so don't upload sensitive or confidential files.",
  },
];

export default function HomePage() {
  return (
    <>
      <div className="bg-orbs" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label="RootX Img home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="16.5" cy="8" r="2.4" fill="currentColor" />
                <path d="M3.5 18.5 9.8 10.4l4.4 5 2.6-2.9L20.5 18.5h-17Z" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-name">
              RootX <span>Img</span>
            </span>
          </a>
          <span className="header-pill">
            <span className="pulse-dot" aria-hidden="true" />
            Free · No signup
          </span>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container">
            <div className="hero-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 2 4.1 13.2c-.4.5 0 1.3.7 1.3H11l-1 7.5 8.9-11.2c.4-.5 0-1.3-.7-1.3H12l1-7.5Z" />
              </svg>
              Image hosting, simplified
            </div>
            <h1 className="hero-title">
              Upload an image.
              <br />
              Get a <span className="gradient-text">live link</span> instantly.
            </h1>
            <p className="hero-sub">
              Free image hosting with direct, permanent URLs. Drop a file, paste a screenshot, or pick from your gallery — your link is ready in seconds.
            </p>
          </div>
        </section>

        <section className="container upload-section" aria-label="Image uploader">
          <Uploader />
        </section>

        <section className="container features" aria-label="Features">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <h2>{feature.title}</h2>
              <p>{feature.text}</p>
            </article>
          ))}
        </section>

        <section className="container faq" aria-label="Frequently asked questions">
          <div className="section-head">
            <h2>Questions, answered</h2>
            <p>Everything you need to know before your first upload.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details key={faq.q}>
                <summary>
                  <span>{faq.q}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="brand brand-small">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="16.5" cy="8" r="2.4" fill="currentColor" />
                <path d="M3.5 18.5 9.8 10.4l4.4 5 2.6-2.9L20.5 18.5h-17Z" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-name">
              RootX <span>Img</span>
            </span>
          </div>
          <p>Free image hosting with instant direct links. Please only upload images you have the right to share.</p>
        </div>
      </footer>
    </>
  );
}
