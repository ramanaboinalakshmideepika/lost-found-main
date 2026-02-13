import { Search, Eye, MapPin, ScanSearch, Binoculars, Radar, SearchCheck, Globe } from "lucide-react";

export function BackgroundDecoration() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Gradient blobs – larger & more visible */}
      <div className="absolute -top-32 -right-32 h-[600px] w-[600px] rounded-full bg-primary/8 blur-[120px]" />
      <div className="absolute -bottom-32 -left-32 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[120px]" />
      <div className="absolute top-1/3 left-1/2 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-primary/6 blur-[100px]" />
      <div className="absolute top-[60%] right-[20%] h-[350px] w-[350px] rounded-full bg-accent/8 blur-[100px]" />
      <div className="absolute top-[10%] left-[40%] h-[250px] w-[250px] rounded-full bg-secondary/6 blur-[90px]" />

      {/* Floating search-themed icons – more & larger */}
      <Search className="absolute top-[8%] left-[8%] h-20 w-20 text-primary/[0.08] animate-float" />
      <ScanSearch className="absolute top-[12%] right-[15%] h-24 w-24 text-secondary/[0.07] animate-float" style={{ animationDelay: "0.8s" }} />
      <Eye className="absolute top-[25%] right-[6%] h-22 w-22 text-primary/[0.07] animate-float" style={{ animationDelay: "1.2s" }} />
      <MapPin className="absolute bottom-[18%] left-[12%] h-18 w-18 text-secondary/[0.08] animate-float" style={{ animationDelay: "2s" }} />
      <Search className="absolute bottom-[28%] right-[10%] h-16 w-16 text-primary/[0.07] animate-float" style={{ animationDelay: "0.5s" }} />
      <Binoculars className="absolute top-[50%] left-[5%] h-16 w-16 text-secondary/[0.06] animate-float" style={{ animationDelay: "1.8s" }} />
      <Radar className="absolute top-[40%] right-[25%] h-14 w-14 text-primary/[0.06] animate-float" style={{ animationDelay: "2.5s" }} />
      <SearchCheck className="absolute bottom-[40%] left-[35%] h-18 w-18 text-secondary/[0.07] animate-float" style={{ animationDelay: "1s" }} />
      <Globe className="absolute top-[70%] right-[30%] h-14 w-14 text-primary/[0.05] animate-float" style={{ animationDelay: "3s" }} />
      <Eye className="absolute top-[60%] left-[50%] h-12 w-12 text-secondary/[0.05] animate-float" style={{ animationDelay: "1.5s" }} />
      <Search className="absolute bottom-[10%] right-[40%] h-20 w-20 text-primary/[0.06] animate-float" style={{ animationDelay: "0.3s" }} />
      <MapPin className="absolute top-[5%] left-[55%] h-12 w-12 text-secondary/[0.06] animate-float" style={{ animationDelay: "2.2s" }} />
    </div>
  );
}
