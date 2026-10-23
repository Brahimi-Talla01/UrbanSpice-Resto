// frontend/src/components/admin/AdminProfileSection.jsx
// Profil en bas de la sidebar admin : identité + bouton Settings (modal de
// profil : nom, email, mot de passe via user→update) + déconnexion.
// Après sauvegarde, le StoreContext est mis à jour directement (setUser) :
// la modification est visible INSTANTANÉMENT, sans rafraîchir la page.
import { User, LogOut, Settings, Save, X, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/StoreContext';
import { updateProfile } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminProfileSection = ({ user, loading, onLogout }) => {
    const { setUser } = useAuth();
    const [showSettings, setShowSettings] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showPassword, setShowPassword] = useState(false); // affichage du mdp
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    // Ouvre le modal pré-rempli avec les données actuelles
    const openSettings = () => {
        setForm({
            name: user?.nom_user || '',
            email: user?.email_user || user?.email || '',
            password: ''
        });
        setShowPassword(false);
        setShowSettings(true);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim()) {
            toast.error('Nom et email sont obligatoires.');
            return;
        }

        setSaving(true);
        try {
            const response = await updateProfile({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password
            });

            if (response.success && response.user) {
                // Contexte mis à jour tout de suite (effet [user] le
                // persiste aussi en localStorage) → sidebar et navbar
                // affichent le nouveau profil sans rechargement.
                setUser(response.user);
                toast.success(response.message || 'Profil mis à jour.');
                setShowSettings(false);
            } else {
                toast.error(response.message || 'Erreur lors de la mise à jour.');
            }
        } catch (error) {
            toast.error(error.message || 'Erreur lors de la mise à jour.');
        } finally {
            setSaving(false);
        }
    };

    // Pendant le chargement
    if (loading) {
        return (
            <div className="p-4 border-t border-gray-200">
                <div className="flex items-center gap-3 animate-pulse">
                    <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                    <div className="flex-1">
                        <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                    </div>
                </div>
            </div>
        )
    }

    // Si on a pas d'utilisateur
    if (!user) {
        return (
            <div className="p-4 border-t border-gray-200">
                <div className="flex items-center gap-3 text-gray-500">
                    <User className='w-10 h-10' />
                    <span>Non connecte</span>
                </div>
            </div>
        )
    }

    return (
        <div className='px-6 mb-8'>
            <div className='relative'>
                <div className='md:flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-300 transition-all duration-300 shadow-sm hover:shadow-md'>
                    <div className='flex items-center gap-3'>
                        {/* Avatar  */}
                        <div className='w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-yellow-500 flex items-center justify-center text-white font-semibold text-sm shadow-md'>
                            <User />
                        </div>
                        <div className='flex-col'>
                            <div className='flex-1 hidden md:block'>
                                <p className='font-medium text-gray-800 text-sm'>
                                    { user.nom_user || 'Administrateur'}
                                </p>
                                <span className={user.role === 'admin'
                                    ? 'bg-gradient-to-r from-orange-400 to-yellow-500 text-transparent text-xs bg-clip-text font-bold'
                                    : 'text-blue-500'}>
                                    {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                                </span>
                            </div>
                            <p className='text-gray-500 text-xs'>En ligne</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className='flex items-center gap-1'>
                        <button
                            onClick={openSettings}
                            title='Modifier le profil'
                            aria-label='Modifier le profil'
                            className='p-2 hover:bg-gray-100 cursor-pointer rounded-lg transition-colors group'
                        >
                            <Settings className='w-4 h-4 text-gray-500 group-hover:text-orange-500' />
                        </button>
                        <button
                            onClick={() => onLogout && onLogout()}
                            title='Se déconnecter'
                            aria-label='Se déconnecter'
                            className='p-2 hover:bg-red-50 rounded-lg cursor-pointer transition-colors group'
                        >
                            <LogOut className='w-4 h-4 text-gray-500 group-hover:text-red-500' />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal — modification du profil (Settings) */}
            {showSettings && (
                <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
                    <form
                        onSubmit={handleSave}
                        className='bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden'
                    >
                        {/* Header */}
                        <div className='bg-gradient-to-r from-yellow-500 to-orange-500 p-4 text-white flex items-center justify-between'>
                            <div className='flex items-center gap-2'>
                                <Settings size={18} />
                                <h3 className='font-bold'>Modifier le profil</h3>
                            </div>
                            <button
                                type='button'
                                onClick={() => setShowSettings(false)}
                                aria-label='Fermer'
                                className='p-1 hover:bg-white/20 rounded-full cursor-pointer'
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Champs */}
                        <div className='p-5 space-y-4'>
                            <div>
                                <label htmlFor='profile-name' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Nom
                                </label>
                                <input
                                    id='profile-name'
                                    name='name'
                                    type='text'
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className='w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 outline-none transition-colors'
                                />
                            </div>

                            <div>
                                <label htmlFor='profile-email' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Email
                                </label>
                                <input
                                    id='profile-email'
                                    name='email'
                                    type='email'
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    className='w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 outline-none transition-colors'
                                />
                            </div>

                            <div>
                                <label htmlFor='profile-password' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Nouveau mot de passe (optionnel)
                                </label>
                                <div className='relative'>
                                    <input
                                        id='profile-password'
                                        name='password'
                                        type={showPassword ? 'text' : 'password'}
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder='Laisser vide pour ne pas changer'
                                        className='w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 outline-none transition-colors'
                                    />
                                    <button
                                        type='button'
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                        title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                        className='absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 cursor-pointer'
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className='bg-gray-50 p-4 flex gap-3'>
                            <button
                                type='submit'
                                disabled={saving}
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'
                            >
                                <Save size={16} />
                                {saving ? 'Enregistrement…' : 'Sauvegarder'}
                            </button>
                            <button
                                type='button'
                                onClick={() => setShowSettings(false)}
                                className='flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer'
                            >
                                <X size={16} />
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AdminProfileSection;
