import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setAuth, setToken, setUser } from "@/store/slices/user-slice";
import { toast } from "sonner";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const validateEmail = (email:string) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleLogin = async() => {
    let isValid = true;
    const newErrors = { email: "", password: "" };

    if (!email || !validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    if (!password || password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
        setLoading(true);
        try {
            const response = await axios.post(`${import.meta.env.VITE_SERVER_URL}/login`, {
                email,
                password
            });
            dispatch(setAuth(true));
            dispatch(setToken(response?.data?.user?.token));
            dispatch(setUser(response?.data?.user));
            localStorage.setItem("token", response?.data?.user?.token);
            localStorage.setItem("user", JSON.stringify(response?.data?.user));
            toast.success("Login Successfull", {
                duration: 3000,
                style: {
                  background: "#4CAF50",
                  color: "#fff",
                },
            })
        } catch (error) {
            toast.error(
              (axios.isAxiosError(error) && error.response?.data?.message) || "Something went wrong", {
                duration: 3000,
                style: {
                  background: "#f44336",
                  color: "#fff",
                },
              }
            );
        }finally{
            setLoading(false);
        }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#3771c1] p-4">
      <Card className="rounded-2xl border border-[#e5e7eb] bg-[#e6e6e6] text-black shadow-md shadow-[#555] w-full max-w-md p-6">
        <CardHeader className="flex flex-col items-center">
          <img
            src="/icon.png"
            alt="Logo"
            className="w-20 h-20 mb-2 rounded-2xl"
          />
          <CardTitle className="text-center text-2xl font-semibold">
            Reporting Panel
          </CardTitle>
          <CardDescription className="text-center text-gray-500 text-sm">
            Enter your credentials to access the panel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-500">Email</Label>
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="p-4 border rounded-lg shadow-sm focus:ring focus:ring-gray-400"
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
            </div>
            <div className="space-y-2 relative">
              <Label className="text-gray-500">Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="p-4 border rounded-lg shadow-sm focus:ring focus:ring-gray-400 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-4 flex items-center text-gray-600 hover:text-gray-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
            </div>
            <Button
              className="w-full py-5 bg-[#3771c1] text-white font-bold rounded-lg hover:bg-[#f7a11fec] transition-all cursor-pointer"
              onClick={handleLogin}
              disabled={loading} 
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
