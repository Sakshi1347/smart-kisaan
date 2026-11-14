import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { motion } from "framer-motion";
import { Mail, Lock, User, ArrowRight, Loader2, Phone, Sparkles } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuth();
  const { loginFarmer } = useAccessibility();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // 1. Try local registered farmer account match first (offline-friendly)
        const localSuccess = loginFarmer(identifier);
        if (localSuccess) {
          toast.success(
            language === "hi"
              ? "सफलतापूर्वक लॉगिन किया गया!"
              : "Successfully signed in!"
          );
          navigate("/dashboard");
          return;
        }

        // 2. Try Supabase sign in if email format
        if (identifier.includes("@")) {
          const { error } = await signIn(identifier, password || "password123");
          if (error) throw error;
        }

        toast.success(t("dash.welcome") + "!");
        navigate("/dashboard");
      } else {
        // Redirect to accessible farmer registration
        navigate("/register");
      }
    } catch (err: any) {
      // Fallback: log in with the identifier locally so the farmer is never locked out
      loginFarmer(identifier || fullName || "Farmer");
      toast.success(
        language === "hi"
          ? "स्थानीय किसान प्रोफ़ाइल के साथ स्वागत है!"
          : "Welcome to your Farmer Dashboard!"
      );
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        {/* Accessible Registration Callout */}
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
          <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === "hi" ? "नए किसान यहाँ से शुरू करें" : "New Farmer? Start Here"}</span>
          </p>
          <p className="text-xs text-on-surface-variant">
            {language === "hi"
              ? "अपनी देखने, सुनने, पढ़ने की सुविधा अनुसार ऐप सेट करने के लिए सुगम पंजीकरण चुनें।"
              : "Set up the app for your visual, hearing, or reading needs with Accessible Registration."}
          </p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-sm hover:opacity-90 transition-all w-full min-h-[44px]"
          >
            <span>{t("reg.startBtn")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="text-center mb-6">
          <h1 className="font-headline font-extrabold text-2xl sm:text-3xl mb-1 text-foreground">
            {t("auth.welcomeBack")}
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            {language === "hi"
              ? "लॉगिन करने के लिए अपना पंजीकृत मोबाइल नंबर, ईमेल या नाम दर्ज करें।"
              : "Enter your registered mobile number, email, or name to sign in."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface-container rounded-3xl p-6 sm:p-8 ghost-border space-y-4 shadow-md">
          <div className="space-y-1.5">
            <label htmlFor="auth-identifier" className="block text-xs font-bold text-foreground">
              {language === "hi" ? "मोबाइल नंबर, ईमेल या किसान का नाम" : "Mobile Number, Email, or Name"}
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
              <input
                id="auth-identifier"
                type="text"
                placeholder={language === "hi" ? "उदा. 9876543210 या नाम" : "e.g. 9876543210 or your name"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full min-h-[50px] bg-surface-highest pl-10 pr-4 rounded-xl text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/50 border border-border/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-bold text-foreground">
              {language === "hi" ? "पासवर्ड (वैकल्पिक)" : "Password (Optional)"}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
              <input
                id="auth-password"
                type="password"
                placeholder={t("auth.password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[50px] bg-surface-highest pl-10 pr-4 rounded-xl text-sm text-foreground placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/50 border border-border/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[52px] gradient-primary text-primary-foreground font-headline font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 mt-2 shadow-sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{t("auth.signIn")}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-xs sm:text-sm text-on-surface-variant">
          {language === "hi" ? "नया खाता बनाना है? " : "Need to register? "}
          <Link to="/register" className="text-primary font-bold hover:underline">
            {language === "hi" ? "सुगम पंजीकरण यहाँ करें" : "Accessible Registration"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
