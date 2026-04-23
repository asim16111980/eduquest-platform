/**
 * @file Play Page
 * @description Game player with pre-game, during-game, and results states
 * @module PlayPage
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useGameSessionStore } from '@store/gameSessionStore';
import { useGamificationStore } from '@store/gamificationStore';
import { useToast } from '@hooks/useToast';
import { useGameTimer } from '@hooks/useGameTimer';
import { useAuth } from '@hooks/useAuth';
import { fetchGameById } from '@lib/gameService';
import { SUBJECTS, DIFFICULTIES, ROUTES } from '@lib/constants';
import { cn } from '@lib/utils';
import Button from '@components/ui/Button';
import {
  MultipleChoice,
  CardMatch,
  FillGrid,
  ImageToText,
  TextToImage,
  Ordering,
} from '@components/games';
import type { Game, GameType } from '../../types';

type GamePhase = 'intro' | 'playing' | 'results';

export function PlayPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  useToast();
  const { user } = useAuth();
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const continueButtonRef = useRef<HTMLButtonElement>(null);

  const {
    currentQuestionIndex,
    isComplete,
    startSession,
    submitAnswer,
    nextQuestion,
    getCurrentQuestion,
    getSessionStats,
    resetSession,
  } = useGameSessionStore();

  const { timeRemaining, isTimeLow, pause, resume } = useGameTimer();
  const addGameSession = useGamificationStore((state) => state.addGameSession);

  // Fetch game data
  useEffect(() => {
    if (!gameId) return;

    const loadGame = async () => {
      setIsLoading(true);
      const { game, error } = await fetchGameById(gameId);

      if (error || !game) {
        setError(error || 'Game not found');
      } else {
        setGame(game);
      }
      setIsLoading(false);
    };

    loadGame();
  }, [gameId]);

  // Start session when entering playing phase
  const handleStartGame = useCallback(() => {
    if (!game || !user) return;
    startSession(game, user.id);
    setPhase('playing');
  }, [game, user, startSession]);

  // Handle answer submission
  const handleAnswer = useCallback(
    (answer: string | string[], isCorrect: boolean) => {
      const currentQuestion = getCurrentQuestion();
      if (!currentQuestion) return;

      submitAnswer(currentQuestion.id, answer, isCorrect);

      // Move to next question after delay
      setTimeout(() => {
        nextQuestion();
      }, 1500);
    },
    [getCurrentQuestion, submitAnswer, nextQuestion]
  );

  // Handle game completion
  useEffect(() => {
    if (isComplete && phase === 'playing') {
      const stats = getSessionStats();
      if (stats && game) {
        // Add session to gamification store
        addGameSession({
          gameId: game.id,
          gameTitle: game.arabicTitle,
          subject: game.subject,
          difficulty: game.difficulty,
          score: stats.score,
          maxScore: stats.totalQuestions * 100,
          completed: stats.correctAnswers === stats.totalQuestions,
          duration: stats.timeTaken,
        });
      }
      setPhase('results');
    }
  }, [isComplete, phase, getSessionStats, addGameSession, game]);

  // Handle quit
  const handleQuit = () => {
    pause();
    setShowQuitModal(true);
  };

  const confirmQuit = () => {
    resetSession();
    navigate(ROUTES.dashboard);
  };

  const cancelQuit = () => {
    setShowQuitModal(false);
    resume();
    continueButtonRef.current?.focus();
  };

  // Focus management for modal
  useEffect(() => {
    if (showQuitModal) {
      document.body.style.overflow = 'hidden';
      continueButtonRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showQuitModal]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showQuitModal) {
        cancelQuit();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showQuitModal]);

  // Wrapper for MultipleChoice (only needs isCorrect)
  const handleMultipleChoice = useCallback(
    (isCorrect: boolean) => {
      const currentQuestion = getCurrentQuestion();
      if (!currentQuestion) return;
      submitAnswer(currentQuestion.id, '', isCorrect);
      setTimeout(() => nextQuestion(), 1500);
    },
    [getCurrentQuestion, submitAnswer, nextQuestion]
  );

  // Wrapper for CardMatch
  const handleCardMatch = useCallback(
    (_attempts: number, _timeTaken: number) => {
      const currentQuestion = getCurrentQuestion();
      if (!currentQuestion) return;
      submitAnswer(currentQuestion.id, 'completed', true);
      setTimeout(() => nextQuestion(), 1500);
    },
    [getCurrentQuestion, submitAnswer, nextQuestion]
  );

  // Render game component based on type
  const renderGameComponent = () => {
    const currentQuestion = getCurrentQuestion();
    if (!currentQuestion) return null;

    const gameType = game?.gameType as GameType;

    switch (gameType) {
      case 'MultipleChoice':
        return (
          <MultipleChoice question={currentQuestion} onAnswer={handleMultipleChoice} />
        );
      case 'CardMatch':
        return <CardMatch question={currentQuestion} onComplete={handleCardMatch} />;
      case 'FillGrid':
        return <FillGrid question={currentQuestion} onSubmit={handleAnswer} />;
      case 'ImageToText':
        return <ImageToText question={currentQuestion} onSubmit={handleAnswer} />;
      case 'TextToImage':
        return <TextToImage question={currentQuestion} onSubmit={handleAnswer} />;
      case 'Ordering':
        return <Ordering question={currentQuestion} onSubmit={handleAnswer} />;
      default:
        return (
          <MultipleChoice question={currentQuestion} onAnswer={handleMultipleChoice} />
        );
    }
  };

  // Render different phases
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl mb-4 block">😕</span>
          <h1 className="text-xl font-bold mb-2">لم نجد اللعبة</h1>
          <Link to={ROUTES.dashboard} className="text-primary-600">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  // Phase: Intro
  if (phase === 'intro') {
    const subjectData = SUBJECTS[game.subject];
    const difficultyData = DIFFICULTIES[game.difficulty];

    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl border border-neutral-200 p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <span className="text-5xl mb-4 block">{subjectData.icon}</span>
              <h1 className="text-2xl font-bold text-neutral-900 mb-2">{game.arabicTitle}</h1>
              <p className="text-neutral-600">{game.arabicDescription}</p>
            </div>

            {/* Game Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-neutral-50 rounded-lg p-3 text-center">
                <p className="text-xs text-neutral-500">المادة</p>
                <p className="font-medium">{subjectData.label}</p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-3 text-center">
                <p className="text-xs text-neutral-500">المستوى</p>
                <p className={cn(
                  'font-medium',
                  difficultyData.color === 'success' && 'text-success-600',
                  difficultyData.color === 'warning' && 'text-warning-600',
                  difficultyData.color === 'danger' && 'text-danger-600'
                )}>
                  {difficultyData.label}
                </p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-3 text-center">
                <p className="text-xs text-neutral-500">النقاط</p>
                <p className="font-medium">{game.pointsReward} 💎</p>
              </div>
              <div className="bg-neutral-50 rounded-lg p-3 text-center">
                <p className="text-xs text-neutral-500">الوقت</p>
                <p className="font-medium">
                  {game.timeLimit > 0 ? `${Math.floor(game.timeLimit / 60)} د` : '∞'}
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-primary-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-primary-900 mb-2">تعليمات اللعبة</h3>
              <ul className="text-sm text-primary-800 space-y-1">
                <li>اقرأ السؤال بعناية قبل الإجابة</li>
                <li>ستحصل على نقاط أكثر بالإجابة السريعة</li>
                <li>يمكنك إيقاف اللعبة مؤقتاً بالضغط على زر الإيقاف</li>
                <li>نتائجك ستحفظ تلقائياً</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Link to={`/games/${game.subject}`} className="flex-1">
                <Button variant="outline" fullWidth>العودة</Button>
              </Link>
              <Button variant="primary" fullWidth onClick={handleStartGame}>
                ابدأ اللعبة
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Phase: Playing
  if (phase === 'playing') {
    const currentQuestion = getCurrentQuestion();
    const totalQuestions = game.questions.length;
    const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

    return (
      <div className="min-h-screen bg-neutral-50">
        {/* Top Bar */}
        <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Progress */}
              <div className="flex items-center gap-3">
                <span className="text-sm text-neutral-600">
                  السؤال {currentQuestionIndex + 1} من {totalQuestions}
                </span>
                <div className="w-32 h-2 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Timer */}
              {game.timeLimit > 0 && (
                <div
                  className={cn(
                    'flex items-center gap-1 font-mono text-lg',
                    isTimeLow && 'text-danger-600 animate-pulse'
                  )}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  {Math.floor(timeRemaining / 60)}:
                  {(timeRemaining % 60).toString().padStart(2, '0')}
                </div>
              )}

              {/* Pause / Quit */}
              <button
                onClick={handleQuit}
                className="p-2 text-neutral-600 hover:text-danger-600 rounded-lg hover:bg-neutral-100"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* Game Area */}
        <main className="max-w-4xl mx-auto px-4 py-8">
          {currentQuestion ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6">
              {renderGameComponent()}
            </div>
          ) : (
            <div className="text-center py-12">اكتملت اللعبة!</div>
          )}
        </main>

        {/* Quit Modal */}
        {showQuitModal && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quit-modal-title"
            aria-describedby="quit-modal-description"
            onClick={cancelQuit}
          >
            <div
              className="bg-white rounded-2xl p-6 max-w-sm w-full text-center"
              onClick={(e) => e.stopPropagation()}
              role="document"
            >
              <div className="w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-warning-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 id="quit-modal-title" className="text-lg font-bold mb-2">
                هل تريد الخروج؟
              </h3>
              <p id="quit-modal-description" className="text-neutral-600 mb-6">
                سيُحتسب تقدمك الحالي
              </p>
              <div className="flex gap-3">
                <Button ref={continueButtonRef} variant="outline" fullWidth onClick={cancelQuit}>
                  استمرار اللعب
                </Button>
                <Button variant="danger" fullWidth onClick={confirmQuit}>
                  خروج
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Phase: Results
  if (phase === 'results') {
    const stats = getSessionStats();
    if (!stats) return null;

    const earnedPoints = Math.round((stats.score / 100) * (game.pointsReward || 0));
    const isHighScore = stats.accuracy >= 80;

    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
            {/* Celebration Header */}
            <div
              className={cn(
                'p-8 text-center',
                isHighScore ? 'bg-gradient-to-br from-success-500 to-success-600' : 'bg-primary-500'
              )}
            >
              <div className="text-6xl mb-4">{isHighScore ? '🎉' : '👏'}</div>
              <h1 className="text-2xl font-bold text-white mb-2">{isHighScore ? 'أداء ممتاز!' : 'أحسنت!'}</h1>
              <p className="text-white/90">أكملت اللعبة بنجاح</p>
            </div>

            {/* Stats */}
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary-600">{stats.score}%</p>
                  <p className="text-sm text-neutral-600">النتيجة</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-success-600">+{earnedPoints}</p>
                  <p className="text-sm text-neutral-600">نقاط مكتسبة</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-neutral-900">{stats.timeTaken}s</p>
                  <p className="text-sm text-neutral-600">الوقت</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-neutral-900">
                    {stats.correctAnswers}/{stats.totalQuestions}
                  </p>
                  <p className="text-sm text-neutral-600">الإجابات</p>
                </div>
              </div>

              {/* Accuracy Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-neutral-600">نسبة الدقة</span>
                  <span className="font-medium">{stats.accuracy}%</span>
                </div>
                <div className="h-3 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-1000',
                      stats.accuracy >= 80 ? 'bg-success-500' : stats.accuracy >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                    )}
                    style={{ width: `${stats.accuracy}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="primary" fullWidth onClick={() => window.location.reload()}>
                  العب مجدداً
                </Button>
                <Link to={`/games/${game.subject}`} className="flex-1">
                  <Button variant="outline" fullWidth>لعبة أخرى</Button>
                </Link>
                <Link to={ROUTES.dashboard} className="flex-1">
                  <Button variant="ghost" fullWidth>العودة للمواد</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default PlayPage;
