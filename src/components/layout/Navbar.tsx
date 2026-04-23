/**
 * @file Navbar component
 * @description Navigation bar with transparent-to-solid scroll effect and auth-aware links
 * @module Navbar
 */

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@lib/utils';
import { useAuth } from '@hooks/useAuth';
import Avatar from '@components/ui/Avatar';
import { ROUTES } from '@lib/constants';

/**
 * Navbar component props
 */
export interface NavbarProps {
  className?: string;
}

/**
 * Navigation link type
 */
interface NavItem {
  label: string;
  labelAr: string;
  href: string;
  protected?: boolean;
}

/**
 * Navbar links configuration
 */
const navLinks: NavItem[] = [
  { label: 'Home', labelAr: 'الرئيسية', href: ROUTES.home },
  { label: 'Subjects', labelAr: 'المواد الدراسية', href: '/#subjects' },
  { label: 'Stages', labelAr: 'المراحل', href: '/#stages' },
  { label: 'Leaderboard', labelAr: 'المتصدرون', href: ROUTES.leaderboard, protected: true },
  { label: 'About', labelAr: 'من نحن', href: '/#about' },
];

/**
 * Navbar component
 *
 * Features:
 * - Transparent background on top, solid on scroll
 * - Blur backdrop effect
 * - Logo with Arabic subtitle
 * - Navigation links
 * - Auth-aware buttons (login/register or user menu)
 * - Mobile hamburger menu with smooth slide-down
 */
function Navbar({ className }: NavbarProps) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Track scroll position for transparent/solid navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Check initial scroll position

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.home);
    setIsUserMenuOpen(false);
  };

  const filteredLinks = navLinks.filter(
    (link) => !link.protected || isAuthenticated
  );

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-neutral-100'
          : 'bg-transparent',
        className
      )}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link
            to={ROUTES.home}
            className="flex items-center gap-2 group"
          >
            <div className={cn(
              'text-2xl transition-transform duration-300 group-hover:scale-110',
              isScrolled ? 'text-primary-600' : 'text-white'
            )}>
              🎮
            </div>
            <div className="flex flex-col">
              <span className={cn(
                'font-display font-bold text-xl leading-tight transition-colors',
                isScrolled ? 'text-neutral-900' : 'text-white'
              )}>
                EduQuest
              </span>
              <span className={cn(
                'text-xs transition-colors',
                isScrolled ? 'text-neutral-500' : 'text-white/80'
              )}>
                منصة التعلم التفاعلي
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {filteredLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'font-medium transition-colors relative py-2',
                  isScrolled
                    ? 'text-neutral-600 hover:text-primary-600'
                    : 'text-white/90 hover:text-white',
                  'after:absolute after:bottom-0 after:left-0 after:right-0',
                  'after:h-0.5 after:bg-primary-500 after:scale-x-0 hover:after:scale-x-100',
                  'after:transition-transform after:origin-center'
                )}
              >
                {link.labelAr}
              </Link>
            ))}
          </div>

          {/* Auth Buttons / User Menu */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 transition-colors',
                    isScrolled ? 'hover:bg-neutral-50' : 'hover:bg-white/10'
                  )}
                >
                  <Avatar
                    name={user?.fullName}
                    arabicName={user?.arabicName}
                    src={user?.avatarUrl}
                    size="sm"
                  />
                  <span className={cn(
                    'font-medium',
                    isScrolled ? 'text-neutral-700' : 'text-white'
                  )}>
                    {user?.arabicName || user?.fullName}
                  </span>
                  <svg
                    className={cn(
                      'w-4 h-4 transition-transform',
                      isUserMenuOpen && 'rotate-180',
                      isScrolled ? 'text-neutral-500' : 'text-white/70'
                    )}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* User dropdown */}
                {isUserMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-neutral-100 py-2 animate-scale-in">
                    <Link
                      to={ROUTES.profile}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      الملف الشخصي
                    </Link>
                    <Link
                      to={ROUTES.dashboard}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      لوحة التحكم
                    </Link>
                    <hr className="my-1 border-neutral-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50 transition-colors text-right"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to={ROUTES.login}
                  className={cn(
                    'font-medium px-4 py-2 rounded-lg transition-all',
                    isScrolled
                      ? 'text-neutral-600 hover:text-primary-600 hover:bg-neutral-50'
                      : 'text-white hover:text-white hover:bg-white/10'
                  )}
                >
                  تسجيل الدخول
                </Link>
                <Link
                  to={ROUTES.register}
                  className="bg-white text-primary-600 hover:bg-primary-50 px-5 py-2 rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                >
                  ابدأ مجاناً
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn(
              'lg:hidden p-2 rounded-lg transition-colors',
              isScrolled
                ? 'text-neutral-600 hover:bg-neutral-50'
                : 'text-white hover:bg-white/10'
            )}
            aria-label="القائمة"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile menu - Full screen overlay */}
        {isMobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            className="fixed inset-0 z-40 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="القائمة الرئيسية"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Menu Panel */}
            <div className="absolute inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl animate-slide-left overflow-y-auto">
              {/* Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🎮</span>
                  <span className="font-display font-bold text-lg text-neutral-900">EduQuest</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
                  aria-label="إغلاق القائمة"
                >
                  <svg className="w-6 h-6 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Menu Content */}
              <nav className="p-4">
                {/* Navigation Links */}
                <div className="space-y-1 mb-6">
                  {filteredLinks.map((link, index) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-all font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      {link.label === 'Home' && <span className="text-xl">🏠</span>}
                      {link.label === 'Subjects' && <span className="text-xl">📚</span>}
                      {link.label === 'Stages' && <span className="text-xl">🎓</span>}
                      {link.label === 'Leaderboard' && <span className="text-xl">🏆</span>}
                      {link.label === 'About' && <span className="text-xl">ℹ️</span>}
                      {link.labelAr}
                    </Link>
                  ))}
                </div>

                {/* Auth Section */}
                {!isAuthenticated ? (
                  <div className="space-y-3 pt-4 border-t border-neutral-100">
                    <Link
                      to={ROUTES.login}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl border-2 border-primary-600 text-primary-600 hover:bg-primary-50 transition-all font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      تسجيل الدخول
                    </Link>
                    <Link
                      to={ROUTES.register}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl bg-primary-600 text-white hover:bg-primary-700 transition-all font-medium shadow-lg shadow-primary-600/30"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                      ابدأ مجاناً
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 pt-4 border-t border-neutral-100">
                    {/* User Info Card */}
                    <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl mb-4">
                      <Avatar
                        name={user?.fullName}
                        arabicName={user?.arabicName}
                        src={user?.avatarUrl}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-900 truncate">{user?.arabicName}</p>
                        <p className="text-sm text-neutral-500">المستوى {user?.level}</p>
                      </div>
                    </div>

                    <Link
                      to={ROUTES.profile}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-all font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      الملف الشخصي
                    </Link>
                    <Link
                      to={ROUTES.dashboard}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-all font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      لوحة التحكم
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-danger-600 hover:bg-danger-50 transition-all font-medium"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </nav>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
