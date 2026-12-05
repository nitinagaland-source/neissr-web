import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  Menu,
  X,
  ChevronDown,
  ArrowRight
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import './HeaderPremium.css';

const quickLinks = [
  { label: 'UN SDGs', to: '/un-sdgs' },
  { label: 'UBA', to: '/uba' },
  { label: 'NSS', to: '/nss' },
  { label: 'NCC', to: '/ncc' },
  { label: 'Newsletters', to: '/newsletters' },
];

export default function Header() {
  const { data: siteSettings } = useQuery({
    queryKey: ['settings-general'],
    queryFn: async () => {
      if (!isFirebaseConfigured) return null;
      const snap = await getDoc(doc(db, 'settings', 'general'));
      return snap.exists() ? snap.data() : null;
    },
  });

  const helpline = siteSettings?.contactPhone || "6909617895 | 8787663564 | 8415948915 | 7085474171";
  const contactEmail = siteSettings?.contactEmail || "contact.neissr@gmail.com";
  const fbUrl = siteSettings?.facebookUrl || "https://www.facebook.com/NEISSR/";
  const instaUrl = siteSettings?.instagramUrl || "https://www.instagram.com/neissr_official/";
  const ytUrl = siteSettings?.youtubeUrl || "https://www.youtube.com/@neissr";

  const [isScrolled, setIsScroll] = useState(false);
  const [mobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
    setMobileAccordion(null);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScroll(true);
      } else {
        setIsScroll(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsMobileMenuOpen(false); };
    const resize = () => { if (window.innerWidth >= 1200) setIsMobileMenuOpen(false); };
    window.addEventListener('keydown', close);
    window.addEventListener('resize', resize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', close);
      window.removeEventListener('resize', resize);
    };
  }, [mobileMenuOpen]);

  const toggleMobileAccordion = (key: string) => {
    setMobileAccordion(mobileAccordion === key ? null : key);
  };

  return (
    <header className={`neissr-header${isScrolled ? ' neissr-header-scrolled' : ''}`}>
      <div className="neissr-utility">
        <div className="neissr-shell neissr-utility-inner">
          <div className="neissr-helpline"><Phone size={14} aria-hidden="true" /> <span>Admission Helpline: {helpline}</span></div>
          <div className="neissr-utility-right">
            <a href={`mailto:${contactEmail}`} className="neissr-email" title="Email NEISSR"><Mail size={14} aria-hidden="true" /><span>{contactEmail}</span></a>
            <div className="neissr-socials">
              <a href={fbUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={14} /></a>
              <a href={instaUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={14} /></a>
              <a href={ytUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube size={14} /></a>
            </div>
          </div>
        </div>
      </div>
      <div className="neissr-brandbar">
        <div className="neissr-shell neissr-brand-grid">
          <Link to="/" className="neissr-brand" onClick={() => setIsMobileMenuOpen(false)}>
            <img src="https://i.ibb.co/fYhSSyW4/channels4-profile-1.jpg" alt="NEISSR Logo" referrerPolicy="no-referrer" className="neissr-logo" />
            <div className="neissr-brand-text">
              <div className="neissr-name">NEISSR</div>
              <p className="neissr-full-name">North East Institute of Social Sciences and Research</p>
              <p className="neissr-motto">Excel in Knowledge &amp; Service</p>
            </div>
          </Link>
          <div className="neissr-institute">
            <p>Institute for Peace Building, Research &amp; Dialogue</p>
            <div className="neissr-quick-links">
              {quickLinks.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
            </div>
          </div>
          <div className="neissr-admission-slot">
            <Link to="/admissions" className="neissr-admissions">Admissions Open <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <button type="button" className="neissr-mobile-toggle" onClick={() => setIsMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle Navigation Menu" aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      <nav className="neissr-navigation" aria-label="Main navigation">
        <div className="neissr-shell neissr-desktop-nav">
            {/* About */}
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('about')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'about'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'about' ? null : 'about') : 'about')}>
                About <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === 'about' && (
                <div className="neissr-dropdown">
                  <Link to="/about" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">About NEISSR & Vision</Link>
                  <Link to="/about/messages" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Leadership Messages</Link>
                </div>
              )}
            </div>

            {/* Academics */}
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('academics')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'academics'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'academics' ? null : 'academics') : 'academics')}>
                Academics <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === 'academics' && (
                <div className="neissr-dropdown neissr-dropdown-wide">
                  <div className="neissr-dropdown-label">Degree Programmes</div>
                  <Link to="/academics/bsw" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">BSW — Bachelor of Social Work</Link>
                  <Link to="/academics/msw" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">MSW — Master of Social Work</Link>
                  <Link to="/academics/manuals" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Academic Manuals</Link>
                  <div className="neissr-dropdown-divider" />
                  <div className="neissr-dropdown-label">MSW Specialisations</div>
                  <Link to="/academics/msw/community-development" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Community Development (CD)</Link>
                  <Link to="/academics/msw/youth-development" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Youth Development (YD)</Link>
                  <Link to="/academics/msw/social-entrepreneurship" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Social Entrepreneurship (SED)</Link>
                  <Link to="/academics/msw/peace-conflict-studies" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Peace & Conflict Transformation (PCTS)</Link>
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('documents')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'documents'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'documents' ? null : 'documents') : 'documents')}>
                Documents <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === 'documents' && (
                <div className="neissr-dropdown">
                  <Link to="/documents" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Prospectus & Calendar</Link>
                  <Link to="/nirf" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">NIRF Reports</Link>
                  <Link to="/naac" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">NAAC Accreditation B++</Link>
                  <Link to="/mandatory-disclosures" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Mandatory Disclosures</Link>
                </div>
              )}
            </div>

            {/* IQAC */}
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('iqac')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'iqac'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'iqac' ? null : 'iqac') : 'iqac')}>
                IQAC <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === 'iqac' && (
                <div className="neissr-dropdown">
                  {[
                    { id: 'about', label: 'About IQAC' },
                    { id: 'policy', label: 'Quality Assurance Policy' },
                    { id: 'functions', label: 'Functions' },
                    { id: 'composition', label: 'Composition' },
                    { id: 'activities', label: 'Major Activities' },
                    { id: 'meeting-minutes', label: 'Meeting Minutes' },
                    { id: 'naac', label: 'NAAC Compliance' },
                    { id: 'best-practices', label: 'Best Practices' },
                    { id: 'aqar', label: 'AQAR' },
                    { id: 'nirf', label: 'NIRF Reports' },
                    { id: 'annual-reports', label: 'Annual Reports' },
                    { id: 'mandatory-disclosures', label: 'Mandatory Disclosures' },
                    { id: 'feedback', label: 'Feedback' },
                  ].map((s) => (
                    <Link key={s.id} to={`/iqac/${s.id}`} onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Student Services (includes Student Life items) */}
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('student-services')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'student-services'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'student-services' ? null : 'student-services') : 'student-services')}>
                Student Services <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === 'student-services' && (
                <div className="neissr-dropdown">
                  <Link to="/student-services" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">
                    View All Services →
                  </Link>
                  <div className="neissr-dropdown-label">Campus Life</div>
                  <Link to="/student-life" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Campus Life Overview</Link>
                  <Link to="/student-life/clubs" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Clubs (10 Active Clubs)</Link>
                  <Link to="/student-life/forums" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Academic Forums</Link>
                  <Link to="/achievements" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Student Achievements</Link>
                  <Link to="/gallery" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Photo Gallery</Link>
                  <div className="neissr-dropdown-divider" />
                  <div className="neissr-dropdown-label">Support Services</div>
                  {[
                    { id: 'scholarship', label: 'Scholarship' },
                    { id: 'counselling', label: 'Counselling Centre' },
                    { id: 'anti-ragging', label: 'Anti-Ragging Committee' },
                    { id: 'grievance', label: 'Grievance Redressal' },
                    { id: 'welfare', label: 'Student Welfare' },
                    { id: 'womens-cell', label: "Women's Empowerment Cell" },
                    { id: 'internal-complaints', label: 'Internal Complaints Committee' },
                    { id: 'alumni', label: 'Alumni Association' },
                    { id: 'library', label: 'Library' },
                    { id: 'placement', label: 'Placement Cell' },
                    { id: 'coaching', label: 'Coaching Centre' },
                    { id: 'health-care', label: 'Health Care' },
                  ].map((s) => (
                    <Link key={s.id} to={`/student-services/${s.id}`} onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/faculty" className="neissr-nav-link">Faculty</Link>
            <Link to="/placement" className="neissr-nav-link">Placements</Link>
            <Link to="/infrastructure" className="neissr-nav-link">Infrastructure</Link>
            <div className="neissr-nav-item" onMouseEnter={() => setActiveDropdown('student-support')} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setActiveDropdown(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveDropdown(null); }} onKeyDown={(event) => { if (event.key === 'Escape') { event.currentTarget.querySelector('button')?.focus(); setActiveDropdown(null); } }}>
              <button type="button" className="neissr-nav-link" aria-expanded={activeDropdown === 'student-support'} onClick={(event) => setActiveDropdown(event.detail === 0 ? (activeDropdown === 'student-support' ? null : 'student-support') : 'student-support')}>
                Student Support <ChevronDown className="neissr-chevron" />
              </button>
              {activeDropdown === "student-support" && (
                <div className="neissr-dropdown neissr-dropdown-right">
                  <Link to="/lesson-plans" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Lesson Plans</Link>
                  <Link to="/annual-calendar" onClick={() => setActiveDropdown(null)} className="neissr-dropdown-link">Annual Calendar</Link>
                </div>
              )}
            </div>
            <Link to="/contact" className="neissr-nav-link">Contact</Link>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="neissr-mobile-panel" onClick={(event) => { if (event.target instanceof Element && event.target.closest('a')) setIsMobileMenuOpen(false); }}>
          <div className="flex justify-between items-center pb-4 border-b border-neutral-200">
            <div className="neissr-mobile-title">NEISSR Menu</div>
            <button type="button" aria-label="Close navigation" onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-neutral-600 hover:text-black">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="neissr-mobile-institute">
            <p>Institute for Peace Building, Research &amp; Dialogue</p>
            <div className="neissr-mobile-quick">{quickLinks.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}</div>
          </div>
          <div className="neissr-mobile-socials">
            <a href={`mailto:${contactEmail}`} aria-label="Email NEISSR"><Mail size={17} /></a>
            <a href={fbUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={17} /></a>
            <a href={instaUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={17} /></a>
            <a href={ytUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube size={17} /></a>
          </div>
          <div className="flex-1 py-4 space-y-4">
            <Link to="/" className="block font-semibold text-lg text-neutral-800 py-2 border-b border-neutral-100">Home</Link>

            <div>
              <button onClick={() => toggleMobileAccordion('about')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100">
                <span>About</span>
                <ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'about' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'about' && (
                <div className="pl-4 py-2 space-y-2 bg-neutral-50 rounded-lg my-1">
                  <Link to="/about" className="block text-sm font-medium text-neutral-700 py-1">About NEISSR</Link>
                  <Link to="/about/messages" className="block text-sm font-medium text-neutral-700 py-1">Leadership Messages</Link>
                </div>
              )}
            </div>

            <div>
              <button onClick={() => toggleMobileAccordion('academics')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100">
                <span>Academics</span>
                <ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'academics' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'academics' && (
                <div className="pl-4 py-2 space-y-2 bg-neutral-50 rounded-lg my-1">
                  <Link to="/academics/bsw" className="block text-sm font-medium text-neutral-800 py-1">BSW Programme</Link>
                  <Link to="/academics/msw" className="block text-sm font-medium text-neutral-800 py-1">MSW Programme</Link>
                  <Link to="/academics/manuals" className="block text-sm font-medium text-neutral-800 py-1">Academic Manuals</Link>
                  <Link to="/academics/msw/community-development" className="block text-xs text-neutral-600 py-1">Community Development (CD)</Link>
                  <Link to="/academics/msw/youth-development" className="block text-xs text-neutral-600 py-1">Youth Development (YD)</Link>
                  <Link to="/academics/msw/social-entrepreneurship" className="block text-xs text-neutral-600 py-1">Social Entrepreneurship (SED)</Link>
                  <Link to="/academics/msw/peace-conflict-studies" className="block text-xs text-neutral-600 py-1">Peace & Conflict Studies (PCTS)</Link>
                </div>
              )}
            </div>

            <div>
              <button onClick={() => toggleMobileAccordion('iqac')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100">
                <span>IQAC</span>
                <ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'iqac' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'iqac' && (
                <div className="pl-4 py-2 space-y-1 bg-neutral-50 rounded-lg my-1">
                  {[
                    { id: 'about', label: 'About IQAC' },
                    { id: 'policy', label: 'Quality Policy' },
                    { id: 'functions', label: 'Functions' },
                    { id: 'composition', label: 'Composition' },
                    { id: 'activities', label: 'Major Activities' },
                    { id: 'meeting-minutes', label: 'Meeting Minutes' },
                    { id: 'best-practices', label: 'Best Practices' },
                    { id: 'naac', label: 'NAAC Compliance' },
                    { id: 'aqar', label: 'AQAR' },
                    { id: 'nirf', label: 'NIRF Reports' },
                    { id: 'mandatory-disclosures', label: 'Mandatory Disclosures' },
                    { id: 'annual-reports', label: 'Annual Reports' },
                    { id: 'feedback', label: 'Feedback' },
                  ].map((s) => (
                    <Link key={s.id} to={`/iqac/${s.id}`} className="block text-sm font-medium text-neutral-700 py-1.5">{s.label}</Link>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button onClick={() => toggleMobileAccordion('student-services')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100">
                <span>Student Services</span>
                <ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'student-services' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'student-services' && (
                <div className="pl-4 py-2 space-y-1 bg-neutral-50 rounded-lg my-1">
                  <Link to="/student-services" className="block text-sm font-semibold text-[#003DA5] py-1.5 border-b border-neutral-200 mb-1">View All →</Link>
                  <p className="text-xs font-semibold uppercase text-neutral-400 py-1">Campus Life</p>
                  <Link to="/student-life" className="block text-xs font-medium text-neutral-700 py-1">Campus Life Overview</Link>
                  <Link to="/student-life/clubs" className="block text-xs font-medium text-neutral-700 py-1">Clubs</Link>
                  <Link to="/student-life/forums" className="block text-xs font-medium text-neutral-700 py-1">Academic Forums</Link>
                  <Link to="/achievements" className="block text-xs font-medium text-neutral-700 py-1">Student Achievements</Link>
                  <Link to="/gallery" className="block text-xs font-medium text-neutral-700 py-1">Photo Gallery</Link>
                  <p className="text-xs font-semibold uppercase text-neutral-400 py-1 mt-1">Support Services</p>
                  {[
                    { id: 'scholarship', label: 'Scholarship' },
                    { id: 'counselling', label: 'Counselling' },
                    { id: 'anti-ragging', label: 'Anti-Ragging' },
                    { id: 'grievance', label: 'Grievance Redressal' },
                    { id: 'welfare', label: 'Student Welfare' },
                    { id: 'womens-cell', label: "Women's Cell" },
                    { id: 'internal-complaints', label: 'Internal Complaints Committee' },
                    { id: 'alumni', label: 'Alumni' },
                    { id: 'library', label: 'Library' },
                    { id: 'placement', label: 'Placement' },
                    { id: 'coaching', label: 'Coaching Centre' },
                    { id: 'health-care', label: 'Health Care' },
                  ].map((s) => (
                    <Link key={s.id} to={`/student-services/${s.id}`} className="block text-xs font-medium text-neutral-700 py-1">{s.label}</Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/faculty" className="block font-semibold text-lg text-neutral-800 py-2 border-b border-neutral-100">Faculty</Link>
            <Link to="/placement" className="block font-semibold text-lg text-neutral-800 py-2 border-b border-neutral-100">Placements</Link>
            <div>
              <button type="button" onClick={() => toggleMobileAccordion('documents')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100" aria-expanded={mobileAccordion === 'documents'}>
                <span>Documents</span><ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'documents' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'documents' && (
                <div className="pl-4 py-2 space-y-2 bg-neutral-50 rounded-lg my-1">
                  <Link to="/documents" className="block text-sm font-medium text-neutral-700 py-1">Prospectus &amp; Calendar</Link>
                  <Link to="/nirf" className="block text-sm font-medium text-neutral-700 py-1">NIRF Reports</Link>
                  <Link to="/naac" className="block text-sm font-medium text-neutral-700 py-1">NAAC Accreditation B++</Link>
                  <Link to="/mandatory-disclosures" className="block text-sm font-medium text-neutral-700 py-1">Mandatory Disclosures</Link>
                </div>
              )}
            </div>
            <Link to="/infrastructure" className="block font-semibold text-lg text-neutral-800 py-2 border-b border-neutral-100">Infrastructure</Link>
            <div>
              <button type="button" onClick={() => toggleMobileAccordion('student-support')} className="w-full flex justify-between items-center py-2 font-semibold text-lg text-neutral-800 border-b border-neutral-100" aria-expanded={mobileAccordion === 'student-support'}>
                <span>Student Support</span><ChevronDown className={`w-5 h-5 transition-transform ${mobileAccordion === 'student-support' ? 'rotate-180' : ''}`} />
              </button>
              {mobileAccordion === 'student-support' && (
                <div className="pl-4 py-2 space-y-2 bg-neutral-50 rounded-lg my-1">
                  <Link to="/lesson-plans" className="block text-sm font-medium text-neutral-700 py-1">Lesson Plans</Link>
                  <Link to="/annual-calendar" className="block text-sm font-medium text-neutral-700 py-1">Annual Calendar</Link>
                </div>
              )}
            </div>
            <Link to="/contact" className="block font-semibold text-lg text-neutral-800 py-2 border-b border-neutral-100">Contact</Link>
          </div>

          <div className="pt-4">
            <Link to="/admissions" className="neissr-admissions neissr-mobile-admissions">
              Admissions Open 2026-27 <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
