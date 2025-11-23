import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AsesiDashboard from './page';
import { AuthProvider } from '@/lib/auth-context';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => '/asesi/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

import { mockGetProgressAsesi } from '@/lib/api-mock';

vi.mock('@/lib/api-mock', () => ({
  mockGetProgressAsesi: vi.fn(),
}));

vi.mock('@/lib/auth-context', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useAuth: () => ({
      user: { id: 'asesi1', nama: 'Meldiro Cruz', role: 'ASESI' },
      isLoading: false,
    }),
  };
});

describe('AsesiDashboard (Logika Fase)', () => {
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should redirect to Pra-Asesmen page if statusPraAsesmen is BELUM', async () => {
    mockGetProgressAsesi.mockResolvedValue({
      statusPraAsesmen: 'BELUM',
      progressPembelajaran: 0,
      completedUnitIds: [],
      viewedMateriIds: []
    });

    render(
      <AuthProvider>
        <AsesiDashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/asesi/pra-asesmen');
    });
  });

  it('should show Pembelajaran as ACTIVE and others as TERKUNCI when progress is 0%', async () => {
    mockGetProgressAsesi.mockResolvedValue({
      statusPraAsesmen: 'SELESAI',
      progressPembelajaran: 0,
      tryoutSelesai: false,
      ujianTeoriSelesai: false,
      ujianPraktikumSelesai: false,
      completedUnitIds: [],
      viewedMateriIds: []
    });

    render(
      <AuthProvider>
        <AsesiDashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      // Fase 1 harus aktif (Tombol Mulai)
      const mulaiButtons = screen.getAllByText(/Mulai/i);
      expect(mulaiButtons.length).toBeGreaterThan(0);
      
      // Fase 2 & 3 Terkunci
      const lockedElements = screen.getAllByText(/Terkunci/i);
      expect(lockedElements.length).toBeGreaterThan(0);
    });
  });

  it('should show Tryout as ACTIVE when Pembelajaran is 100%', async () => {
    mockGetProgressAsesi.mockResolvedValue({
      statusPraAsesmen: 'SELESAI',
      progressPembelajaran: 100,
      tryoutSelesai: false,
      completedUnitIds: ['u1', 'u2'], 
      viewedMateriIds: []
    });

    render(
      <AuthProvider>
        <AsesiDashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      // Cek apakah ada tombol Mulai yang mengarah ke tryout
      const links = screen.getAllByRole('link');
      const tryoutLink = links.find(l => l.getAttribute('href') === '/asesi/tryout');
      expect(tryoutLink).toBeInTheDocument();
    });
  });
});