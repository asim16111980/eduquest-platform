/**
 * @file Welcome Header
 * @description Welcome section with user greeting and daily quote
 * @module WelcomeHeader
 */

import { useMemo } from 'react';
import { useAuth } from '@hooks/useAuth';
import { STAGES } from '@lib/constants';

const MOTIVATIONAL_QUOTES = [
  {
    text: 'التعلم ليس تحصيلاً للمعلومات، بل تدريب للعقل على التفكير.',
    author: 'ألبرت أينشتاين',
  },
  {
    text: 'كل يوم هو فرصة جديدة للتعلم شيئاً مذهلاً.',
    author: 'أنونيموس',
  },
  {
    text: 'النجاح ليس نهائياً، والفشل ليس قاتلاً: ما يهم هو الشجاعة للاستمرار.',
    author: 'وينستون تشرشل',
  },
  {
    text: 'التعليم هو السلاح الأقوى الذي يمكنك استخدامه لتغيير العالم.',
    author: 'نيلسون مانديلا',
  },
  {
    text: 'المعرفة هي الكنز الوحيد الذي يزداد كلما تقاسمه مع الآخرين.',
    author: 'علي بن أبي طالب',
  },
];

/**
 * Get daily quote based on date
 */
function getDailyQuote(): { text: string; author: string } {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
}

export function WelcomeHeader() {
  const { user } = useAuth();
  const quote = useMemo(() => getDailyQuote(), []);

  if (!user) return null;

  const stageName = STAGES[user.stage as keyof typeof STAGES]?.label || '';

  return (
    <section className="mb-8">
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-display font-bold mb-1">
          مرحباً، {user.arabicName}! 👋
        </h1>
        <p className="text-primary-100 mb-4">
          الصف {user.grade} — {stageName}
        </p>

        {/* Daily Quote */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <p className="text-lg leading-relaxed mb-2">"{quote.text}"</p>
          <p className="text-sm text-primary-200">— {quote.author}</p>
        </div>
      </div>
    </section>
  );
}

export default WelcomeHeader;
