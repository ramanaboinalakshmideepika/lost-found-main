import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { registerUser, loginUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Search, UserPlus, LogIn, Copy, CheckCircle } from "lucide-react";

const LoginPage = () => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  // Login fields
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginUser(loginId, loginPassword);
      toast({ title: "Welcome back!", description: "Successfully logged in." });
      navigate("/home");
    } catch {
      toast({ title: "Login failed", description: "Invalid ID or password.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { uniqueId } = await registerUser({ full_name: fullName, phone, address, password: regPassword });
      setGeneratedId(uniqueId);
      setShowSuccess(true);
    } catch {
      toast({ title: "Registration failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyId = () => {
    navigator.clipboard.writeText(generatedId);
    toast({ title: "Copied!", description: "Your unique ID has been copied." });
  };

  if (showSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }}>
          <Card className="w-full max-w-md border-0 shadow-[var(--shadow-card)]">
            <CardContent className="flex flex-col items-center gap-6 p-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground">Registration Successful!</h2>
              <p className="text-muted-foreground">Save your unique ID to login next time:</p>
              <div className="flex w-full items-center gap-2 rounded-lg bg-accent p-4">
                <span className="flex-1 font-display text-2xl font-bold tracking-wider text-primary">{generatedId}</span>
                <Button size="icon" variant="ghost" onClick={copyId}>
                  <Copy className="h-5 w-5" />
                </Button>
              </div>
              <Button className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90" onClick={() => navigate("/home")}>
                Continue to Home
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] shadow-[var(--shadow-glow)]">
            <Search className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">Lost & Found</h1>
          <p className="mt-2 text-muted-foreground">Reunite with your belongings</p>
        </div>

        {/* Tab switcher */}
        <div className="mb-6 flex rounded-xl bg-muted p-1">
          <button
            onClick={() => setMode("login")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
              mode === "login" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LogIn className="h-4 w-4" /> Sign In
          </button>
          <button
            onClick={() => setMode("register")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
              mode === "register" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <UserPlus className="h-4 w-4" /> Create Room
          </button>
        </div>

        <Card className="border-0 shadow-[var(--shadow-card)]">
          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              {mode === "login" ? (
                <motion.form key="login" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="loginId">Your Unique ID</Label>
                    <Input id="loginId" placeholder="e.g. Rama1234" value={loginId} onChange={(e) => setLoginId(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="loginPass">Password</Label>
                    <Input id="loginPass" type="password" placeholder="Enter your password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90">
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </motion.form>
              ) : (
                <motion.form key="register" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" placeholder="Your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" placeholder="Your address" value={address} onChange={(e) => setAddress(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="regPass">Create Password</Label>
                    <Input id="regPass" type="password" placeholder="Choose a password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[image:var(--gradient-warm)] text-secondary-foreground hover:opacity-90">
                    {loading ? "Creating..." : "Create Room & Get ID"}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;
