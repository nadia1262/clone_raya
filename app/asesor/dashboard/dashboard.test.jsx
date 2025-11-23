import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AsesorDashboard from './page';
import { AuthProvider } from '@/lib/auth-context';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/asesor/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

vi.mock('@/lib/api-mock', () => ({
  mockGetPenugasanAsesor: vi.fn(() => Promise.resolve([
    { id: 1, tipe: 'TEORI', statusPenilaian: 'BELUM_DINILAI' },
    { id: 2, tipe: 'TEORI', statusPenilaian: 'SELESAI' },
    { id: 3, tipe: 'PRAKTIKUM', statusPenilaian: 'BELUM_DINILAI' },
    { id: 4, tipe: 'UNJUK_DIRI', statusPenilaian: 'SELESAI' }
  ])),
}));

const mockUser = { id: 'asesor1', nama: 'Prof Bimbingan', role: 'ASESOR' };

vi.mock('@/lib/auth-context', async (importOriginal) => {
  return {
    useAuth: () => ({
      user: mockUser,
      loading: false,
    }),
    AuthProvider: ({ children }) => <div>{children}</div>,
  };
});

describe('Halaman Dashboard Asesor', () => {
  it('harus menyapa asesor dengan nama yang benar', () => {
    render(
      <AuthProvider>
        <AsesorDashboard />
      </AuthProvider>
    );
    expect(screen.getByText(/Selamat Datang, Prof Bimbingan/i)).toBeInTheDocument();
  });

  it('harus menampilkan kartu statistik tugas', async () => {
    render(
      <AuthProvider>
        <AsesorDashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Ujian Teori/i)).toBeInTheDocument();
      
      const ones = screen.getAllByText('1');
      expect(ones.length).toBeGreaterThan(0);
      
      const twos = screen.getAllByText('2');
      expect(twos.length).toBeGreaterThan(0);
    });
  });
});