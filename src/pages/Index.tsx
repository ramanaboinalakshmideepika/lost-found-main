// Update index page to redirect to login
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "@/lib/auth";

const Index = () => {
  const navigate = useNavigate();
  useEffect(() => {
    if (getCurrentUser()) {
      navigate("/home");
    }
  }, [navigate]);
  return null;
};

export default Index;
