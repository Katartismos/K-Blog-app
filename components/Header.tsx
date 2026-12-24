/**
 * Header Component
 *
 * The main persistent navigation bar of the application.
 *
 * Production-grade enhancements:
 * - Session-guarded entrance animation: plays only once per browser session,
 *   preventing jarring re-animations during client-side route changes (/others, /new, etc.).
 * - Fully functional live search with debounced API integration (/api/search),
 *   keyboard navigation (ArrowUp/Down, Enter, Esc), and global shortcut (Cmd/Ctrl+K).
 * - Accessible design adhering to Web Interface Guidelines (semantic buttons,
 *   visible focus rings, aria labels, no div-clicks, prefers-reduced-motion check).
 * - Distinctive editorial aesthetic with frosted glass, refined dual-theme tokens,
 *   active route pill indicators, and tactile theme toggling.
 */

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Search,
  PenSquare,
  Menu,
  X,
  User2,
  Sun,
  Moon,
  Loader2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useSession, signIn, signOut } from "@/lib/auth-client";
import type { Article } from "@/lib/constants";

// In-memory module flag to guarantee entrance animations only play on initial load
let hasHeaderAnimated = false;

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();

  // Menu and theme state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Article[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Session
  const { data: session, isPending } = useSession();
  const isAuthenticated = !isPending && !!session?.user;

  // DOM Refs
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const toggleIconRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Initial theme detection
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isDarkTheme = document.documentElement.classList.contains("dark");
      setIsDark(isDarkTheme);
    }
  }, []);

  // Theme toggle with tactile GSAP rotation
  const toggleTheme = () => {
    const nextDark = !isDark;

    if (toggleIconRef.current) {
      gsap.fromTo(
        toggleIconRef.current,
        { rotate: 0, scale: 1 },
        {
          rotate: 180,
          scale: 0,
          duration: 0.15,
          ease: "power2.in",
          onComplete: () => {
            setIsDark(nextDark);
            if (nextDark) {
              document.documentElement.classList.add("dark");
              localStorage.theme = "dark";
            } else {
              document.documentElement.classList.remove("dark");
              localStorage.theme = "light";
            }
            gsap.fromTo(
              toggleIconRef.current,
              { rotate: -180, scale: 0 },
              { rotate: 0, scale: 1, duration: 0.25, ease: "back.out(1.5)" },
            );
          },
        },
      );
    } else {
      setIsDark(nextDark);
      if (nextDark) {
        document.documentElement.classList.add("dark");
        localStorage.theme = "dark";
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.theme = "light";
      }
    }
  };

  /**
   * GSAP Entrance Animation
   * Only runs ONCE per browser session or page load.
   * When navigating across pages (e.g. /others, /new), animations are skipped.
   */
  useGSAP(
    () => {
      if (typeof window === "undefined") return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      let sessionFlag = false;
      try {
        sessionFlag =
          sessionStorage.getItem("kblog_header_animated") === "true";
      } catch {
        sessionFlag = false;
      }

      const shouldSkipAnimation =
        prefersReducedMotion || hasHeaderAnimated || sessionFlag;

      if (shouldSkipAnimation) {
        // Ensure elements are immediately settled and visible with no flicker
        gsap.set(headerRef.current, { y: 0, opacity: 1, clearProps: "all" });
        if (logoRef.current) {
          gsap.set(logoRef.current, { x: 0, opacity: 1, clearProps: "all" });
        }
        gsap.set(".header-nav-item", { y: 0, opacity: 1, clearProps: "all" });
        return;
      }

      // Mark as animated for both in-memory navigation and session storage
      hasHeaderAnimated = true;
      try {
        sessionStorage.setItem("kblog_header_animated", "true");
      } catch {
        // ignore storage errors
      }

      const tl = gsap.timeline();

      // Smooth slide-down from top
      tl.fromTo(
        headerRef.current,
        { y: -30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "all",
        },
      );

      // Logo entrance
      if (logoRef.current) {
        tl.fromTo(
          logoRef.current,
          { x: -16, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.4,
            ease: "power2.out",
            clearProps: "all",
          },
          "-=0.3",
        );
      }

      // Nav items stagger
      tl.fromTo(
        ".header-nav-item",
        { y: -10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "all",
        },
        "-=0.2",
      );
    },
    { scope: headerRef },
  );

  /**
   * Global Keyboard Shortcut: Cmd+K / Ctrl+K to open & focus search
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      } else if (e.key === "Escape") {
        setIsUserMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /**
   * Debounced Live Search API Call
   */
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      setSelectedIndex(-1);
      return;
    }

    setIsSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          {
            signal: controller.signal,
          },
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        console.error("Search fetch error:", err);
        setSearchResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  /**
   * Click-outside handler for search dropdown and user menu
   */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Submit search query to the homepage feed or navigate to active selection
  const handleSearchSubmit = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      const trimmed = searchQuery.trim();

      if (selectedIndex >= 0 && searchResults[selectedIndex]) {
        const target = searchResults[selectedIndex];
        setIsSearchOpen(false);
        setIsMenuOpen(false);
        router.push(`/blog/${target.slug}`);
        return;
      }

      if (trimmed) {
        setIsSearchOpen(false);
        setIsMenuOpen(false);
        router.push(`/?q=${encodeURIComponent(trimmed)}`);
      }
    },
    [searchQuery, selectedIndex, searchResults, router],
  );

  // Keyboard navigation within the live search dropdown
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (searchResults.length > 0) {
        setSelectedIndex((prev) =>
          prev < searchResults.length - 1 ? prev + 1 : 0,
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (searchResults.length > 0) {
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : searchResults.length - 1,
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSearchSubmit();
    } else if (e.key === "Escape") {
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
      mobileSearchInputRef.current?.blur();
    }
  };

  const handleSignIn = async () => {
    try {
      setIsUserMenuOpen(false);
      await signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
      });
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      setIsUserMenuOpen(false);
      document.cookie =
        "guest_mode=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            window.location.href = "/welcome";
          },
        },
      });
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Archives", href: "/others" },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/90 backdrop-blur-md border-b border-stone-200/80 dark:border-slate-800/80 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Brand Logo Lockup */}
          <Link
            ref={logoRef}
            href="/"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 rounded-xl p-1 transition-transform active:scale-95"
            aria-label="K-Blog Homepage"
          >
            <div className="w-10 h-10 rounded-xl dark:bg-amber-950/40  dark:border-amber-800/60 flex items-center justify-center p-1.5 shadow-xs group-hover:border-amber-400 dark:group-hover:border-amber-600 transition-colors">
              <Image
                src="/k-blog-icon.png"
                alt="K-Blog Logo"
                width={30}
                height={30}
                priority
                className="w-full h-full object-contain shrink-0"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors leading-none">
                K-Blog
              </span>
            </div>
          </Link>

          {/* Desktop Navigation & Search */}
          <div className="hidden md:flex items-center gap-6">
            <nav
              className="flex items-center gap-1"
              aria-label="Main Navigation"
            >
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`header-nav-item px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                      isActive
                        ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 font-semibold border border-amber-200/60 dark:border-amber-900/50"
                        : "text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100/70 dark:hover:bg-slate-850"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Functional Search Bar with Dropdown Popover */}
            <div ref={searchContainerRef} className="header-nav-item relative">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="relative"
              >
                <label htmlFor="header-search-input" className="sr-only">
                  Search articles…
                </label>
                <div className="relative flex items-center">
                  <Search
                    size={16}
                    aria-hidden="true"
                    className="absolute left-3.5 text-stone-400 dark:text-stone-500 pointer-events-none"
                  />
                  <input
                    ref={searchInputRef}
                    id="header-search-input"
                    type="text"
                    name="q"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Search articles…"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (!isSearchOpen) setIsSearchOpen(true);
                    }}
                    onFocus={() => setIsSearchOpen(true)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-48 lg:w-64 focus:w-80 transition-[width,border-color,box-shadow] duration-200 pl-9 pr-14 py-1.5 text-sm rounded-full bg-stone-100/90 dark:bg-slate-850/90 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 border border-stone-200/80 dark:border-slate-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/30 focus-visible:border-amber-600 dark:focus-visible:border-amber-500"
                  />
                  <div className="absolute right-2.5 flex items-center gap-1">
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSearchResults([]);
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear search query"
                        className="p-1 rounded-full text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd
                        aria-hidden="true"
                        className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-stone-400 dark:text-stone-500 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700 shadow-2xs pointer-events-none"
                      >
                        ⌘ + K
                      </kbd>
                    )}
                  </div>
                </div>
              </form>

              {/* Live Search Results Dropdown */}
              {isSearchOpen && searchQuery.trim().length > 0 && (
                <div
                  className="absolute right-0 top-full mt-2 w-96 max-w-[90vw] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-stone-200/90 dark:border-slate-800/90 shadow-2xl overflow-hidden z-50 p-2 animate-entrance"
                  role="listbox"
                  aria-label="Search suggestions"
                >
                  {isSearching ? (
                    <div className="py-6 px-4 flex items-center justify-center gap-2.5 text-sm text-stone-500 dark:text-stone-400">
                      <Loader2
                        size={16}
                        className="animate-spin text-amber-600"
                        aria-hidden="true"
                      />
                      <span>Searching articles…</span>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div>
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 flex justify-between items-center">
                        <span>Articles ({searchResults.length})</span>
                        <span>Use ↑ ↓ to navigate</span>
                      </div>
                      <div className="divide-y divide-stone-100 dark:divide-slate-800/60 max-h-80 overflow-y-auto">
                        {searchResults.map((post, idx) => (
                          <button
                            key={post._id || post.slug}
                            type="button"
                            onClick={() => {
                              setIsSearchOpen(false);
                              router.push(`/blog/${post.slug}`);
                            }}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-start gap-3 cursor-pointer ${
                              selectedIndex === idx
                                ? "bg-amber-50 dark:bg-amber-950/30 text-stone-900 dark:text-stone-100"
                                : "hover:bg-stone-50 dark:hover:bg-slate-850 text-stone-800 dark:text-stone-200"
                            }`}
                            role="option"
                            aria-selected={selectedIndex === idx}
                          >
                            <div className="grow min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-stone-300">
                                  {post.category || "Post"}
                                </span>
                                <span className="text-[11px] text-stone-400 dark:text-stone-500">
                                  {post.readTime || "Read"}
                                </span>
                              </div>
                              <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                                {post.title}
                              </h4>
                              {post.excerpt && (
                                <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                                  {post.excerpt}
                                </p>
                              )}
                            </div>
                            <ArrowRight
                              size={14}
                              aria-hidden="true"
                              className={`shrink-0 mt-1 transition-transform ${
                                selectedIndex === idx
                                  ? "translate-x-0.5 text-amber-600"
                                  : "text-stone-300 dark:text-stone-600"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <div className="mt-1 pt-2 border-t border-stone-100 dark:border-slate-800 px-3 py-1 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                        <button
                          type="button"
                          onClick={() => handleSearchSubmit()}
                          className="font-medium text-amber-700 dark:text-amber-400 hover:underline"
                        >
                          View all matches for “{searchQuery}” &rarr;
                        </button>
                        <span className="text-[10px] text-stone-400">
                          Esc to close
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 px-4 text-center">
                      <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                        No articles found for “{searchQuery}”
                      </p>
                      <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
                        Try searching for a different keyword, category, or
                        author.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light theme" : "Switch to dark theme"
              }
              className="header-nav-item p-2 rounded-full text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-850 hover:text-stone-900 dark:hover:text-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 flex items-center justify-center w-9 h-9 cursor-pointer"
            >
              <div
                ref={toggleIconRef}
                className="flex items-center justify-center w-full h-full"
                aria-hidden="true"
              >
                {isDark ? (
                  <Sun size={18} className="text-amber-400" />
                ) : (
                  <Moon size={18} className="text-stone-600" />
                )}
              </div>
            </button>

            {/* Authenticated CTA: Create a Post */}
            {isAuthenticated && (
              <Link
                href="/new"
                className="header-nav-item hidden sm:inline-flex items-center gap-2 bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-semibold px-3.5 py-2 rounded-full shadow-xs hover:shadow transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 active:scale-97"
              >
                <PenSquare size={14} aria-hidden="true" />
                <span>Create Post</span>
              </Link>
            )}

            {/* User Profile / Menu Button */}
            <div ref={userMenuRef} className="header-nav-item relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                aria-label="User account menu"
                aria-haspopup="menu"
                aria-expanded={isUserMenuOpen}
                className="h-9 w-9 rounded-full bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 flex items-center justify-center overflow-hidden hover:border-amber-600 dark:hover:border-amber-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 cursor-pointer"
              >
                {isAuthenticated && session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User profile"}
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User2
                    size={18}
                    aria-hidden="true"
                    className="text-stone-500 dark:text-stone-400"
                  />
                )}
              </button>

              {/* User Dropdown Menu */}
              <div
                role="menu"
                aria-orientation="vertical"
                aria-hidden={!isUserMenuOpen}
                inert={!isUserMenuOpen || undefined}
                data-state={isUserMenuOpen ? "open" : "closed"}
                className="profile-dropdown-menu absolute right-0 mt-2 w-56 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-xl py-1.5 border border-stone-200/90 dark:border-slate-800/90 z-50"
              >
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-slate-800">
                      <p className="text-xs text-stone-400 dark:text-stone-500">
                        Signed in as
                      </p>
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate mt-0.5">
                        {session?.user?.name || "User"}
                      </p>
                      {session?.user?.email && (
                        <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                          {session.user.email}
                        </p>
                      )}
                    </div>

                    <div className="py-1">
                      <Link
                        href="/new"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="sm:hidden flex items-center gap-2 px-4 py-2 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-slate-800 transition-colors"
                        role="menuitem"
                      >
                        <PenSquare size={15} aria-hidden="true" />
                        <span>Create Post</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-stone-700 dark:text-stone-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        role="menuitem"
                      >
                        Sign Out
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Sparkles
                          size={14}
                          className="text-amber-600"
                          aria-hidden="true"
                        />
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                          Guest Reader
                        </p>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        Sign in to create and manage posts.
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/welcome"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                        role="menuitem"
                      >
                        Sign In / Register
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignIn}
                        className="w-full text-left px-4 py-2 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        role="menuitem"
                      >
                        Sign in with Google
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              className="md:hidden p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 cursor-pointer"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={
                isMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay Sheet */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-stone-200 dark:border-slate-800 px-4 pt-3 pb-6 shadow-xl animate-entrance">
          {/* Mobile Search Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchSubmit();
            }}
            role="search"
            className="relative mb-4"
          >
            <label htmlFor="mobile-search-input" className="sr-only">
              Search articles…
            </label>
            <Search
              size={16}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              ref={mobileSearchInputRef}
              id="mobile-search-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search articles…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-stone-100 dark:bg-slate-850 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-slate-700 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </form>

          {/* Mobile Navigation Links */}
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 font-semibold"
                      : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Create Post CTA */}
          {isAuthenticated && (
            <div className="mt-4 pt-4 border-t border-stone-100 dark:border-slate-800">
              <Link
                href="/new"
                onClick={() => setIsMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold py-2.5 rounded-xl shadow-xs"
              >
                <PenSquare size={16} aria-hidden="true" />
                <span>Create a Post</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
