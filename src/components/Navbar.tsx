import { motion } from 'motion/react';
import { Menu, X, ArrowRight, Sparkles, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TRANSITION_SMOOTH } from '../lib/animations';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Check initial scroll position
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (path: string) => {
    setIsOpen(false);
    
    // If it's just a hash link like #services
    if (path.startsWith('#')) {
      if (window.location.pathname === '/') {
        // If already on home, just scroll
        const id = path.replace('#', '');
        const element = document.getElementById(id);
        element?.scrollIntoView({ behavior: 'smooth' });
      } else {
        // If not on home, navigate to home with hash
        navigate(`/${path}`);
      }
      return;
    }

    // If it's a full path
    if (path === '/') {
      if (window.location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate('/');
      }
    } else {
      navigate(path);
    }
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={TRANSITION_SMOOTH}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center px-6 transition-all duration-300 md:px-12 ${
        isScrolled ? 'py-3 glass-dark shadow-sm' : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <div 
          onClick={() => handleNavClick('/')}
          className="flex items-center gap-2 cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Go to homepage"
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleNavClick('/'); }}
        >
          <span className="text-lg md:text-xl font-semibold tracking-tight uppercase">AUTREXA <span className="text-indigo-400 font-bold">AI</span></span>
        </div>

        <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-400" role="navigation" aria-label="Main navigation">
          <button onClick={() => handleNavClick('/')} className="hover:text-white transition-colors" aria-label="Navigate to Home">Home</button>
          <button onClick={() => handleNavClick('#services')} className="hover:text-white transition-colors" aria-label="Navigate to Solutions menu section">Solutions</button>
          <button onClick={() => handleNavClick('#agents')} className="hover:text-white transition-colors" aria-label="Navigate to Agents section">Agents</button>
          <button onClick={() => handleNavClick('#work')} className="hover:text-white transition-colors" aria-label="Navigate to Our Work section">Our Work</button>
          <button onClick={() => handleNavClick('#process')} className="hover:text-white transition-colors" aria-label="Navigate to Process section">Process</button>
          <button onClick={() => handleNavClick('#pricing')} className="hover:text-white transition-colors" aria-label="Navigate to Pricing section">Pricing</button>
          <Link to="/onboarding" className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1" aria-label="Start a new project">
            <Sparkles size={14} aria-hidden="true" /> Start Project
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-500/10 transition-colors text-slate-400 hover:text-indigo-400"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
          </button>
          <button 
            onClick={() => handleNavClick('#pricing')}
            className="hidden lg:flex items-center gap-2 px-5 py-1.5 bg-text-app text-background-app rounded-full text-sm font-bold hover:opacity-90 transition-all"
            aria-label="Book a Demo"
          >
            Book Demo <ArrowRight size={14} aria-hidden="true" />
          </button>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-white/70 hover:text-white"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle mobile menu"
          >
            {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          id="mobile-menu"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION_SMOOTH}
          className="absolute top-full left-0 right-0 bg-background-app border-b border-black/5 dark:border-white/10 p-6 lg:hidden flex flex-col gap-6"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <button onClick={() => handleNavClick('/')} className="text-xl font-medium text-left" aria-label="Navigate to Home">Home</button>
          <button onClick={() => handleNavClick('#services')} className="text-xl font-medium text-left" aria-label="Navigate to Services">Services</button>
          <button onClick={() => handleNavClick('#agents')} className="text-xl font-medium text-left" aria-label="Navigate to Agents">Agents</button>
          <button onClick={() => handleNavClick('#work')} className="text-xl font-medium text-left" aria-label="Navigate to Our Work">Our Work</button>
          <button onClick={() => handleNavClick('#process')} className="text-xl font-medium text-left" aria-label="Navigate to Process">Process</button>
          <button onClick={() => handleNavClick('#pricing')} className="text-xl font-medium text-left" aria-label="Navigate to Pricing">Pricing</button>
          <Link 
            to="/onboarding" 
            onClick={() => setIsOpen(false)} 
            className="text-xl font-bold text-indigo-400 flex items-center gap-2"
            aria-label="Start a new project"
          >
            Start Project <ArrowRight size={20} aria-hidden="true" />
          </Link>
          <button 
            onClick={() => handleNavClick('#pricing')}
            className="flex items-center justify-center gap-2 w-full py-3 bg-white text-black rounded-xl font-bold"
            aria-label="Book a Demo"
          >
            Book Demo <ArrowRight size={18} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </motion.nav>
  );
}
