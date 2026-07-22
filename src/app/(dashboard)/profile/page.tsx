"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCircle, Mail, Shield, Award, Save, Lock, Loader2, KeyRound } from "lucide-react";
import { authService } from "@/services/authService";
import { getLevelIcon } from "@/lib/utils";
import type { User } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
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
    setSaved(false);
    try {
      const updated = await authService.updateProfile({ name, bio } as Partial<User>);
      setUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match. Please verify.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    setChangingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setPasswordSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(""), 3000);
    } catch (err: any) {
      setPasswordError(err.response?.data?.detail || "Failed to change password. Make sure current password is valid.");
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="relative w-10 h-10">
          <div className="absolute w-full h-full border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-3xl mx-auto space-y-6 font-sans pb-16">
      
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

      {/* Main Profile Info Card */}
      <motion.div variants={fadeUp} className="glass-card-static p-6 md:p-8 border border-white/5 shadow-xl rounded-3xl">
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-6 border-b border-white/5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-3xl font-black shadow-lg text-white">
            {user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
          </div>
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3">
              <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                <Mail className="w-4 h-4 text-slate-500" /> {user.email}
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                <Shield className="w-4 h-4 text-slate-500" /> {user.role}
              </span>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
              <span className="text-base leading-none">{getLevelIcon(user.skill_level)}</span>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 capitalize">{user.skill_level} Rating</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="profile-name" className="block text-xs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-bio" className="block text-xs font-bold uppercase tracking-wider text-slate-400">Biography</label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-field resize-y min-h-[100px]"
              placeholder="Draft a brief overview about your cloud engineering background..."
              rows={3}
            />
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-gradient text-xs !py-3 rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
            </button>
            {saved && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs font-bold text-emerald-400 flex items-center gap-1"
              >
                ✓ Profile updated successfully!
              </motion.span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Change Password Panel */}
      <motion.div variants={fadeUp} className="glass-card-static p-6 md:p-8 border border-white/5 shadow-xl rounded-3xl">
        <div className="border-b border-white/5 pb-4 mb-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-300">
            <KeyRound className="w-5 h-5 text-indigo-400" />
            <span>Update Account Password</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">Configure credentials to secure profile milestones</p>
        </div>

        {passwordError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs mb-4">
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs mb-4">
            {passwordSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="current-pw" className="block text-xs font-bold uppercase tracking-wider text-slate-400">Current Password</label>
            <input
              id="current-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="new-pw" className="block text-xs font-bold uppercase tracking-wider text-slate-400">New Password</label>
            <input
              id="new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
              required
              minLength={6}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="confirm-pw" className="block text-xs font-bold uppercase tracking-wider text-slate-400">Confirm New Password</label>
            <input
              id="confirm-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
              required
              minLength={6}
            />
          </div>
          
          <button
            type="submit"
            disabled={changingPassword}
            className="btn-gradient text-xs !py-3 rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {changingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>{changingPassword ? "Updating..." : "Update Password"}</span>
          </button>
        </form>
      </motion.div>

    </motion.div>
  );
}
