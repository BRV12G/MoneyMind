import { ProtectedShell } from '@/components/layout/protected-shell';

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
