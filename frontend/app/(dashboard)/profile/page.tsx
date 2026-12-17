"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { travelService } from "@/services/travelService";
import { Button, Card, CardContent, CardHeader, Input } from "@/components/ui/primitives";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await travelService.updateMe({ name });
    await refreshUser();
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
        <p className="text-sm text-slate-600">Manage your account information.</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Account Details</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
              <Input value={user?.email || ""} disabled className="bg-slate-100" />
            </div>
            {saved && <p className="text-xs font-medium text-emerald-600">Profile updated!</p>}
            <Button type="submit">Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
