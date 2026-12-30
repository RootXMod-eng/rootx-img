import Uploader from "@/components/Uploader";
import Scene3D from "@/components/Scene3D";
import StarField from "@/components/StarField";
import Tilt from "@/components/Tilt";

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
    title: "Edge-cached delivery",
    text: "Your images are served through a global CDN with immutable links, so they open fast on any device, in any country.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9Z" />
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

const steps = [
  {
    n: "01",
    title: "Drop or paste",
    text: "Drag an image in, browse your gallery or paste a screenshot straight from your clipboard.",
  },
  {
    n: "02",
    title: "We optimize it",
    text: "Large photos are automatically resized and converted to WebP right in your browser before upload.",
  },
  {
    n: "03",
    title: "Share your link",
    text: "Copy the direct URL, HTML, BBCode or Markdown — it is live on the edge CDN instantly.",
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

function CubeMark() {
  return (
    <span className="cube-wrap" aria-hidden="true">
      <span className="cube">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}

export default function HomePage() {
  return (
    <>
      <div className="site-bg" aria-hidden="true">
        <StarField />
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="aurora aurora-c" />
        <div className="grid-floor" />
        <div className="vignette" />
      </div>

      <header className="site-header">
        <div className="container">
          <nav className="nav-shell" aria-label="Main navigation">
            <a className="brand" href="#top" aria-label="RootX Img home">
              <CubeMark />
              <span className="brand-name">
                RootX <span>Img</span>
              </span>
            </a>
            <div className="nav-links">
              <a href="#upload">Upload</a>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="#faq">FAQ</a>
            </div>
            <a className="btn btn-primary btn-nav" href="#upload">
              Upload now
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13 2 4.1 13.2c-.4.5 0 1.3.7 1.3H11l-1 7.5 8.9-11.2c.4-.5 0-1.3-.7-1.3H12l1-7.5Z" />
                </svg>
                Image hosting, reimagined in 3D
              </div>
              <h1 className="hero-title">
                Upload an image.
                <br />
                Get a <span className="gradient-text">live link</span>
                <br />
                instantly.
              </h1>
              <p className="hero-sub">
                Free image hosting with direct, permanent URLs. Drop a file, paste a screenshot or pick from your gallery — your link is ready in seconds.
              </p>
              <div className="hero-cta">
                <a className="btn btn-primary btn-lg" href="#upload">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 16V4M7 9l5-5 5 5" />
                    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                  Upload images
                </a>
                <a className="btn btn-ghost btn-lg" href="#how">
                  See how it works
                </a>
              </div>
              <ul className="hero-stats">
                <li>
                  <strong>4 MB</strong>
                  <span>max upload</span>
                </li>
                <li>
                  <strong>5+</strong>
                  <span>formats</span>
                </li>
                <li>
                  <strong>∞</strong>
                  <span>link lifetime</span>
                </li>
              </ul>
            </div>
            <Scene3D />
          </div>
        </section>

        <section className="container upload-section" id="upload" aria-label="Image uploader">
          <div className="section-head center-head">
            <span className="kicker">Upload zone</span>
            <h2>
              Drop it. Link it. <span className="gradient-text">Done.</span>
            </h2>
            <p>No account, no watermark — just a clean direct link you can share anywhere.</p>
          </div>
          <Uploader />
        </section>

        <section className="container features-section" id="features" aria-label="Features">
          <div className="section-head center-head">
            <span className="kicker">Features</span>
            <h2>
              Built for speed. <span className="gradient-text">Built in 3D.</span>
            </h2>
            <p>Everything you need to host and share images, nothing you don&apos;t.</p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <Tilt className="tilt-card" key={feature.title}>
                <article className="feature-card">
                  <span className="feature-icon" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              </Tilt>
            ))}
          </div>
        </section>

        <section className="container how-section" id="how" aria-label="How it works">
          <div className="section-head center-head">
            <span className="kicker">How it works</span>
            <h2>
              Three steps to a <span className="gradient-text">live link</span>
            </h2>
          </div>
          <div className="steps">
            {steps.map((step) => (
              <article className="step-card" key={step.n}>
                <span className="step-num">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container faq" id="faq" aria-label="Frequently asked questions">
          <div className="section-head center-head">
            <span className="kicker">FAQ</span>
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
