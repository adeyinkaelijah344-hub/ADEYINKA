import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import { ShieldCheck, Zap, BarChart3, Globe } from 'lucide-react';

export function LandingPage() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center font-bold text-xl">E</div>
          <span className="font-bold text-xl tracking-tight text-slate-900">Examine</span>
        </div>
        <Button onClick={login}>Sign In</Button>
      </nav>

      {/* Hero */}
      <main>
        <section className="px-6 py-20 lg:py-32 max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-6">
              AI-Powered Examination Platform
            </span>
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-8 leading-tight">
              Master Your Skills with <span className="text-primary">Precision</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Examine helps organizations and educators create high-stakes professional assessments with confidence. Powered by AI for intelligent question generation and detailed analytics.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="px-8 text-lg py-6 h-auto" onClick={login}>
                Get Started for Free
              </Button>
              <Button size="lg" variant="outline" className="px-8 text-lg py-6 h-auto">
                View Live Demo
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="bg-slate-50 py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              <FeatureCard 
                icon={<Zap className="text-orange-500" />} 
                title="AI Questions" 
                description="Generate comprehensive exam questions from any topic in seconds using Gemini AI."
              />
              <FeatureCard 
                icon={<ShieldCheck className="text-green-500" />} 
                title="Secure Testing" 
                description="Locked-down exam environment with time limits and automated proctoring features."
              />
              <FeatureCard 
                icon={<BarChart3 className="text-blue-500" />} 
                title="Rich Analytics" 
                description="Deep dive into student performance with granular data and improvement insights."
              />
              <FeatureCard 
                icon={<Globe className="text-purple-500" />} 
                title="Universal Access" 
                description="Responsive design allows students to take exams on any device, anywhere."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-12 px-6 text-center text-slate-400 text-sm">
        <p>&copy; 2026 Examine Platform. Built with Precision & AI.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 group hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 group-hover:bg-slate-100 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 line-height-relaxed">{description}</p>
    </div>
  );
}
