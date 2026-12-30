import { useCallback, useState } from 'react';
import type { PageId, ToastMessage } from './types';
import { useSimRmStore } from './store/useSimRmStore';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/Toast';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DataBerkasPage } from './pages/DataBerkasPage';
import { DataUnitPage } from './pages/DataUnitPage';
import { PeminjamanPage } from './pages/PeminjamanPage';
import { PengembalianPage } from './pages/PengembalianPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { LaporanPage } from './pages/LaporanPage';
import { PanduanPage } from './pages/PanduanPage';

export function App() {
  const store = useSimRmStore();
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [pendingReturnRm, setPendingReturnRm] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleQuickReturn = useCallback((noRm: string) => {
    setPendingReturnRm(noRm);
    setCurrentPage('pengembalian');
  }, []);

  if (!store.currentUser) {
    return (
      <>
        <LoginPage
          onLogin={(u, p) => {
            const res = store.login(u, p);
            if (res.ok) {
              setCurrentPage('dashboard');
              notify('success', 'Login Berhasil', res.message);
            }
            return res;
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <Layout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        user={store.currentUser}
        onLogout={() => {
          store.logout();
          setCurrentPage('dashboard');
          notify('info', 'Berhasil Logout', 'Anda telah keluar dari sesi SIM-RM.');
        }}
        activeLoansCount={store.activeLoans.length}
        overdueLoans={store.overdueLoans}
        onQuickReturn={handleQuickReturn}
      >
        {currentPage === 'dashboard' && (
          <DashboardPage
            user={store.currentUser}
            stats={store.stats}
            recentTransactions={store.enrichedTransactions.slice(0, 6)}
            allTransactions={store.enrichedTransactions}
            onNavigate={setCurrentPage}
            onQuickReturn={handleQuickReturn}
          />
        )}

        {currentPage === 'berkas' && (
          <DataBerkasPage
            berkasList={store.db.berkas}
            getNextNoRm={store.getNextNoRm}
            onAdd={store.addBerkas}
            onUpdate={store.updateBerkas}
            onDelete={store.deleteBerkas}
            onNotify={notify}
          />
        )}

        {currentPage === 'unit' && (
          <DataUnitPage
            unitList={store.db.unit}
            transactions={store.enrichedTransactions}
            onAdd={store.addUnit}
            onUpdate={store.updateUnit}
            onDelete={store.deleteUnit}
            onNotify={notify}
          />
        )}

        {currentPage === 'peminjaman' && (
          <PeminjamanPage
            user={store.currentUser}
            berkasList={store.db.berkas}
            unitList={store.db.unit}
            activeLoans={store.activeLoans}
            onCreate={store.createPeminjaman}
            onJumpToReturn={handleQuickReturn}
            onNotify={notify}
          />
        )}

        {currentPage === 'pengembalian' && (
          <PengembalianPage
            activeLoans={store.activeLoans}
            initialNoRm={pendingReturnRm}
            onClearInitialNoRm={() => setPendingReturnRm(null)}
            onProcessReturn={store.processPengembalian}
            onNotify={notify}
          />
        )}

        {currentPage === 'riwayat' && (
          <RiwayatPage
            user={store.currentUser}
            transactions={store.enrichedTransactions}
            onQuickReturn={handleQuickReturn}
            onNotify={notify}
          />
        )}

        {currentPage === 'laporan' && (
          <LaporanPage
            user={store.currentUser}
            transactions={store.enrichedTransactions}
            unitList={store.db.unit}
            onNotify={notify}
          />
        )}

        {currentPage === 'panduan' && (
          <PanduanPage
            dbCounts={{
              berkas: store.db.berkas.length,
              unit: store.db.unit.length,
              peminjaman: store.db.peminjaman.length,
            }}
            onExportBackup={store.exportDatabaseJson}
            onImportBackup={store.importDatabaseJson}
            onResetDemo={store.resetDemoData}
            onNotify={notify}
          />
        )}
      </Layout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default App;
