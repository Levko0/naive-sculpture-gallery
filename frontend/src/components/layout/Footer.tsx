import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t, language } = useLanguage();
  const isUA = language === 'UA';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gallery-border bg-gallery-milk mt-28 py-16 text-gallery-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Col 1: Brand & Philosophy */}
          <div className="md:col-span-2 space-y-4">
            <span className="font-serif text-2xl text-gallery-ink font-medium tracking-tight">
              {isUA ? 'НАЇВ • Рустам Жураєв' : 'NAIV • Rustam Zhuraiev'}
            </span>
            <p className="text-sm leading-relaxed max-w-md text-gallery-muted font-sans">
              {isUA
                ? "Камерна галерея та студія оригінальної кам'яної та наївної пластики Рустама Жураєва. Кожен твір висічено вручну з дикого каменю в єдиному екземплярі."
                : "Intimate gallery and studio of original naive stone sculpture by Rustam Zhuraiev. Each artwork is hand-carved from raw stone as a unique one-of-a-kind piece."}
            </p>
            <div className="pt-2 text-xs text-gallery-muted">
              {isUA ? 'Львів • Україна' : 'Lviv • Ukraine'}
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-museum text-gallery-ink">
              {isUA ? 'Експозиція' : 'Exhibition'}
            </div>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  to="/"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  {t.nav.works}
                </Link>
              </li>
              <li>
                <Link
                  to="/archive"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  {t.nav.archive}
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  {t.nav.events}
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Direct contact & Acquisition */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-museum text-gallery-ink">
              {isUA ? "Зв'язок з автором" : 'Contact the Artist'}
            </div>
            <ul className="space-y-1 text-sm">
              <li>
                <a
                  href="https://t.me/zhsculptures"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  Telegram: @zhsculptures
                </a>
              </li>
              <li>
                <a
                  href="mailto:sculptures.zh@gmail.com"
                  className="min-h-[44px] inline-flex items-center py-2 text-gallery-muted hover:text-gallery-ink transition-colors"
                >
                  sculptures.zh@gmail.com
                </a>
              </li>
              <li>
                <span className="text-xs text-gallery-muted block pt-1 leading-relaxed">
                  {isUA
                    ? 'Пряма оплата на картку майстра. Доставка Новою Поштою або DHL.'
                    : 'Direct payment to the artist. Delivery via Nova Poshta or DHL worldwide.'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gallery-border/50 flex flex-col sm:flex-row justify-between items-center text-xs text-gallery-muted gap-4">
          <div>
            {isUA
              ? `© ${currentYear} Рустам Жураєв. Всі права захищено.`
              : `© ${currentYear} Rustam Zhuraiev. All rights reserved.`}
          </div>
          <div className="text-[11px] text-gallery-muted/70">
            {isUA
              ? "Кам'яна наївна пластика ручної роботи"
              : 'Hand-carved naive stone sculpture'}
          </div>
        </div>
      </div>
    </footer>
  );
};
