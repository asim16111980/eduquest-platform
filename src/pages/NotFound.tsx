/**
 * @file NotFound page
 * @description 404 error page with friendly message
 * @module NotFound
 */

import { Link } from 'react-router-dom';
import Navbar from '@components/layout/Navbar';
import Footer from '@components/layout/Footer';
import Button from '@components/ui/Button';
import { ROUTES } from '@lib/constants';

/**
 * NotFound page component
 *
 * Features:
 * - Friendly 404 message
 * - Return home button
 * - Visual decoration
 */
function NotFound() {
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center">
        <div className="container-custom py-12">
          <div className="max-w-md mx-auto text-center">
            {/* 404 Illustration */}
            <div className="relative mb-8">
              <div className="text-9xl font-display font-bold text-primary-200 select-none">
                404
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl">🔍</span>
              </div>
            </div>

            {/* Message */}
            <h1 className="text-3xl font-display font-bold text-neutral-900 mb-4">
              الصفحة غير موجودة
            </h1>
            <p className="text-lg text-neutral-600 mb-8">
              عذراً، لا يمكننا العثور على الصفحة التي تبحث عنها.
              <br />
              قد تكون الصفحة محذوفة أو تم تغيير الرابط.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={ROUTES.home}>
                <Button size="lg" variant="primary">
                  العودة للرئيسية
                </Button>
              </Link>
              <Link to={ROUTES.games}>
                <Button size="lg" variant="outline">
                  تصفح الألعاب
                </Button>
              </Link>
            </div>

            {/* Helpful links */}
            <div className="mt-12 pt-8 border-t border-neutral-200">
              <p className="text-sm text-neutral-500 mb-4">روابط قد تفيدك:</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  to={ROUTES.games}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  📚 المواد الدراسية
                </Link>
                <Link
                  to={ROUTES.leaderboard}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  🏆 لوحة الترتيب
                </Link>
                <a
                  href="/contact"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  📧 اتصل بنا
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default NotFound;
