import { useState } from 'react';
import { AlertCircle, ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';
import { AmbientBackground } from '@/shared/components/AmbientBackground';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';

interface AuthGatePageProps {
  onBackToLanding: () => void;
  onAuthSuccess?: () => void;
}

export function AuthGatePage({ onBackToLanding, onAuthSuccess }: AuthGatePageProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [identification, setIdentification] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const extractError = (err: unknown, fallback: string): string => {
    const error = err as { response?: { data?: { message?: string | string[] } } };
    const msg = error.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string' && msg.trim()) return msg;
    return fallback;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!identifier.trim() || !password) {
      setErrorMessage('Ingresa tu cédula o correo y contraseña.');
      return;
    }

    try {
      setIsSubmitting(true);
      await login(identifier.trim(), password);
      onAuthSuccess?.();
    } catch (err) {
      setErrorMessage(extractError(err, 'Credenciales inválidas. Verifica tus datos.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !identification.trim() || !email.trim() || regPassword.length < 6) {
      setErrorMessage('Completa todos los campos (la contraseña debe tener al menos 6 caracteres).');
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        fullName: fullName.trim(),
        identification: identification.trim(),
        email: email.trim().toLowerCase(),
        password: regPassword,
      });
      onAuthSuccess?.();
    } catch (err) {
      setErrorMessage(extractError(err, 'No se pudo completar el registro.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-noir text-ink-primary flex flex-col items-center justify-center px-4 py-10 relative selection:bg-brand/40 selection:text-white">
      <AmbientBackground />

      <div className="relative z-10 w-full max-w-md flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={28} />
            <span className="text-[15px] font-medium tracking-[-0.02em] text-ink-primary">
              Wilfrido Trujillo
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToLanding}
            className="text-xs text-ink-muted hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Inicio</span>
          </button>
        </div>

        <div className="glass-card p-6 sm:p-7 flex flex-col gap-5 shadow-2xl">
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">
              {mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta de estudiante'}
            </h1>
            <p className="text-xs text-ink-muted mt-1">
              {mode === 'login'
                ? 'Accede a tus espacios de prácticas, vinculación, eventos y certificados.'
                : 'Registra tus datos para inscribirte en espacios académicos.'}
            </p>
          </div>

          {/* Selector Login / Registro */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'login'
                  ? 'bg-brand text-white'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Ingresar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'register'
                  ? 'bg-brand text-white'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registrarse</span>
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-3.5">
              <Input
                label="Cédula o correo electrónico"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Ej. 0600000002 o correo@institucion.edu.ec"
                autoComplete="username"
                required
              />

              <Input
                label="Contraseña"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-1"
              >
                Iniciar sesión
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
              <Input
                label="Nombre completo"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. María José Paredes"
                autoComplete="name"
                required
              />

              <Input
                label="Número de cédula"
                value={identification}
                onChange={(e) => setIdentification(e.target.value)}
                placeholder="Ej. 0604128934"
                required
              />

              <Input
                label="Correo electrónico"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@correo.com"
                autoComplete="email"
                required
              />

              <Input
                label="Contraseña"
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
                minLength={6}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-1"
              >
                Crear cuenta
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
