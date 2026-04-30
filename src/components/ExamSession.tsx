import { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  CheckCircle2, 
  XCircle,
  Home,
  Flag
} from 'lucide-react';
import { examService, Exam, Question } from '../services/examService';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';

export function ExamSession({ exam, onComplete }: { exam: Exam, onComplete: () => void }) {
  const { profile } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(exam.duration * 60);
  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const init = async () => {
      try {
        const qs = await examService.getQuestions(exam.id);
        const id = await examService.startAttempt(exam.id, exam.title);
        setQuestions(qs || []);
        setAttemptId(id || null);
      } catch (err) {
        toast.error("Failed to start exam session");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [exam]);

  const submitExam = useCallback(async () => {
    if (!attemptId || isFinished) return;
    
    let calculatedScore = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        calculatedScore++;
      }
    });

    try {
      await examService.submitAttempt(attemptId, answers, calculatedScore, questions.length);
      setScore(calculatedScore);
      setIsFinished(true);
      toast.success("Exam submitted successfully!");
    } catch (err) {
      toast.error("Failed to submit exam");
    }
  }, [attemptId, answers, questions, isFinished]);

  useEffect(() => {
    if (loading || isFinished) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isFinished, submitExam]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentIdx];
  const progress = ((Object.keys(answers).length) / questions.length) * 100;

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mb-4"></div>
      <p className="text-slate-500 font-medium">Securing examination environment...</p>
    </div>
  );

  if (isFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    const isPass = percentage >= 70;

    return (
      <div className="max-w-2xl mx-auto py-20 px-6 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-8 ${isPass ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
             {isPass ? <CheckCircle2 size={64} /> : <XCircle size={64} />}
          </div>
          <h1 className="text-4xl font-bold mb-4">{isPass ? 'Examination Passed' : 'Assessment Result'}</h1>
          <p className="text-slate-500 mb-8">You have completed the <strong>{exam.title}</strong>.</p>
          
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm mb-10">
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                  <p className="text-sm font-medium text-slate-500">Correct Answers</p>
                  <p className="text-3xl font-bold text-slate-900">{score} / {questions.length}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                   <p className="text-sm font-medium text-slate-500">Percentage</p>
                   <p className={`text-3xl font-bold ${isPass ? 'text-green-600' : 'text-red-600'}`}>{percentage}%</p>
                </div>
             </div>
          </div>

          <Button size="lg" className="rounded-xl px-10 bg-slate-900 text-white hover:bg-slate-800" onClick={onComplete}>
             <Home className="mr-2" size={20} />
             Back to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-xl">E</div>
          <div>
            <h1 className="text-xs font-bold uppercase tracking-wider text-slate-400">Certification Board Exam</h1>
            <p className="text-base font-bold leading-none">{exam.title}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Time Remaining</p>
            <p className={`text-2xl font-mono font-bold ${timeLeft < 300 ? 'text-red-600 animate-pulse' : 'text-blue-600'}`}>
              {formatTime(timeLeft)}
            </p>
          </div>
          <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold">{profile?.displayName}</p>
              <p className="text-xs text-slate-500 uppercase">Verifying Candidate</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.displayName}`} alt="avatar" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar Question Map */}
        <aside className="w-72 bg-white border-r border-slate-200 flex flex-col p-5 overflow-y-auto shrink-0 shadow-sm hidden md:flex">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Question Map</h2>
            <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded">{Object.keys(answers).length} / {questions.length} Answered</span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 mb-8">
            {questions.map((q, idx) => {
              let statusClass = "q-unvisited";
              if (currentIdx === idx) statusClass = "q-current";
              else if (flagged[q.id]) statusClass = "q-flagged";
              else if (answers[q.id] !== undefined) statusClass = "q-answered";
              
              return (
                <div 
                  key={q.id} 
                  className={`q-box ${statusClass} cursor-pointer`}
                  onClick={() => setCurrentIdx(idx)}
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-3">Legend</h3>
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-600">
                  <div className="w-3 h-3 q-answered"></div> Answered
                </div>
                <div className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-600">
                  <div className="w-3 h-3 q-current border"></div> Current
                </div>
                <div className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-600">
                  <div className="w-3 h-3 q-flagged border"></div> Flagged
                </div>
                <div className="flex items-center gap-2.5 text-[11px] font-semibold text-slate-600">
                  <div className="w-3 h-3 q-unvisited border"></div> Not Visited
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Question Area */}
        <section className="flex-1 flex flex-col overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full">
            <Progress value={progress} className="h-1 rounded-none bg-slate-100" />
          </div>

          <div className="flex-1 p-6 md:p-12 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIdx}
                initial={{ x: 10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -10, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="max-w-3xl mx-auto"
              >
                <div className="flex items-center gap-2 mb-8">
                  <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-bold rounded uppercase tracking-wider">Question {currentIdx + 1}</span>
                  <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">• Single Choice • 5 Marks</span>
                </div>
                
                <h2 className="text-2xl font-bold leading-tight mb-10 text-slate-800">
                  {currentQuestion.text}
                </h2>

                <RadioGroup 
                  value={answers[currentQuestion.id]?.toString()} 
                  onValueChange={(val) => setAnswers(prev => ({ ...prev, [currentQuestion.id]: parseInt(val) }))}
                  className="space-y-3"
                >
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = answers[currentQuestion.id] === idx;
                    return (
                      <label 
                        key={idx}
                        className={`option-card w-full flex items-center p-5 rounded-xl bg-white text-left cursor-pointer ${isSelected ? 'selected' : ''}`}
                      >
                        <RadioGroupItem value={idx.toString()} id={`opt-${idx}`} className="sr-only" />
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center mr-5 font-bold shrink-0 transition-colors ${
                          isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-400'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <p className={`font-medium ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                          {opt}
                        </p>
                      </label>
                    );
                  })}
                </RadioGroup>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Action Footer */}
          <footer className="h-20 bg-white border-t border-slate-200 flex items-center justify-between px-6 md:px-12 shrink-0">
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                disabled={currentIdx === 0} 
                onClick={() => setCurrentIdx(prev => prev - 1)}
                className="font-bold text-xs uppercase px-6 border-slate-300 h-10 rounded-lg hover:bg-slate-50"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setFlagged(prev => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }))}
                className={`font-bold text-xs uppercase px-6 h-10 rounded-lg transition-colors ${
                  flagged[currentQuestion.id] 
                    ? 'bg-yellow-50 border-yellow-500 text-yellow-700 hover:bg-yellow-100' 
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Flag className={`mr-1 h-3.5 w-3.5 ${flagged[currentQuestion.id] ? 'fill-current' : ''}`} />
                {flagged[currentQuestion.id] ? 'Flagged' : 'Flag for Review'}
              </Button>
            </div>
            
            <div className="flex items-center gap-3">
              {currentIdx < questions.length - 1 ? (
                <Button 
                  onClick={() => setCurrentIdx(prev => prev + 1)}
                  className="px-8 h-10 bg-slate-900 text-white rounded-lg font-bold text-xs uppercase hover:bg-slate-800"
                >
                  Next Question
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={submitExam}
                  className="px-8 h-10 bg-blue-600 text-white rounded-lg font-bold text-xs uppercase hover:bg-blue-700"
                >
                  Finish Attempt
                  <Send className="ml-2 h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
