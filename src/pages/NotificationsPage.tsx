import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Bell, Check, X, Phone, MapPin, User } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";

const NotificationsPage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    fetchNotifications();
  }, [user, navigate]);

  const fetchNotifications = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("recipient_user_id", user.id)
      .order("created_at", { ascending: false });

    if (!data) return;

    // Enrich with item names and founder details
    const enriched = await Promise.all(data.map(async (n) => {
      let foundItemName = "";
      let lostItemName = "";
      let founderContact: any = null;

      if (n.found_item_id) {
        const { data: fi } = await supabase.from("found_items").select("object_name, user_id").eq("id", n.found_item_id).single();
        if (fi) {
          foundItemName = fi.object_name;
          // If accepted, get founder contact
          if (n.status === "accepted") {
            const { data: founderData } = await supabase.from("users").select("full_name, phone, address").eq("id", fi.user_id).single();
            founderContact = founderData;
          }
        }
      }
      if (n.lost_item_id) {
        const { data: li } = await supabase.from("lost_items").select("object_name").eq("id", n.lost_item_id).single();
        if (li) lostItemName = li.object_name;
      }

      return { ...n, foundItemName, lostItemName, founderContact };
    }));

    setNotifications(enriched);
  };

  const handleAction = async (notification: any, action: "accepted" | "rejected") => {
    await supabase.from("notifications").update({ status: action }).eq("id", notification.id);

    if (action === "accepted" && notification.lost_item_id && notification.found_item_id) {
      // Mark both items as recovered/completed
      await supabase.from("lost_items").update({ status: "recovered", matched_found_id: notification.found_item_id }).eq("id", notification.lost_item_id);
      await supabase.from("found_items").update({ status: "recovered" }).eq("id", notification.found_item_id);

      // Notify the lost person with founder contact info
      const { data: founder } = await supabase.from("found_items").select("user_id").eq("id", notification.found_item_id).single();
      if (founder) {
        const { data: founderUser } = await supabase.from("users").select("full_name, phone").eq("id", founder.user_id).single();
        const { data: lostItem } = await supabase.from("lost_items").select("user_id, object_name").eq("id", notification.lost_item_id).single();
        if (lostItem && founderUser) {
          await supabase.from("notifications").insert({
            recipient_user_id: lostItem.user_id,
            lost_item_id: notification.lost_item_id,
            found_item_id: notification.found_item_id,
            message: `Your item "${lostItem.object_name}" has been matched and accepted! Contact ${founderUser.full_name} at ${founderUser.phone} to retrieve it.`,
            status: "accepted",
          });
        }
      }
    }

    if (action === "rejected" && notification.lost_item_id) {
      // Notify the lost person of rejection
      const { data: lostItem } = await supabase.from("lost_items").select("user_id, object_name").eq("id", notification.lost_item_id).single();
      if (lostItem) {
        await supabase.from("notifications").insert({
          recipient_user_id: lostItem.user_id,
          lost_item_id: notification.lost_item_id,
          found_item_id: notification.found_item_id,
          message: `Your match request for "${lostItem.object_name}" was declined. We'll keep looking for matches.`,
          status: "rejected",
        });
      }
    }

    toast({ title: action === "accepted" ? "Accepted!" : "Rejected", description: action === "accepted" ? "The lost person has been notified with your contact details." : "Match declined." });
    fetchNotifications();
  };

  if (!user) return null;

  return (
    <div className="relative min-h-screen bg-background p-4">
      <BackgroundDecoration />
      <div className="container relative z-10 mx-auto max-w-lg">
        <Button variant="ghost" className="mb-4 gap-2" onClick={() => navigate("/home")}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <h1 className="mb-6 font-display text-2xl font-bold text-foreground">Notifications</h1>

        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
            <Bell className="h-10 w-10" />
            <p>No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n, i) => (
              <motion.div key={n.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}>
                <Card className="border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)]">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground">{n.message}</p>
                      <StatusBadge status={n.status} />
                    </div>

                    {n.foundItemName && (
                      <p className="mt-1 text-xs text-primary font-medium">Item: {n.foundItemName || n.lostItemName}</p>
                    )}

                    <p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleDateString()}</p>

                    {/* Founder contact details - shown when accepted */}
                    {n.founderContact && (
                      <div className="mt-3 rounded-lg bg-status-accepted/10 border border-status-accepted/20 p-3 space-y-1">
                        <p className="text-xs font-semibold text-status-accepted">📞 Founder Contact</p>
                        <div className="flex items-center gap-1.5 text-xs text-foreground">
                          <User className="h-3 w-3 text-muted-foreground" /> {n.founderContact.full_name}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-foreground">
                          <Phone className="h-3 w-3 text-muted-foreground" /> {n.founderContact.phone}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-foreground">
                          <MapPin className="h-3 w-3 text-muted-foreground" /> {n.founderContact.address}
                        </div>
                      </div>
                    )}

                    {n.status === "pending" && (
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" className="gap-1 bg-[image:var(--gradient-primary)] text-primary-foreground" onClick={() => handleAction(n, "accepted")}>
                          <Check className="h-3 w-3" /> Accept
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1" onClick={() => handleAction(n, "rejected")}>
                          <X className="h-3 w-3" /> Reject
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
