'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Mail, Save, UserRound } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ProfilePage() {
  const { user, setCurrentUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    setProfileStatus(null);
    try {
      const { data } = await authApi.updateProfile({ name, email });
      setCurrentUser(data.user);
      setProfileStatus('Profile updated.');
    } catch (e: any) {
      setProfileError(e?.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordError(null);
    setPasswordStatus(null);
    try {
      if (newPassword !== confirmPassword) {
        setPasswordError('New passwords do not match.');
        return;
      }
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus('Password changed.');
    } catch (e: any) {
      setPasswordError(e?.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <UserRound className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-semibold">Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your account details and password.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-3xl font-semibold">
                {user?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <p className="mt-4 font-display font-semibold text-lg">{user?.name}</p>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <h2 className="font-display font-semibold">Account Details</h2>
                <p className="text-sm text-muted-foreground mt-1">Update your display name and email address.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>

              {profileError && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{profileError}</p>}
              {profileStatus && <p className="text-sm text-income bg-income-soft rounded-lg px-3 py-2">{profileStatus}</p>}

              <Button type="submit" disabled={savingProfile}>
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={changePassword} className="space-y-4">
            <div>
              <h2 className="font-display font-semibold flex items-center gap-2">
                <KeyRound className="h-4 w-4" />
                Reset Password
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Use your current password to set a new one.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <Input id="currentPassword" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input id="newPassword" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input id="confirmPassword" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </div>
            </div>

            {passwordError && <p className="text-sm text-destructive bg-expense-soft rounded-lg px-3 py-2">{passwordError}</p>}
            {passwordStatus && <p className="text-sm text-income bg-income-soft rounded-lg px-3 py-2">{passwordStatus}</p>}

            <Button type="submit" disabled={savingPassword}>
              <KeyRound className="h-4 w-4" />
              {savingPassword ? 'Changing...' : 'Change password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
