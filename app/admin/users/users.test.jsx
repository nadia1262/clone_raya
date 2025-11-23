import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event'; // Import userEvent
import UsersPage from './page';
import { AuthProvider } from '@/lib/auth-context';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/admin/users',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

const mockUsers = [
  { id: 'u1', nama: 'Budi Santoso', email: 'budi@stis.ac.id', role: 'ASESI', nim: '22231001', kelas: '4SI1' },
  { id: 'u2', nama: 'Siti Aminah', email: 'siti@stis.ac.id', role: 'ASESOR', nip: '19800101', skemaKeahlian: ['ADS'] },
];

vi.mock('@/lib/api-mock', () => ({
  mockGetAllUsers: vi.fn(() => Promise.resolve(mockUsers)),
  mockGetAsesiUsers: vi.fn(() => Promise.resolve([mockUsers[0]])),
  mockGetAsesorUsers: vi.fn(() => Promise.resolve([mockUsers[1]])),
  mockGetAdminUsers: vi.fn(() => Promise.resolve([])),
  mockUpdateUserRole: vi.fn(),
}));

const stableUser = { id: 'admin1', role: 'ADMIN_LSP' };

vi.mock('@/lib/auth-context', async () => {
  return {
    useAuth: () => ({
      user: stableUser,
      loading: false,
    }),
    AuthProvider: ({ children }) => <div>{children}</div>,
  };
});

describe('Halaman Manajemen Pengguna (Admin)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('harus merender daftar pengguna dengan benar', async () => {
    render(
      <AuthProvider>
        <UsersPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
      expect(screen.getByText('22231001')).toBeInTheDocument();
    });
  });

  it('harus bisa memfilter pengguna berdasarkan tab', async () => {
    const user = userEvent.setup(); // Setup user event
    
    render(
      <AuthProvider>
        <UsersPage />
      </AuthProvider>
    );

    // Tunggu data awal (Asesi) muncul
    await waitFor(() => {
      expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
    });

    // Cari Tab Trigger untuk Asesor. 
    // Menggunakan selector yang lebih spesifik karena di dalam tab mungkin ada badge angka
    // Kita cari tombol yang mengandung teks "Total Asesor"
    const tabButtons = screen.getAllByRole('tab');
    const tabAsesor = tabButtons.find(btn => btn.textContent.includes('Total Asesor'));
    
    // Klik tab
    await user.click(tabAsesor);

    // Verifikasi data berubah: Siti muncul, Budi hilang
    await waitFor(() => {
      expect(screen.getByText('Siti Aminah')).toBeInTheDocument();
      expect(screen.queryByText('Budi Santoso')).not.toBeInTheDocument();
    });
  });
});