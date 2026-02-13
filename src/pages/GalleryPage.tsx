import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Search, MapPin, Tag } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { BackgroundDecoration } from "@/components/BackgroundDecoration";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CATEGORIES = ["All", "Electronics", "Documents", "Clothing", "Jewelry", "Keys", "Bags", "Accessories", "Other"];

const GalleryPage = () => {
  const navigate = useNavigate();
  const [activeItems, setActiveItems] = useState<any[]>([]);
  const [recoveredItems, setRecoveredItems] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  useEffect(() => {
    supabase.from("found_items").select("*").eq("status", "available").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setActiveItems(data);
    });
    supabase.from("found_items").select("*").eq("status", "recovered").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setRecoveredItems(data);
    });
  }, []);

  const filterItems = (items: any[]) => items.filter((item) => {
    const matchSearch = item.object_name.toLowerCase().includes(search.toLowerCase()) || item.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || item.category === filterCat;
    return matchSearch && matchCat;
  });

  const renderGrid = (items: any[]) => (
    items.length === 0 ? (
      <p className="py-12 text-center text-muted-foreground">No items found.</p>
    ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <motion.div key={item.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}>
            <Card className="overflow-hidden border-0 bg-card/90 backdrop-blur-sm shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]">
              {item.image_url && (
                <img src={item.image_url} alt={item.object_name} className="h-48 w-full object-cover" />
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-bold text-foreground">{item.object_name}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Tag className="h-3 w-3" />{item.category}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.location_found}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    )
  );

  return (
    <div className="relative min-h-screen bg-background p-4">
      <BackgroundDecoration />
      <div className="container relative z-10 mx-auto max-w-4xl">
        <Button variant="ghost" className="mb-4 gap-2" onClick={() => navigate("/home")}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <h1 className="mb-6 font-display text-3xl font-bold text-foreground">Found Items Gallery</h1>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={filterCat} onValueChange={setFilterCat}>
            <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="active">Active Items</TabsTrigger>
            <TabsTrigger value="recovered">Recovered / Completed</TabsTrigger>
          </TabsList>
          <TabsContent value="active">{renderGrid(filterItems(activeItems))}</TabsContent>
          <TabsContent value="recovered">{renderGrid(filterItems(recoveredItems))}</TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default GalleryPage;
