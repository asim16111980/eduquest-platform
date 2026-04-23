/**
 * @file Landing page
 * @description Professional, visually stunning landing page for EduQuest
 * @module Landing
 */

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cn, formatNumber } from '@lib/utils';
import Navbar from '@components/layout/Navbar';
import Footer from '@components/layout/Footer';
import Button from '@components/ui/Button';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import { SUBJECTS, STAGES, ROUTES } from '@lib/constants';
import { useScrollAnimation, useCountUp } from '@hooks/useScrollAnimation';

// ============================================
// Section: Hero with Floating Stats
// ============================================

/**
 * Floating stat card component
 */
interface StatCardProps {
  value: string;
  label: string;
  delay: number;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

// @ts-expect-error - Unused component, kept for future use
function _FloatingStatCard({ value, label, delay, position }: StatCardProps) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });

  const positionClasses = {
    'top-left': 'top-1/4 left-4 lg:left-12',
    'top-right': 'top-1/4 right-4 lg:right-12',
    'bottom-left': 'bottom-1/3 left-4 lg:left-12',
    'bottom-right': 'bottom-1/3 right-4 lg:right-12',
  };

  return (
    <div
      ref={ref}
      className={cn(
        'absolute hidden md:block bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-float',
        'border border-neutral-100 hover:shadow-glow transition-shadow duration-300',
        positionClasses[position],
        isVisible ? 'animate-scale-in' : 'opacity-0'
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="text-2xl font-display font-bold text-primary-600">{value}</div>
      <div className="text-sm text-neutral-600 font-medium">{label}</div>
    </div>
  );
}

/**
 * Hero section component
 */
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800">
      {/* Geometric background pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-secondary-400 blur-3xl" />
          <div className="absolute bottom-20 left-20 w-96 h-96 rounded-full bg-primary-400 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/5" />
        </div>
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="container-custom relative py-32 lg:py-40">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <Badge
            variant="soft"
            color="secondary"
            className="mb-8 animate-fade-in inline-flex items-center gap-2 px-4 py-2"
          >
            <span className="text-lg">✨</span>
            <span>منصة تعليمية مصرية متكاملة</span>
          </Badge>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white mb-6 leading-tight animate-slide-up">
            تعلّم المناهج المصرية
            <br />
            <span className="text-secondary-300">من خلال تجربة ألعاب</span>
            <br />
            <span className="text-secondary-300">تفاعلية لا مثيل لها</span>
          </h1>

          {/* Sub-headline */}
          <p
            className="text-xl lg:text-2xl text-primary-100 mb-10 max-w-2xl mx-auto leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.1s' }}
          >
            منصة EduQuest تُحوّل الدراسة إلى مغامرة معرفية ممتعة وفعّالة
          </p>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
            <Link to={ROUTES.register}>
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto px-8 py-4 text-lg shadow-float hover:shadow-glow transition-shadow"
              >
                سجّل حسابك الآن مجاناً 🚀
              </Button>
            </Link>
            <Link to="#how-it-works">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-8 py-4 text-lg border-white text-white hover:bg-white/10 group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </span>
                  شاهد كيف تعمل المنصة
                </span>
              </Button>
            </Link>
          </div>
        </div>

      </div>

      {/* Wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}

// ============================================
// Section: Stats Bar
// ============================================

const heroStats = [
  { value: '50,000+', label: 'طالب مسجّل' },
  { value: '36', label: 'لعبة تعليمية' },
  { value: '6', label: 'مواد دراسية' },
  { value: '12', label: 'صف دراسي' },
];

function StatsBarSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <section className="py-8 bg-white border-b border-neutral-100">
      <div ref={ref} className="container-custom">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {heroStats.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                'text-center p-4',
                isVisible && 'animate-scale-in'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-3xl lg:text-4xl font-display font-bold text-primary-600 mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-neutral-600 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// Section: How It Works
// ============================================

const steps = [
  {
    step: '01',
    title: 'سجّل حسابك',
    description: 'اختر مرحلتك الدراسية وصفّك بخطوات بسيطة وسريعة',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
  },
  {
    step: '02',
    title: 'اختر مادتك',
    description: 'تصفّح الألعاب المرتبطة بمنهجك الدراسي واختر ما يناسبك',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    step: '03',
    title: 'العب وتعلّم',
    description: 'اجمع النقاط وارتقِ في المستويات بينما تتعلم بمتعة',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

function HowItWorksSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });

  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="container-custom">
        <div ref={ref} className="text-center mb-16">
          <Badge variant="outline" color="primary" className="mb-4">
            كيف تعمل المنصة
          </Badge>
          <h2
            className={cn(
              'text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-4',
              isVisible && 'animate-slide-up'
            )}
          >
            رحلتك التعليمية في ثلاث خطوات
          </h2>
          <p
            className={cn(
              'text-lg text-neutral-600 max-w-2xl mx-auto',
              isVisible && 'animate-slide-up'
            )}
            style={{ animationDelay: '0.1s' }}
          >
            ابدأ رحلتك التعليمية بسهولة وفي دقائق معدودة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <StepCard key={step.step} step={step} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <div
      ref={ref}
      className={cn(
        'relative group',
        isVisible && 'animate-slide-up'
      )}
      style={{ animationDelay: `${index * 0.15}s` }}
    >
      {/* Connector line */}
      {index < steps.length - 1 && (
        <div className="hidden md:block absolute top-12 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary-200 to-transparent" />
      )}

      <Card
        variant="elevated"
        padding="lg"
        className="relative text-center hover:-translate-y-2 transition-transform duration-300"
      >
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-sm">
            {step.step}
          </div>
        </div>

        <div className="mt-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-600 group-hover:text-white transition-colors">
            {step.icon}
          </div>
        </div>

        <div className="mb-2">
          <h3 className="text-xl font-display font-bold text-neutral-900">{step.title}</h3>
        </div>
        <p className="text-neutral-600">
          {step.description}
        </p>
      </Card>
    </div>
  );
}

