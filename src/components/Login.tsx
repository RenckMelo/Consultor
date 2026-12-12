import React, { useState } from "react";
import { Leaf, Lock, Eye, EyeOff, AlertCircle, ArrowRight, User, Award, Check } from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../firebase.js";
import { doc, setDoc, getDoc } from "firebase/firestore";

interface LoginProps {
  onLoginSuccess: (user: { name: string; role: string; email: string; username?: string }) => void;
}

type AuthMode = "signin" | "signup";

export default function Login({ onLoginSuccess }: LoginProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  
  // Form fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Consultor de Campo");
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsLoading(true);

    const cleanUsername = username.trim().toLowerCase();

    if (!cleanUsername || !password) {
      setError("Por favor, preencha todos os campos obrigatórios.");
      setIsLoading(false);
      return;
    }

    if (mode === "signup" && !name.trim()) {
      setError("Por favor, preencha seu nome completo.");
      setIsLoading(false);
      return;
    }

    try {
      const userDocRef = doc(db, "users", cleanUsername);

      if (mode === "signin") {
        // Automatically create 'randal' admin account if it doesn't exist in Firestore
        if (cleanUsername === "randal" && password === "Randal") {
          try {
            const randalDoc = await getDoc(userDocRef);
            if (!randalDoc.exists()) {
              await setDoc(userDocRef, {
                name: "Randal",
                role: "Administrador",
                email: "randal@premix-local.com",
                username: "randal",
                password: "Randal"
              });
            }
          } catch (seedErr) {
            console.error("Error auto-creating Randal admin:", seedErr);
          }
        }

        // Fetch user from Firestore
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
          setError("Usuário não cadastrado. Crie uma conta na aba 'Criar Conta'.");
          setIsLoading(false);
          return;
        }

        const data = userDoc.data();
        if (data.password !== password) {
          setError("Senha incorreta. Verifique suas credenciais.");
          setIsLoading(false);
          return;
        }

        const userProfile = {
          name: data.name || cleanUsername.toUpperCase(),
          role: data.role || "Consultor de Campo",
          email: data.email || `${cleanUsername}@premix-local.com`,
          username: cleanUsername
        };

        setSuccessMsg("Acesso autorizado!");
        setTimeout(() => {
          onLoginSuccess(userProfile);
        }, 600);

      } else {
        // mode === "signup"
        if (password.length < 6) {
          setError("A senha deve conter pelo menos 6 caracteres.");
          setIsLoading(false);
          return;
        }

        // Check if username already exists in Firestore
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setError("Este nome de usuário já está cadastrado.");
          setIsLoading(false);
          return;
        }

        // Store profile and credentials in Firestore users collection
        const userProfile = {
          name: name.trim(),
          role: role,
          email: `${cleanUsername}@premix-local.com`,
          username: cleanUsername,
          password: password // Simplistic secure demonstration
        };

        await setDoc(userDocRef, userProfile);

        setSuccessMsg("Conta criada com sucesso no Firestore! Redirecionando...");
        
        // Brief delay for feedback before logging in
        setTimeout(() => {
          onLoginSuccess({
            name: userProfile.name,
            role: userProfile.role,
            email: userProfile.email,
            username: userProfile.username
          });
        }, 1200);
      }
    } catch (err: any) {
      console.error("Firestore auth error:", err);
      
      // Implement robust local offline fallback authentication
      const fallbackUser = {
        name: cleanUsername === "randal" ? "Randal" : cleanUsername.toUpperCase(),
        role: cleanUsername === "randal" ? "Administrador" : "Consultor de Campo",
        email: `${cleanUsername}@premix-local.com`,
        username: cleanUsername
      };
      
      if (mode === "signin") {
        if ((cleanUsername === "randal" && password === "Randal") ||
            (cleanUsername === "mariana" && password === "mariana") ||
            (cleanUsername === "carlos" && password === "carlos")) {
          setSuccessMsg("Acesso autorizado (Modo Offline)!");
          setTimeout(() => {
            onLoginSuccess(fallbackUser);
          }, 1200);
          return;
        }
        
        // Check if there is a local user registered in localStorage
        const localUsersStr = localStorage.getItem("premix_local_users");
        if (localUsersStr) {
          try {
            const localUsers = JSON.parse(localUsersStr);
            const matched = localUsers.find((u: any) => u.username === cleanUsername && u.password === password);
            if (matched) {
              setSuccessMsg("Acesso autorizado (Modo Offline)!");
              setTimeout(() => {
                onLoginSuccess({
                  name: matched.name,
                  role: matched.role,
                  email: matched.email,
                  username: matched.username
                });
              }, 1200);
              return;
            }
          } catch (e) {
            console.error("Error parsing local users", e);
          }
        }
        
        setError("Usuário não encontrado ou senha incorreta (Modo Offline). Verifique suas credenciais.");
      } else {
        // mode === "signup"
        if (password.length < 6) {
          setError("A senha deve conter pelo menos 6 caracteres.");
          return;
        }
        const newUser = {
          name: name.trim(),
          role: role,
          email: `${cleanUsername}@premix-local.com`,
          username: cleanUsername,
          password: password
        };
        
        const localUsersStr = localStorage.getItem("premix_local_users") || "[]";
        try {
          const localUsers = JSON.parse(localUsersStr);
          if (localUsers.some((u: any) => u.username === cleanUsername)) {
            setError("Este nome de usuário já está cadastrado localmente.");
            return;
          }
          localUsers.push(newUser);
          localStorage.setItem("premix_local_users", JSON.stringify(localUsers));
          
          setSuccessMsg("Conta criada localmente com sucesso! Redirecionando...");
          setTimeout(() => {
            onLoginSuccess({
              name: newUser.name,
              role: newUser.role,
              email: newUser.email,
              username: newUser.username
            });
          }, 1200);
        } catch (e) {
          setError("Falha ao salvar conta local.");
        }
      }

      try {
        handleFirestoreError(err, mode === "signin" ? OperationType.GET : OperationType.WRITE, `users/${cleanUsername}`);
      } catch (innerErr) {
        // Continue flow as handleFirestoreError throws, but we want the UI state to complete properly
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-radial from-emerald-950 to-emerald-990 flex flex-col items-center justify-center p-4">
      
      {/* Container Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-900/10 overflow-hidden relative">
        
        {/* Subtle decorative banner top */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-700"></div>

        {/* Content Area */}
        <div className="p-8 sm:p-10 flex flex-col items-center">
          
          {/* Logo Brand Icon */}
          <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-700 shadow-inner mb-3 mt-2">
            <Leaf className="w-8 h-8 animate-pulse text-emerald-600" />
          </div>

          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight text-center font-sans">
            PREMIX
          </h2>
          <p className="text-xs text-emerald-600 font-bold uppercase tracking-widest font-mono mb-6">
            Portal de Soluções Nutritivas
          </p>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl w-full mb-6">
            <button
              onClick={() => {
                setMode("signin");
                setError("");
                setSuccessMsg("");
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "signin"
                  ? "bg-white text-emerald-950 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setMode("signup");
                setError("");
                setSuccessMsg("");
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-emerald-950 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Criar Conta
            </button>
          </div>

          {error && (
            <div className="w-full bg-red-50 border border-red-100 text-red-700 rounded-xl p-3 mb-5 flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="w-full bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 mb-5 flex items-start gap-2.5 text-xs">
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <span className="font-semibold">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="w-full space-y-4">
            
            {/* Conditional Full Name field for Sign Up */}
            {mode === "signup" && (
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 pl-1">
                  Nome Completo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 text-xs rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-hidden transition"
                    required
                  />
                </div>
              </div>
            )}

            {/* Conditional Role Selection for Sign Up */}
            {mode === "signup" && (
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 pl-1">
                  Cargo / Função
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Award className="w-4 h-4" />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 text-xs rounded-xl text-gray-800 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-hidden transition"
                  >
                    <option value="Consultor de Campo">Consultor de Campo</option>
                    <option value="Rep. Comercial Sênior">Rep. Comercial Sênior</option>
                    <option value="Gerente Regional">Gerente Regional</option>
                    <option value="Zootecnista / Nutricionista">Zootecnista / Nutricionista</option>
                  </select>
                </div>
              </div>
            )}

            {/* Username Field */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 pl-1">
                Nome de Usuário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_.-]/g, ""))}
                  placeholder="Seu usuário (ex: carlos95)"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 text-xs rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-hidden transition"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 pl-1">
                Senha de Acesso
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 text-xs rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 focus:outline-hidden transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-emerald-600 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-950/50 text-white text-xs font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>{mode === "signin" ? "Autenticando..." : "Criando Conta..."}</span>
                </div>
              ) : (
                <>
                  <span>{mode === "signin" ? "Entrar no Sistema" : "Criar Minha Conta"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          <p className="text-[10px] text-gray-400 mt-8 text-center leading-relaxed">
            Acesso restrito para consultores e parceiros comerciais Premix.<br />
            &copy; 2026 Premix Nutrição Animal S.A.
          </p>

        </div>
      </div>
      
    </div>
  );
}
