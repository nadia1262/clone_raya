import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AdminDashboard from './page';
import { AuthProvider } from '@/lib/auth-context';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/admin/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

vi.mock('@/lib/api-mock', () => ({
  mockGetStatistics: vi.fn(() => Promise.resolve({
    totalAsesi: 150,
    totalAsesor: 20,
    pendingGrading: 5,
    readyForExam: 10
  })),
}));

const mockUser = { id: 'admin1', nama: 'Admin Utama', role: 'ADMIN_LSP' };

vi.mock('@/lib/auth-context', async (importOriginal) => {
  return {
    useAuth: () => ({
      user: mockUser,
      loading: false,
    }),
    AuthProvider: ({ children }) => <div>{children}</div>,
  };
});

describe('Halaman Dashboard Admin', () => {
  it('harus merender judul dashboard admin', () => {
    render(
      <AuthProvider>
        <AdminDashboard />
      </AuthProvider>
    );
    const titles = screen.getAllByText(/Dashboard Admin LSP/i);
    expect(titles.length).toBeGreaterThan(0);
  });

  it('harus menampilkan statistik sistem dengan benar', async () => {
    render(
      <AuthProvider>
        <AdminDashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      // Gunakan getAllByText untuk menangani duplikasi (misal tampilan desktop & mobile)
      const asesiStats = screen.getAllByText('150');
      expect(asesiStats.length).toBeGreaterThan(0);
      
      const asesorStats = screen.getAllByText('20');
      expect(asesorStats.length).toBeGreaterThan(0);
    });
  });
});