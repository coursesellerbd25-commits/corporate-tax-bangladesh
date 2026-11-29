
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Camera,
  UserRound,
  Mail,
  LockKeyhole,
  Save,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/profile")({
  component: AdminProfilePage,
});

function AdminProfilePage() {
  const { session } = useAuth();

  const user = session?.user;

  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.user_metadata?.avatar_url ?? null,
  );

  const [email, setEmail] = useState(user?.email ?? "");
  const [newEmail, setNewEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    setAvatarUrl(user?.user_metadata?.avatar_url ?? null);
    setEmail(user?.email ?? "");
  }, [user]);

  // Upload profile picture
  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file || !user) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    setAvatarLoading(true);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `${user.id}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("admin-avatars")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("admin-avatars")
        .getPublicUrl(filePath);

      const imageUrl = `${data.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          avatar_url: imageUrl,
        },
      });

      if (updateError) throw updateError;

      setAvatarUrl(imageUrl);

      toast.success("Profile picture updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update profile picture.",
      );
    } finally {
      setAvatarLoading(false);
      event.target.value = "";
    }
  };

  // Remove profile picture
  const handleRemoveAvatar = async () => {
    if (!user) return;

    setAvatarLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          avatar_url: null,
        },
      });

      if (error) throw error;

      setAvatarUrl(null);

      toast.success("Profile picture removed.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove profile picture.",
      );
    } finally {
      setAvatarLoading(false);
    }
  };

  // Update email address
  const handleEmailUpdate = async () => {
    if (!newEmail.trim()) {
      toast.error("Please enter your new email address.");
      return;
    }

    if (newEmail.trim().toLowerCase() === email.toLowerCase()) {
      toast.error("This is already your current email address.");
      return;
    }

    setEmailLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        email: newEmail.trim(),
      });

      if (error) throw error;

      toast.success(
        "Email change requested. Check your inbox for confirmation.",
      );

      setNewEmail("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update email.",
      );
    } finally {
      setEmailLoading(false);
    }
  };

  // Update password
  const handlePasswordUpdate = async () => {
  if (!currentPassword || !newPassword || !confirmPassword) {
    toast.error("Please complete all password fields.");
    return;
  }

  if (newPassword.length < 8) {
    toast.error("New password must be at least 8 characters.");
    return;
  }

  if (newPassword !== confirmPassword) {
    toast.error("New passwords do not match.");
    return;
  }

  if (newPassword === currentPassword) {
    toast.error("Your new password must be different.");
    return;
  }

  setPasswordLoading(true);

  try {
    // Verify current password
    const { error: verifyError } =
      await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
      });

    if (verifyError) {
      throw new Error("Your current password is incorrect.");
    }

    // Update password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    toast.success("Password updated successfully.");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : "Failed to update password.",
    );
  } finally {
    setPasswordLoading(false);
  }
};

  if (!user) {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-500">
        Unable to load your administrator account.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#B7792B]">
          <UserRound size={17} />
          <span>Account Management</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#243653] sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Manage your personal administrator account, profile picture,
          email address, and password.
        </p>
      </div>

      {/* Profile picture */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-[#243653]">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Administrator profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={38} className="text-[#D9AA63]" />
            )}

            {avatarLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 className="animate-spin text-white" size={24} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-[#243653]">
              Profile Picture
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Upload a JPG, PNG, or WebP image. Maximum size: 2 MB.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={avatarLoading}
                  className="sr-only"
                />

                <span className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#243653] px-4 text-sm font-medium text-white transition hover:bg-[#1b2940]">
                  <Camera size={16} />
                  {avatarUrl ? "Change Picture" : "Upload Picture"}
                </span>
              </label>

              {avatarUrl && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRemoveAvatar}
                  disabled={avatarLoading}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 size={16} className="mr-2" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Account information */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck className="text-[#B7792B]" size={20} />

          <div>
            <h2 className="font-semibold text-[#243653]">
              Account Information
            </h2>

            <p className="text-xs text-slate-500">
              Your administrator account details.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Current Email</Label>

            <Input value={email} readOnly />

            <p className="text-xs text-slate-400">
              This email is currently associated with your login account.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-email">New Email Address</Label>

            <Input
              id="new-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your new email address"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
            />
          </div>

          <Button
            onClick={handleEmailUpdate}
            disabled={emailLoading || !newEmail.trim()}
            className="bg-[#243653] hover:bg-[#1b2940]"
          >
            {emailLoading ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <Mail size={16} className="mr-2" />
            )}

            Update Email
          </Button>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            Email changes may require confirmation through email.
            Your new email may not become active until you complete
            the confirmation process.
          </div>
        </div>
      </section>

      {/* Password */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <LockKeyhole className="text-[#B7792B]" size={20} />

          <div>
            <h2 className="font-semibold text-[#243653]">
              Change Password
            </h2>

            <p className="text-xs text-slate-500">
              Set a new password for your administrator account.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">
              Current Password
            </Label>

            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) =>
                setCurrentPassword(event.target.value)
              }
              placeholder="Enter your current password"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>

            <div className="relative">
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                placeholder="Enter a new password"
                className="pr-11"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Use at least 8 characters.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">
              Confirm New Password
            </Label>

            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="Re-enter your new password"
            />
          </div>

          <Button
            onClick={handlePasswordUpdate}
            disabled={passwordLoading}
            className="bg-[#243653] hover:bg-[#1b2940]"
          >
            {passwordLoading ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <Save size={16} className="mr-2" />
            )}

            Update Password
          </Button>
        </div>
      </section>

      {/* Security information */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-600" />

        <div className="text-sm leading-6 text-blue-800">
          <p className="font-semibold">Account security</p>

          <p>
            These changes affect only your currently signed-in
            administrator account. Your administrator permissions
            and access to the website dashboard remain unchanged.
          </p>
        </div>
      </div>
    </div>
  );
}
