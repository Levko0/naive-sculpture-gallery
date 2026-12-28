import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, X, ChevronLeft, ChevronRight, Maximize2, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EVENT_POSTS } from '../data/eventsData';
import { EventCategory } from '../types';
import { SEO } from '../components/common/SEO';
import { ImageWithFallback } from '../components/common/ImageWithFallback';

const CATEGORY_LABELS: Record<EventCategory, { UA: string; EN: string }> = {
  project: { UA: 'Проєкти', EN: 'Projects' },
  exhibition: { UA: 'Виставки', EN: 'Exhibitions' },
  studio: { UA: 'Майстерня', EN: 'Studio' },
};

function formatDate(isoDate: string, language: 'UA' | 'EN'): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString(language === 'UA' ? 'uk-UA' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const EventDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const isUA = language === 'UA';

  const post = EVENT_POSTS.find((p) => p.slug === slug);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null || !post) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && post.photos.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % post.photos.length));
      }
      if (e.key === 'ArrowLeft' && post.photos.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + post.photos.length) % post.photos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, post]);

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
        <h1 className="font-serif text-3xl text-gallery-ink">
          {isUA ? 'Подію не знайдено' : 'Event not found'}
        </h1>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm text-gallery-ink underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {isUA ? 'Повернутися до всіх подій' : 'Back to all events'}
        </Link>
      </div>
    );
  }

  const title = isUA ? post.title_ua : post.title_en;
  const excerpt = isUA ? post.excerpt_ua : post.excerpt_en;
  const body = isUA ? post.body_ua : post.body_en;
  const location = isUA ? post.location_ua : post.location_en;
  const otherPosts = EVENT_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <SEO
        title={`${title} | ${isUA ? 'Рустам Жураєв' : 'Rustam Zhuraiev'}`}
        description={excerpt}
        image={post.photos[0]?.url}
        url={`/events/${post.slug}`}
        type="article"
      />

      {/* Back Link */}
      <div className="mb-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-museum text-gallery-muted hover:text-gallery-ink transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isUA ? 'Усі події' : 'All Events'}</span>
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-4 mb-10">
        <div className="flex flex-wrap items-center gap-3 text-xs text-gallery-muted">
          <span className="inline-flex items-center px-3 py-1 rounded-full font-medium bg-gallery-stone text-gallery-ink border border-gallery-border/70">
            {CATEGORY_LABELS[post.category][language]}
          </span>
          {post.is_ongoing && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium bg-emerald-950/90 text-emerald-50 border border-emerald-500/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              {isUA ? 'Триває зараз' : 'Ongoing'}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(post.date, language)}
          </span>
          {location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{location}</span>
            </span>
          )}
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl text-gallery-ink font-medium leading-tight">
          {title}
        </h1>
      </header>

      {/* Main Cover Photo */}
      {post.photos[0] && (
        <figure className="mb-10">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative block w-full overflow-hidden bg-gallery-stone gallery-card-border cursor-zoom-in text-left"
          >
            <ImageWithFallback
              src={post.photos[0].url}
              alt={isUA ? post.photos[0].alt_ua : post.photos[0].alt_en}
              className="w-full h-auto max-h-[78vh] object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.01]"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-gallery-milk/90 backdrop-blur-sm text-gallery-ink border border-gallery-border/70 opacity-90 group-hover:opacity-100 transition-opacity">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{isUA ? 'Збільшити' : 'Enlarge'}</span>
            </span>
          </button>
          {(isUA ? post.photos[0].caption_ua : post.photos[0].caption_en) && (
            <figcaption className="mt-3 text-xs text-gallery-muted text-center">
              {isUA ? post.photos[0].caption_ua : post.photos[0].caption_en}
            </figcaption>
          )}
        </figure>
      )}

      {/* Body Text */}
      <div className="space-y-5 text-base sm:text-lg text-gallery-ink/90 leading-relaxed font-light">
        {body.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {/* External Article Link */}
      {post.external_url && (
        <div className="mt-8">
          <a
            href={post.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gallery-ink text-gallery-milk text-xs font-medium uppercase tracking-museum hover:bg-neutral-800 transition-colors"
          >
            <span>
              {(isUA ? post.external_label_ua : post.external_label_en) ||
                (isUA ? 'Детальніше про подію' : 'Read full article')}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Additional Photos Gallery */}
      {post.photos.length > 1 && (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {post.photos.slice(1).map((photo, idx) => (
            <figure key={photo.url}>
              <button
                type="button"
                onClick={() => setLightboxIndex(idx + 1)}
                className="group relative block w-full aspect-square overflow-hidden bg-gallery-stone gallery-card-border cursor-zoom-in"
              >
                <ImageWithFallback
                  src={photo.url}
                  alt={isUA ? photo.alt_ua : photo.alt_en}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              {(isUA ? photo.caption_ua : photo.caption_en) && (
                <figcaption className="mt-2 text-xs text-gallery-muted">
                  {isUA ? photo.caption_ua : photo.caption_en}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* Other Events */}
      {otherPosts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-gallery-border/60">
          <h2 className="font-serif text-2xl text-gallery-ink mb-6">
            {isUA ? 'Інші події' : 'More Events'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {otherPosts.map((other) => (
              <Link
                key={other.id}
                to={`/events/${other.slug}`}
                className="group flex items-center gap-4 p-3 bg-gallery-stone/30 gallery-card-border hover:bg-gallery-stone/60 transition-colors"
              >
                <div className="w-20 h-20 shrink-0 overflow-hidden bg-gallery-stone">
                  <ImageWithFallback
                    src={other.photos[0]?.url}
                    alt={isUA ? other.photos[0]?.alt_ua : other.photos[0]?.alt_en}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-gallery-muted mb-1">
                    {formatDate(other.date, language)}
                  </div>
                  <div className="font-serif text-lg text-gallery-ink leading-snug line-clamp-2 group-hover:text-neutral-600 transition-colors">
                    {isUA ? other.title_ua : other.title_en}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && post.photos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label={isUA ? 'Закрити' : 'Close'}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {post.photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + post.photos.length) % post.photos.length);
                }}
                aria-label={isUA ? 'Попереднє фото' : 'Previous photo'}
                className="absolute left-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % post.photos.length);
                }}
                aria-label={isUA ? 'Наступне фото' : 'Next photo'}
                className="absolute right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={post.photos[lightboxIndex].url}
              alt={isUA ? post.photos[lightboxIndex].alt_ua : post.photos[lightboxIndex].alt_en}
              className="max-w-full max-h-[82vh] object-contain"
            />
            {(isUA ? post.photos[lightboxIndex].caption_ua : post.photos[lightboxIndex].caption_en) && (
              <p className="mt-3 text-xs sm:text-sm text-white/80 text-center max-w-2xl">
                {isUA ? post.photos[lightboxIndex].caption_ua : post.photos[lightboxIndex].caption_en}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
