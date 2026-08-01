import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Puzzle, Rocket } from 'lucide-react';
import { ABOUT } from '../../content/site';
import { paths } from '../../routes/paths';
import './AboutPage.css';

const ICONS = {
  puzzle: Puzzle,
  rocket: Rocket,
  heart: Heart,
};

export default function AboutPage() {
  const [slide, setSlide] = useState(0);
  const reviews = ABOUT.testimonials;

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % reviews.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [reviews.length]);

  const current = reviews[slide];

  return (
    <article className="zg-about">
      <header className="zg-about__title">
        <div className="zg-container">
          <h1>{ABOUT.h1}</h1>
          <p className="zg-about__subtitle">{ABOUT.subtitle}</p>
          <nav className="zg-about__crumbs" aria-label="Breadcrumb">
            <Link to={paths.home}>Home</Link>
            <span aria-hidden="true"> » </span>
            <Link to={paths.home}>Home</Link>
            <span aria-hidden="true"> » </span>
            <span>About Us</span>
          </nav>
        </div>
      </header>

      <section className="zg-about__gallery zg-container" aria-label="About gallery">
        {ABOUT.heroImages.map((image) => (
          <figure key={image.src} className="zg-about__gallery-item">
            <img src={image.src} alt={image.alt} width={960} height={538} fetchPriority="high" />
          </figure>
        ))}
      </section>

      <section className="zg-about__story zg-container">
        <div className="zg-about__story-head">
          <h2 className="zg-about__heading zg-about__heading--line">{ABOUT.storyTitle}</h2>
        </div>
        <div className="zg-about__story-copy">
          <p className="zg-about__lead">
            <strong>{ABOUT.storyLead}</strong>
          </p>
          <p>{ABOUT.storyBody}</p>
          <img
            className="zg-about__signature"
            src={ABOUT.signatureImage}
            alt=""
            width={363}
            height={166}
            loading="lazy"
          />
        </div>
      </section>

      <section className="zg-about__split">
        <div className="zg-container zg-about__split-inner">
          <div className="zg-about__split-media">
            <img
              src={ABOUT.missionImage}
              alt=""
              width={960}
              height={603}
              loading="lazy"
            />
          </div>
          <div className="zg-about__split-copy">
            <h2 className="zg-about__heading">{ABOUT.missionTitle}</h2>
            <p>{ABOUT.mission}</p>
            <h2 className="zg-about__heading">{ABOUT.visionTitle}</h2>
            <p>{ABOUT.vision}</p>
          </div>
        </div>
      </section>

      <section className="zg-about__pillars zg-container">
        <h2 className="zg-about__section-title">{ABOUT.pillarsTitle}</h2>
        <div className="zg-about__pillars-grid">
          {ABOUT.pillars.map((pillar) => {
            const Icon = ICONS[pillar.icon];
            return (
              <div key={pillar.title} className="zg-about__pillar">
                <div className="zg-about__pillar-icon" aria-hidden="true">
                  <Icon size={40} strokeWidth={1.15} />
                </div>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="zg-about__team zg-container">
        <h2 className="zg-about__section-title">{ABOUT.teamTitle}</h2>
        <div className="zg-about__team-grid">
          {ABOUT.team.map((member) => (
            <article key={member.name} className="zg-about__member">
              <div className="zg-about__member-photo">
                <img
                  src={member.image}
                  alt={member.name}
                  width={320}
                  height={360}
                  loading="lazy"
                />
              </div>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="zg-about__reviews">
        <div className="zg-container">
          <blockquote className="zg-about__review" key={current.name}>
            <p className="zg-about__review-title">{current.title}</p>
            <p className="zg-about__review-quote">{current.quote}</p>
            <footer>
              <img
                src={ABOUT.testimonialAvatar}
                alt=""
                width={70}
                height={70}
              />
              <div>
                <cite>{current.name.split(',')[0]}</cite>
                {current.name.includes(',') ? (
                  <span>{current.name.split(',').slice(1).join(',').trim()}</span>
                ) : null}
              </div>
            </footer>
          </blockquote>
          <div className="zg-about__review-dots" role="tablist" aria-label="Testimonials">
            {reviews.map((review, idx) => (
              <button
                key={review.name}
                type="button"
                role="tab"
                aria-selected={idx === slide}
                aria-label={`Show review from ${review.name}`}
                className={idx === slide ? 'is-active' : undefined}
                onClick={() => setSlide(idx)}
              />
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
