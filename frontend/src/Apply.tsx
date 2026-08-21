import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Briefcase, LineChart, Stethoscope, Palette, ArrowRight, UploadCloud, FileText, Image as ImageIcon, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// --- MOCK DATA FOR GAMIFIED ONBOARDING ---
const INDUSTRIES = [
  { id: 'tech', label: 'Technology', icon: <Briefcase size={24} />, roles: ['Frontend Engineer', 'Backend Engineer', 'Product Manager', 'Data Scientist'] },
  { id: 'finance', label: 'Finance', icon: <LineChart size={24} />, roles: ['Investment Banker', 'Quantitative Analyst', 'Financial Advisor', 'Accountant'] },
  { id: 'healthcare', label: 'Healthcare', icon: <Stethoscope size={24} />, roles: ['Registered Nurse', 'Medical Doctor', 'Hospital Administrator', 'Clinical Researcher'] },
  { id: 'creative', label: 'Creative', icon: <Palette size={24} />, roles: ['UX/UI Designer', 'Art Director', 'Copywriter', 'Brand Strategist'] },
];

export default function Apply() {
  const navigate = useNavigate();
  
  // --- WIZARD STATE ---
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // --- AUTH STATE ---
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  // --- PROFILE STATE ---
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');

  // --- UPLOAD STATE ---
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdMode, setJdMode] = useState<'text' | 'image'>('text');
  const [jdText, setJdText] = useState('');
  const [jdImage, setJdImage] = useState<File | null>(null);

  // --- API HANDLERS ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const body = isLogin 
        ? new URLSearchParams({ username: email, password: password }) // OAuth2 requires form data
        : JSON.stringify({ email, password });

      const headers = isLogin 
        ? { 'Content-Type': 'application/x-www-form-urlencoded' }
        : { 'Content-Type': 'application/json' };

      const res = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers,
        body,
      });

      if (!res.ok) throw new Error('Authentication failed. Check credentials.');
      
      const data = await res.json();
      if (isLogin) {
        setToken(data.access_token);
        setStep(2);
      } else {
        // Auto-login after signup
        const loginRes = await fetch('http://127.0.0.1:8000/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ username: email, password: password })
        });
        const loginData = await loginRes.json();
        setToken(loginData.access_token);
        setStep(2);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSave = async () => {
    if (!selectedIndustry || !selectedRole || !targetCompany) {
      setError('Please complete all fields.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('http://127.0.0.1:8000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          industry: selectedIndustry,
          target_role: selectedRole,
          target_company: targetCompany
        })
      });
      if (!res.ok) throw new Error('Failed to save profile');
      setStep(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunch = async () => {
    if (!resumeFile) {
      setError('Please upload your resume.');
      return;
    }
    if (jdMode === 'text' && !jdText) {
      setError('Please paste the job description.');
      return;
    }
    if (jdMode === 'image' && !jdImage) {
      setError('Please upload the job description screenshot.');
      return;
    }

    setIsLoading(true);
    setError('');
    
    // NOTE: In the next phase, we will wire up the actual file upload logic to your backend here.
    // For now, we simulate the loading state to show the UX transition.
    setTimeout(() => {
      setIsLoading(false);
      alert("MVP Milestone: API wired! Ready to transition to Interview HUD.");
    }, 2000);
  };

  // --- ANIMATION VARIANTS ---
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] w-full bg-slate-50 dark:bg-slate-900 flex flex-col items-center py-12 px-6">
      
      {/* Progress Indicator */}
      <div className="w-full max-w-2xl mb-12 flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 rounded-full z-0 transition-all duration-500"
          style={{ width: `${((step - 1) / 2) * 100}%` }}
        ></div>
        {[1, 2, 3].map((num) => (
          <div key={num} className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-500 ${step >= num ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-white dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'}`}>
            {step > num ? <CheckCircle2 size={20} /> : num}
          </div>
        ))}
      </div>

      <div className="w-full max-w-2xl bg-white dark:bg-slate-950 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 md:p-12 overflow-hidden relative">
        <AnimatePresence mode="wait">
          
          {/* ================= STEP 1: AUTHENTICATION ================= */}
          {step === 1 && (
            <motion.div key="step1" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                  {isLogin ? 'Welcome back.' : 'Create your account.'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  {isLogin ? 'Enter your details to access your dashboard.' : 'Start your journey to interview mastery.'}
                </p>
              </div>

              {error && <div className="p-4 mb-6 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{error}</div>}

              <form onSubmit={handleAuth} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Work Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all outline-none"
                      placeholder="name@company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg transition-all shadow-lg hover:shadow-blue-600/25 flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={24} /> : (isLogin ? 'Sign In' : 'Create Account')}
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-slate-500">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setIsLogin(!isLogin)} className="font-bold text-blue-600 hover:underline">
                  {isLogin ? 'Sign up' : 'Log in'}
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 2: GAMIFIED PROFILE ================= */}
          {step === 2 && (
            <motion.div key="step2" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full">
               <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Tailor your experience.</h2>
                <p className="text-slate-500">Select your industry so we can calibrate the AI persona.</p>
              </div>

              {error && <div className="p-4 mb-6 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{error}</div>}

              {/* Industry Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {INDUSTRIES.map((ind) => (
                  <button
                    key={ind.id}
                    onClick={() => { setSelectedIndustry(ind.label); setSelectedRole(''); }}
                    className={`p-6 rounded-2xl flex flex-col items-center gap-4 transition-all duration-300 border-2 ${selectedIndustry === ind.label ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                  >
                    {ind.icon}
                    <span className="font-semibold">{ind.label}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {selectedIndustry && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-6 overflow-hidden">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Target Role</label>
                      <select 
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-600 appearance-none font-medium"
                      >
                        <option value="" disabled>Select a specialization...</option>
                        {INDUSTRIES.find(i => i.label === selectedIndustry)?.roles.map(role => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Target Company (Optional, but recommended)</label>
                      <input 
                        type="text" 
                        value={targetCompany}
                        onChange={(e) => setTargetCompany(e.target.value)}
                        placeholder="e.g. Google, Goldman Sachs, Mayo Clinic"
                        className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-600 font-medium"
                      />
                    </div>

                    <button 
                      onClick={handleProfileSave}
                      disabled={isLoading || !selectedRole}
                      className="w-full py-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex justify-center items-center gap-2 disabled:opacity-50 mt-6"
                    >
                      {isLoading ? <Loader2 className="animate-spin" size={24} /> : <>Next Step <ArrowRight size={20} /></>}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ================= STEP 3: THE MULTI-MODAL UPLOAD ================= */}
          {step === 3 && (
            <motion.div key="step3" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full">
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Context Ingestion.</h2>
                <p className="text-slate-500">Provide the data needed to build your simulation.</p>
              </div>

              {error && <div className="p-4 mb-6 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{error}</div>}

              {/* 1. Resume Upload */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">1</span> 
                  Upload Resume (PDF)
                </label>
                <div className="w-full border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group">
                  <input type="file" accept=".pdf" className="hidden" id="resume-upload" onChange={(e) => e.target.files && setResumeFile(e.target.files[0])} />
                  <label htmlFor="resume-upload" className="flex flex-col items-center cursor-pointer w-full">
                    <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      {resumeFile ? <CheckCircle2 className="text-green-500" size={28} /> : <UploadCloud className="text-blue-500" size={28} />}
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {resumeFile ? resumeFile.name : 'Click or drag your PDF here'}
                    </span>
                  </label>
                </div>
              </div>

              {/* 2. Job Description Upload (Tabbed) */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</span> 
                  Job Description
                </label>
                
                {/* Tabs */}
                <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-4">
                  <button onClick={() => setJdMode('text')} className={`flex-1 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${jdMode === 'text' ? 'bg-white dark:bg-slate-800 shadow text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                    <FileText size={16} /> Paste Text
                  </button>
                  <button onClick={() => setJdMode('image')} className={`flex-1 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all ${jdMode === 'image' ? 'bg-white dark:bg-slate-800 shadow text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                    <ImageIcon size={16} /> Upload Screenshot
                  </button>
                </div>

                {/* Tab Content */}
                <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {jdMode === 'text' ? (
                    <textarea 
                      value={jdText}
                      onChange={(e) => setJdText(e.target.value)}
                      placeholder="Paste the requirements from LinkedIn or Indeed here..."
                      className="w-full h-40 p-4 bg-transparent outline-none resize-none text-slate-700 dark:text-slate-300"
                    ></textarea>
                  ) : (
                    <div className="w-full h-40 flex flex-col items-center justify-center border-dashed border-2 border-transparent hover:border-slate-300 transition-colors cursor-pointer group relative">
                      <input type="file" accept="image/png, image/jpeg" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => e.target.files && setJdImage(e.target.files[0])} />
                      <ImageIcon className={`mb-2 ${jdImage ? 'text-green-500' : 'text-slate-400 group-hover:text-blue-500'} transition-colors`} size={32} />
                      <span className="text-sm font-medium text-slate-500">
                         {jdImage ? jdImage.name : 'Drag & drop a screenshot of the job posting'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button 
                onClick={handleLaunch}
                disabled={isLoading}
                className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg transition-all shadow-lg hover:shadow-blue-600/25 flex justify-center items-center gap-2 disabled:opacity-70 mt-10 relative overflow-hidden group"
              >
                {isLoading ? <Loader2 className="animate-spin" size={24} /> : <>Initialize Simulation <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" /></>}
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}