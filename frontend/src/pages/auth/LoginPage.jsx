import { useContext, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';

export default function LoginPage() {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const target = user.role === 'technicien' ? '/tech/dashboard' : '/client/dashboard';
    return <Navigate to={target} replace />;
  }

  function fillDemo(role) {
    setError('');
    setEmailError('');
    setPasswordError('');
    if (role === 'client') {
      setEmail('alice@geoassist.ma');
      setPassword('password123');
    } else {
      setEmail('karim@geoassist.ma');
      setPassword('password123');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    let valid = true;

    if (!email.trim() || !email.includes('@')) {
      setEmailError('Veuillez saisir une adresse e-mail valide.');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!password.trim()) {
      setPasswordError('Le mot de passe est requis.');
      valid = false;
    } else {
      setPasswordError('');
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      const profile = await login(email.trim(), password, rememberMe);
      const target = profile.role === 'technicien' ? '/tech/dashboard' : '/client/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Identifiants incorrects. Vérifiez votre e-mail et mot de passe.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-surface">
      {/* Panneau gauche : identité géographique & technique */}
      <aside className="hidden lg:flex lg:col-span-5 bg-primary text-on-primary p-10 flex-col justify-between relative overflow-hidden">
        <svg
          className="absolute inset-0 w-full h-full opacity-10 pointer-events-none"
          viewBox="0 0 600 800"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 140 H600 M0 280 H600 M0 420 H600 M0 560 H600 M0 700 H600" stroke="currentColor" strokeWidth="1" />
          <path d="M120 0 V800 M260 0 V800 M400 0 V800 M520 0 V800" stroke="currentColor" strokeWidth="1" />
          <path d="M-20 490 Q 180 430 320 470 T 620 410" stroke="currentColor" strokeWidth="6" />
          <circle cx="260" cy="280" r="80" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="260" cy="280" r="160" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-accent flex items-center justify-center text-on-primary shadow-sm">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">location_on</span>
          </div>
          <div>
            <span className="font-headline text-headline-md text-on-primary block leading-none">GeoAssist</span>
            <span className="font-label text-label-sm text-primary-container">Maintenance géolocalisée</span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-6 max-w-md">
          <h1 className="font-headline text-display-lg text-on-primary text-balance">
            Pilotez vos interventions techniques sur le terrain.
          </h1>
          <p className="font-body text-body-lg text-primary-container text-pretty">
            Localisez les sites en panne, affectez les techniciens les plus proches et suivez chaque mission en temps réel.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-on-primary/15">
            <div className="flex flex-col gap-1">
              <span className="font-headline text-headline-md text-on-primary tabular-nums">2 rôles</span>
              <span className="font-body text-body-sm text-primary-container">Espace Client &amp; Technicien</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-headline text-headline-md text-on-primary tabular-nums">0,1 – 50 km</span>
              <span className="font-body text-body-sm text-primary-container">Recherche par rayon GPS</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-primary-container font-body text-body-sm">
          <span>Plateforme SaaS B2B</span>
          <span className="font-mono text-mono-sm">GeoJSON • 2dsphere</span>
        </div>
      </aside>

      {/* Panneau droit : Formulaire de connexion */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 min-h-screen">
        <div className="w-full max-w-md flex flex-col gap-6">
          {/* Logo mobile */}
          <div className="flex lg:hidden items-center gap-3 justify-center">
            <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">location_on</span>
            </div>
            <span className="font-headline text-headline-lg text-primary">GeoAssist</span>
          </div>

          <section className="bg-surface border border-outline-variant rounded-md p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-lg text-on-surface">Connexion à votre espace</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Accédez à votre tableau de bord Client ou Technicien avec vos identifiants professionnels.
              </p>
            </header>

            {error && (
              <div
                role="alert"
                className="rounded bg-danger-container border border-danger/30 p-3.5 flex items-start gap-3 text-on-danger-container"
              >
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <div className="flex-1">
                  <p className="font-title text-title-sm">Échec de la connexion</p>
                  <p className="font-body text-body-sm mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Adresse e-mail</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none" aria-hidden="true">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@entreprise.ma"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                  />
                </div>
                {emailError && <span className="font-body text-body-sm text-danger">{emailError}</span>}
              </label>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password-input" className="font-label text-label-md text-on-surface">
                  Mot de passe
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none" aria-hidden="true">
                    lock
                  </span>
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Votre mot de passe"
                    className="w-full pl-10 pr-11 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-2.5 w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {passwordError && <span className="font-body text-body-sm text-danger">{passwordError}</span>}
              </div>

              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-sm border-outline-variant text-secondary focus:ring-secondary"
                  />
                  <span className="font-body text-body-md text-on-surface">Mémoriser ma session</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 transition-colors shadow-sm"
              >
                <span className="font-label text-label-lg">
                  {submitting ? 'Connexion en cours...' : 'Se connecter'}
                </span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </button>
            </form>

            <div className="pt-4 border-t border-outline-variant flex items-start gap-2.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">info</span>
              <p className="font-body text-body-sm text-pretty">
                L&apos;accès est réservé aux comptes professionnels créés par votre organisation. Aucune inscription publique n&apos;est disponible.
              </p>
            </div>
          </section>

          {/* Accès rapide comptes de test (seed) */}
          <div className="bg-surface border border-outline-variant rounded-md p-4 flex flex-col gap-2.5">
            <span className="font-label text-label-sm text-on-surface-variant">Comptes de démonstration (seed)</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('client')}
                className="px-3 py-1.5 rounded bg-surface-container hover:bg-secondary-container text-on-surface font-label text-label-md transition-colors"
              >
                Compte Client (Alice)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('tech')}
                className="px-3 py-1.5 rounded bg-surface-container hover:bg-accent-container text-on-surface font-label text-label-md transition-colors"
              >
                Compte Technicien (Karim)
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
