import { Sidebar } from '@/components/layouts/dashboard/sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}
