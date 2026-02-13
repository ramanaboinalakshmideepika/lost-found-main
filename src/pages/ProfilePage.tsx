import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { ArrowLeft, User, Phone, MapPin, Hash } from "lucide-react";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";

const ProfilePage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  if (!user) { navigate("/"); return null; }

  const fields = [
    { icon: User, label: "Full Name", value: user.full_name },
    { icon: Hash, label: "Unique ID", value: user.unique_id },
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: MapPin, label: "Address", value: user.address },
  ];

  return (
    <div className="relative min-h-screen bg-background p-4">
      <BackgroundDecoration />
      <div className="container relative z-10 mx-auto max-w-lg">
        <Button variant="ghost" className="mb-4 gap-2" onClick={() => navigate("/home")}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <Card className="border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)]">
            <CardContent className="p-8">
              <div className="mb-6 flex flex-col items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[image:var(--gradient-primary)]">
                  <User className="h-10 w-10 text-primary-foreground" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-foreground">{user.full_name}</h2>
              </div>
              <div className="space-y-4">
                {fields.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 rounded-lg bg-muted p-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="font-medium text-foreground">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
