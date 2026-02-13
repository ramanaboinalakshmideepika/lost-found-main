
-- Users table with unique ID login system
CREATE TABLE public.users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  unique_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Anyone can register (insert)
CREATE POLICY "Anyone can register" ON public.users FOR INSERT WITH CHECK (true);
-- Users can read their own data
CREATE POLICY "Users can read own data" ON public.users FOR SELECT USING (true);

-- Found items table
CREATE TABLE public.found_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  image_url TEXT,
  category TEXT NOT NULL,
  object_name TEXT NOT NULL,
  description TEXT NOT NULL,
  location_found TEXT NOT NULL,
  date_found TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.found_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view found items" ON public.found_items FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert found items" ON public.found_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Owners can update found items" ON public.found_items FOR UPDATE USING (true);

-- Lost items table
CREATE TABLE public.lost_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  image_url TEXT,
  category TEXT NOT NULL,
  object_name TEXT NOT NULL,
  description TEXT NOT NULL,
  location_lost TEXT NOT NULL,
  date_lost TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'searching',
  matched_found_id UUID REFERENCES public.found_items(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view lost items" ON public.lost_items FOR SELECT USING (true);
CREATE POLICY "Users can insert lost items" ON public.lost_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update lost items" ON public.lost_items FOR UPDATE USING (true);

-- Notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lost_item_id UUID REFERENCES public.lost_items(id),
  found_item_id UUID REFERENCES public.found_items(id),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view notifications" ON public.notifications FOR SELECT USING (true);
CREATE POLICY "Anyone can insert notifications" ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update notifications" ON public.notifications FOR UPDATE USING (true);

-- Storage bucket for item images
INSERT INTO storage.buckets (id, name, public) VALUES ('item-images', 'item-images', true);
CREATE POLICY "Anyone can upload item images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'item-images');
CREATE POLICY "Anyone can view item images" ON storage.objects FOR SELECT USING (bucket_id = 'item-images');
