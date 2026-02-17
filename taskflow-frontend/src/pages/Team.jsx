import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTeamMembers, useInviteMember, useUpdateMemberRole, useRemoveMember } from '../api/hooks/useTeam';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Plus, UserX, Shield, Crown, User } from 'lucide-react';
import { toast } from 'sonner';

const roleConfig = {
  admin: { label: 'Admin', className: 'bg-red-100 text-red-700', icon: Crown },
  manager: { label: 'Manager', className: 'bg-brand-100 text-brand-700', icon: Shield },
  member: { label: 'Member', className: 'bg-green-100 text-green-700', icon: User },
};

const avatarColors = ['#B063FF', '#9F42FF', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

export default function Team() {
  const { workspace, user } = useAuth();
  const { data: members, isLoading } = useTeamMembers(workspace?.id);
  const inviteMember = useInviteMember(workspace?.id);
  const updateRole = useUpdateMemberRole(workspace?.id);
  const removeMember = useRemoveMember(workspace?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [invite, setInvite] = useState({ email: '', role: 'member' });

  async function handleInvite() {
    if (!invite.email.trim()) return;
    try {
      await inviteMember.mutateAsync(invite);
      setInvite({ email: '', role: 'member' });
      setDialogOpen(false);
      toast.success('Dəvət göndərildi');
    } catch {
      toast.error('Dəvət göndərilə bilmədi');
    }
  }

  function handleRoleChange(userId, memberName, newRole) {
    updateRole.mutate(
      { userId, role: newRole },
      {
        onSuccess: () => toast.success(`${memberName} artıq ${roleConfig[newRole]?.label}`),
        onError: () => toast.error('Rol dəyişdirilə bilmədi'),
      }
    );
  }

  function handleRemove(userId, memberName) {
    removeMember.mutate(userId, {
      onSuccess: () => toast.success(`${memberName} silindi`),
      onError: () => toast.error('Üzv silinə bilmədi'),
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-7">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team</h1>
          <p className="text-sm text-slate-500 mt-1">{members?.length || 0} üzv</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus size={16} className="mr-2" /> Dəvət et</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Üzv dəvət et</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  value={invite.email}
                  onChange={(e) => setInvite({ ...invite, email: e.target.value })}
                  placeholder="user@company.com"
                  type="email"
                />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={invite.role} onValueChange={(val) => setInvite({ ...invite, role: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Ləğv et</Button>
              </DialogClose>
              <Button onClick={handleInvite} disabled={inviteMember.isPending}>
                {inviteMember.isPending ? 'Göndərilir...' : 'Dəvət göndər'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Members Grid */}
      <div className="grid grid-cols-2 gap-4">
        {members?.map((member, index) => {
          const role = member.pivot?.role || 'member';
          const RoleIcon = roleConfig[role]?.icon || User;
          const color = avatarColors[index % avatarColors.length];
          const isCurrentUser = member.id === user?.id;

          return (
            <Card key={member.id} className="group">
              <CardContent className="pt-5">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                    style={{ background: color }}
                  >
                    {member.name.charAt(0)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900 truncate">{member.name}</p>
                      {isCurrentUser && (
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">Sən</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 truncate">{member.email}</p>
                  </div>

                  {/* Role & Actions */}
                  <div className="flex items-center gap-2">
                    {!isCurrentUser ? (
                      <Select
                        value={role}
                        onValueChange={(val) => handleRoleChange(member.id, member.name, val)}
                      >
                        <SelectTrigger className="w-28 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="member">Member</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant="secondary" className={roleConfig[role]?.className}>
                        <RoleIcon size={12} className="mr-1" />
                        {roleConfig[role]?.label}
                      </Badge>
                    )}

                    {!isCurrentUser && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <UserX size={14} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Üzvü silmək istəyirsiniz?</AlertDialogTitle>
                            <AlertDialogDescription>
                              {member.name} workspace-dən çıxarılacaq.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(member.id, member.name)}
                              className="bg-red-500 hover:bg-red-600"
                            >
                              Sil
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}