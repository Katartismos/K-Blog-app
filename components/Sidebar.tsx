/**
 * Sidebar Component
 *
 * Displays auxiliary content alongside the main blog feed, including:
 * - Topic list with post counts
 * - Category tag cloud (URL-driven filter via CategoryTabs island)
 * - Newsletter subscription form
 * - GSAP animations for entrance
 */

"use client";

import { Suspense, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import CategoryTabs from "@/components/CategoryTabs";
import { CategoryTabsSkeleton } from "@/components/SkeletonShell";

const FALLBACK_TOPICS = [
  { name: "Technology", count: 0 },
  { name: "Lifestyle", count: 0 },
  { name: "Travel", count: 0 },
  { name: "Foods", count: 0 },
  { name: "Photography", count: 0 },
];

interface TopicType {
  name: string;
  count: number;
}

interface SidebarProps {
  topics?: TopicType[];
  selectedTag?: string;
  onSelectTag?: (tag: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  topics,
  selectedTag = "All",
  onSelectTag,
}) => {
  const sidebarRef = useRef<HTMLDivElement | null>(null);

  /**
   * GSAP Animation: Sidebar sections slide in from the right.
   */
  useGSAP(
    () => {
      if (!sidebarRef.current) return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      gsap.from(sidebarRef.current.children, {
        x: 40,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.12,
        ease: "power2.out",
        clearProps: "all",
      });
    },
    { scope: sidebarRef },
  );

  const topicList = topics && topics.length > 0 ? topics : FALLBACK_TOPICS;
  const categoryNames = topicList.map((t) => t.name);

  return (
    <div className="space-y-8 p-4 md:p-0" ref={sidebarRef}>
      {/* Section 1: Explore Topics (List View) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm">
        <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 border-b border-gray-100 dark:border-slate-800 pb-2">
          EXPLORE TOPICS
        </h4>
        <ul className="space-y-3">
          {topicList.map((topic, index) => (
            <li
              key={index}
              onClick={() => onSelectTag?.(topic.name)}
              className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-500 transition cursor-pointer"
            >
              <span>{topic.name}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400">
                {topic.count}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Section 2: Categories (URL-driven Island) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm">
        <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 border-b border-gray-100 dark:border-slate-800 pb-2">
          CATEGORIES
        </h4>
        <Suspense fallback={<CategoryTabsSkeleton variant="tag-cloud" />}>
          <CategoryTabs
            categories={categoryNames}
            activeCategory={selectedTag}
            variant="tag-cloud"
          />
        </Suspense>
      </div>

      {/* Section 3: Newsletter Signup */}
      <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 p-6 rounded-2xl shadow-sm">
        <h4 className="text-lg font-bold text-amber-900 dark:text-amber-500 mb-2">
          NEVER MISS A STORY!
        </h4>
        <p className="text-sm text-stone-600 dark:text-stone-300 mb-4">
          Subscribe to our weekly editorial newsletter.
        </p>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
          <input
            type="email"
            placeholder="Email Address"
            className="w-full p-3 rounded-xl border border-stone-200 dark:border-slate-800 focus:outline-none focus:border-amber-600 text-sm text-black dark:text-white bg-white dark:bg-slate-900 transition"
          />
          <button
            type="submit"
            className="w-full py-3 bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-700 text-white font-semibold rounded-xl shadow-md cursor-pointer transition-colors text-sm"
          >
            SUBSCRIBE
          </button>
        </form>
      </div>
    </div>
  );
};

export default Sidebar;