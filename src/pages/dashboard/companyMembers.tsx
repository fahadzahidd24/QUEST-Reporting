import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { User } from "@/interfaces/user.interface";
import { Loader2 } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

type Role = "chief" | "director" | "executive" | "manager" | "agent";

const roleOrder: Role[] = [
  "chief",
  "director",
  "executive",
  "manager",
  "agent",
];

const CompanyMembers = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );

  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<User[]>([]);
  const [selectedIds, setSelectedIds] = useState<{
    [key: string]: Set<string>;
  }>({});
  const [assignTo, setAssignTo] = useState<{ [key: string]: string }>({});

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/admin/get-company-members`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMembers(response?.data?.members || []);
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Something went wrong",
        { duration: 3000, style: { background: "#f44336", color: "#fff" } }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (fromRole: Role) => {
    const ids = Array.from(selectedIds[fromRole] || []);
    const targetId = assignTo[fromRole];
    if (!targetId || ids.length === 0) return;

    const apiMap: Record<Role, { url: string; body: any }> = {
      agent: {
        url: "/admin/assign-agents-to-manager",
        body: { managerId: targetId, agentsIdArray: ids },
      },
      manager: {
        url: "/admin/assign-managers-to-executive",
        body: { executiveId: targetId, managersIdArray: ids },
      },
      executive: {
        url: "/admin/assign-executives-to-director",
        body: { directorId: targetId, executivesIdArray: ids },
      },
      chief: { url: "", body: {} }, // not applicable
      director: { url: "", body: {} }, // not applicable
    };

    try {
      const { url, body } = apiMap[fromRole];
      if (!url) return;

      setLoading(true);

      await axios.post(`${import.meta.env.VITE_SERVER_URL}${url}`, body, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Assignment successful");
      setSelectedIds((prev) => ({ ...prev, [fromRole]: new Set() }));
    } catch (err) {
      toast.error("Assignment failed");
    }finally{
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const getUsersByRole = (role: string) =>
    members.filter((m) => m.role.toLowerCase() === role);

  const renderColumns = (role: Role): ColumnDef<User>[] => {
    return [
      {
        id: "select",
        header: "",
        cell: ({ row }) => (
          <Checkbox
            checked={selectedIds[role]?.has(row.original._id)}
            onCheckedChange={(checked) =>
              setSelectedIds((prev) => {
                const updated = new Set(prev[role] || []);
                checked
                  ? updated.add(row.original._id)
                  : updated.delete(row.original._id);
                return { ...prev, [role]: updated };
              })
            }
          />
        ),
      },
      {
        accessorKey: "fullName",
        header: "Name",
        cell: ({ row }) => (
          <span className="font-semibold text-gray-800">
            {row.original.fullName}
          </span>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <span className="text-gray-600">{row.original.email}</span>
        ),
      },
    ];
  };

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left mb-6">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at QUEST
        </p>
      </div>

      <div className="border-t border-gray-300 mb-5"></div>

      {loading ? (
        <div className="flex justify-center">
          <Loader2 className="animate-spin text-gray-500" size={24} />
        </div>
      ) : (
        roleOrder.map((role, index) => {
          const users = getUsersByRole(role);
          const assignToRole = roleOrder[index - 1];
          const canAssign = ["agent", "manager", "executive"].includes(role);

          if (users.length === 0) return null;

          return (
            <Card key={role} className="mb-8 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl text-gray-800 capitalize">
                  {role}s
                </CardTitle>
              </CardHeader>
              <CardContent>
                {canAssign && (
                  <div className="flex items-center gap-4 mb-4">
                    <select
                      value={assignTo[role] || ""}
                      onChange={(e) =>
                        setAssignTo((prev) => ({
                          ...prev,
                          [role]: e.target.value,
                        }))
                      }
                      className="w-[250px] border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">{`Assign selected to ${assignToRole}`}</option>
                      {getUsersByRole(assignToRole).map((u) => (
                        <option key={u._id} value={u._id}>
                          {u.fullName}
                        </option>
                      ))}
                    </select>
                    <Button
                      onClick={() => handleAssign(role)}
                      disabled={!assignTo[role] || !selectedIds[role]?.size}
                    >
                      Assign
                    </Button>
                  </div>
                )}

                <DataTable columns={renderColumns(role)} data={users} />
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
};

export default CompanyMembers;
