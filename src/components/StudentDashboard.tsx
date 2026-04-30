import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, BookOpen, ChevronRight, Loader2, History, TrendingUp, Award } from 'lucide-react';
import { examService, Exam, Attempt } from '../services/examService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { ExamSession } from './ExamSession';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function StudentDashboard() {
  const { profile } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeExam, setActiveExam] = useState<Exam | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const examList = await examService.getExams();
      const attemptList = await examService.getAttempts(profile?.uid);
      setExams(examList || []);
      setAttempts(attemptList || []);
    } catch (err) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const startExam = (exam: Exam) => {
    if (exam.questionCount === 0) {
      toast.error("This exam has no questions yet.");
      return;
    }
    setActiveExam(exam);
  };

  if (activeExam) {
     return <ExamSession exam={activeExam} onComplete={() => {
       setActiveExam(null);
       loadData();
     }} />;
  }

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-900" /></div>;
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Student Portal</h1>
          <p className="text-slate-500 font-medium mt-1 uppercase tracking-widest text-[10px]">Professional Certification & Assessment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<TrendingUp className="text-blue-600" />} 
          label="Composite Accuracy" 
          value={attempts.length > 0 ? `${Math.round(attempts.reduce((a, b) => a + (b.score / b.totalQuestions || 0), 0) / attempts.length * 100)}%` : '0%'} 
        />
        <StatCard 
          icon={<History className="text-slate-600" />} 
          label="Total Engagements" 
          value={attempts.length.toString()} 
        />
        <StatCard 
          icon={<Award className="text-blue-600" />} 
          label="Competencies Met" 
          value={attempts.filter(a => a.score / a.totalQuestions >= 0.7).length.toString()} 
        />
      </div>

      <Tabs defaultValue="available" className="w-full">
        <div className="flex items-center justify-between mb-8 border-b border-slate-200">
          <TabsList className="bg-transparent h-auto p-0 flex gap-8">
            <TabsTrigger value="available" className="bg-transparent data-[state=active]:bg-transparent border-b-2 border-transparent data-[state=active]:border-slate-900 rounded-none px-0 py-4 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 data-[state=active]:text-slate-900 shadow-none transition-all">
              Available Assessments
            </TabsTrigger>
            <TabsTrigger value="history" className="bg-transparent data-[state=active]:bg-transparent border-b-2 border-transparent data-[state=active]:border-slate-900 rounded-none px-0 py-4 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 data-[state=active]:text-slate-900 shadow-none transition-all">
              Academic History
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="available" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.length === 0 ? (
              <div className="col-span-full py-24 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No active assessments found in registry</p>
              </div>
            ) : (
              exams.map((exam) => (
                <Card key={exam.id} className="group hover:border-slate-900 transition-all border-slate-200 overflow-hidden rounded-[2rem] shadow-sm bg-white">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between mb-4">
                       <Badge className="bg-slate-50 text-slate-400 border-none font-black text-[9px] uppercase tracking-[0.2em]">Official Certification</Badge>
                       <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-1">
                          <Clock size={12} />
                          {exam.duration}M
                       </span>
                    </div>
                    <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-accent transition-colors leading-tight">{exam.title}</CardTitle>
                    <CardDescription className="line-clamp-2 font-medium text-slate-400 mt-2">{exam.description || "In-depth professional evaluation."}</CardDescription>
                  </CardHeader>
                  <CardContent className="pb-6">
                     <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-50/50 p-3 rounded-xl inline-flex">
                        <BookOpen size={14} className="text-slate-400" />
                        <span>{exam.questionCount} Validated Items</span>
                     </div>
                  </CardContent>
                  <CardFooter className="p-6 pt-0">
                    <Button className="w-full h-11 rounded-xl bg-slate-900 text-white font-bold text-[10px] uppercase tracking-widest hover:bg-slate-800" onClick={() => startExam(exam)}>
                      Initialize Attempt
                      <ChevronRight size={16} className="ml-1" />
                    </Button>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="focus-visible:outline-none">
          <div className="space-y-3">
             {attempts.length === 0 ? (
               <div className="py-24 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                 <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No previous engagement records identified</p>
               </div>
             ) : (
               attempts.sort((a, b) => b.startedAt - a.startedAt).map((attempt) => {
                 const percentage = attempt.score / attempt.totalQuestions;
                 const isPass = percentage >= 0.7;
                 return (
                   <Card key={attempt.id} className="rounded-2xl border-slate-200 shadow-sm overflow-hidden hover:border-slate-300 transition-colors">
                     <CardContent className="p-5 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isPass ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400'}`}>
                             <Award size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-base">{attempt.examTitle}</h4>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{new Date(attempt.startedAt).toLocaleDateString()} • RECORD ID: {attempt.id.slice(0, 8).toUpperCase()}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-6">
                         <div className="text-right hidden sm:block">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Score Analysis</p>
                            <p className="text-sm font-black text-slate-900">{attempt.score} / {attempt.totalQuestions} <span className="text-slate-400 ml-1 font-normal uppercase text-[9px]">Units</span></p>
                         </div>
                         <div className={`px-4 py-2 rounded-lg font-black text-sm w-20 text-center ${isPass ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                            {Math.round(percentage * 100)}%
                         </div>
                       </div>
                     </CardContent>
                   </Card>
                 );
               })
             )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <Card className="rounded-[2rem] border-none shadow-sm bg-white overflow-hidden relative group">
      <div className="absolute top-0 left-0 w-1 h-full bg-slate-100 group-hover:bg-slate-900 transition-colors"></div>
      <CardContent className="p-7 flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
          <p className="text-3xl font-black text-slate-900 leading-none">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
