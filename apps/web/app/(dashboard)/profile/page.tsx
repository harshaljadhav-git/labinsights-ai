"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { User, Shield, Bell, Database, Save, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [isSaving, setIsSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: session?.user?.name || "Jane Doe",
    email: session?.user?.email || "demo@example.com",
    phone: "+91 98765 43210",
    dateOfBirth: "1990-06-15",
    gender: "female",
    bloodGroup: "B+",
    height: "165",
    weight: "62",
  });

  const [notifications, setNotifications] = useState({
    emailReportReady: true,
    emailCriticalAlert: true,
    emailWeeklySummary: false,
    pushNotifications: true,
  });

  async function handleSaveProfile() {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Profile updated successfully");
    setIsSaving(false);
  }

  return (
    <div className="space-y-6 animate-in fade-in max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
          Profile Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your account, medical info, and notification preferences.
        </p>
      </div>

      <Tabs defaultValue="personal" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 max-w-lg">
          <TabsTrigger value="personal" className="gap-2 text-xs sm:text-sm">
            <User className="w-4 h-4 hidden sm:inline" /> Personal
          </TabsTrigger>
          <TabsTrigger value="medical" className="gap-2 text-xs sm:text-sm">
            <Database className="w-4 h-4 hidden sm:inline" /> Medical
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2 text-xs sm:text-sm">
            <Bell className="w-4 h-4 hidden sm:inline" /> Alerts
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2 text-xs sm:text-sm">
            <Shield className="w-4 h-4 hidden sm:inline" /> Security
          </TabsTrigger>
        </TabsList>

        {/* Personal Info Tab */}
        <TabsContent value="personal">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your basic profile details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={profile.email} disabled className="bg-muted/50" />
                  <p className="text-xs text-muted-foreground">Contact support to change your email.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input id="dob" type="date" value={profile.dateOfBirth} onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={profile.gender} onValueChange={(v) => setProfile({ ...profile, gender: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-2 bg-brand-600 hover:bg-brand-700 text-white">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Medical Info Tab */}
        <TabsContent value="medical">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Medical Information</CardTitle>
              <CardDescription>This data helps our AI provide more accurate health insights.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={profile.bloodGroup} onValueChange={(v) => setProfile({ ...profile, bloodGroup: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                        <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input id="height" type="number" value={profile.height} onChange={(e) => setProfile({ ...profile, height: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input id="weight" type="number" value={profile.weight} onChange={(e) => setProfile({ ...profile, weight: e.target.value })} />
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-base font-semibold">Known Conditions</Label>
                <p className="text-xs text-muted-foreground mb-3">List any chronic conditions, allergies, or current medications.</p>
                <textarea
                  className="w-full min-h-[100px] rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 resize-none"
                  placeholder="e.g., Type 2 Diabetes, Hypertension, Metformin 500mg..."
                />
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSaveProfile} disabled={isSaving} className="gap-2 bg-brand-600 hover:bg-brand-700 text-white">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how you want to be notified.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { key: "emailReportReady", label: "Report Ready", desc: "Email when your report analysis is complete" },
                { key: "emailCriticalAlert", label: "Critical Alerts", desc: "Immediate email for critical parameter values" },
                { key: "emailWeeklySummary", label: "Weekly Summary", desc: "Weekly email digest of your health trends" },
                { key: "pushNotifications", label: "Push Notifications", desc: "Browser push notifications for important updates" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <div className="font-medium text-sm">{label}</div>
                    <div className="text-xs text-muted-foreground">{desc}</div>
                  </div>
                  <Switch
                    checked={(notifications as any)[key]}
                    onCheckedChange={(v) => setNotifications({ ...notifications, [key]: v })}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Security & Privacy</CardTitle>
              <CardDescription>Manage your account security.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium text-sm">Password</h4>
                    <p className="text-xs text-muted-foreground">Last changed: Never</p>
                  </div>
                  <Button variant="outline" size="sm">Change Password</Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium text-sm">Connected Accounts</h4>
                    <p className="text-xs text-muted-foreground">Google OAuth linked</p>
                  </div>
                  <Badge variant="outline" className="badge-normal">Connected</Badge>
                </div>

                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium text-sm">Active Sessions</h4>
                    <p className="text-xs text-muted-foreground">1 active session</p>
                  </div>
                  <Button variant="outline" size="sm">Manage</Button>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-destructive mb-2">Danger Zone</h4>
                <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-sm">Export All Data</h5>
                      <p className="text-xs text-muted-foreground">Download all your reports and data</p>
                    </div>
                    <Button variant="outline" size="sm">Export</Button>
                  </div>
                  <Separator className="my-4" />
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-sm">Delete Account</h5>
                      <p className="text-xs text-muted-foreground">Permanently delete your account and all data</p>
                    </div>
                    <Button variant="destructive" size="sm">Delete</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
