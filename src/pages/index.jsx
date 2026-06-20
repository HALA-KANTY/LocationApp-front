import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import AOS from 'aos';
import 'aos/dist/aos.css';
import api from '../utils/api';

export default function HomePage() {
    const [isAuth, setIsAuth] = useState(false);
    const [activeSection, setActiveSection] = useState('hero');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const router = useRouter();

    // Images en ligne depuis Unsplash et autres sources gratuites
    const images = {
        heroFleet: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=1920&q=80',
        dashboardPreview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
        avatar1: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
        avatar2: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face',
        avatar3: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
        dashboardScreenshot: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
        fleetManagement: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&q=80',
        contracts: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=80',
        analytics: 'https://images.unsplash.com/photo-1553484771-37198c592358?w=600&q=80',
        ctaBackground: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80',
        mobileApp: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=500&q=80'
    };

    // Configuration des sections pour la navigation
    const sections = [
        { id: 'hero', label: 'Accueil' },
        { id: 'stats', label: 'Statistiques' },
        { id: 'features', label: 'Fonctionnalités' },
        { id: 'gallery', label: 'Aperçu' },
        { id: 'cta', label: 'Démarrer' }
    ];

    // Icônes SVG inline (inchangé)
    const icons = {
        uptime: (
            <svg className="w-12 h-12 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
        ),
        revenue: (
            <svg className="w-12 h-12 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
        deploy: (
            <svg className="w-12 h-12 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        ),
        support: (
            <svg className="w-12 h-12 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
        ),
        security: (
            <svg className="w-12 h-12 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
        )
    };

    // Fonction de défilement fluide vers les sections
    const scrollToSection = useCallback((sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const headerOffset = 80; // Hauteur du header fixe
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
            
            setActiveSection(sectionId);
            setIsMenuOpen(false); // Fermer le menu mobile après navigation
        }
    }, []);

    // Détection de la section active pendant le défilement
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 100;

            const sections = ['hero', 'stats', 'features', 'gallery', 'cta'];
            
            for (let i = sections.length - 1; i >= 0; i--) {
                const section = document.getElementById(sections[i]);
                if (section && section.offsetTop <= scrollPosition) {
                    setActiveSection(sections[i]);
                    break;
                }
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        // Initialiser AOS
        AOS.init({
            duration: 800,
            once: true,
            mirror: false,
            offset: 120,
            easing: 'ease-out-cubic'
        });

        // Rafraîchir AOS après le chargement des images
        setTimeout(() => {
            AOS.refresh();
        }, 500);

        api.get('/auth/me').then(res => {
            if (res.data.isAuthenticated) {
                setIsAuth(true);
            }
        });
    }, []);

    const handleGetStarted = () => {
        if (isAuth) {
            router.push('/dashboard');
        } else {
            router.push('/login');
        }
    };

    // Composant de lien de navigation
    const NavLink = ({ section }) => (
        <button
            onClick={() => scrollToSection(section.id)}
            className={`relative px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                activeSection === section.id
                    ? 'text-[#00288e]'
                    : 'text-slate-500 hover:text-[#00288e]'
            }`}
        >
            {section.label}
            {activeSection === section.id && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#00288e] transform scale-x-100 transition-transform duration-200" />
            )}
        </button>
    );

    return (
        <div className="bg-[#f9f9ff] text-[#111c2d] font-['Inter'] antialiased">
            {/* Top Navigation Bar - Améliorée */}
            <header 
                className="flex justify-between items-center px-6 h-16 w-full fixed top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-200"
                data-aos="fade-down"
                data-aos-duration="600"
            >
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => scrollToSection('hero')}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                    >
                        <svg className="w-8 h-8 text-blue-800" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z"/>
                        </svg>
                        <span className="text-xl font-black text-blue-800 tracking-tighter">LocationApp</span>
                    </button>
                    
                    {/* Navigation Desktop - Liens vers sections */}
                    <nav className="hidden md:flex items-center gap-2 ml-8">
                        {sections.map((section) => (
                            <NavLink key={section.id} section={section} />
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    {/* Bouton Menu Mobile */}
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Menu navigation"
                    >
                        <svg className="w-6 h-6 text-[#00288e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {isMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>

                    <button 
                        onClick={handleGetStarted}
                        className="bg-[#00288e] text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-[#001f6e] transition-all transform hover:scale-105 whitespace-nowrap"
                    >
                        {isAuth ? 'Dashboard' : 'Commencer'}
                    </button>
                </div>
            </header>

            {/* Menu Mobile */}
            {isMenuOpen && (
                <div className="fixed top-16 left-0 right-0 bg-white border-b border-slate-200 shadow-lg z-40 md:hidden">
                    <nav className="flex flex-col p-4 space-y-2">
                        {sections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => scrollToSection(section.id)}
                                className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                                    activeSection === section.id
                                        ? 'bg-[#00288e]/10 text-[#00288e]'
                                        : 'text-slate-600 hover:bg-gray-50'
                                }`}
                            >
                                {section.label}
                            </button>
                        ))}
                        {!isAuth && (
                            <button
                                onClick={() => router.push('/login')}
                                className="text-left px-4 py-3 rounded-lg text-sm font-medium text-slate-600 hover:bg-gray-50"
                            >
                                Connexion
                            </button>
                        )}
                    </nav>
                </div>
            )}

            <main className="pt-16">
                {/* Hero Section - Ajout de l'ID */}
                <section id="hero" className="relative min-h-[870px] flex items-center overflow-hidden bg-white">
                    {/* Contenu existant inchangé */}
                    <div className="absolute inset-0 z-0">
                        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent z-10"></div>
                        <img 
                            src={images.heroFleet} 
                            alt="Flotte de véhicules" 
                            className="w-full h-full object-cover object-right opacity-30"
                            loading="eager"
                        />
                    </div>
                    <div className="container mx-auto px-6 relative z-20 max-w-7xl">
                        <div className="max-w-2xl">
                            <span 
                                className="inline-block py-1 px-3 bg-[#1e40af] text-white text-xs font-semibold rounded-full mb-6 uppercase tracking-wider"
                                data-aos="fade-right"
                                data-aos-delay="100"
                            >
                                Solution Enterprise
                            </span>
                            <h1 
                                className="text-5xl md:text-6xl text-[#00288e] mb-6 leading-tight font-bold tracking-tight"
                                data-aos="fade-right"
                                data-aos-delay="200"
                            >
                                Gérez vos locations de véhicules en toute simplicité
                            </h1>
                            <p 
                                className="text-[#444653] text-xl mb-10 max-w-xl"
                                data-aos="fade-right"
                                data-aos-delay="300"
                            >
                                Optimisez votre flotte, automatisez vos contrats et suivez vos revenus en temps réel avec la plateforme de gestion la plus performante du marché.
                            </p>
                            <div 
                                className="flex flex-wrap gap-4"
                                data-aos="fade-up"
                                data-aos-delay="400"
                            >
                                <button 
                                    onClick={handleGetStarted}
                                    className="bg-[#00288e] text-white text-lg px-8 py-4 rounded-xl hover:bg-[#001f6e] transition-all shadow-lg font-semibold transform hover:scale-105"
                                >
                                    Commencer maintenant
                                </button>
                                <button 
                                    onClick={() => scrollToSection('features')}
                                    className="bg-white text-[#00288e] border-2 border-[#00288e] text-lg px-8 py-4 rounded-xl hover:bg-gray-50 transition-all font-semibold transform hover:scale-105"
                                >
                                    En savoir plus
                                </button>
                            </div>
                            <div 
                                className="mt-12 flex items-center gap-6"
                                data-aos="fade-up"
                                data-aos-delay="500"
                            >
                                <div className="flex -space-x-3">
                                    <img src={images.avatar1} alt="User" className="w-10 h-10 rounded-full border-2 border-white object-cover" loading="lazy" />
                                    <img src={images.avatar2} alt="User" className="w-10 h-10 rounded-full border-2 border-white object-cover" loading="lazy" />
                                    <img src={images.avatar3} alt="User" className="w-10 h-10 rounded-full border-2 border-white object-cover" loading="lazy" />
                                </div>
                                <p className="text-[#444653] text-sm">Utilisé par plus de 500 agences de location</p>
                            </div>
                        </div>
                    </div>
                    <div 
                        className="absolute right-10 top-1/2 -translate-y-1/2 z-20 hidden xl:block"
                        data-aos="fade-left"
                        data-aos-delay="600"
                        data-aos-duration="1000"
                    >
                        <img 
                            src={images.dashboardPreview} 
                            alt="Aperçu du dashboard" 
                            className="w-[600px] rounded-xl shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-500"
                            loading="lazy"
                        />
                    </div>
                </section>

                {/* Stats Section - Ajout de l'ID */}
                <section id="stats" className="py-20 bg-[#f9f9ff]">
                    <div className="container mx-auto px-6 max-w-7xl">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            {[
                                { value: "99.9%", label: "Disponibilité du système", icon: icons.uptime },
                                { value: "+24%", label: "Augmentation des revenus", icon: icons.revenue },
                                { value: "15min", label: "Temps de déploiement", icon: icons.deploy },
                                { value: "24/7", label: "Support expert", icon: icons.support }
                            ].map((stat, index) => (
                                <div 
                                    key={index} 
                                    className="p-8 bg-white border border-[#c4c5d5] rounded-xl shadow-sm hover:shadow-md transition-all hover:-translate-y-1 duration-300"
                                    data-aos="fade-up"
                                    data-aos-delay={index * 100}
                                >
                                    <div className="mb-4">{stat.icon}</div>
                                    <div className="text-[#00288e] text-4xl font-bold mb-2">{stat.value}</div>
                                    <p className="text-[#444653] text-xs font-semibold uppercase tracking-wider">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Features Section - Ajout de l'ID */}
                <section id="features" className="py-24 bg-white">
                    <div className="container mx-auto px-6 max-w-7xl">
                        <div 
                            className="mb-16 text-center max-w-3xl mx-auto"
                            data-aos="fade-up"
                        >
                            <h2 className="text-4xl text-[#00288e] mb-4 font-bold tracking-tight">Puissance et Simplicité Réunies</h2>
                            <p className="text-[#444653] text-lg">Une suite d'outils complète conçue pour l'efficacité opérationnelle et la croissance de votre entreprise.</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Large Feature Card */}
                            <div 
                                className="lg:col-span-8 row-span-2 bg-slate-50 rounded-xl overflow-hidden border border-[#c4c5d5] group hover:shadow-xl transition-all duration-300"
                                data-aos="fade-right"
                                data-aos-delay="100"
                            >
                                <div className="p-10">
                                    <span className="material-symbols-outlined text-[#00288e] text-4xl mb-6">dashboard</span>
                                    <h3 className="text-2xl text-[#111c2d] mb-4 font-semibold">Tableau de bord intelligent</h3>
                                    <p className="text-[#444653] mb-8 max-w-lg">Visualisez l'état de votre flotte en temps réel. Identifiez instantanément les véhicules disponibles, en maintenance ou en retard de retour.</p>
                                    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg overflow-hidden border border-[#c4c5d5]">
                                        <img 
                                            src={images.dashboardScreenshot} 
                                            alt="Dashboard Preview" 
                                            className="w-full h-64 object-cover transform group-hover:scale-105 transition-transform duration-500"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Small Feature Cards */}
                            <div 
                                className="lg:col-span-4 bg-[#1e40af] p-10 rounded-xl text-white relative overflow-hidden group hover:bg-[#1e3a9f] transition-all duration-300"
                                data-aos="fade-left"
                                data-aos-delay="200"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                                    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                                        <path fill="white" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.5,81.4,29,72.9,42.4C64.4,55.8,53.1,68.1,39.3,76.7C25.5,85.3,9.1,90.2,-6.1,86.8C-21.3,83.4,-35.5,71.7,-48.6,59.9C-61.7,48.1,-73.8,36.2,-80.1,21.3C-86.4,6.4,-87,-11.5,-79.2,-25.6C-71.4,-39.7,-55.3,-50,-40.5,-57.1C-25.7,-64.2,-12.9,-68.1,0.6,-69.1C14.2,-70.2,30.7,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
                                    </svg>
                                </div>
                                <span className="material-symbols-outlined text-4xl mb-6">bolt</span>
                                <h3 className="text-2xl mb-4 font-semibold">Efficacité maximale</h3>
                                <p className="text-[#a8b8ff]">Réduisez le temps administratif de 40% grâce à l'automatisation des contrats et de la facturation numérique.</p>
                            </div>

                            <div 
                                className="lg:col-span-4 bg-white p-10 rounded-xl border border-[#c4c5d5] hover:shadow-lg transition-all duration-300"
                                data-aos="fade-left"
                                data-aos-delay="300"
                            >
                                <div className="mb-6">{icons.security}</div>
                                <h3 className="text-2xl mb-4 font-semibold">Gestion des Risques</h3>
                                <p className="text-[#444653]">Suivi GPS intégré, gestion des assurances et historique complet des conducteurs pour une tranquillité d'esprit totale.</p>
                            </div>

                            {/* Asymmetric Feature */}
                            <div 
                                className="lg:col-span-6 bg-[#dee8ff] p-10 rounded-xl border border-[#c4c5d5] hover:shadow-lg transition-all duration-300"
                                data-aos="fade-up"
                                data-aos-delay="400"
                            >
                                <span className="material-symbols-outlined text-[#0058be] text-4xl mb-6">analytics</span>
                                <h3 className="text-2xl mb-4 font-semibold">Rapports Financiers</h3>
                                <p className="text-[#444653]">Analysez la rentabilité par véhicule, agence ou saison. Exportez vos données comptables en un clic.</p>
                                <div className="mt-8 p-4 bg-white rounded-lg shadow-sm">
                                    <span className="text-[#00288e] font-bold text-lg">$12.4k Revenue Mensuel Moyen</span>
                                </div>
                            </div>

                            <div 
                                className="lg:col-span-6 bg-slate-900 text-white p-10 rounded-xl overflow-hidden relative group"
                                data-aos="fade-up"
                                data-aos-delay="500"
                            >
                                <div className="relative z-10">
                                    <span className="material-symbols-outlined text-blue-400 text-4xl mb-6">smartphone</span>
                                    <h3 className="text-2xl mb-4 font-semibold">Application Mobile</h3>
                                    <p className="text-slate-400">Permettez à vos agents d'effectuer les états des lieux directement sur smartphone, même hors ligne.</p>
                                </div>
                                <img 
                                    src={images.mobileApp} 
                                    alt="Application Mobile" 
                                    className="absolute -right-10 -bottom-10 opacity-20 w-64 h-64 object-cover transform rotate-12 group-hover:scale-110 transition-transform duration-500"
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Image Gallery Section - Ajout de l'ID */}
                <section id="gallery" className="py-24 bg-[#f9f9ff]">
                    <div className="container mx-auto px-6 max-w-7xl">
                        <div 
                            className="mb-16 text-center max-w-3xl mx-auto"
                            data-aos="fade-up"
                        >
                            <h2 className="text-4xl text-[#00288e] mb-4 font-bold tracking-tight">Une interface intuitive et moderne</h2>
                            <p className="text-[#444653] text-lg">Découvrez les fonctionnalités clés de notre plateforme en images</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { img: images.fleetManagement, title: "Gestion de Flotte", desc: "Suivi en temps réel de tous vos véhicules" },
                                { img: images.contracts, title: "Contrats Digitalisés", desc: "Signatures électroniques et documents automatisés" },
                                { img: images.analytics, title: "Analyses Avancées", desc: "Rapports détaillés et insights intelligents" }
                            ].map((item, index) => (
                                <div 
                                    key={index}
                                    className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group"
                                    data-aos="zoom-in"
                                    data-aos-delay={index * 100}
                                >
                                    <div className="overflow-hidden">
                                        <img 
                                            src={item.img} 
                                            alt={item.title} 
                                            className="w-full h-64 object-cover transform group-hover:scale-105 transition-transform duration-500"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                                        <p className="text-[#444653]">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section - Ajout de l'ID */}
                <section id="cta" className="py-24 bg-[#00288e] overflow-hidden relative">
                    <div className="absolute inset-0">
                        <img 
                            src={images.ctaBackground} 
                            alt="" 
                            className="w-full h-full object-cover opacity-20"
                            loading="lazy"
                        />
                    </div>
                    <div className="absolute top-0 right-0 w-96 h-96 opacity-10">
                        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="white" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.5,81.4,29,72.9,42.4C64.4,55.8,53.1,68.1,39.3,76.7C25.5,85.3,9.1,90.2,-6.1,86.8C-21.3,83.4,-35.5,71.7,-48.6,59.9C-61.7,48.1,-73.8,36.2,-80.1,21.3C-86.4,6.4,-87,-11.5,-79.2,-25.6C-71.4,-39.7,-55.3,-50,-40.5,-57.1C-25.7,-64.2,-12.9,-68.1,0.6,-69.1C14.2,-70.2,30.7,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>
                    <div className="container mx-auto px-6 max-w-7xl relative z-10 text-center">
                        <h2 
                            className="text-4xl md:text-5xl text-white mb-8 font-bold tracking-tight"
                            data-aos="fade-up"
                        >
                            Prêt à transformer votre gestion de flotte ?
                        </h2>
                        <p 
                            className="text-[#a8b8ff] text-xl mb-12 max-w-2xl mx-auto"
                            data-aos="fade-up"
                            data-aos-delay="100"
                        >
                            Rejoignez les leaders de la location de véhicules et boostez votre rentabilité dès aujourd'hui.
                        </p>
                        <div 
                            className="flex flex-col sm:flex-row gap-6 justify-center"
                            data-aos="fade-up"
                            data-aos-delay="200"
                        >
                            <button 
                                onClick={handleGetStarted}
                                className="bg-white text-[#00288e] px-10 py-5 rounded-xl hover:bg-slate-50 transition-all shadow-xl font-semibold transform hover:scale-105"
                            >
                                Commencer l'essai gratuit
                            </button>
                            <button className="bg-transparent text-white border-2 border-white/30 px-10 py-5 rounded-xl hover:bg-white/10 transition-all font-semibold transform hover:scale-105">
                                Parler à un expert
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer avec liens de navigation */}
            <footer className="bg-[#111c2d] text-white pt-20 pb-10">
                <div className="container mx-auto px-6 max-w-7xl">
                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16">
                        <div 
                            className="lg:col-span-2"
                            data-aos="fade-up"
                            data-aos-delay="100"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z"/>
                                </svg>
                                <span className="text-2xl font-black text-white tracking-tighter">LocationApp</span>
                            </div>
                            <p className="text-slate-400 max-w-xs mb-8">La solution logicielle numéro 1 pour la gestion moderne de flottes de véhicules de location.</p>
                            <div className="flex gap-4">
                                <a className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#00288e] transition-all transform hover:scale-110" href="#">
                                    <span className="material-symbols-outlined text-sm">public</span>
                                </a>
                                <a className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#00288e] transition-all transform hover:scale-110" href="#">
                                    <span className="material-symbols-outlined text-sm">alternate_email</span>
                                </a>
                                <a className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#00288e] transition-all transform hover:scale-110" href="#">
                                    <span className="material-symbols-outlined text-sm">code</span>
                                </a>
                            </div>
                        </div>
                        <div data-aos="fade-up" data-aos-delay="200">
                            <h4 className="text-base mb-6 font-semibold">Navigation</h4>
                            <ul className="space-y-4 text-slate-400">
                                <li><button onClick={() => scrollToSection('hero')} className="hover:text-white transition-colors">Accueil</button></li>
                                <li><button onClick={() => scrollToSection('features')} className="hover:text-white transition-colors">Fonctionnalités</button></li>
                                <li><button onClick={() => scrollToSection('gallery')} className="hover:text-white transition-colors">Aperçu</button></li>
                                <li><button onClick={() => scrollToSection('cta')} className="hover:text-white transition-colors">Commencer</button></li>
                            </ul>
                        </div>
                        <div data-aos="fade-up" data-aos-delay="300">
                            <h4 className="text-base mb-6 font-semibold">Compagnie</h4>
                            <ul className="space-y-4 text-slate-400">
                                <li><a className="hover:text-white transition-colors" href="#">À propos</a></li>
                                <li><a className="hover:text-white transition-colors" href="#">Carrières</a></li>
                                <li><a className="hover:text-white transition-colors" href="#">Blog</a></li>
                                <li><a className="hover:text-white transition-colors" href="#">Contact</a></li>
                            </ul>
                        </div>
                        <div data-aos="fade-up" data-aos-delay="400">
                            <h4 className="text-base mb-6 font-semibold">Légal</h4>
                            <ul className="space-y-4 text-slate-400">
                                <li><a className="hover:text-white transition-colors" href="#">Confidentialité</a></li>
                                <li><a className="hover:text-white transition-colors" href="#">CGU</a></li>
                                <li><a className="hover:text-white transition-colors" href="#">Cookies</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
                        <p>© 2024 LocationApp. Tous droits réservés.</p>
                        <div className="flex gap-8">
                            <span>Status: Opérationnel</span>
                            <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                Système en ligne
                            </span>
                        </div>
                    </div>
                </div>
            </footer>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');

                .material-symbols-outlined {
                    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
                }
            `}</style>
        </div>
    );
}