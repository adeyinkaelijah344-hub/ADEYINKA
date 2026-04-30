import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ExaminerDashboard } from './ExaminerDashboard';
import { StudentDashboard } from './StudentDashboard';
import { Button } from './ui/button';
import { LogOut, User, LayoutDashboard, Settings } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';

export function Dashboard() {
  const { profile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-5 flex flex-col gap-8 md:h-screen sticky top-0 shrink-0">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold text-xl">E</div>
          <span className="font-bold text-xl tracking-tight text-slate-900">Examine</span>
        </div>

        <nav className="flex flex-col gap-1.5 flex-grow">
          <SidebarItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
          />
          <SidebarItem 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')}
            icon={<User size={18} />} 
            label="My Profile" 
          />
          <SidebarItem 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')}
            icon={<Settings size={18} />} 
            label="Settings" 
          />
        </nav>

        <div className="pt-4 border-t border-slate-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors group">
                <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.displayName}`} alt="avatar" />
                </div>
                <div className="hidden lg:block overflow-hidden">
                  <p className="text-xs font-bold text-slate-900 truncate w-28 uppercase tracking-wide">{profile?.displayName}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{profile?.role}</p>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl border-slate-200">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-slate-400">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-6 md:p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            profile?.role === 'examiner' ? <ExaminerDashboard /> : <StudentDashboard />
          )}
          {activeTab === 'profile' && (
             <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm">
               <h1 className="text-2xl font-bold mb-6 text-slate-900">Account Profile</h1>
               <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ProfileField label="User ID" value={profile?.uid || ''} />
                    <ProfileField label="Email Address" value={profile?.email || ''} />
                    <ProfileField label="Display Name" value={profile?.displayName || ''} />
                    <ProfileField label="Account Role" value={profile?.role || ''} />
                    <ProfileField label="Join Date" value={new Date(profile?.createdAt || 0).toLocaleDateString()} />
                 </div>
               </div>
             </div>
          )}
          {activeTab === 'settings' && (
             <div className="p-10 bg-white rounded-3xl border border-slate-200 shadow-sm text-center">
               <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Settings className="text-slate-300" size={32} />
               </div>
               <h1 className="text-2xl font-bold mb-2 text-slate-900">Settings</h1>
               <p className="text-slate-500 max-w-sm mx-auto">Application preferences and security configuration will be available soon.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
        active 
          ? 'bg-slate-900 text-white shadow-sm' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function ProfileField({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1.5 p-4 bg-slate-50 rounded-2xl border border-slate-100">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}
