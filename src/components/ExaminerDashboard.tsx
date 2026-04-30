import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from './ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Plus, Users, Clock, BookOpen, Brain, Trash2, Loader2, Sparkles } from 'lucide-react';
import { examService, Exam, Question } from '../services/examService';
import { generateQuestions } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export function ExaminerDashboard() {
  const { profile } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  
  // New Exam Form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDuration, setNewDuration] = useState('60');
  const [creating, setCreating] = useState(false);

  // Manage Exam View
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [aiTopic, setAiTopic] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    setLoading(true);
    try {
      const data = await examService.getExams();
      setExams(data?.filter(e => e.createdBy === profile?.uid) || []);
    } catch (err) {
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExam = async () => {
    if (!newTitle) return;
    setCreating(true);
    try {
      await examService.createExam({
        title: newTitle,
        description: newDesc,
        duration: parseInt(newDuration),
        questionCount: 0
      });
      setIsCreateOpen(false);
      setNewTitle('');
      setNewDesc('');
      toast.success("Exam created successfully!");
      loadExams();
    } catch (err) {
      toast.error("Failed to create exam");
    } finally {
      setCreating(false);
    }
  };

  const viewExamDetails = async (exam: Exam) => {
    setSelectedExam(exam);
    const qs = await examService.getQuestions(exam.id);
    setQuestions(qs || []);
  };

  const handleAiGeneration = async () => {
    if (!aiTopic || !selectedExam) return;
    setGeneratingAi(true);
    try {
      const newQs = await generateQuestions(aiTopic, 5);
      for (const q of newQs) {
        await examService.addQuestion(selectedExam.id, q);
      }
      toast.success("Generated 5 questions using AI!");
      viewExamDetails(selectedExam);
      loadExams();
    } catch (err) {
      toast.error("AI generation failed");
    } finally {
      setGeneratingAi(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-900" /></div>;
  }

  if (selectedExam) {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setSelectedExam(null)} className="rounded-lg h-9 text-xs font-bold uppercase tracking-wider">
              <ChevronLeft size={14} className="mr-1" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-slate-900">{selectedExam.title}</h1>
          </div>
          <Badge className="bg-slate-100 text-slate-600 border-none hover:bg-slate-100 uppercase tracking-widest text-[10px] py-1 px-3">
            {selectedExam.duration} Minutes
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <BookOpen size={16} />
              Question Repository ({questions.length})
            </h2>
            {questions.length === 0 ? (
              <Card className="bg-white border-dashed border-2 border-slate-200">
                <CardHeader className="text-center py-16">
                  <div className="mx-auto w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 text-slate-300">
                    <BookOpen size={28} />
                  </div>
                  <CardTitle className="text-slate-400 font-bold uppercase tracking-widest text-sm">Empty Repository</CardTitle>
                  <CardDescription>Populate the exam using the AI assistant or manual input</CardDescription>
                </CardHeader>
              </Card>
            ) : (
              questions.map((q, idx) => (
                <Card key={q.id} className="rounded-2xl border-slate-200 shadow-sm overflow-hidden">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-6">
                    <CardTitle className="text-sm font-bold text-slate-800">
                      <span className="text-slate-400 mr-2 uppercase tracking-tighter">Question {idx + 1}</span>
                      {q.text}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${oIdx === q.correctAnswer ? 'bg-blue-50 border-blue-200 text-blue-900 font-bold' : 'bg-white border-slate-100 text-slate-600'}`}>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 ${oIdx === q.correctAnswer ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 text-slate-400'}`}>
                            {indexToAlpha(oIdx)}
                          </div>
                          <span className="text-sm">{opt}</span>
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Master Explanation</p>
                        <p className="text-xs text-slate-600 leading-relaxed italic">{q.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-6">
            <Card className="border-accent/20 bg-accent/5 rounded-3xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Brain size={80} />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-900">
                  <Sparkles className="text-accent" size={20} />
                  Gemini AI Assistant
                </CardTitle>
                <CardDescription className="text-slate-500 font-medium leading-relaxed">
                  Generate professional-grade questions based on your specific curriculum or topic.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1">Examination Topic</Label>
                  <Input 
                    className="rounded-xl bg-white border-slate-200 h-11"
                    placeholder="e.g. AWS Security, Surgical Ethics..." 
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full h-11 rounded-xl bg-slate-900 text-white hover:bg-slate-800 font-bold uppercase text-xs tracking-widest" 
                  onClick={handleAiGeneration} 
                  disabled={generatingAi || !aiTopic}
                >
                  {generatingAi ? <Loader2 className="animate-spin mr-2" size={16} /> : <Brain className="mr-2" size={16} />}
                  Construct 5 Questions
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-slate-200 shadow-sm">
              <CardHeader>
                <p className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] mb-1">Global Performance</p>
                <CardTitle className="text-3xl font-black text-slate-900">0</CardTitle>
                <CardDescription className="font-medium text-slate-500">Verified student attempts logged.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Examiner Control</h1>
          <p className="text-slate-500 font-medium mt-1 uppercase tracking-widest text-[10px]">Secure Assessment Management System</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl bg-slate-900 hover:bg-slate-800 h-12 px-6 font-bold uppercase text-xs tracking-[0.1em]">
              <Plus className="mr-2 h-5 w-5" />
              New Certification
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-3xl border-none p-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold">Configure Assessment</DialogTitle>
              <DialogDescription className="font-medium">
                Set parameters for your professional certification exam.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1" htmlFor="title">Official Title</Label>
                <Input className="h-12 rounded-xl" id="title" placeholder="e.g. Master Architect Level 1" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1" htmlFor="desc">Scope Description</Label>
                <Input className="h-12 rounded-xl" id="desc" placeholder="Summary of required knowledge" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest ml-1" htmlFor="duration">Allotted Time (Minutes)</Label>
                <Input className="h-12 rounded-xl" id="duration" type="number" value={newDuration} onChange={(e) => setNewDuration(e.target.value)} />
              </div>
            </div>
            <DialogFooter className="mt-8 gap-3 sm:gap-0">
              <Button variant="outline" className="h-12 rounded-xl font-bold flex-1" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button className="h-12 rounded-xl bg-slate-900 flex-1 font-bold" onClick={handleCreateExam} disabled={creating}>
                {creating ? <Loader2 className="animate-spin" size={18} /> : "Publish Registration"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.length === 0 ? (
          <div className="col-span-full py-24 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
             <div className="mx-auto w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 text-slate-300">
                <BookOpen size={32} />
             </div>
             <h3 className="text-xl font-bold text-slate-900 uppercase tracking-widest">Registry Clear</h3>
             <p className="text-slate-500 font-medium mt-2 mb-8">Maintain professional standards by creating your first exam.</p>
             <Button variant="outline" className="rounded-xl h-12 px-8 font-bold border-slate-200" onClick={() => setIsCreateOpen(true)}>Initialize System</Button>
          </div>
        ) : (
          exams.map((exam) => (
            <Card key={exam.id} className="group hover:border-slate-900 transition-all border-slate-200 overflow-hidden rounded-[2rem] shadow-sm bg-white">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between mb-2">
                  <Badge className="bg-slate-50 text-slate-400 border-none font-black text-[9px] uppercase tracking-[0.2em]">Live Assessment</Badge>
                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-1">
                    <Clock size={12} className="shrink-0" />
                    {exam.duration}M
                  </span>
                </div>
                <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-accent transition-colors leading-tight">{exam.title}</CardTitle>
                <CardDescription className="line-clamp-2 font-medium text-slate-400 mt-2">{exam.description || "Comprehensive professional testing system."}</CardDescription>
              </CardHeader>
              <CardContent className="pb-6">
                <div className="flex items-center gap-5 text-[11px] font-black uppercase tracking-widest text-slate-500 bg-slate-50/50 p-4 rounded-2xl">
                   <div className="flex items-center gap-2">
                      <BookOpen size={16} className="text-slate-400" />
                      <span>{exam.questionCount} Items</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <Users size={16} className="text-slate-400" />
                      <span>0 Leads</span>
                   </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0 p-6 flex gap-2">
                <Button className="flex-1 h-11 rounded-xl bg-slate-900 text-white font-bold text-[10px] uppercase tracking-widest" onClick={() => viewExamDetails(exam)}>
                  Manage Exam
                </Button>
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={18} />
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function indexToAlpha(idx: number) {
  return String.fromCharCode(64 + idx + 1);
}

function ChevronLeft({ size, className }: { size?: number, className?: string }) {
  return <ChevronRight size={size} className={`${className} rotate-180`} />;
}
