import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const { user, workspace } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [workspaceForm, setWorkspaceForm] = useState({
    name: workspace?.name || "",
  });

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Hesab və workspace ayarları</p>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-4xl">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profil Ayarları</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-16 h-16 rounded-2xl bg-brand-400 text-white flex items-center justify-center font-bold text-2xl">
                {profile.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{profile.name}</p>
                <p className="text-sm text-slate-500">{profile.email}</p>
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Ad</Label>
              <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} type="email" />
            </div>
            <Button>Yadda saxla</Button>
          </CardContent>
        </Card>

        {/* Workspace */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Workspace Ayarları</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Workspace adı</Label>
              <Input value={workspaceForm.name} onChange={(e) => setWorkspaceForm({ ...workspaceForm, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Plan</Label>
              <div className="px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-700 flex justify-between items-center">
                <span>Pro Plan</span>
                <span className="text-brand-400 font-semibold">$29/ay</span>
              </div>
            </div>
            <Separator />
            <div className="space-y-3">
              <Label>Bildirişlər</Label>
              {["Email bildirişlər", "In-app bildirişlər", "Deadline xatırlatmaları"].map((n, i) => (
                <div key={n} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{n}</span>
                  <button
                    className={`w-10 h-6 rounded-full transition-colors relative ${i < 2 ? "bg-brand-400" : "bg-slate-200"}`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-sm absolute top-1 transition-all ${
                        i < 2 ? "left-5" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
            <Button>Yadda saxla</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
