import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
// Penting: Import komponen setelah mock setup jika menggunakan vi.mock yang di-hoist, 
// tapi di sini kita import standard karena Vitest menangani hoisting.
import TeoriExamRunPage from './page';
import { AuthProvider } from '@/lib/auth-context';

// --- MOCKS SETUP ---

// 1. Mock Navigasi (Stabil)
const stableSearchParams = new URLSearchParams();
const stableRouter = { push: vi.fn(), replace: vi.fn() };

vi.mock('next/navigation', () => ({
  useRouter: () => stableRouter,
  usePathname: () => '/asesi/exams/teori/run',
  useSearchParams: () => stableSearchParams,
}));

// 2. Mock MainLayout
vi.mock('@/components/layout/main-layout', () => ({
  MainLayout: ({ children }) => <div data-testid="main-layout">{children}</div>,
}));

// 3. Mock Data & API
const mockUnits = [{ id: 'u1', nomorUnit: 1, judul: 'Unit A', durasiTeori: 60 }];
const mockSoal = [
  { id: 's1', unitId: 'u1', teks: 'Apa itu AI?', tipeSoal: 'UJIAN_TEORI' },
  { id: 's2', unitId: 'u1', teks: 'Jelaskan ML!', tipeSoal: 'UJIAN_TEORI' }
];

// FIX: Gunakan objek statis untuk return value API agar referensi memori stabil
const stableExamStatus = {
  teori: { 
    status: 'SIAP_DIJADWALKAN', 
    jadwal: { tanggal: '2024-01-01T09:00:00Z', waktu: '09:00' } // Hardcoded date
  }
};

vi.mock('@/lib/api-mock', () => ({
  mockGetUnitsForSkema: vi.fn(() => Promise.resolve(mockUnits)),
  mockGetSoalForUnit: vi.fn(() => Promise.resolve(mockSoal)),
  mockGetExamStatus: vi.fn(() => Promise.resolve(stableExamStatus)),
  mockSubmitUjianTeori: vi.fn(),
}));

// 4. Mock Auth (Stabil)
const stableUser = { id: 'asesi1', skemaId: 'ADS', role: 'ASESI' };

vi.mock('@/lib/auth-context', async () => {
  return {
    useAuth: () => ({
      user: stableUser,
      loading: false,
    }),
    AuthProvider: ({ children }) => <div>{children}</div>,
  };
});

// --- TEST SUITE ---

describe('Halaman Pelaksanaan Ujian Teori', () => {
  
  beforeEach(() => {
    // Reset semua mock dan storage sebelum setiap test
    vi.clearAllMocks();
    localStorage.clear();
    
    // Mock browser APIs
    document.documentElement.requestFullscreen = vi.fn().mockResolvedValue();
    document.exitFullscreen = vi.fn();
    window.scrollTo = vi.fn();
    window.confirm = vi.fn(() => true);
  });

  afterEach(() => {
    cleanup(); // Pastikan unmount komponen terjadi
  });

  it('harus merender soal pertama dengan benar', async () => {
    render(
      <AuthProvider>
        <TeoriExamRunPage />
      </AuthProvider>
    );

    // 1. Tunggu Loading Selesai (Cari tombol Mulai)
    await waitFor(() => {
      expect(screen.getByText(/Mulai Ujian/i)).toBeInTheDocument();
    });

    // 2. Interaksi: Klik Mulai
    fireEvent.click(screen.getByText(/Mulai Ujian/i));

    // 3. Verifikasi Soal 1 Muncul
    await waitFor(() => {
      expect(screen.getByText('Apa itu AI?')).toBeInTheDocument();
      expect(screen.getByText(/Soal 1/i)).toBeInTheDocument();
    });
  });

  it('harus bisa navigasi ke soal berikutnya', async () => {
    render(
      <AuthProvider>
        <TeoriExamRunPage />
      </AuthProvider>
    );

    // 1. Tunggu & Klik Mulai
    const startBtn = await screen.findByText(/Mulai Ujian/i, {}, { timeout: 2000 });
    fireEvent.click(startBtn);

    // 2. Tunggu Soal 1 Render
    await waitFor(() => {
      expect(screen.getByText('Apa itu AI?')).toBeInTheDocument();
    });
    
    // 3. Interaksi: Klik Selanjutnya
    const nextBtn = screen.getByText('Selanjutnya');
    fireEvent.click(nextBtn);

    // 4. Verifikasi Soal 2 Muncul
    await waitFor(() => {
      expect(screen.getByText('Jelaskan ML!')).toBeInTheDocument();
      expect(screen.getByText(/Soal 2/i)).toBeInTheDocument();
    });
  });
});