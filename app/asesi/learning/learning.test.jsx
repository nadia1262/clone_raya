import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import LearningPage from './page';
import { AuthProvider } from '@/lib/auth-context';

// Mock Navigasi
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/asesi/learning',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock MainLayout
vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

// Mock Collapsible agar bisa interaksi expand
vi.mock('@/components/ui/collapsible', () => ({
  Collapsible: ({ children, onOpenChange }) => (
    <div data-testid="collapsible">
      {/* Tombol hidden untuk memicu onOpenChange saat testing */}
      <button data-testid="force-expand" onClick={onOpenChange}>Expand</button>
      {children}
    </div>
  ),
  CollapsibleTrigger: ({ children }) => <div>{children}</div>,
  CollapsibleContent: ({ children }) => <div>{children}</div>,
}));

const mockUnits = [
  { id: 'u1', nomorUnit: 1, judul: 'Dasar', deskripsi: 'Desc 1', materiCount: 2, durasiTeori: 10 },
  { id: 'u2', nomorUnit: 2, judul: 'Lanjutan', deskripsi: 'Desc 2', materiCount: 1, durasiTeori: 20 },
];

const mockMateri = [
    { id: 'm1', unitId: 'u1', judul: 'Video 1', jenis: 'VIDEO', url: '#' }
];

vi.mock('@/lib/api-mock', () => ({
  mockGetUnitsForSkema: vi.fn(() => Promise.resolve(mockUnits)),
  mockGetProgressAsesi: vi.fn(() => Promise.resolve({
    statusPraAsesmen: 'SELESAI',
    completedUnitIds: ['u1'], 
    viewedMateriIds: ['m1'],
    progressPembelajaran: 50
  })),
  // Mock return data materi agar konten tidak "Tidak ada materi"
  mockGetMateriForUnit: vi.fn(() => Promise.resolve(mockMateri)),
  mockMarkMateriViewed: vi.fn(),
  mockMarkUnitCompleted: vi.fn(),
}));

// FIX CRITICAL: User object harus stable reference agar tidak infinite loop di useEffect
const mockUser = { id: 'mhs1', role: 'ASESI', skemaId: 'ADS' };

vi.mock('@/lib/auth-context', async (importOriginal) => {
  return {
    useAuth: () => ({
      user: mockUser,
      loading: false,
    }),
    AuthProvider: ({ children }) => <div>{children}</div>,
  };
});

describe('Halaman Pembelajaran (Gating Logic)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('harus merender daftar unit', async () => {
    render(
      <AuthProvider>
        <LearningPage />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/Unit 1: Dasar/i)).toBeInTheDocument();
      expect(screen.getByText(/Unit 2: Lanjutan/i)).toBeInTheDocument();
    });
  });

  it('harus menampilkan status selesai pada Unit 1 setelah expand', async () => {
    render(
      <AuthProvider>
        <LearningPage />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/Unit 1: Dasar/i)).toBeInTheDocument();
    });

    // Simulasi klik expand pada Unit 1 untuk memicu loadMateri
    const expandButtons = screen.getAllByTestId('force-expand');
    fireEvent.click(expandButtons[0]);

    await waitFor(() => {
      // Cek teks status selesai yang muncul di else block (setelah materi loaded)
      expect(screen.getByText(/Unit ini telah diselesaikan/i)).toBeInTheDocument();
    });
  });
});