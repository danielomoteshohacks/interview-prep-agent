import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sun, Moon, Briefcase, LineChart, Stethoscope, Palette, ChevronRight, CheckCircle2, Star, ArrowRight, PlayCircle, Shield } from 'lucide-react';

// ==========================================
// 1. ROBUST THEME CONTEXT (Light Mode Default)
// ==========================================
type Theme = 'light' | 'dark';
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({ theme: 'light', toggleTheme: () => {} });

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  // Hard-coded to start in light mode
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    // This explicitly targets the <html> tag.
    const root = window.document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ==========================================
// 2. PERFORMANCE-OPTIMIZED SCROLL ANIMATION
// ==========================================
const FadeIn = ({ children, delay = 0, direction = 'up', className = "" }: { children: React.ReactNode, delay?: number, direction?: 'up' | 'left' | 'right' | 'none', className?: string }) => {
  const directions = {
    up: { y: 40, x: 0 },
    left: { x: 40, y: 0 },
    right: { x: -40, y: 0 },
    none: { x: 0, y: 0 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, ...directions[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ==========================================
// 3. NAVIGATION BAR (Fixed Button & Contrast)
// ==========================================
const Navbar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  return (
    <nav className="w-full fixed top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold group-hover:scale-105 transition-transform shadow-lg shadow-blue-600/20">
            P.
          </div>
          <span className="font-sans font-bold text-2xl tracking-tight text-slate-900 dark:text-white transition-colors duration-500">Pragma</span>
        </Link>
        
        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-8 font-sans text-sm font-medium">
          <Link to="/platform" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300">Platform</Link>
          <Link to="/professions" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300">Professions</Link>
          <Link to="/pricing" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300">Pricing</Link>
          
          <button 
            onClick={toggleTheme} 
            className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300"
            aria-label="Toggle theme"
          >
            <motion.div initial={false} animate={{ rotate: isDark ? 180 : 0 }} transition={{ duration: 0.5, ease: "anticipate" }}>
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.div>
          </button>

          <Link to="/login" className="text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300">Sign In</Link>
          
          {/* Fixed CTA Button - Clean, visible, professional */}
          <Link to="/apply" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-blue-600/30 hover:-translate-y-0.5">
            Start Free Trial
          </Link>
        </div>
      </div>
    </nav>
  );
};

// ==========================================
// 4. MAIN LANDING PAGE
// ==========================================
const Home = () => {
  return (
    <div className="min-h-screen w-full transition-colors duration-500 overflow-hidden relative selection:bg-blue-200 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-white">
      
      {/* Background Subtle Grid for texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800A_1px,transparent_1px),linear-gradient(to_bottom,#8080800A_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* --- HERO SECTION --- */}
      <section className="relative max-w-7xl mx-auto px-6 pt-40 pb-20 md:pt-48 md:pb-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10">
        
        {/* Left: Universal Copywriting */}
        <div className="flex flex-col items-start text-left">
          <FadeIn>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800/50 text-blue-700 dark:text-blue-300 mb-8 transition-colors duration-500">
              <Star size={14} className="fill-blue-600 dark:fill-blue-400" />
              <span className="text-xs font-bold uppercase tracking-wider">The #1 Interview Platform</span>
            </div>
          </FadeIn>
          
          <FadeIn delay={0.1}>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6 transition-colors duration-500">
              Master any interview. <br/>
              <span className="text-blue-600 dark:text-blue-400">Secure your career.</span>
            </h1>
          </FadeIn>
          
          <FadeIn delay={0.2}>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mb-10 transition-colors duration-500">
              Preparation meets opportunity. Upload your resume and experience intelligent, industry-specific mock interviews tailored to your exact profession—from finance and healthcare to creative arts and management.
            </p>
          </FadeIn>
          
          <FadeIn delay={0.3} className="flex flex-wrap gap-4 w-full">
            <Link to="/apply" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20 hover:-translate-y-1 w-full md:w-auto">
              Start Practicing Now <ArrowRight size={18} />
            </Link>
            <button className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 px-8 py-4 rounded-full font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-300 flex items-center justify-center gap-2 w-full md:w-auto">
              <PlayCircle size={18} /> See How It Works
            </button>
          </FadeIn>
        </div>

        {/* Right: Beautiful Photo Collage (Real People, Diverse Professions) */}
        <div className="relative w-full h-[400px] md:h-[500px] hidden md:block">
          <FadeIn delay={0.2} direction="left" className="absolute top-0 right-10 w-64 h-80 rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 z-20 hover:scale-105 transition-transform duration-500">
            {/* Corporate/Business Professional */}
            <img src="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=800" alt="Professional Interview" className="w-full h-full object-cover" />
          </FadeIn>
          
          <FadeIn delay={0.4} direction="left" className="absolute bottom-10 left-10 w-56 h-56 rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 z-30 hover:scale-105 transition-transform duration-500">
            {/* Healthcare/Science Professional */}
            <img src="https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&q=80&w=600" alt="Healthcare Professional" className="w-full h-full object-cover" />
          </FadeIn>
          
          <FadeIn delay={0.6} direction="left" className="absolute -bottom-4 right-20 w-48 h-48 rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 z-10 hover:scale-105 transition-transform duration-500">
            {/* Creative/Design Professional */}
            <img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=600" alt="Creative Professional" className="w-full h-full object-cover" />
          </FadeIn>
          
          {/* Decorative Elements */}
          <FadeIn delay={0.8} className="absolute top-20 left-20 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-40 animate-bounce" style={{ animationDuration: '3s' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Offer Accepted</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Just now</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* --- INDUSTRY ICONS STRIP --- */}
      <section className="py-10 border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 transition-colors duration-500 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-8">Tailored for professionals in</p>
          <div className="flex flex-wrap justify-center gap-10 md:gap-20 opacity-70">
            <FadeIn delay={0.1} className="flex flex-col items-center gap-2"><Briefcase size={28} className="text-slate-700 dark:text-slate-300" /><span className="text-xs font-medium text-slate-700 dark:text-slate-300">Management</span></FadeIn>
            <FadeIn delay={0.2} className="flex flex-col items-center gap-2"><LineChart size={28} className="text-slate-700 dark:text-slate-300" /><span className="text-xs font-medium text-slate-700 dark:text-slate-300">Finance</span></FadeIn>
            <FadeIn delay={0.3} className="flex flex-col items-center gap-2"><Stethoscope size={28} className="text-slate-700 dark:text-slate-300" /><span className="text-xs font-medium text-slate-700 dark:text-slate-300">Healthcare</span></FadeIn>
            <FadeIn delay={0.4} className="flex flex-col items-center gap-2"><Palette size={28} className="text-slate-700 dark:text-slate-300" /><span className="text-xs font-medium text-slate-700 dark:text-slate-300">Creative</span></FadeIn>
            <FadeIn delay={0.5} className="flex flex-col items-center gap-2"><Shield size={28} className="text-slate-700 dark:text-slate-300" /><span className="text-xs font-medium text-slate-700 dark:text-slate-300">Legal</span></FadeIn>
          </div>
        </div>
      </section>

      {/* --- FEATURES GRID --- */}
      <section className="max-w-7xl mx-auto px-6 py-32 z-10 relative">
        <FadeIn direction="up">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 transition-colors duration-500">Everything you need to succeed.</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg md:text-xl transition-colors duration-500">
              We go beyond generic chatbots. Pragma delivers a comprehensive, realistic interview environment designed to build your confidence and refine your answers.
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FadeIn delay={0.1}>
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group h-full">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <Briefcase size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 transition-colors duration-500">Industry-Specific</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed transition-colors duration-500">
                Upload your resume and a job description. Our engine instantly adapts its persona, terminology, and expectations to match your specific industry and role level.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group h-full">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <LineChart size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 transition-colors duration-500">Real-Time Feedback</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed transition-colors duration-500">
                Get immediate, actionable insights on your communication style, structural clarity (STAR method), and content accuracy right after you speak.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.3}>
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group h-full">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                <ChevronRight size={28} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 transition-colors duration-500">Adaptive Dialogue</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed transition-colors duration-500">
                The conversation isn't scripted. If you mention a specific project, the interviewer will dynamically drill down and ask follow-up questions based on your responses.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* --- HOW IT WORKS SECTION (Alternating Layout) --- */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-6">
          <FadeIn>
            <div className="text-center mb-20">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">How Pragma Works</h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">Three simple steps to interview confidence.</p>
            </div>
          </FadeIn>

          {/* Step 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
            <FadeIn direction="right" className="order-2 md:order-1">
              <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                <img src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=800" alt="Resume Upload" className="w-full h-full object-cover" />
              </div>
            </FadeIn>
            <FadeIn direction="left" className="order-1 md:order-2 flex flex-col items-start text-left">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl mb-6">1</div>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Upload Your Context</h3>
              <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                Provide your current resume and the description of the job you want. Our system instantly reads and comprehends your unique background and the company's specific requirements.
              </p>
            </FadeIn>
          </div>

          {/* Step 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
            <FadeIn direction="right" className="flex flex-col items-start text-left">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl mb-6">2</div>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Engage the Interviewer</h3>
              <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                Enter a distraction-free environment. Answer questions verbally or via text. The interviewer will challenge you, ask for clarifications, and probe your experience just like a real hiring manager.
              </p>
            </FadeIn>
            <FadeIn direction="left">
              <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800" alt="Active Interview" className="w-full h-full object-cover" />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* --- BOTTOM CTA --- */}
      <section className="max-w-4xl mx-auto px-6 py-32 z-10 relative">
        <FadeIn direction="up">
          <div className="w-full rounded-3xl bg-blue-600 dark:bg-blue-900 p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
            {/* Decorative background circle */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-10 blur-3xl"></div>
            
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 relative z-10">Your next career move starts here.</h2>
            <p className="text-blue-100 max-w-xl mx-auto text-lg mb-10 relative z-10">
              Join thousands of professionals who have used Pragma to overcome interview anxiety and secure their dream roles.
            </p>
            <Link to="/apply" className="inline-flex bg-white text-blue-900 px-10 py-4 rounded-full font-bold text-lg hover:scale-105 hover:shadow-xl transition-all duration-300 relative z-10">
              Create Your Free Account
            </Link>
          </div>
        </FadeIn>
      </section>
    </div>
  );
};

// ==========================================
// 5. CLEAN PROFESSIONAL FOOTER
// ==========================================
const Footer = () => (
  <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 pt-20 pb-10 transition-colors duration-500 z-10 relative">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
      <div className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-sm">P.</div>
          <span className="font-sans font-bold text-xl text-slate-900 dark:text-white">Pragma</span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
          Empowering professionals across all industries to master the art of the interview.
        </p>
      </div>
      <div>
        <h4 className="font-bold text-slate-900 dark:text-white mb-6">Platform</h4>
        <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">How it Works</li>
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Pricing</li>
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Success Stories</li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold text-slate-900 dark:text-white mb-6">Professions</h4>
        <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Business & Management</li>
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Healthcare & Medicine</li>
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Design & Creative</li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold text-slate-900 dark:text-white mb-6">Legal</h4>
        <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Privacy Policy</li>
          <li className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">Terms of Service</li>
        </ul>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-6 text-center text-slate-500 dark:text-slate-500 text-sm border-t border-slate-200 dark:border-slate-800 pt-8">
      © 2026 Pragma Inc. All rights reserved.
    </div>
  </footer>
);

// ==========================================
// 6. ROUTER & APP WRAPPER
// ==========================================
const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </AnimatePresence>
  );
};

// This wrapper forces Tailwind to read our light/dark state instantly
const ThemeLayout = () => {
  const { theme } = useContext(ThemeContext);
  return (
    <div className={`${theme} w-full min-h-screen transition-colors duration-500`}>
      <div className="min-h-screen font-sans flex flex-col relative text-slate-900 dark:text-slate-200 bg-white dark:bg-slate-900 transition-colors duration-500">
        <Navbar />
        <main className="flex-grow pt-20"> 
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <ThemeLayout />
      </Router>
    </ThemeProvider>
  );
}