import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { User } from "@/interfaces/user.interface";
import { Loader2 } from "lucide-react";

const SuperAdmin = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    companyName: "",
  });
  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    companyName: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors: typeof errors = {
      fullName: "",
      email: "",
      password: "",
      companyName: "",
    };
    let valid = true;

    for (const key in formData) {
      if (!formData[key as keyof typeof formData]) {
        newErrors[key as keyof typeof newErrors] = "This field is required";
        valid = false;
      }
    }

    setErrors(newErrors);
    return valid;
  };

  const submitHandler = async(e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
        setLoading(true);
        const response = await axios.post(
            `${import.meta.env.VITE_SERVER_URL}/admin/register-company-admin`,
            {
            ...formData,
            },
            {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            }
        );
        toast.success(response?.data?.message || "Company admin registered successfully", {
            duration: 3000,
            style: { background: "#4caf50", color: "#fff" },
        });
        setFormData({
            fullName: "",
            email: "",
            password: "",
            companyName: "",
        });
    } catch (error) {
        console.error("Error registering company admin:", error);
        toast.error(
            (axios.isAxiosError(error) && error.response?.data?.message) ||
            "Something went wrong",
            { duration: 3000, style: { background: "#f44336", color: "#fff" } }
        );
    }finally{
        setLoading(false);
    }
    console.log("Form Submitted:", formData);
  };

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left mb-6">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at{" "}
          QUEST
        </p>
      </div>

      <div className="border-t border-gray-300 mb-5"></div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Register Company Admin
        </h1>
        <p className="text-lg text-gray-600 mb-4">
          Fill in the details below to register a new company admin.
        </p>
      </div>
      <div className="flex justify-center">

        <Card className="max-w-lg w-full">
          <CardHeader>
            <CardTitle className="text-center font-bold text-xl">Register Company Admin</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitHandler} className="space-y-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                />
                {errors.companyName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.companyName}
                  </p>
                )}
              </div>

              <Button disabled={loading} type="submit" className="w-full bg-[#3f8e9c] text-white">
                {loading? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Submit"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default SuperAdmin;
