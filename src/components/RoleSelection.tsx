import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { GraduationCap, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';

export function RoleSelection() {
  const { setRole } = useAuth();

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome to Examine</h1>
          <p className="text-slate-600 mt-2">To get started, please select your primary role</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="cursor-pointer hover:border-primary transition-all group overflow-hidden"
            onClick={() => setRole('student')}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap size={32} />
              </div>
              <CardTitle>I am a Student</CardTitle>
              <CardDescription>I want to take exams and improve my professional skills</CardDescription>
            </CardHeader>
            <CardContent className="text-center p-6">
              <Button className="w-full">Select Student Role</Button>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:border-primary transition-all group overflow-hidden"
            onClick={() => setRole('examiner')}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase size={32} />
              </div>
              <CardTitle>I am an Examiner</CardTitle>
              <CardDescription>I want to create exams and manage student assessments</CardDescription>
            </CardHeader>
            <CardContent className="text-center p-6">
              <Button className="w-full" variant="outline">Select Examiner Role</Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}
