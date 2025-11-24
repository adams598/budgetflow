import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const Welcome = () => {
  const { navigate } = useBudget();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background-light dark:bg-background-dark">
      <div className="flex flex-col items-center text-center max-w-sm">
        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-primary text-4xl">account_balance_wallet</span>
        </div>
        <h1 className="text-3xl font-bold mb-3">BudgetFlow</h1>
        <h2 className="text-2xl font-semibold mb-4">Your money, finally under control.</h2>
        <p className="text-slate-500 mb-8">BudgetFlow gives you clarity and the tools you need to manage your finances with confidence.</p>
        
        <div className="grid grid-cols-2 gap-4 w-full mb-8">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
                <span className="material-symbols-outlined text-primary mb-2">thumb_up</span>
                <p className="font-bold">Simple</p>
            </div>
             <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
                <span className="material-symbols-outlined text-primary mb-2">auto_awesome</span>
                <p className="font-bold">Smart</p>
            </div>
        </div>

        <Button fullWidth onClick={() => navigate(AppRoute.REGISTER)}>Create Account</Button>
        <div className="mt-4">
            <span className="text-slate-500 text-sm">Already have an account? </span>
            <button onClick={() => navigate(AppRoute.LOGIN)} className="text-primary font-bold text-sm hover:underline">Log In</button>
        </div>
      </div>
    </div>
  );
};

export const Login = () => {
  const { navigate, login } = useBudget();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
        // For demo: if no user exists, creates one implicitly or fails. 
        // Real logic: check DB.
        await login(email, password);
    } catch (err: any) {
        setError(err.message || 'Login failed');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-6 justify-center max-w-md mx-auto">
        <div className="flex items-center gap-2 mb-8 justify-center">
            <span className="material-symbols-outlined text-primary text-3xl">account_balance_wallet</span>
            <span className="text-2xl font-bold">BudgetFlow</span>
        </div>
      <h1 className="text-3xl font-bold mb-6 text-center">Welcome Back!</h1>
      
      {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center text-sm font-medium">
              {error}
          </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
            <label className="font-medium">Email</label>
            <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white"
                placeholder="Enter your email" 
                required
            />
        </div>
        <div className="flex flex-col gap-2">
            <label className="font-medium">Password</label>
            <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white"
                placeholder="Enter your password" 
                required
            />
        </div>
        <div className="flex justify-between items-center">
             <div className="flex items-center gap-2">
                 <input type="checkbox" id="remember" className="rounded text-primary focus:ring-primary" />
                 <label htmlFor="remember" className="text-sm text-slate-500">Remember me</label>
             </div>
            <button type="button" onClick={() => navigate(AppRoute.FORGOT_PASSWORD)} className="text-primary text-sm font-medium">Forgot Password?</button>
        </div>
        <Button type="submit" fullWidth className="mt-4" isLoading={loading}>Log In</Button>
      </form>
      
      {/* Biometrics Simulation */}
      <div className="mt-8 flex justify-center">
          <button className="flex flex-col items-center gap-2 text-slate-400 hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-3xl">face</span>
              <span className="text-xs font-medium">Use FaceID</span>
          </button>
      </div>

      <div className="mt-6 text-center">
        <span className="text-slate-500">No account yet? </span>
        <button onClick={() => navigate(AppRoute.REGISTER)} className="text-primary font-bold">Create one</button>
      </div>
    </div>
  );
};

export const Register = () => {
    const { navigate, register } = useBudget();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirm) {
            setError("Passwords do not match");
            return;
        }
        try {
            // Passing basic data, Onboarding collects the rest
            await register({ email, password });
            navigate(AppRoute.VERIFY); // Flow: Register -> Verify -> Onboarding
        } catch (err: any) {
            setError(err.message);
        }
    };
    
    return (
        <div className="flex flex-col min-h-screen p-6 justify-center max-w-md mx-auto">
            <button onClick={() => navigate(AppRoute.WELCOME)} className="self-start mb-6">
                <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-3xl font-bold mb-2">Create Account</h1>
            <p className="text-slate-500 mb-8">Let's get you started.</p>

            {error && <div className="text-red-500 mb-4 text-sm font-bold">{error}</div>}

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <input 
                    type="email" 
                    placeholder="Email" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" 
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" 
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Confirm Password" 
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" 
                    required 
                />
                <Button type="submit" fullWidth className="mt-4">Sign Up</Button>
            </form>
        </div>
    );
};

export const VerifyOTP = () => {
    const { navigate } = useBudget();

    return (
        <div className="flex flex-col min-h-screen p-6 items-center justify-center max-w-md mx-auto text-center">
             <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-3xl">shield_lock</span>
             </div>
             <h1 className="text-2xl font-bold mb-2">Verify Your Account</h1>
             <p className="text-slate-500 mb-8">Enter the 6-digit code sent to your email.</p>
             
             <div className="flex gap-2 mb-8 justify-center">
                {[1,2,3,4,5,6].map(i => (
                    <input key={i} type="text" maxLength={1} className="w-10 h-12 text-center text-xl border rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-slate-600" />
                ))}
             </div>

             <Button fullWidth onClick={() => navigate(AppRoute.ONBOARDING)}>Verify Account</Button>
        </div>
    )
}

export const ForgotPassword = () => {
    const { navigate } = useBudget();
    return (
        <div className="flex flex-col min-h-screen p-6 justify-center max-w-md mx-auto">
            <button onClick={() => navigate(AppRoute.LOGIN)} className="self-start mb-6">
                <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-3xl font-bold mb-2">Reset Password</h1>
            <p className="text-slate-500 mb-8">Enter your email to receive reset instructions.</p>
            <input type="email" placeholder="Email Address" className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 mb-6" />
            <Button fullWidth onClick={() => alert("Check your email!")}>Send Instructions</Button>
        </div>
    );
}