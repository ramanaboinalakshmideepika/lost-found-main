import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCurrentUser, logout } from "@/lib/auth";
import { Search, Eye, LogOut, User, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";

const HomePage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    // Fetch pending notification count
    supabase.from("notifications").select("id", { count: "exact" }).eq("recipient_user_id", user.id).eq("status", "pending").then(({ count }) => {
      setNotifCount(count || 0);
    });

    // Popup for recent unread notifications
    supabase.from("notifications").select("*").eq("recipient_user_id", user.id).order("created_at", { ascending: false }).limit(5).then(({ data }) => {
      if (data) {
        const recent = data.filter(n => {
          const created = new Date(n.created_at);
          const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
          return created > fiveMinAgo && n.status !== "pending";
        });
        recent.forEach(n => {
          toast({
            title: n.status === "accepted" ? "🎉 Match Accepted!" : n.status === "rejected" ? "❌ Match Rejected" : "🔔 Notification",
            description: n.message.slice(0, 100),
          });
        });
      }
    });
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (!user) return null;

  return (
    <div className="relative min-h-screen bg-background">
      <BackgroundDecoration />

      {/* Header */}
      <header className="relative z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)]">
              <Search className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">Lost & Found</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative" onClick={() => navigate("/notifications")}>
              <Bell className="h-5 w-5" />
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-xs text-secondary-foreground font-bold">
                  {notifCount}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container relative z-10 mx-auto px-4 py-12">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-10 text-center">
          <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
            Welcome, <span className="text-primary">{user.full_name}</span>
          </h1>
          <p className="mt-2 text-muted-foreground">What would you like to do today?</p>
        </motion.div>

        <div className="mx-auto grid max-w-2xl gap-6 md:grid-cols-2">
          <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} whileHover={{ y: -4 }}>
            <Card className="cursor-pointer border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]" onClick={() => navigate("/lost")}>
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] shadow-[var(--shadow-glow)]">
                  <Search className="h-10 w-10 text-primary-foreground" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground">I Lost My Object</h2>
                <p className="text-muted-foreground">Report a lost item and let our AI find matches for you</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }} whileHover={{ y: -4 }}>
            <Card className="cursor-pointer border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]" onClick={() => navigate("/found")}>
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[image:var(--gradient-warm)] shadow-[0_0_30px_hsl(38_92%_55%/0.2)]">
                  <Eye className="h-10 w-10 text-secondary-foreground" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground">I Found an Object</h2>
                <p className="text-muted-foreground">Submit a found item to help someone get it back</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Gallery Link */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="mt-10 text-center">
          <Button variant="outline" onClick={() => navigate("/gallery")} className="gap-2">
            <Eye className="h-4 w-4" /> Browse Found Items Gallery
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default HomePage;
