import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { User } from "@/interfaces/user.interface";
import { Loader2, UploadIcon } from "lucide-react";

const Admin = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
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
    role: "",
    // utcCode: ""
  });
  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "",
    // utcCode: ""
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
      role: "",
      // utcCode: ""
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

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const bodyData = {
        ...formData,
        companyName: user?.companyName,
      };
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/admin/register-users`,
        bodyData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(
        response?.data?.message || "Member registered successfully",
        {
          duration: 3000,
          style: { background: "#4caf50", color: "#fff" },
        }
      );
      setFormData({
        fullName: "",
        email: "",
        password: "",
        role: "",
        // utcCode: ""
      });
    } catch (error) {
      console.error("Error registering company admin:", error);
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Something went wrong",
        { duration: 3000, style: { background: "#f44336", color: "#fff" } }
      );
    } finally {
      setLoading(false);
    }
    console.log("Form Submitted:", formData);
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    const formData = new FormData();
    formData.append("file", file);
    // formData.append("companyName", user?.companyName || "");
  
    try {
      setUploading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/admin/bulk-register`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success(response?.data?.message || "Bulk upload successful!", {
        duration: 3000,
        style: { background: "#4caf50", color: "#fff" },
      });
    } catch (error) {
      console.error("Bulk upload error:", error);
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Bulk upload failed",
        {
          duration: 3000,
          style: { background: "#f44336", color: "#fff" },
        }
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left mb-6">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at{" "}
          {user?.companyName}
        </p>
      </div>

      <div className="border-t border-gray-300 mb-5"></div>

      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Register Company Members
        </h1>
        <Button
          variant="outline"
          className="bg-[#fcce56] text-white hover:bg-[#fcce56]/80"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              Bulk Upload <UploadIcon className="ml-2" />
            </>
          )}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          style={{ display: "none" }}
          onChange={handleBulkUpload}
        />
      </div>
      <div className="flex justify-center">
        <Card className="max-w-lg w-full">
          <CardHeader>
            <CardTitle className="text-center font-bold text-xl">
              Register Member
            </CardTitle>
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
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={(e) => {
                    setFormData({ ...formData, role: e.target.value });
                    setErrors({ ...errors, role: "" });
                  }}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select role</option>
                  <option value="agent">Agent</option>
                  <option value="manager">Manager</option>
                  <option value="executive">Executive</option>
                  <option value="director">Director</option>
                  <option value="chief">Chief</option>
                </select>

                {errors.role && (
                  <p className="text-red-500 text-sm mt-1">{errors.role}</p>
                )}
              </div>

              {/* <div className="flex flex-col gap-2">
                <Label htmlFor="password">UTC Code</Label>
                <Input
                  id="utcCode"
                  type="utcCode"
                  name="utcCode"
                  value={formData.utcCode}
                  onChange={handleChange}
                />
                {errors.utcCode && (
                  <p className="text-red-500 text-sm mt-1">{errors.utcCode}</p>
                )}
              </div> */}

              <Button
                disabled={loading}
                type="submit"
                className="w-full bg-[#3f8e9c] text-white"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  "Submit"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
