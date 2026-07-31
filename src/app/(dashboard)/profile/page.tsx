"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCircle, Mail, Shield, Save, Lock, KeyRound, Settings, Bell, Globe, Trash2, Monitor, Sun, Moon } from "lucide-react";
import { Card, CardHeader, CardContent, Badge, Avatar, Button, Input, Skeleton } from "@/components/ui";
import { authService } from "@/services/authService";
import { getLevelIcon } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { useTheme } from "@/contexts/ThemeContext";
import { fadeUp, staggerContainer } from "@/animations/variants";
import type { User } from "@/types";

export default function ProfilePage() {
  const { success, error: showError } = useToast();
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    const stored = authService.getStoredUser();
    if (stored) {
      setUser(stored);
      setName(stored.name);
      setBio(stored.bio || "");
    }
    authService.getProfile().then((u) => {
      setUser(u);
      setName(u.name);
      setBio(u.bio || "");
    }).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await authService.updateProfile({ name, bio } as Partial<User>);
      setUser(updated);
      success("Profile updated!", "Your changes have been saved.");
    } catch (e) {
      console.error(e);
      showError("Update failed", "Could not save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      showError("Passwords don't match", "Please verify your password entries.");
      return;
    }
    if (newPassword.length < 6) {
      showError("Password too short", "Password must be at least 6 characters.");
      return;
    }

    setChangingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      success("Password updated!", "Your password has been changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      showError("Password change failed", err.response?.data?.detail || "Make sure current password is valid.");
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-3xl mx-auto space-y-6 font-sans pb-16">
      {/* Page Title */}
      <motion.div variants={fadeUp} className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h1 className="text-3xl font-black">Account Settings</h1>
          <p className="text-sm text-slate-400 mt-1">Manage user bio information, display configurations, and password safety</p>
        </div>
        <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center">
          <UserCircle className="w-5 h-5 text-indigo-400" />
        </div>
      </motion.div>

      {/* Profile Info Card */}
      <motion.div variants={fadeUp}>
        <Card className="p-6 md:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-6 border-b border-white/5">
            <Avatar name={user.name} size="xl" />
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                  <Mail className="w-4 h-4 text-slate-500" /> {user.email}
                </span>
                <Badge variant="info" size="sm">
                  <Shield className="w-3 h-3" /> {user.role}
                </Badge>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                <span className="text-base leading-none">{getLevelIcon(user.skill_level)}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 capitalize">{user.skill_level} Rating</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Input
              id="profile-name"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="space-y-2">
              <label htmlFor="profile-bio" className="block text-xs font-bold uppercase tracking-wider text-slate-400">Biography</label>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border bg-[#050816]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-200 border-white/10 focus:border-indigo-500/50 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] resize-y min-h-[100px]"
                placeholder="Draft a brief overview about your cloud engineering background..."
                rows={3}
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Button onClick={handleSave} variant="gradient" size="md" loading={saving} icon={<Save className="w-4 h-4" />}>
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Appearance Settings */}
      <motion.div variants={fadeUp}>
        <Card className="p-6 md:p-8">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-300">
              <Settings className="w-5 h-5 text-indigo-400" />
              <span>Appearance</span>
            </h3>
          </CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/[0.045]">
              <div>
                <p className="text-sm font-bold text-white">Theme Preference</p>
                <p className="text-xs text-slate-500 mt-1">Choose your preferred color scheme</p>
              </div>
              <div className="flex gap-2">
                {[
                  { value: "light", icon: Sun, label: "Light" },
                  { value: "dark", icon: Moon, label: "Dark" },
                  { value: "system", icon: Monitor, label: "System" },
                ].map(({ value, icon: Icon, label }) => (
                  <button
                    key={value}
                    onClick={() => setTheme(value as any)}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                      theme === value
                        ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200"
                        : "border-white/10 bg-white/[0.045] text-slate-400 hover:text-white"
                    }`}
                    aria-label={`${label} theme`}
                    title={`${label} theme`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Change Password */}
      <motion.div variants={fadeUp}>
        <Card className="p-6 md:p-8">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-300">
              <KeyRound className="w-5 h-5 text-indigo-400" />
              <span>Update Account Password</span>
            </h3>
          </CardHeader>

          <form onSubmit={handlePasswordChange} className="space-y-5">
            <Input
              id="current-pw"
              type="password"
              label="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <Input
              id="new-pw"
              type="password"
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
            />
            <Input
              id="confirm-pw"
              type="password"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />

            <Button type="submit" variant="gradient" size="md" loading={changingPassword} icon={<Lock className="w-4 h-4" />}>
              Update Password
            </Button>
          </form>
        </Card>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={fadeUp}>
        <Card className="p-6 md:p-8 border-red-500/10">
          <CardHeader>
            <h3 className="flex items-center gap-2 text-base font-bold text-red-400">
              <Trash2 className="w-5 h-5" />
              <span>Danger Zone</span>
            </h3>
          </CardHeader>
          <div className="flex items-center justify-between p-4 rounded-xl border border-red-500/10 bg-red-500/[0.02]">
            <div>
              <p className="text-sm font-bold text-white">Reset Gamification Data</p>
              <p className="text-xs text-slate-500 mt-1">Clear all XP, streaks, badges, and missions from localStorage</p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                localStorage.removeItem("cm_xp");
                localStorage.removeItem("cm_streak");
                localStorage.removeItem("cm_badges");
                localStorage.removeItem("cm_missions");
                success("Data reset", "Gamification data has been cleared.");
                setTimeout(() => window.location.reload(), 1000);
              }}
            >
              Reset Data
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}