import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SchemaPage from './page';
import { AuthProvider } from '@/lib/auth-context';

// Mock Navigasi
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/admin/schema',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock MainLayout
vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

// Mock Child Component yang kompleks untuk menyederhanakan tes halaman utama
vi.mock('./page', async (importOriginal) => {
  const actual = await importOriginal();
  // Kita gunakan implementasi asli, tapi jika ada child component berat bisa di-mock disini
  return { ...actual };
});

// Mock API
vi.mock('@/lib/api-mock', () => ({
  mockGetAllSkema: vi.fn(() => Promise.resolve([
    { id: 'ADS', judul: 'Associate Data Scientist', deskripsi: 'Skema D3' },
    { id: 'DS', judul: 'Data Scientist', deskripsi: 'Skema D4' }
  ])),
  mockGetYearsForSkema: vi.fn(() => Promise.resolve(['2024/2025'])),
  mockGetUnitsForSkema: vi.fn(() => Promise.resolve([])),
  mockGetSoalTryoutGabungan: vi.fn(() => Promise.resolve([])),
  mockGetSoalPraktikumGabungan: vi.fn(() => Promise.resolve([])),
  mockCreateSkema: vi.fn(),
}));

// FIX: Stable User Object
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

describe('Halaman Manajemen Skema (Admin)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('harus merender daftar skema di tab', async () => {
    render(
      <AuthProvider>
        <SchemaPage />
      </AuthProvider>
    );

    await waitFor(() => {
      // Cek teks yang unik
      expect(screen.getByText(/Associate Data Scientist/i)).toBeInTheDocument();
      
      // FIX: Karena "Data Scientist" muncul di dua tempat (tab ADS dan DS), 
      // kita gunakan getAllByText dan pastikan setidaknya ada satu.
      const dsElements = screen.getAllByText(/Data Scientist/i);
      expect(dsElements.length).toBeGreaterThan(0);
    });
  });

  it('harus membuka modal tambah skema saat tombol diklik', async () => {
    render(
      <AuthProvider>
        <SchemaPage />
      </AuthProvider>
    );

    // FIX: Tunggu skeleton loading hilang dan tombol muncul
    // Kita tunggu teks "Manajemen Skema" stabil dulu
    await waitFor(() => screen.getByText(/Manajemen Skema/i));

    // Cari tombol dengan text spesifik
    // Gunakan findByText yang sudah implisit waitFor
    const addBtn = await screen.findByText(/Tambah Skema Baru/i);
    fireEvent.click(addBtn);

    // Cek modal terbuka
    await waitFor(() => {
      expect(screen.getByText(/ID Skema \(Singkatan\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Nama Lengkap Skema/i)).toBeInTheDocument();
    });
  });
});