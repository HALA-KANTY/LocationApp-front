import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/router';
import api from '../utils/api';

export default function Dashboard() {
    const [isAuth, setIsAuth] = useState(false);
    const [user, setUser] = useState(null);
    const [activeMenu, setActiveMenu] = useState('ajouter');
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const router = useRouter();

    // États pour les modals - SYSTÈME UNIFIÉ
    const [modalState, setModalState] = useState({
        isOpen: false,
        type: null, // 'success', 'error', 'confirmDelete', 'confirmEdit', 'confirmLogout'
        title: '',
        message: '',
        data: null, // Données supplémentaires (location, etc.)
        onConfirm: null, // Callback pour les actions de confirmation
        confirmLabel: '',
        confirmStyle: '' // Style du bouton de confirmation
    });

    // États pour la pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;

    // Liste des voitures disponibles
    const carModels = [
        { id: 1, name: 'Renault Clio', category: 'Citadine' },
        { id: 2, name: 'Peugeot 208', category: 'Citadine' },
        { id: 3, name: 'Citroën C3', category: 'Citadine' },
        { id: 4, name: 'Renault Mégane', category: 'Compacte' },
        { id: 5, name: 'Peugeot 308', category: 'Compacte' },
        { id: 6, name: 'Volkswagen Golf', category: 'Compacte' },
        { id: 7, name: 'Tesla Model 3', category: 'Électrique' },
        { id: 8, name: 'BMW Série 3', category: 'Premium' },
        { id: 9, name: 'Mercedes Classe C', category: 'Premium' },
        { id: 10, name: 'Audi A4', category: 'Premium' }
    ];

    // Formulaire d'ajout
    const [formData, setFormData] = useState({
        nom_loc: '',
        design_voiture: '',
        nombre_jours: '',
        taux_journalier: ''
    });

    // État pour le formulaire de modification
    const [editFormData, setEditFormData] = useState(null);
    const [showEditPanel, setShowEditPanel] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data.isAuthenticated) {
                    setIsAuth(true);
                    setUser(res.data.user);
                    await fetchLocations();
                } else {
                    router.push('/login');
                }
            } catch (error) {
                console.error('Erreur d\'authentification:', error);
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, [router]);

    const fetchLocations = useCallback(async () => {
        try {
            const res = await api.get('/locations');
            setLocations(res.data);
        } catch (error) {
            console.error('Erreur lors du chargement des locations:', error);
        }
    }, []);

    // Fonction unifiée pour ouvrir les modals
    const openModal = useCallback((config) => {
        setModalState({
            isOpen: true,
            type: config.type,
            title: config.title,
            message: config.message,
            data: config.data || null,
            onConfirm: config.onConfirm || null,
            confirmLabel: config.confirmLabel || 'Confirmer',
            confirmStyle: config.confirmStyle || 'primary' // 'primary', 'danger', 'warning'
        });
    }, []);

    // Fonction pour fermer le modal
    const closeModal = useCallback(() => {
        setModalState(prev => ({ ...prev, isOpen: false }));
    }, []);

    // Gestionnaire de confirmation
    const handleModalConfirm = useCallback(async () => {
        if (modalState.onConfirm) {
            await modalState.onConfirm();
        }
        closeModal();
    }, [modalState, closeModal]);

    // ==================== AJOUTER ====================
    const handleAddLocation = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/locations', formData);
            setFormData({ nom_loc: '', design_voiture: '', nombre_jours: '', taux_journalier: '' });
            await fetchLocations();
            
            // Modal de succès
            openModal({
                type: 'success',
                title: 'Location ajoutée !',
                message: 'La location a été enregistrée avec succès.',
                data: { redirectTo: 'liste' }
            });
        } catch (error) {
            // Modal d'erreur
            openModal({
                type: 'error',
                title: 'Erreur lors de l\'ajout',
                message: error.response?.data?.message || 'Une erreur est survenue lors de l\'ajout de la location.',
                data: null
            });
        }
    };

    // ==================== MODIFIER ====================
    const openEditPanel = (loc) => {
        setEditFormData({ ...loc });
        setShowEditPanel(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!editFormData) return;
        
        try {
            await api.put(`/locations/${editFormData.numloc}`, editFormData);
            setShowEditPanel(false);
            setEditFormData(null);
            await fetchLocations();
            
            // Modal de succès
            openModal({
                type: 'success',
                title: 'Location modifiée !',
                message: 'La location a été mise à jour avec succès.',
                data: null
            });
        } catch (error) {
            // Modal d'erreur
            openModal({
                type: 'error',
                title: 'Erreur de modification',
                message: error.response?.data?.message || 'Impossible de modifier la location.',
                data: null
            });
        }
    };

    // ==================== SUPPRIMER ====================
    const confirmDeleteLocation = (loc) => {
        openModal({
            type: 'confirmDelete',
            title: 'Confirmer la suppression',
            message: `Êtes-vous sûr de vouloir supprimer la location de "${loc.nom_loc}" ? Cette action est irréversible.`,
            data: loc,
            confirmLabel: 'Supprimer définitivement',
            confirmStyle: 'danger',
            onConfirm: async () => {
                try {
                    await api.delete(`/locations/${loc.numloc}`);
                    await fetchLocations();
                    
                    // Modal de succès après suppression
                    setTimeout(() => {
                        openModal({
                            type: 'success',
                            title: 'Location supprimée',
                            message: 'La location a été supprimée avec succès.',
                            data: null
                        });
                    }, 100);
                } catch (error) {
                    setTimeout(() => {
                        openModal({
                            type: 'error',
                            title: 'Erreur de suppression',
                            message: error.response?.data?.message || 'Impossible de supprimer la location.',
                            data: null
                        });
                    }, 100);
                }
            }
        });
    };

    // ==================== DÉCONNEXION ====================
    const confirmLogout = () => {
        openModal({
            type: 'confirmLogout',
            title: 'Confirmer la déconnexion',
            message: 'Voulez-vous vraiment vous déconnecter ? Vous serez redirigé vers la page d\'accueil.',
            data: null,
            confirmLabel: 'Se déconnecter',
            confirmStyle: 'warning',
            onConfirm: async () => {
                try {
                    await api.post('/auth/logout');
                    router.push('/');
                } catch (error) {
                    console.error('Erreur lors de la déconnexion:', error);
                    router.push('/');
                }
            }
        });
    };

    // Gestion du callback après succès (redirection)
    const handleSuccessClose = useCallback(() => {
        if (modalState.data?.redirectTo) {
            setActiveMenu(modalState.data.redirectTo);
        }
        closeModal();
    }, [modalState, closeModal]);

    // ==================== STATISTIQUES ====================
    const loyers = useMemo(() => 
        locations.map(loc => loc.nombre_jours * loc.taux_journalier),
        [locations]
    );
    
    const totalLoyer = useMemo(() => 
        loyers.reduce((a, b) => a + b, 0),
        [loyers]
    );
    
    const minLoyer = useMemo(() => 
        loyers.length > 0 ? Math.min(...loyers) : 0,
        [loyers]
    );
    
    const maxLoyer = useMemo(() => 
        loyers.length > 0 ? Math.max(...loyers) : 0,
        [loyers]
    );

    // Filtrage et pagination
    const filteredLocations = useMemo(() => 
        searchTerm 
            ? locations.filter(loc => 
                loc.nom_loc?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                loc.design_voiture?.toLowerCase().includes(searchTerm.toLowerCase())
            )
            : locations,
        [locations, searchTerm]
    );

    const totalPages = Math.ceil(filteredLocations.length / itemsPerPage);
    
    const paginatedLocations = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredLocations.slice(startIndex, endIndex);
    }, [filteredLocations, currentPage]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const chartScaleMax = useMemo(
        () => Math.max(totalLoyer, maxLoyer, minLoyer, 1),
        [totalLoyer, maxLoyer, minLoyer]
    );

    const calculateBarHeight = (value, scaleMax) => {
        if (!scaleMax || scaleMax <= 0 || !Number.isFinite(value) || value <= 0) return 0;
        const percentage = (value / scaleMax) * 100;
        return Math.min(Math.max(percentage, 4), 100);
    };

    const getStatusStyle = (index) => {
        const statuses = ['En cours', 'Terminé', 'Réservé'];
        const status = statuses[index % 3];
        const styles = {
            'En cours': 'bg-blue-100 text-blue-800',
            'Terminé': 'bg-emerald-100 text-emerald-800',
            'Réservé': 'bg-amber-100 text-amber-800'
        };
        return { status, style: styles[status] };
    };

    const getInitials = (name) => {
        if (!name || typeof name !== 'string') return '??';
        return name.split(' ').map(n => n?.[0] || '').join('').toUpperCase() || '??';
    };

    const formatAriary = (amount) => {
        return new Intl.NumberFormat('fr-MG', {
            style: 'currency',
            currency: 'MGA',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount).replace('MGA', 'Ar');
    };

    const handleCarSelect = (carName) => {
        setFormData({
            ...formData,
            design_voiture: carName
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f9f9ff]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00288e] mx-auto"></div>
                    <p className="mt-4 text-[#757684] font-medium">Chargement...</p>
                </div>
            </div>
        );
    }

    if (!isAuth) return null;

    const menuItems = [
        { id: 'ajouter', label: 'Ajouter une location', icon: 'add_circle' },
        { id: 'liste', label: 'Liste des locations', icon: 'list_alt' },
        { id: 'bilan', label: 'Bilan et graphique', icon: 'bar_chart' }
    ];

    // Configuration des styles pour les types de modals
    const modalConfigs = {
        success: {
            icon: 'check_circle',
            iconBg: 'bg-emerald-100',
            iconColor: 'text-emerald-600',
            confirmStyle: 'bg-[#00288e] hover:bg-[#1e40af] text-white',
            confirmLabel: 'OK'
        },
        error: {
            icon: 'error',
            iconBg: 'bg-red-100',
            iconColor: 'text-red-600',
            confirmStyle: 'bg-[#00288e] hover:bg-[#1e40af] text-white',
            confirmLabel: 'Fermer'
        },
        confirmDelete: {
            icon: 'warning',
            iconBg: 'bg-red-100',
            iconColor: 'text-red-600',
            confirmStyle: 'bg-red-600 hover:bg-red-700 text-white',
            confirmLabel: modalState.confirmLabel || 'Supprimer'
        },
        confirmLogout: {
            icon: 'logout',
            iconBg: 'bg-amber-100',
            iconColor: 'text-amber-600',
            confirmStyle: 'bg-amber-600 hover:bg-amber-700 text-white',
            confirmLabel: modalState.confirmLabel || 'Déconnexion'
        }
    };

    const currentModalConfig = modalConfigs[modalState.type] || modalConfigs.success;

    return (
        <>
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap');

                body {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    background-color: #f9f9ff;
                }

                .material-symbols-outlined {
                    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
                }

                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .animate-slide-in {
                    animation: slideIn 0.3s ease-out;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .animate-fade-in {
                    animation: fadeIn 0.5s ease-out;
                }

                @keyframes modalFadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }

                .animate-modal-in {
                    animation: modalFadeIn 0.2s ease-out;
                }
            `}</style>

            <div className="min-h-screen bg-[#f9f9ff] flex">
                {/* Overlay mobile */}
                {sidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* SIDEBAR */}
                <aside className={`
                    fixed lg:static inset-y-0 left-0 z-50 w-64 border-r bg-white border-[#c4c5d5]/30 shadow-sm flex flex-col py-6 transform transition-transform duration-300
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}>
                    <div className="px-6 mb-10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#00288e] rounded-xl flex items-center justify-center text-white">
                                <span className="material-symbols-outlined">car_rental</span>
                            </div>
                            <div>
                                <h1 className="text-xl font-black text-[#00288e] tracking-tighter">LocationApp</h1>
                                <p className="text-xs font-medium text-[#757684] uppercase tracking-wider">Gestion de flotte</p>
                            </div>
                        </div>
                    </div>

                    <nav className="flex-1 px-3 space-y-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveMenu(item.id);
                                    setSidebarOpen(false);
                                }}
                                className={`w-full flex items-center px-3 py-3 transition-all duration-200 ease-in-out rounded-lg text-sm ${
                                    activeMenu === item.id 
                                        ? 'bg-blue-50 text-[#00288e] font-bold border-r-4 border-[#00288e]' 
                                        : 'text-[#444653] font-medium hover:bg-slate-50 hover:text-[#00288e]'
                                }`}
                            >
                                <span className={`material-symbols-outlined mr-3 ${activeMenu === item.id ? '' : 'text-[#757684]'}`}>
                                    {item.icon}
                                </span>
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="px-6 mt-auto pt-6 border-t border-[#c4c5d5]/30 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-2 border-[#c4c5d5]/30">
                                <span className="text-sm font-bold text-[#00288e]">
                                    {getInitials(user?.nom)}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-[#111c2d]">{user?.nom || 'Utilisateur'}</span>
                                <span className="text-[10px] text-[#757684]">Administrateur</span>
                            </div>
                        </div>
                        <button
                            onClick={confirmLogout}
                            className="w-full flex items-center gap-3 py-2 px-3 text-[#757684] hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 text-sm font-medium"
                        >
                            <span className="material-symbols-outlined">logout</span>
                            <span>Déconnexion</span>
                        </button>
                    </div>
                </aside>

                {/* MAIN CONTENT */}
                <main className="flex-1 min-h-screen">
                    <header className="sticky top-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-[#c4c5d5]/30 z-40 flex items-center justify-between px-4 lg:px-8 shadow-sm">
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden text-[#00288e] hover:bg-gray-100 p-2 rounded-lg transition"
                            >
                                <span className="material-symbols-outlined">menu</span>
                            </button>
                            <div className="flex flex-col">
                                <h2 className="text-xl font-bold tracking-tight text-[#00288e]">
                                    {menuItems.find(m => m.id === activeMenu)?.label}
                                </h2>
                                <p className="text-[11px] font-semibold text-[#757684] uppercase tracking-wider">
                                    {new Date().toLocaleDateString('fr-FR', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric' 
                                    })}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4 lg:gap-6">
                            <div className="hidden sm:flex items-center gap-4 text-[#757684]">
                                <span className="material-symbols-outlined cursor-pointer hover:text-[#00288e] transition-colors">
                                    calendar_today
                                </span>
                                <div className="relative">
                                    <span className="material-symbols-outlined cursor-pointer hover:text-[#00288e] transition-colors">
                                        notifications
                                    </span>
                                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#ba1a1a] rounded-full border-2 border-white"></span>
                                </div>
                                <span className="material-symbols-outlined cursor-pointer hover:text-[#00288e] transition-colors">
                                    settings
                                </span>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-[#1e40af] flex items-center justify-center text-white text-xs font-bold">
                                {getInitials(user?.nom)}
                            </div>
                        </div>
                    </header>

                    <div className="p-4 lg:p-8 max-w-7xl mx-auto">
                        {/* MENU AJOUTER */}
                        {activeMenu === 'ajouter' && (
                            <div className="animate-fade-in">
                                <nav className="flex mb-6">
                                    <ol className="inline-flex items-center space-x-1 md:space-x-3 text-xs font-semibold text-[#757684] uppercase tracking-wider">
                                        <li className="inline-flex items-center">
                                            <a className="hover:text-[#00288e] transition-colors" href="#">Tableau de bord</a>
                                        </li>
                                        <li>
                                            <div className="flex items-center">
                                                <span className="material-symbols-outlined text-sm mx-1">chevron_right</span>
                                                <span className="ml-1 text-[#111c2d]">Ajouter une location</span>
                                            </div>
                                        </li>
                                    </ol>
                                </nav>

                                <div className="grid grid-cols-12 gap-8">
                                    <div className="col-span-12 lg:col-span-8">
                                        <div className="bg-white border border-[#c4c5d5]/30 rounded-xl shadow-sm overflow-hidden">
                                            <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                                                <h3 className="text-2xl font-semibold text-[#111c2d] mb-1">Nouvelle location</h3>
                                                <p className="text-sm text-[#757684]">Remplissez le formulaire pour ajouter une location</p>
                                            </div>
                                            
                                            <form onSubmit={handleAddLocation} className="p-8">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                            Nom du locataire *
                                                        </label>
                                                        <div className="relative group">
                                                            <input
                                                                type="text"
                                                                value={formData.nom_loc}
                                                                onChange={(e) => setFormData({...formData, nom_loc: e.target.value})}
                                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900 placeholder-gray-400"
                                                                placeholder="JAOVODJOZARA Romaric"
                                                                required
                                                            />
                                                            <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 group-focus-within:text-[#00288e]">
                                                                person
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                            Désignation de la voiture *
                                                        </label>
                                                        <div className="relative">
                                                            <select
                                                                value={formData.design_voiture}
                                                                onChange={(e) => handleCarSelect(e.target.value)}
                                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900 appearance-none cursor-pointer"
                                                                required
                                                            >
                                                                <option value="">Choisir un véhicule...</option>
                                                                {carModels.map(car => (
                                                                    <option key={car.id} value={car.name}>
                                                                        {car.name} - {car.category}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 pointer-events-none">
                                                                expand_more
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                            Nombre de jours *
                                                        </label>
                                                        <div className="relative group">
                                                            <input
                                                                type="number"
                                                                value={formData.nombre_jours}
                                                                onChange={(e) => setFormData({...formData, nombre_jours: e.target.value})}
                                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900 placeholder-gray-400"
                                                                placeholder="5"
                                                                min="1"
                                                                required
                                                            />
                                                            <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 group-focus-within:text-[#00288e]">
                                                                calendar_today
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                            Taux journalier (Ar) *
                                                        </label>
                                                        <div className="relative group">
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                value={formData.taux_journalier}
                                                                onChange={(e) => setFormData({...formData, taux_journalier: e.target.value})}
                                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900 placeholder-gray-400"
                                                                placeholder="0.00"
                                                                min="0"
                                                                required
                                                            />
                                                            <span className="material-symbols-outlined absolute right-3 top-3 text-gray-400 group-focus-within:text-[#00288e]">
                                                                payments
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-400 mt-1">Saisissez manuellement le taux journalier en Ariary</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="pt-6 mt-6 border-t border-[#c4c5d5]/30 flex items-center justify-end gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData({ nom_loc: '', design_voiture: '', nombre_jours: '', taux_journalier: '' })}
                                                        className="px-6 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider border border-gray-300 text-[#444653] hover:bg-slate-50 transition-colors"
                                                    >
                                                        Annuler
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        className="px-8 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-[#00288e] text-white shadow-lg shadow-[#00288e]/20 hover:bg-[#1e40af] active:scale-[0.98] transition-all flex items-center gap-2"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">save</span>
                                                        Enregistrer la location
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>

                                    <div className="col-span-12 lg:col-span-4 space-y-6">
                                        <div className="bg-white border border-[#c4c5d5]/30 rounded-xl p-6 shadow-sm">
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#00288e]">
                                                    <span className="material-symbols-outlined">info</span>
                                                </div>
                                                <h4 className="text-lg font-semibold text-[#111c2d]">Récapitulatif rapide</h4>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center p-3 bg-[#f9f9ff] rounded-lg">
                                                    <span className="text-sm text-[#757684]">Total estimé</span>
                                                    <span className="text-lg font-semibold text-[#00288e]">
                                                        {formData.nombre_jours && formData.taux_journalier 
                                                            ? formatAriary(formData.nombre_jours * formData.taux_journalier)
                                                            : '0 Ar'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-[#f9f9ff] rounded-lg">
                                                    <span className="text-sm text-[#757684]">Véhicule</span>
                                                    <span className="text-sm font-semibold text-[#444653]">
                                                        {formData.design_voiture || 'Non sélectionné'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-[#e7eeff] border border-[#c4c5d5]/30 rounded-xl p-6">
                                            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#00288e] mb-3">Règle de gestion</h4>
                                            <ul className="space-y-3">
                                                {[
                                                    'Tous les champs marqués d\'un * sont obligatoires.',
                                                    'Le taux journalier est en Ariary (Ar).',
                                                    'Sélectionnez d\'abord le véhicule, puis saisissez le tarif.',
                                                    'Après l\'ajout, vous serez redirigé vers la liste.'
                                                ].map((rule, index) => (
                                                    <li key={index} className="flex items-start gap-2 text-xs text-[#444653]">
                                                        <span className="material-symbols-outlined text-sm text-[#00288e] mt-0.5">check_circle</span>
                                                        {rule}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* MENU LISTE */}
                        {activeMenu === 'liste' && (
                            <div className="animate-fade-in space-y-6">
                                <div className="bg-white border border-[#c4c5d5]/30 rounded-xl p-4 shadow-sm">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="relative flex-1 max-w-md">
                                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#757684]">
                                                search
                                            </span>
                                            <input
                                                type="text"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#00288e] focus:border-[#00288e] outline-none transition-all text-gray-900 placeholder-gray-400"
                                                placeholder="Rechercher un locataire ou un véhicule..."
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button 
                                                onClick={() => setActiveMenu('ajouter')}
                                                className="flex items-center gap-2 px-4 py-2 bg-[#00288e] text-white rounded-lg text-sm font-semibold hover:bg-[#1e40af] transition-colors shadow-md shadow-[#00288e]/20"
                                            >
                                                <span className="material-symbols-outlined text-sm">add</span>
                                                Nouvelle Location
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-[#c4c5d5]/30 rounded-xl shadow-sm overflow-hidden">
                                    {!filteredLocations || filteredLocations.length === 0 ? (
                                        <div className="text-center py-16">
                                            <span className="material-symbols-outlined text-6xl text-[#c4c5d5] mb-4 block">inbox</span>
                                            <p className="text-[#757684] text-lg">Aucune location trouvée</p>
                                            <p className="text-[#757684]/70 text-sm mt-1">
                                                {searchTerm ? 'Essayez de modifier votre recherche' : 'Cliquez sur "Nouvelle Location" pour commencer'}
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="bg-slate-50 border-b border-[#c4c5d5]/30">
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Locataire</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Voiture</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Jours</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Taux/J</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Total</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684]">Statut</th>
                                                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#757684] text-right">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-[#c4c5d5]/20">
                                                        {paginatedLocations.map((loc, index) => {
                                                            const { status, style } = getStatusStyle((currentPage - 1) * itemsPerPage + index);
                                                            const totalLoyerLoc = loc.nombre_jours * loc.taux_journalier;
                                                            
                                                            return (
                                                                <tr key={loc.numloc} className="hover:bg-slate-50 transition-colors group">
                                                                    <td className="px-6 py-4">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-[#00288e] font-bold text-xs">
                                                                                {getInitials(loc.nom_loc)}
                                                                            </div>
                                                                            <div>
                                                                                <div className="text-sm text-[#111c2d] font-semibold">{loc.nom_loc}</div>
                                                                                <div className="text-xs text-[#757684]">{loc.nom_loc?.toLowerCase().replace(' ', '.')}@email.com</div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4">
                                                                        <div className="text-sm text-[#444653]">{loc.design_voiture}</div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-[#444653]">{loc.nombre_jours} j</td>
                                                                    <td className="px-6 py-4 text-sm text-[#444653]">{formatAriary(loc.taux_journalier)}</td>
                                                                    <td className="px-6 py-4 text-sm text-[#111c2d] font-bold">{formatAriary(totalLoyerLoc)}</td>
                                                                    <td className="px-6 py-4">
                                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${style}`}>
                                                                            {status}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-right">
                                                                        <div className="flex items-center justify-end gap-2">
                                                                            <button 
                                                                                onClick={() => openEditPanel(loc)} 
                                                                                className="p-1.5 text-[#757684] hover:text-[#00288e] hover:bg-blue-50 rounded-lg transition-colors"
                                                                                title="Modifier"
                                                                            >
                                                                                <span className="material-symbols-outlined text-sm">edit</span>
                                                                            </button>
                                                                            <button 
                                                                                onClick={() => confirmDeleteLocation(loc)} 
                                                                                className="p-1.5 text-[#757684] hover:text-[#ba1a1a] hover:bg-red-50 rounded-lg transition-colors"
                                                                                title="Supprimer"
                                                                            >
                                                                                <span className="material-symbols-outlined text-sm">delete</span>
                                                                            </button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* PAGINATION */}
                                            <div className="px-6 py-4 bg-slate-50 border-t border-[#c4c5d5]/30 flex items-center justify-between">
                                                <span className="text-xs text-[#757684] font-medium">
                                                    Page {currentPage} sur {totalPages} • {filteredLocations.length} location{filteredLocations.length > 1 ? 's' : ''}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <button 
                                                        onClick={() => setCurrentPage(1)}
                                                        disabled={currentPage === 1}
                                                        className="p-1.5 rounded border border-gray-300 bg-white text-[#757684] hover:text-[#111c2d] disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">first_page</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                        disabled={currentPage === 1}
                                                        className="p-1.5 rounded border border-gray-300 bg-white text-[#757684] hover:text-[#111c2d] disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">chevron_left</span>
                                                    </button>
                                                    
                                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                        let pageNum;
                                                        if (totalPages <= 5) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage <= 3) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage >= totalPages - 2) {
                                                            pageNum = totalPages - 4 + i;
                                                        } else {
                                                            pageNum = currentPage - 2 + i;
                                                        }
                                                        return (
                                                            <button
                                                                key={pageNum}
                                                                onClick={() => setCurrentPage(pageNum)}
                                                                className={`w-8 h-8 flex items-center justify-center rounded text-xs font-bold transition-colors ${
                                                                    currentPage === pageNum
                                                                        ? 'bg-[#00288e] text-white'
                                                                        : 'bg-white border border-gray-300 text-[#444653] hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                {pageNum}
                                                            </button>
                                                        );
                                                    })}
                                                    
                                                    <button 
                                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                        disabled={currentPage === totalPages}
                                                        className="p-1.5 rounded border border-gray-300 bg-white text-[#757684] hover:text-[#111c2d] disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">chevron_right</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => setCurrentPage(totalPages)}
                                                        disabled={currentPage === totalPages}
                                                        className="p-1.5 rounded border border-gray-300 bg-white text-[#757684] hover:text-[#111c2d] disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">last_page</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* MENU BILAN */}
                        {activeMenu === 'bilan' && (
                            <div className="animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                    <div className="bg-white border border-[#c4c5d5]/30 p-6 shadow-sm rounded-lg flex flex-col justify-between h-32">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold uppercase tracking-widest text-[#757684]">Loyer total</span>
                                            <div className="p-1.5 bg-blue-50 rounded-lg">
                                                <span className="material-symbols-outlined text-[#00288e] text-lg">payments</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-semibold text-[#00288e]">{formatAriary(totalLoyer)}</div>
                                            <div className="text-sm text-[#757684] mt-1">Sur {locations.length} locations</div>
                                        </div>
                                    </div>

                                    <div className="bg-white border border-[#c4c5d5]/30 p-6 shadow-sm rounded-lg flex flex-col justify-between h-32">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold uppercase tracking-widest text-[#757684]">Loyer minimum</span>
                                            <div className="p-1.5 bg-emerald-50 rounded-lg">
                                                <span className="material-symbols-outlined text-emerald-600 text-lg">trending_down</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-semibold text-emerald-600">{formatAriary(minLoyer)}</div>
                                            <div className="text-sm text-[#757684] mt-1">Location la moins chère</div>
                                        </div>
                                    </div>

                                    <div className="bg-white border border-[#c4c5d5]/30 p-6 shadow-sm rounded-lg flex flex-col justify-between h-32">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold uppercase tracking-widest text-[#757684]">Loyer maximum</span>
                                            <div className="p-1.5 bg-amber-50 rounded-lg">
                                                <span className="material-symbols-outlined text-amber-600 text-lg">trending_up</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-semibold text-amber-600">{formatAriary(maxLoyer)}</div>
                                            <div className="text-sm text-[#757684] mt-1">Location la plus chère</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                    <div className="lg:col-span-8 bg-white border border-[#c4c5d5]/30 rounded-lg shadow-sm overflow-hidden flex flex-col">
                                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                                            <h3 className="text-lg font-semibold text-[#111c2d]">Visualisation des loyers (en Ar)</h3>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3 h-3 rounded-full bg-[#00288e]"></span>
                                                    <span className="text-[10px] font-bold text-[#757684] uppercase">Total</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                                                    <span className="text-[10px] font-bold text-[#757684] uppercase">Max</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                                                    <span className="text-[10px] font-bold text-[#757684] uppercase">Min</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-6 flex-1 flex flex-col justify-center min-h-[360px]">
                                            {locations.length > 0 ? (
                                                <>
                                                    <div className="flex items-end justify-around gap-8 h-64 px-8 relative">
                                                        {/* Barre Total */}
                                                        <div className="group relative flex flex-col items-center flex-1 max-w-[100px] h-full justify-end">
                                                            <div className="w-full bg-[#00288e] rounded-t-lg transition-all duration-300 hover:opacity-80" 
                                                                 style={{ 
                                                                    height: `${calculateBarHeight(totalLoyer, chartScaleMax)}%`,
                                                                     minHeight: totalLoyer > 0 ? '4px' : '0px'
                                                                 }}>
                                                            </div>
                                                            <div className="absolute -top-10 bg-[#111c2d] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                                {formatAriary(totalLoyer)}
                                                            </div>
                                                            <span className="mt-4 text-xs font-semibold text-[#444653]">Total</span>
                                                            <span className="text-[10px] font-bold text-[#00288e] mt-1">{formatAriary(totalLoyer)}</span>
                                                        </div>

                                                        {/* Barre Maximum */}
                                                        <div className="group relative flex flex-col items-center flex-1 max-w-[100px] h-full justify-end">
                                                            <div className="w-full bg-amber-500 rounded-t-lg transition-all duration-300 hover:opacity-80" 
                                                                 style={{ 
                                                                    height: `${calculateBarHeight(maxLoyer, chartScaleMax)}%`,
                                                                     minHeight: maxLoyer > 0 ? '4px' : '0px'
                                                                 }}>
                                                            </div>
                                                            <div className="absolute -top-10 bg-[#111c2d] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                                {formatAriary(maxLoyer)}
                                                            </div>
                                                            <span className="mt-4 text-xs font-semibold text-[#444653]">Maximum</span>
                                                            <span className="text-[10px] font-bold text-amber-600 mt-1">{formatAriary(maxLoyer)}</span>
                                                        </div>

                                                        {/* Barre Minimum */}
                                                        <div className="group relative flex flex-col items-center flex-1 max-w-[100px] h-full justify-end">
                                                            <div className="w-full bg-emerald-500 rounded-t-lg transition-all duration-300 hover:opacity-80" 
                                                                 style={{ 
                                                                    height: `${calculateBarHeight(minLoyer, chartScaleMax)}%`,
                                                                     minHeight: minLoyer > 0 ? '4px' : '0px'
                                                                 }}>
                                                            </div>
                                                            <div className="absolute -top-10 bg-[#111c2d] text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                                {formatAriary(minLoyer)}
                                                            </div>
                                                            <span className="mt-4 text-xs font-semibold text-[#444653]">Minimum</span>
                                                            <span className="text-[10px] font-bold text-emerald-600 mt-1">{formatAriary(minLoyer)}</span>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 pt-4 border-t border-slate-100">
                                                        <div className="flex justify-between text-[10px] text-[#757684] font-bold px-8">
                                                            <span>0 Ar</span>
                                                            <span>{formatAriary(chartScaleMax * 0.25)}</span>
                                                            <span>{formatAriary(chartScaleMax * 0.5)}</span>
                                                            <span>{formatAriary(chartScaleMax * 0.75)}</span>
                                                            <span>{formatAriary(chartScaleMax)}</span>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="text-center py-16">
                                                    <span className="material-symbols-outlined text-6xl text-[#c4c5d5] mb-4 block">inbox</span>
                                                    <p className="text-[#757684] text-lg">Aucune donnée à afficher</p>
                                                    <p className="text-[#757684]/70 text-sm mt-1">Ajoutez des locations pour voir les statistiques</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="lg:col-span-4 flex flex-col gap-6">
                                        <div className="bg-[#1e40af] text-white p-6 rounded-lg shadow-sm flex flex-col gap-4">
                                            <div className="flex items-center gap-3">
                                                <span className="material-symbols-outlined text-[#a8b8ff]">lightbulb</span>
                                                <h4 className="text-lg font-semibold text-[#a8b8ff]">Analyse rapide</h4>
                                            </div>
                                            <p className="text-sm text-[#a8b8ff] leading-relaxed">
                                                {locations.length > 0 
                                                    ? `Votre chiffre d'affaires total est de ${formatAriary(totalLoyer)}. Les locations haut de gamme représentent une part importante de votre revenu.`
                                                    : 'Ajoutez des locations pour obtenir des analyses détaillées de votre flotte.'}
                                            </p>
                                            <button className="mt-2 py-2 px-4 bg-white text-[#00288e] font-bold text-sm rounded-xl self-start hover:bg-slate-50 transition-colors">
                                                Voir le détail
                                            </button>
                                        </div>

                                        <div className="bg-slate-50 border-2 border-dashed border-[#c4c5d5] p-6 rounded-lg flex flex-col items-center justify-center text-center flex-1 min-h-[200px]">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                                <span className="material-symbols-outlined text-[#757684] text-2xl">
                                                    {locations.length > 0 ? 'analytics' : 'search_off'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[#444653] font-medium max-w-[200px]">
                                                {locations.length > 0 
                                                    ? 'Continuez à ajouter des locations pour des statistiques plus détaillées.'
                                                    : 'Aucune donnée à afficher.'}
                                            </p>
                                            <button 
                                                onClick={() => setActiveMenu('ajouter')}
                                                className="mt-4 text-[#00288e] text-sm font-bold hover:underline"
                                            >
                                                Ajouter maintenant
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </main>

                {/* ============ MODAL UNIFIÉ ============ */}
                {modalState.isOpen && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-modal-in">
                            <div className="p-6 text-center">
                                {/* Icône selon le type */}
                                <div className={`w-16 h-16 ${currentModalConfig.iconBg} rounded-full flex items-center justify-center mx-auto mb-4`}>
                                    <span className={`material-symbols-outlined ${currentModalConfig.iconColor} text-3xl`}>
                                        {currentModalConfig.icon}
                                    </span>
                                </div>

                                {/* Titre */}
                                <h3 className="text-xl font-semibold text-[#111c2d] mb-2">
                                    {modalState.title}
                                </h3>

                                {/* Message */}
                                <p className="text-[#444653] mb-6">
                                    {modalState.message}
                                </p>

                                {/* Boutons selon le type de modal */}
                                <div className="flex gap-3 justify-center">
                                    {/* Bouton Annuler pour les confirmations */}
                                    {(modalState.type === 'confirmDelete' || modalState.type === 'confirmLogout') && (
                                        <button 
                                            onClick={closeModal}
                                            className="px-6 py-2.5 rounded-lg border border-gray-300 text-[#444653] hover:bg-slate-50 transition-colors text-sm font-medium"
                                        >
                                            Annuler
                                        </button>
                                    )}

                                    {/* Bouton de confirmation/fermeture */}
                                    <button 
                                        onClick={modalState.type === 'success' || modalState.type === 'error' ? (modalState.type === 'success' ? handleSuccessClose : closeModal) : handleModalConfirm}
                                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                            modalState.type === 'success' || modalState.type === 'error'
                                                ? 'bg-[#00288e] text-white hover:bg-[#1e40af]'
                                                : currentModalConfig.confirmStyle
                                        }`}
                                    >
                                        {modalState.type === 'success' || modalState.type === 'error'
                                            ? (modalState.type === 'success' ? 'OK' : 'Fermer')
                                            : currentModalConfig.confirmLabel
                                        }
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============ PANNEAU DE MODIFICATION ============ */}
                {showEditPanel && editFormData && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full animate-modal-in">
                            <div className="p-6 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span className="material-symbols-outlined text-[#00288e]">edit</span>
                                        </div>
                                        <h3 className="text-xl font-semibold text-[#111c2d]">Modifier la location</h3>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            setShowEditPanel(false);
                                            setEditFormData(null);
                                        }}
                                        className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-[#757684]">close</span>
                                    </button>
                                </div>
                            </div>
                            <form onSubmit={handleUpdate}>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                Nom du locataire *
                                            </label>
                                            <input
                                                type="text"
                                                value={editFormData.nom_loc}
                                                onChange={(e) => setEditFormData({...editFormData, nom_loc: e.target.value})}
                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                Désignation de la voiture *
                                            </label>
                                            <select
                                                value={editFormData.design_voiture}
                                                onChange={(e) => setEditFormData({...editFormData, design_voiture: e.target.value})}
                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900 appearance-none cursor-pointer"
                                                required
                                            >
                                                <option value="">Choisir un véhicule...</option>
                                                {carModels.map(car => (
                                                    <option key={car.id} value={car.name}>
                                                        {car.name} - {car.category}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                Nombre de jours *
                                            </label>
                                            <input
                                                type="number"
                                                value={editFormData.nombre_jours}
                                                onChange={(e) => setEditFormData({...editFormData, nombre_jours: parseInt(e.target.value) || 0})}
                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900"
                                                min="1"
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#444653]">
                                                Taux journalier (Ar) *
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editFormData.taux_journalier}
                                                onChange={(e) => setEditFormData({...editFormData, taux_journalier: e.target.value})}
                                                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#00288e]/20 focus:border-[#00288e] outline-none transition-all text-gray-900"
                                                min="0"
                                                placeholder="0.00"
                                                required
                                            />
                                            <p className="text-xs text-gray-400">Saisissez manuellement le taux journalier en Ariary</p>
                                        </div>
                                    </div>

                                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-semibold text-[#444653]">Total à payer :</span>
                                            <span className="text-2xl font-bold text-[#00288e]">
                                                {formatAriary(editFormData.nombre_jours * editFormData.taux_journalier)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 justify-end mt-6 pt-6 border-t border-gray-100">
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setShowEditPanel(false);
                                                setEditFormData(null);
                                            }}
                                            className="px-4 py-2 rounded-lg border border-gray-300 text-[#444653] hover:bg-slate-50 transition-colors text-sm font-medium"
                                        >
                                            Annuler
                                        </button>
                                        <button 
                                            type="submit"
                                            className="px-6 py-2 rounded-lg bg-[#00288e] text-white hover:bg-[#1e40af] transition-colors text-sm font-medium flex items-center gap-2"
                                        >
                                            <span className="material-symbols-outlined text-sm">save</span>
                                            Enregistrer
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* FAB */}
            <button 
                onClick={() => setActiveMenu('ajouter')}
                className="fixed bottom-8 right-8 w-14 h-14 bg-[#00288e] text-white rounded-full shadow-lg hover:bg-[#1e40af] transition-all flex items-center justify-center z-30 group"
            >
                <span className="material-symbols-outlined text-2xl">add</span>
                <span className="absolute right-16 bg-[#111c2d] text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Nouvelle location
                </span>
            </button>
        </>
    );
}