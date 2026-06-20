import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AOS from 'aos';
import 'aos/dist/aos.css';
import api from '../utils/api';

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nom, setNom] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const router = useRouter();

    // Images de fond pour le côté branding
    const brandingImages = {
        login: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800&q=80',
        signup: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&q=80',
        fleet: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&q=80',
        pattern: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&q=60'
    };

    useEffect(() => {
        // Initialiser AOS
        AOS.init({
            duration: 800,
            once: true,
            mirror: false,
            offset: 50,
            easing: 'ease-out-cubic'
        });

        api.get('/auth/me').then(res => {
            if (res.data.isAuthenticated) {
                router.push('/dashboard');
            }
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');

        if (isLogin) {
            // Connexion
            try {
                const res = await api.post('/auth/login', { email, password });
                setMessage({ type: 'success', text: res.data.message });
                setTimeout(() => router.push('/dashboard'), 1000);
            } catch (error) {
                setMessage({ type: 'error', text: error.response?.data?.message || 'Erreur de connexion' });
            }
        } else {
            // Inscription
            if (!nom) {
                setMessage({ type: 'error', text: 'Le nom est requis' });
                setIsLoading(false);
                return;
            }
            try {
                const res = await api.post('/auth/signup', { email, password, nom });
                setMessage({ type: 'success', text: res.data.message });
                setTimeout(() => {
                    setIsLogin(true);
                    setMessage('');
                    setEmail('');
                    setPassword('');
                    setNom('');
                }, 1500);
            } catch (error) {
                setMessage({ type: 'error', text: error.response?.data?.message || 'Erreur d\'inscription' });
            }
        }
        setIsLoading(false);
    };

    return (
        <>
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');

                .material-symbols-outlined {
                    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
                }

                body {
                    font-family: 'Inter', sans-serif;
                    background-color: #f9f9ff;
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }

                @keyframes pulse-ring {
                    0% { transform: scale(0.95); opacity: 0.5; }
                    100% { transform: scale(1.3); opacity: 0; }
                }

                .float-animation {
                    animation: float 6s ease-in-out infinite;
                }

                .pulse-ring::before {
                    content: '';
                    position: absolute;
                    inset: -4px;
                    border-radius: inherit;
                    background: inherit;
                    animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                    z-index: -1;
                }
            `}</style>

            {/* Bouton Retour à l'accueil - Design amélioré */}
            <Link 
                href="/"
                className="fixed top-6 left-6 z-50 group flex items-center gap-2 px-4 py-2.5 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div className="relative">
                    <svg 
                        className={`w-5 h-5 transition-all duration-300 ${
                            isHovered ? 'text-[#00288e] -translate-x-1' : 'text-slate-600'
                        }`}
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                    >
                        <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M10 19l-7-7m0 0l7-7m-7 7h18" 
                        />
                    </svg>
                    {isHovered && (
                        <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-[#00288e] rounded-full animate-ping"></span>
                    )}
                </div>
                <span className={`text-sm font-medium transition-colors duration-300 ${
                    isHovered ? 'text-[#00288e]' : 'text-slate-600'
                }`}>
                    Retour à l'accueil
                </span>
                {isHovered && (
                    <svg 
                        className="w-4 h-4 text-[#00288e] animate-pulse"
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                    >
                        <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                    </svg>
                )}
            </Link>

            {/* Bouton Retour mobile (version compacte) */}
            <Link 
                href="/"
                className="fixed top-6 right-6 z-50 lg:hidden w-10 h-10 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:bg-[#00288e] hover:border-[#00288e] group"
            >
                <svg 
                    className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors"
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                >
                    <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" 
                    />
                </svg>
            </Link>

            <main className="flex min-h-screen w-full">
                {/* Left Side: Branding avec images */}
                <section 
                    className="hidden lg:flex w-1/2 relative overflow-hidden transition-all duration-700"
                    data-aos="fade-right"
                    data-aos-duration="1000"
                >
                    {/* Image de fond */}
                    <img 
                        src={isLogin ? brandingImages.login : brandingImages.signup} 
                        alt="Background" 
                        className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
                    />
                    
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-blue-800/80 to-purple-900/90 z-10"></div>
                    
                    {/* Pattern décoratif */}
                    <div className="absolute top-20 right-0 w-64 h-64 opacity-10 z-20">
                        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="white" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.5,90,-16.3,88.5,-0.9C87,14.5,81.4,29,72.9,42.4C64.4,55.8,53.1,68.1,39.3,76.7C25.5,85.3,9.1,90.2,-6.1,86.8C-21.3,83.4,-35.5,71.7,-48.6,59.9C-61.7,48.1,-73.8,36.2,-80.1,21.3C-86.4,6.4,-87,-11.5,-79.2,-25.6C-71.4,-39.7,-55.3,-50,-40.5,-57.1C-25.7,-64.2,-12.9,-68.1,0.6,-69.1C14.2,-70.2,30.7,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>

                    <div className="relative z-30 flex flex-col justify-between p-16 w-full text-white">
                        {/* Logo */}
                        <div data-aos="fade-down" data-aos-delay="200">
                            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                                <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z"/>
                                </svg>
                                <span className="text-2xl font-black tracking-tighter">LocationApp</span>
                            </Link>
                        </div>

                        {/* Contenu principal */}
                        <div className="max-w-md" data-aos="fade-up" data-aos-delay="400">
                            <div className="mb-8">
                                <span className="inline-block py-1 px-3 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full mb-6 uppercase tracking-wider">
                                    {isLogin ? 'Plateforme Enterprise' : 'Essai gratuit 14 jours'}
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-4xl mb-6 font-bold tracking-tight leading-tight">
                                {isLogin ? 'Gérez votre flotte avec une précision absolue.' : 'Rejoignez la meilleure plateforme de gestion de flotte.'}
                            </h1>
                            <p className="text-[#a8b8ff] text-lg leading-relaxed">
                                {isLogin 
                                    ? 'La plateforme de référence pour les professionnels de la mobilité. Efficacité, fiabilité et contrôle total de vos actifs en temps réel.'
                                    : 'Créez votre compte et commencez à gérer votre flotte de véhicules en quelques minutes.'
                                }
                            </p>
                        </div>

                        {/* Statistiques */}
                        <div className="flex items-center gap-6" data-aos="fade-up" data-aos-delay="600">
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold">12.4k+</span>
                                <span className="text-xs uppercase tracking-wider opacity-70">Véhicules actifs</span>
                            </div>
                            <div className="h-8 w-px bg-white/20"></div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold">99.9%</span>
                                <span className="text-xs uppercase tracking-wider opacity-70">Disponibilité</span>
                            </div>
                            <div className="h-8 w-px bg-white/20"></div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold">500+</span>
                                <span className="text-xs uppercase tracking-wider opacity-70">Clients</span>
                            </div>
                        </div>

                        {/* Témoignage */}
                        <div 
                            className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
                            data-aos="fade-up" 
                            data-aos-delay="800"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <img 
                                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face" 
                                    alt="CEO" 
                                    className="w-10 h-10 rounded-full object-cover border-2 border-white"
                                />
                                <div>
                                    <p className="font-semibold text-sm">Marc Dubois</p>
                                    <p className="text-xs opacity-70">CEO, AutoFlex Location</p>
                                </div>
                                <div className="ml-auto flex">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                            </div>
                            <p className="text-sm opacity-80 italic">
                                "LocationApp a transformé notre gestion de flotte. L'interface est intuitive et le support est exceptionnel."
                            </p>
                        </div>
                    </div>
                </section>

                {/* Right Side: Form */}
                <section className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-24 bg-white overflow-y-auto min-h-screen">
                    <div 
                        className="w-full max-w-[440px]"
                        data-aos="fade-left"
                        data-aos-duration="800"
                    >
                        {/* Logo mobile */}
                        <div className="lg:hidden mb-8 flex items-center gap-3">
                            <svg className="w-8 h-8 text-[#00288e]" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z"/>
                            </svg>
                            <span className="text-xl font-black text-[#00288e] tracking-tighter">LocationApp</span>
                        </div>

                        {/* En-tête */}
                        <header className="mb-8">
                            <h2 className="text-2xl font-bold text-[#111c2d] mb-2">
                                {isLogin ? 'Bon retour parmi nous' : 'Créer un compte'}
                            </h2>
                            <p className="text-[#757684]">
                                {isLogin 
                                    ? 'Entrez vos identifiants pour accéder à votre console de gestion.'
                                    : 'Remplissez le formulaire pour commencer votre essai gratuit.'
                                }
                            </p>
                        </header>

                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            {/* Champ Nom (inscription uniquement) */}
                            {!isLogin && (
                                <div 
                                    className="flex flex-col gap-2"
                                    data-aos="fade-up"
                                    data-aos-delay="100"
                                >
                                    <label className="text-xs font-semibold uppercase tracking-wider text-[#111c2d]" htmlFor="nom">
                                        NOM COMPLET
                                    </label>
                                    <div className="relative group">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#757684] group-focus-within:text-[#00288e] transition-colors">
                                            person
                                        </span>
                                        <input
                                            id="nom"
                                            type="text"
                                            value={nom}
                                            onChange={(e) => setNom(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-[#c4c5d5] rounded-lg focus:ring-2 focus:ring-[#00288e] focus:border-[#00288e] transition-all outline-none text-[#111c2d]"
                                            placeholder="Jean Dupont"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Email Field */}
                            <div 
                                className="flex flex-col gap-2"
                                data-aos="fade-up"
                                data-aos-delay="200"
                            >
                                <label className="text-xs font-semibold uppercase tracking-wider text-[#111c2d]" htmlFor="email">
                                    ADRESSE E-MAIL
                                </label>
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#757684] group-focus-within:text-[#00288e] transition-colors">
                                        mail
                                    </span>
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-[#c4c5d5] rounded-lg focus:ring-2 focus:ring-[#00288e] focus:border-[#00288e] transition-all outline-none text-[#111c2d]"
                                        placeholder="nom@entreprise.com"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password Field */}
                            <div 
                                className="flex flex-col gap-2"
                                data-aos="fade-up"
                                data-aos-delay="300"
                            >
                                <div className="flex justify-between items-end">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-[#111c2d]" htmlFor="password">
                                        MOT DE PASSE
                                    </label>
                                    {isLogin && (
                                        <a className="text-xs text-[#00288e] hover:underline transition-all" href="#">
                                            Mot de passe oublié ?
                                        </a>
                                    )}
                                </div>
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#757684] group-focus-within:text-[#00288e] transition-colors">
                                        lock
                                    </span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 bg-white border border-[#c4c5d5] rounded-lg focus:ring-2 focus:ring-[#00288e] focus:border-[#00288e] transition-all outline-none text-[#111c2d]"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#757684] hover:text-[#111c2d] transition-colors"
                                    >
                                        <span className="material-symbols-outlined">
                                            {showPassword ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Remember Me (connexion uniquement) */}
                            {isLogin && (
                                <div 
                                    className="flex items-center gap-2 mt-2"
                                    data-aos="fade-up"
                                    data-aos-delay="350"
                                >
                                    <input
                                        id="remember"
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="rounded-sm text-[#00288e] focus:ring-[#00288e] border-[#c4c5d5] w-4 h-4 cursor-pointer"
                                    />
                                    <label htmlFor="remember" className="text-sm text-[#444653] select-none cursor-pointer">
                                        Se souvenir de cet appareil
                                    </label>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full mt-4 py-3.5 bg-[#00288e] text-white font-semibold rounded-lg hover:bg-[#1e40af] transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                data-aos="fade-up"
                                data-aos-delay="400"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Chargement...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{isLogin ? 'Se connecter' : "S'inscrire"}</span>
                                        <span className="material-symbols-outlined text-[20px]">
                                            {isLogin ? 'login' : 'how_to_reg'}
                                        </span>
                                    </>
                                )}
                            </button>

                            {/* Message d'erreur/succès */}
                            {message && (
                                <div 
                                    className={`p-4 rounded-lg flex items-center gap-2 ${
                                        message.type === 'success' 
                                            ? 'bg-green-50 text-green-700 border border-green-200' 
                                            : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}
                                    data-aos="zoom-in"
                                >
                                    <span className="material-symbols-outlined">
                                        {message.type === 'success' ? 'check_circle' : 'error'}
                                    </span>
                                    <span className="text-sm">{message.text}</span>
                                </div>
                            )}

                            {/* Divider (connexion uniquement) */}
                            {isLogin && (
                                <>
                                    <div 
                                        className="flex items-center gap-4 my-4"
                                        data-aos="fade-up"
                                        data-aos-delay="500"
                                    >
                                        <div className="h-px w-full bg-[#c4c5d5]"></div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#757684] whitespace-nowrap">
                                            Ou continuer avec
                                        </span>
                                        <div className="h-px w-full bg-[#c4c5d5]"></div>
                                    </div>

                                    {/* Social Login Buttons */}
                                    <div 
                                        className="grid grid-cols-2 gap-4"
                                        data-aos="fade-up"
                                        data-aos-delay="600"
                                    >
                                        <button type="button" className="flex items-center justify-center gap-2 py-2.5 border border-[#c4c5d5] rounded-lg hover:bg-gray-50 transition-all text-sm hover:shadow-md transform hover:-translate-y-0.5">
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                            </svg>
                                            Google
                                        </button>
                                        <button type="button" className="flex items-center justify-center gap-2 py-2.5 border border-[#c4c5d5] rounded-lg hover:bg-gray-50 transition-all text-sm hover:shadow-md transform hover:-translate-y-0.5">
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3l-.5 3H13v6.8c4.56-.93 8-4.96 8-9.8z"/>
                                            </svg>
                                            Facebook
                                        </button>
                                    </div>
                                </>
                            )}
                        </form>

                        {/* Footer avec basculement entre connexion/inscription */}
                        <footer 
                            className="mt-6 text-center"
                            data-aos="fade-up"
                            data-aos-delay="700"
                        >
                            <p className="text-sm text-[#444653]">
                                {isLogin ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsLogin(!isLogin);
                                        setMessage('');
                                        setEmail('');
                                        setPassword('');
                                        setNom('');
                                    }}
                                    className="text-[#00288e] font-semibold hover:underline"
                                >
                                    {isLogin ? "S'inscrire gratuitement" : 'Se connecter'}
                                </button>
                            </p>
                        </footer>

                        {/* Liens légaux */}
                        <div className="mt-12 pt-8 border-t border-[#c4c5d5] flex flex-wrap justify-center gap-6 gap-y-2 opacity-50">
                            <Link href="/" className="text-xs text-[#111c2d] hover:text-[#00288e] transition-colors">
                                Accueil
                            </Link>
                            <a className="text-xs text-[#111c2d] hover:text-[#00288e] transition-colors" href="#">
                                Conditions d'utilisation
                            </a>
                            <a className="text-xs text-[#111c2d] hover:text-[#00288e] transition-colors" href="#">
                                Politique de confidentialité
                            </a>
                            <a className="text-xs text-[#111c2d] hover:text-[#00288e] transition-colors" href="#">
                                Centre d'aide
                            </a>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}