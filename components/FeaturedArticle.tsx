/**
 * Featured Article Card Component
 *
 * Displays a high-impact card for featured blog posts with
 * native React 19 View Transition continuity and tactile hover feedback.
 */

"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import Image from "next/image";
import type { Article } from "@/lib/constants";

interface FeaturedArticleProps {
  article: Article;
  index: number;
}

const FeaturedArticleCard: React.FC<FeaturedArticleProps> = ({
  article,
  index,
}) => {
  const { title, excerpt, imageUrl, categoryColor, slug } = article;
  const cardRef = useRef<HTMLAnchorElement | null>(null);

  /**
   * Staggered entrance animation on page load.
   */
  useGSAP(
    () => {
      const cardElement = cardRef.current;
      if (!cardElement) return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      gsap.from(cardElement, {
        y: 40,
        opacity: 0,
        duration: 0.5,
        delay: 0.05 + index * 0.07,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: cardRef, dependencies: [index] },
  );

  const href = slug ? `/blog/${slug}` : "#";

  return (
    <Link
      href={href}
      ref={cardRef}
      className="interactive-card relative block h-90 w-full rounded-2xl overflow-hidden shadow-xl group"
    >
      {/* Background Image with View Transition continuity */}
      <div
        className="relative w-full h-full overflow-hidden"
        style={{
          viewTransitionName: slug ? `post-image-${slug}` : undefined,
        }}
      >
        <Image
          src={imageUrl}
          alt={title}
          className="card-zoom-img w-full h-full object-cover group-hover:scale-102"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src =
              "https://placehold.co/400x250/374151/ffffff?text=Image+Error";
          }}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index === 0}
        />
      </div>

      {/* Overlay Content (Title, Category, Excerpt) */}
      <div className="absolute inset-0 bg-linear-to-t from-gray-950/90 via-gray-900/40 to-transparent p-6 flex flex-col justify-end pointer-events-none">
        {/* Category Badge */}
        <span
          className={`inline-block text-xs font-semibold px-3 py-1 rounded-full text-white mb-2 self-start ${categoryColor}`}
        >
          {article.category}
        </span>

        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 drop-shadow-sm">
          {title}
        </h3>
        <p className="text-sm text-gray-300 line-clamp-2">{excerpt}</p>

        {/* Read More Trigger */}
        <span className="mt-4 inline-block text-center w-32 px-4 py-2 bg-white/95 dark:bg-slate-800 text-gray-900 dark:text-gray-100 text-sm font-semibold rounded-full shadow-md group-hover:bg-amber-600 group-hover:text-white transition-colors duration-200">
          READ MORE
        </span>
      </div>
    </Link>
  );
};

export default FeaturedArticleCard;
