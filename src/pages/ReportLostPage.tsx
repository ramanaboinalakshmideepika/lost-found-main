import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCurrentUser } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, Search, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";

const CATEGORIES = ["Electronics", "Documents", "Clothing", "Jewelry", "Keys", "Bags", "Accessories", "Other"];

const ReportLostPage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [category, setCategory] = useState("");
  const [objectName, setObjectName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [matchResults, setMatchResults] = useState<any[] | null>(null);

  if (!user) { navigate("/"); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `lost/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("item-images").upload(path, imageFile);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("item-images").getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const { data: lostItem, error } = await supabase.from("lost_items").insert({
        user_id: user.id,
        image_url: imageUrl || null,
        category,
        object_name: objectName,
        description,
        location_lost: location,
      }).select().single();

      if (error) throw error;

      const resp = await supabase.functions.invoke("match-items", {
        body: { lost_item_id: lostItem.id, category, object_name: objectName, description, location: location },
      });

      if (resp.data?.matches?.length > 0) {
        setMatchResults(resp.data.matches);
        toast({ title: "Matches found!", description: `${resp.data.matches.length} potential match(es) found.` });
      } else {
        toast({ title: "No matches yet", description: "We'll notify you when a match is found." });
        navigate("/home");
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to submit. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (matchResults) {
    return (
      <div className="relative min-h-screen bg-background p-4">
        <BackgroundDecoration />
        <div className="container relative z-10 mx-auto max-w-lg">
          <Button variant="ghost" className="mb-4 gap-2" onClick={() => navigate("/home")}>
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
          <h2 className="mb-6 font-display text-2xl font-bold text-foreground">Potential Matches</h2>
          <div className="space-y-4">
            {matchResults.map((match: any) => (
              <motion.div key={match.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <Card className="border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)]">
                  <CardContent className="flex gap-4 p-4">
                    {match.image_url && (
                      <img src={match.image_url} alt={match.object_name} className="h-24 w-24 rounded-lg object-cover" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-foreground">{match.object_name}</h3>
                        <StatusBadge status="pending" />
                      </div>
                      <p className="text-sm text-muted-foreground">{match.description}</p>
                      <p className="mt-1 text-xs text-primary">{match.location_found} • {match.category}</p>
                      <div className="mt-2 flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary w-fit">
                        {Math.round(match.score * 100)}% match
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">The founders have been notified. You'll receive a notification when they respond.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background p-4">
      <BackgroundDecoration />
      <div className="container relative z-10 mx-auto max-w-lg">
        <Button variant="ghost" className="mb-4 gap-2" onClick={() => navigate("/home")}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <Card className="border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)]">
            <CardHeader>
              <CardTitle className="font-display text-2xl">Report Lost Object</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload Image (optional)</Label>
                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-6 transition-colors hover:border-primary">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{imageFile ? imageFile.name : "Click to upload"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lostName">Object Name</Label>
                  <Input id="lostName" placeholder="e.g. Samsung Galaxy S24" value={objectName} onChange={(e) => setObjectName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lostDesc">Description</Label>
                  <Textarea id="lostDesc" placeholder="Describe your lost object..." value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lostLoc">Where did you lose it?</Label>
                  <Input id="lostLoc" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading || !category} className="w-full gap-2 bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90">
                  {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Searching...</> : <><Search className="h-4 w-4" /> Submit & Find Matches</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ReportLostPage;
