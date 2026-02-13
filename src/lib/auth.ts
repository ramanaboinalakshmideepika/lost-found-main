import { supabase } from "@/integrations/supabase/client";

export interface UserProfile {
  id: string;
  unique_id: string;
  full_name: string;
  phone: string;
  address: string;
}

const CURRENT_USER_KEY = "lostnfound_user";

export function getCurrentUser(): UserProfile | null {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function setCurrentUser(user: UserProfile) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

function generateUniqueId(name: string): string {
  const clean = name.replace(/\s+/g, "").slice(0, 6);
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${clean}${num}`;
}

export async function registerUser(data: {
  full_name: string;
  phone: string;
  address: string;
  password: string;
}): Promise<{ user: UserProfile; uniqueId: string }> {
  const uniqueId = generateUniqueId(data.full_name);

  const { data: inserted, error } = await supabase
    .from("users")
    .insert({
      unique_id: uniqueId,
      full_name: data.full_name,
      phone: data.phone,
      address: data.address,
      password: data.password,
    })
    .select()
    .single();

  if (error) throw error;

  const user: UserProfile = {
    id: inserted.id,
    unique_id: inserted.unique_id,
    full_name: inserted.full_name,
    phone: inserted.phone,
    address: inserted.address,
  };

  setCurrentUser(user);
  return { user, uniqueId };
}

export async function loginUser(uniqueId: string, password: string): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("unique_id", uniqueId)
    .eq("password", password)
    .single();

  if (error || !data) throw new Error("Invalid ID or password");

  const user: UserProfile = {
    id: data.id,
    unique_id: data.unique_id,
    full_name: data.full_name,
    phone: data.phone,
    address: data.address,
  };

  setCurrentUser(user);
  return user;
}
