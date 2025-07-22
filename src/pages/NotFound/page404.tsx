import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";

const Page404 = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted/30 p-6">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900">404</h1>
        <p className="text-lg text-gray-600 mt-2">
          Oops! The page you are looking for does not exist.
        </p>
        <Button
          className="mt-6 px-6 py-3 bg-black text-white font-bold rounded-lg hover:bg-gray-800 transition-all"
          onClick={() => navigate("/")}
        >
          Go Back
        </Button>
      </div>
    </div>
  );
};

export default Page404;