// ============================================
// Section: School Stages
// ============================================

const stagesData = [
  {
    key: 'primary',
    name: 'المرحلة الابتدائية',
    grades: 'الصفوف 1-6',
    subjectsCount: 6,
    gamesCount: 15,
    color: 'primary',
    gradient: 'from-primary-500 to-primary-700',
    description: 'أساسيات التعلم بطريقة ممتعة وتحفيزية للأطفال',
  },
  {
    key: 'preparatory',
    name: 'المرحلة الإعدادية',
    grades: 'الصفوف 7-9',
    subjectsCount: 6,
    gamesCount: 12,
    color: 'secondary',
    gradient: 'from-secondary-500 to-secondary-700',
    description: 'تعمق في المواد وابناء المهارات الأكاديمية',
  },
  {
    key: 'secondary',
    name: 'المرحلة الثانوية',
    grades: 'الصفوف 10-12',
    subjectsCount: 6,
    gamesCount: 9,
    color: 'success',
    gradient: 'from-success-500 to-success-700',
    description: 'تحضير شامل للامتحانات والمرحلة الجامعية',
  },
];

function SchoolStagesSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section id="stages" className="py-24 bg-neutral-50">
      <div className="container-custom">
        <div ref={ref} className="text-center mb-16">
          <Badge variant="outline" color="primary" className="mb-4">
            المراحل الدراسية
          </Badge>
          <h2
            className={cn(
              'text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-4',
              isVisible && 'animate-slide-up'
            )}
          >
            محتوى تعليمي لجميع المراحل
          </h2>
          <p
            className={cn(
              'text-lg text-neutral-600 max-w-2xl mx-auto',
              isVisible && 'animate-slide-up'
            )}
            style={{ animationDelay: '0.1s' }}
          >
            اختر مرحلتك الدراسية واستمتع بمحتوى مخصص يناسب مستواك
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stagesData.map((stage, index) => (
            <StageCard key={stage.key} stage={stage} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StageCard({ stage, index }: { stage: typeof stagesData[0]; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });
  const StageIcon = STAGES[stage.key as keyof typeof STAGES]?.icon || '📚';

  return (
    <div
      ref={ref}
      className={cn(isVisible && 'animate-scale-in')}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <Card
        variant="elevated"
        padding="none"
        className="overflow-hidden group h-full"
      >
        {/* Card Header with Gradient */}
        <div className={cn('bg-gradient-to-br p-6 text-white', stage.gradient)}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl">
              {StageIcon}
            </div>
            <div>
              <h3 className="text-xl font-display font-bold">{stage.name}</h3>
              <p className="text-white/80 text-sm">{stage.grades}</p>
            </div>
          </div>
        </div>

        {/* Card Content */}
        <div className="p-6">
          <p className="text-neutral-600 mb-6">{stage.description}</p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 text-center p-3 bg-neutral-50 rounded-lg">
              <div className="text-2xl font-display font-bold text-neutral-900">{stage.subjectsCount}</div>
              <div className="text-sm text-neutral-500">مواد</div>
            </div>
            <div className="flex-1 text-center p-3 bg-neutral-50 rounded-lg">
              <div className="text-2xl font-display font-bold text-neutral-900">{stage.gamesCount}</div>
              <div className="text-sm text-neutral-500">لعبة</div>
            </div>
          </div>

          <Link to={`${ROUTES.games}?stage=${stage.key}`}>
            <Button
              variant="outline"
              className="w-full group-hover:bg-primary-600 group-hover:text-white group-hover:border-primary-600 transition-colors"
            >
              اكتشف الألعاب
              <svg className="w-4 h-4 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

// ============================================
// Section: Subjects Showcase
// ============================================

const subjectDetails = [
  { key: 'math', topics: ['الجبر', 'الهندسة', 'الإحصاء'] },
  { key: 'arabic', topics: ['النحو', 'الإملاء', 'الأدب'] },
  { key: 'science', topics: ['الفيزياء', 'الكيمياء', 'الأحياء'] },
  { key: 'english', topics: ['القراءة', 'الكتابة', 'المحادثة'] },
  { key: 'geography', topics: ['الخرائط', 'السكان', 'البيئة'] },
  { key: 'history', topics: ['الحضارات', 'التاريخ المصري', 'العصور'] },
];

function SubjectsSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section id="subjects" className="py-24 bg-white">
      <div className="container-custom">
        <div ref={ref} className="text-center mb-16">
          <Badge variant="outline" color="primary" className="mb-4">
            المواد الدراسية
          </Badge>
          <h2
            className={cn(
              'text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-4',
              isVisible && 'animate-slide-up'
            )}
          >
            تعلّم جميع المواد بطريقة تفاعلية
          </h2>
          <p
            className={cn(
              'text-lg text-neutral-600 max-w-2xl mx-auto',
              isVisible && 'animate-slide-up'
            )}
            style={{ animationDelay: '0.1s' }}
          >
            ألعاب مخصصة لكل مادة لتعزيز الفهم والاستمتاع بالتعلم
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjectDetails.map((subject, index) => (
            <SubjectCard key={subject.key} subject={subject} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SubjectCard({ subject, index }: { subject: typeof subjectDetails[0]; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });
  const subjectData = SUBJECTS[subject.key as keyof typeof SUBJECTS];

  return (
    <div
      ref={ref}
      className={cn(
        'group',
        isVisible && 'animate-scale-in'
      )}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <Link to={`${ROUTES.games}?subject=${subject.key}`} className="block">
        <Card
        variant="bordered"
        padding="lg"
        className="h-full group-hover:shadow-float group-hover:border-primary-300 transition-all duration-300"
      >
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-50 text-4xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            {subjectData?.icon}
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-display font-bold text-neutral-900 mb-2 group-hover:text-primary-600 transition-colors">
              {subjectData?.label}
            </h3>

            <div className="flex flex-wrap gap-2 mb-3">
              {subject.topics.map((topic) => (
                <span
                  key={topic}
                  className="text-xs px-2 py-1 bg-neutral-100 text-neutral-600 rounded-full"
                >
                  {topic}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-500">
                6 ألعاب متاحة
              </span>
              <span className="text-primary-600 text-sm font-medium group-hover:translate-x-[-4px] transition-transform inline-flex items-center gap-1">
                ابدأ اللعب
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </Card>
      </Link>
    </div>
  );
}

// ============================================
// Section: Features Grid (Why EduQuest)
// ============================================

const features = [
  {
    icon: '📋',
    title: 'محتوى متوافق مع المنهج المصري الرسمي',
    description: 'جميع الألعاب مبنية على المنهج الدراسي المعتمد من وزارة التربية والتعليم',
  },
  {
    icon: '🎮',
    title: 'ألعاب تفاعلية لتعزيز الفهم والحفظ',
    description: 'تصميمات gamification احترافية تجعل التعلم ممتعاً وفعالاً',
  },
  {
    icon: '🏆',
    title: 'نظام نقاط وإنجازات يحفّز الاستمرار',
    description: 'مكافآت، شارات، وترتيب أسبوعي لتحفيز الطلاب على المتابعة',
  },
  {
    icon: '📊',
    title: 'تقارير تقدّم مفصّلة للطالب وولي الأمر',
    description: 'متابعة دقيقة للأداء ونقاط القوة ومجالات التحسن',
  },
  {
    icon: '🔒',
    title: 'آمن وخصوصي — بيئة تعليمية موثوقة',
    description: 'حماية كاملة للبيانات وبيئة آمنة خالية من الإعلانات',
  },
  {
    icon: '📱',
    title: 'متوفر على جميع الأجهزة والمتصفحات',
    description: 'تجربة سلسة على الجوال، التابلت، والكمبيوتر',
  },
];

function FeaturesSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section id="about" className="py-24 bg-neutral-50">
      <div className="container-custom">
        <div ref={ref} className="text-center mb-16">
          <Badge variant="outline" color="primary" className="mb-4">
            لماذا EduQuest؟
          </Badge>
          <h2
            className={cn(
              'text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-4',
              isVisible && 'animate-slide-up'
            )}
          >
            مميزات تجعلنا الخيار الأفضل
          </h2>
          <p
            className={cn(
              'text-lg text-neutral-600 max-w-2xl mx-auto',
              isVisible && 'animate-slide-up'
            )}
            style={{ animationDelay: '0.1s' }}
          >
            نجمع بين التقنية الحديثة والخبرة التعليمية لتقديم تجربة فريدة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <div
      ref={ref}
      className={cn(isVisible && 'animate-slide-up')}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <Card
        variant="default"
        padding="lg"
        className="h-full group hover:-translate-y-1 hover:shadow-float transition-all duration-300"
      >
        <div className="w-14 h-14 rounded-2xl bg-primary-50 text-3xl flex items-center justify-center mb-4 group-hover:bg-primary-600 group-hover:text-white transition-colors">
          {feature.icon}
        </div>

        <h3 className="text-lg font-display font-bold text-neutral-900 mb-2">
          {feature.title}
        </h3>

        <p className="text-neutral-600 text-sm leading-relaxed">
          {feature.description}
        </p>
      </Card>
    </div>
  );
}

// ============================================
// Section: Stats Counter (Full-width band)
// ============================================

const statsData = [
  { value: 50000, suffix: '+', label: 'طالب مسجّل' },
  { value: 36, suffix: '', label: 'لعبة تعليمية' },
  { value: 98, suffix: '%', label: 'رضا الطلاب' },
  { value: 200000, suffix: '+', label: 'جلسة لعب' },
];

function StatsCounterSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <section className="py-20 bg-primary-600 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div ref={ref} className="container-custom relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {statsData.map((stat, index) => (
            <StatCounter
              key={stat.label}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatCounter({
  value,
  suffix,
  label,
  index,
  isVisible,
}: {
  value: number;
  suffix: string;
  label: string;
  index: number;
  isVisible: boolean;
}) {
  const count = useCountUp({ end: value, duration: 2000, delay: index * 200, isVisible });

  return (
    <div
      className={cn(
        'text-center',
        isVisible && 'animate-scale-in'
      )}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="text-4xl lg:text-5xl font-display font-bold text-white mb-2">
        <span dir="ltr">{formatNumber(count)}{suffix}</span>
      </div>
      <div className="text-primary-100 font-medium">{label}</div>
    </div>
  );
}

// ============================================
// Section: Testimonials
// ============================================

const testimonials = [
  {
    name: 'أحمد محمد',
    role: 'الصف السادس الابتدائي',
    avatar: 'أ',
    rating: 5,
    quote: 'EduQuest غيرت طريقة دراستي بالكامل! الألعاب تجعل المذاكرة ممتعة وأنا الآن أحصل على درجات أعلى في الرياضيات.',
  },
  {
    name: 'سارة عبدالله',
    role: 'الصف الثالث الإعدادي',
    avatar: 'س',
    rating: 5,
    quote: 'أفضل منصة تعليمية جربتها. الشرح واضح والألعاب تساعدني أفهم المواد الصعبة بسهولة.',
  },
  {
    name: 'محمد علي',
    role: 'ولي أمر طالب',
    avatar: 'م',
    rating: 5,
    quote: 'كأب، أشعر بالاطمئنان لأن ابني يتعلم في بيئة آمنة ومفيدة. التقارير تساعدني أتابع تقدمه يومياً.',
  },
];

function TestimonialsSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="py-24 bg-white">
      <div className="container-custom">
        <div ref={ref} className="text-center mb-16">
          <Badge variant="outline" color="primary" className="mb-4">
            آراء المستخدمين
          </Badge>
          <h2
            className={cn(
              'text-3xl lg:text-4xl font-display font-bold text-neutral-900 mb-4',
              isVisible && 'animate-slide-up'
            )}
          >
            ما يقوله طلابنا وأولياء الأمور
          </h2>
          <p
            className={cn(
              'text-lg text-neutral-600 max-w-2xl mx-auto',
              isVisible && 'animate-slide-up'
            )}
            style={{ animationDelay: '0.1s' }}
          >
            قصص نجاح حقيقية من مجتمع EduQuest المتنامي
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={testimonial.name} testimonial={testimonial} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial, index }: { testimonial: typeof testimonials[0]; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <div
      ref={ref}
      className={cn(isVisible && 'animate-slide-up')}
      style={{ animationDelay: `${index * 0.15}s` }}
    >
      <Card
        variant="elevated"
        padding="lg"
        className="h-full"
      >
        {/* Stars */}
        <div className="flex gap-1 mb-4">
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>

        {/* Quote */}
        <blockquote className="text-neutral-700 mb-6 leading-relaxed">
          "{testimonial.quote}"
        </blockquote>

        {/* Author */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-lg">
            {testimonial.avatar}
          </div>
          <div>
            <div className="font-bold text-neutral-900">{testimonial.name}</div>
            <div className="text-sm text-neutral-500">{testimonial.role}</div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ============================================
// Section: CTA Banner
// ============================================

function CTABannerSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <section className="py-24 bg-gradient-to-br from-secondary-500 via-secondary-600 to-secondary-700 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
      </div>

      <div ref={ref} className="container-custom relative text-center">
        <h2
          className={cn(
            'text-3xl lg:text-5xl font-display font-bold text-white mb-6',
            isVisible && 'animate-slide-up'
          )}
        >
          جاهز لتحويل دراستك إلى مغامرة؟
        </h2>

        <p
          className={cn(
            'text-xl text-secondary-100 mb-10 max-w-2xl mx-auto',
            isVisible && 'animate-slide-up'
          )}
          style={{ animationDelay: '0.1s' }}
        >
          انضم الآن إلى آلاف الطلاب الذين يتعلمون ويتقدمون يومياً مع EduQuest
        </p>

        <div
          className={cn(
            'flex flex-col sm:flex-row items-center justify-center gap-4',
            isVisible && 'animate-scale-in'
          )}
          style={{ animationDelay: '0.2s' }}
        >
          <Link to={ROUTES.register}>
            <Button
              size="lg"
              variant="primary"
              className="bg-white text-secondary-600 hover:bg-secondary-50 px-10 py-4 text-lg shadow-float hover:shadow-glow transition-all"
            >
              ابدأ رحلتك التعليمية الآن 🚀
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================
// Main Landing Page Component
// ============================================

/**
 * Landing page component
 *
 * Complete landing page with:
 * - Hero with floating stats
 * - How It Works section
 * - School Stages cards
 * - Subjects showcase
 * - Features grid
 * - Stats counter
 * - Testimonials
 * - CTA Banner
 * - Footer
 */
function Landing() {
  // Smooth scroll behavior for anchor links
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a[href^="#"]');
      if (anchor instanceof HTMLAnchorElement) {
        const href = anchor.getAttribute('href');
        if (href && href !== '#' && href.length > 1) {
          const targetId = href.slice(1);
          const element = document.getElementById(targetId);
          if (element) {
            e.preventDefault();
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Skip to content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:left-auto focus:z-50 bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg"
      >
        انتقل للمحتوى الرئيسي
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <StatsBarSection />
        <HowItWorksSection />
        <SchoolStagesSection />
        <SubjectsSection />
        <FeaturesSection />
        <StatsCounterSection />
        <TestimonialsSection />
        <CTABannerSection />
      </main>

      <Footer />
    </div>
  );
}

export default Landing;
