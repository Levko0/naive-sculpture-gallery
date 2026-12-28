import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EVENT_POSTS } from '../data/eventsData';
import { EventCategory } from '../types';
import { SEO } from '../components/common/SEO';
import { ImageWithFallback } from '../components/common/ImageWithFallback';

const CATEGORY_LABELS: Record<EventCategory | 'all', { UA: string; EN: string }> = {
  all: { UA: 'Усі події', EN: 'All Events' },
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

export const EventsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const isUA = language === 'UA';
  const [activeCategory, setActiveCategory] = useState<EventCategory | 'all'>('all');

  const availableCategories = Array.from(new Set(EVENT_POSTS.map((p) => p.category)));
  const filteredPosts =
    activeCategory === 'all'
      ? EVENT_POSTS
      : EVENT_POSTS.filter((post) => post.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SEO
        title={isUA ? 'Події та проєкти | Рустам Жураєв' : 'Events & Projects | Rustam Zhuraiev'}
        description={
          isUA
            ? "Події, виставки, різдвяні вертепи та нові проєкти скульптурної майстерні Рустама Жураєва у Львові."
            : "Exhibitions, stone Nativity scenes, new projects, and news from Rustam Zhuraiev's sculpture studio in Lviv."
        }
        image={EVENT_POSTS[0]?.photos[0]?.url || '/sculptures/anhelyk.webp'}
        url="/events"
      />

      {/* Page Header */}
      <div className="max-w-3xl mb-12 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-museum text-gallery-muted">
          {isUA ? 'Життя майстерні та експозиції' : 'Studio Life & Exhibitions'}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-gallery-ink font-medium leading-tight">
          {t.nav.events}
        </h1>
        <p className="text-sm text-gallery-muted leading-relaxed font-light">
          {isUA
            ? "Історії про те, що відбувається зі скульптурами за межами майстерні: виставки, різдвяні вертепи, авторські проєкти та зустрічі з глядачами."
            : "Stories of what happens with the sculptures beyond the studio: exhibitions, stone Nativity scenes, special projects, and encounters with viewers."}
        </p>
      </div>

      {/* Category Filter */}
      {availableCategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {(['all', ...availableCategories] as Array<EventCategory | 'all'>).map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 min-h-[40px] rounded-full text-xs font-medium tracking-wide transition-colors border ${
                  isSelected
                    ? 'bg-gallery-ink text-gallery-milk border-gallery-ink'
                    : 'bg-gallery-stone/40 text-gallery-muted border-gallery-border hover:text-gallery-ink hover:border-gallery-ink/40'
                }`}
              >
                {CATEGORY_LABELS[cat][language]}
              </button>
            );
          })}
        </div>
      )}

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
        {filteredPosts.map((post, index) => {
          const title = isUA ? post.title_ua : post.title_en;
          const excerpt = isUA ? post.excerpt_ua : post.excerpt_en;
          const location = isUA ? post.location_ua : post.location_en;
          const cover = post.photos[0];

          return (
            <article
              key={post.id}
              className="group flex flex-col bg-gallery-stone/30 gallery-card-border p-4 sm:p-5 transition-all duration-300 hover:shadow-subtle hover:bg-gallery-stone/60"
            >
              <Link
                to={`/events/${post.slug}`}
                className="block relative aspect-square overflow-hidden bg-gallery-stone"
              >
                <ImageWithFallback
                  src={cover?.url}
                  alt={isUA ? cover?.alt_ua : cover?.alt_en}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-gallery-milk/90 backdrop-blur-sm text-gallery-ink border border-gallery-border/70">
                    {CATEGORY_LABELS[post.category][language]}
                  </span>
                  {post.is_ongoing && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-emerald-950/85 backdrop-blur-sm text-emerald-50 border border-emerald-400/30">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                      </span>
                      {isUA ? 'Триває зараз' : 'Ongoing'}
                    </span>
                  )}
                </div>
              </Link>

              <div className="pt-5 flex flex-col flex-grow justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gallery-muted">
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

                  <h2 className="font-serif text-2xl sm:text-[26px] text-gallery-ink font-medium leading-snug group-hover:text-neutral-600 transition-colors">
                    <Link to={`/events/${post.slug}`}>{title}</Link>
                  </h2>

                  <p className="text-sm text-gallery-muted leading-relaxed font-light line-clamp-3">
                    {excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-gallery-border/40">
                  <Link
                    to={`/events/${post.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-museum text-gallery-ink hover:text-neutral-600 transition-colors min-h-[36px]"
                  >
                    <span>{isUA ? 'Читати далі' : 'Read more'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
