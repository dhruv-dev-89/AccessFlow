import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "@/lib/AuthContext";

function App() { 
  return <AuthProvider><AppRoutes /></AuthProvider>;
} 
export default App;
