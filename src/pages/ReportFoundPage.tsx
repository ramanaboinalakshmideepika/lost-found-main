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
import { ArrowLeft, Upload, CheckCircle } from "lucide-react";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";

const CATEGORIES = ["Electronics", "Documents", "Clothing", "Jewelry", "Keys", "Bags", "Accessories", "Other"];

const ReportFoundPage = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [category, setCategory] = useState("");
  const [objectName, setObjectName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  if (!user) { navigate("/"); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `found/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("item-images").upload(path, imageFile);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("item-images").getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from("found_items").insert({
        user_id: user.id,
        image_url: imageUrl || null,
        category,
        object_name: objectName,
        description,
        location_found: location,
      });

      if (error) throw error;
      setSuccess(true);
    } catch {
      toast({ title: "Error", description: "Failed to submit. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
        <BackgroundDecoration />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10">
          <Card className="w-full max-w-md border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)]">
            <CardContent className="flex flex-col items-center gap-6 p-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }} className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle className="h-10 w-10 text-primary" />
              </motion.div>
              <h2 className="font-display text-2xl font-bold text-foreground">Item Submitted!</h2>
              <p className="text-muted-foreground">Thank you for helping! Your found item has been added to the gallery.</p>
              <Button className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground hover:opacity-90" onClick={() => navigate("/home")}>Back to Home</Button>
            </CardContent>
          </Card>
        </motion.div>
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
              <CardTitle className="font-display text-2xl">Report Found Object</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload Image</Label>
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
                  <Label htmlFor="objName">Object Name</Label>
                  <Input id="objName" placeholder="e.g. Samsung Galaxy S24" value={objectName} onChange={(e) => setObjectName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="desc">Description</Label>
                  <Textarea id="desc" placeholder="Describe the object in detail..." value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="loc">Location Found</Label>
                  <Input id="loc" placeholder="Where did you find it?" value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading || !category} className="w-full bg-[image:var(--gradient-warm)] text-secondary-foreground hover:opacity-90">
                  {loading ? "Submitting..." : "Submit Found Item"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ReportFoundPage;
