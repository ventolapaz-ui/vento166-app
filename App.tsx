import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { DashboardView } from './components/DashboardView';
import { SalesView } from './components/SalesView';
import { ReportsView } from './components/ReportsView';
import { EvaluationView } from './components/EvaluationView';
import { SettingsView } from './components/SettingsView';
import { RegisterSaleModal } from './components/RegisterSaleModal';
import { ResetPinModal } from './components/ResetPinModal';

import {
  initialAgencyConfig,
  initialAdvisors,
  initialTransactions,
  initialInventory,
} from './data/initialData';

import { ActiveTab, Transaction, Advisor, AgencyConfig, InventoryItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [agencyConfig, setAgencyConfig] = useState<AgencyConfig>(initialAgencyConfig);
  const [advisors, setAdvisors] = useState<Advisor[]>(initialAdvisors);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Reset all sales (requires PIN 6908)
  const handleResetAllSales = () => {
    setTransactions([]);
    setAdvisors((prev) =>
      prev.map((adv) => ({
        ...adv,
        unitsSold: 0,
        totalSalesAmount: 0,
        projectionAmount: 0,
      }))
    );
  };

  // Handle registering a new sale
  const handleRegisterSale = (newTxData: Omit<Transaction, 'id' | 'date'>) => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const newTx: Transaction = {
      ...newTxData,
      id: `tx-${Date.now().toString().slice(-4)}`,
      date: formattedDate,
    };

    setTransactions((prev) => [newTx, ...prev]);

    // Update stock if model matches inventory
    setInventory((prev) =>
      prev.map((item) => {
        if (item.model.toLowerCase().includes(newTxData.model.toLowerCase())) {
          const nextStock = Math.max(0, item.stock - 1);
          return {
            ...item,
            stock: nextStock,
            status: nextStock === 0 ? 'Out of Stock' : nextStock <= 3 ? 'Low Stock' : 'In Stock',
          };
        }
        return item;
      })
    );
  };

  // Handle deleting a transaction
  const handleDeleteTransaction = (txId: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== txId));
  };

  // Toggle status flag on transaction
  const handleToggleStatus = (txId: string, field: 'membretada' | 'invoice') => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id === txId) {
          return {
            ...t,
            status: {
              ...t.status,
              [field]: !t.status[field],
            },
          };
        }
        return t;
      })
    );
  };

  // Quick sell trigger from inventory
  const handleQuickSell = (modelName: string) => {
    setIsModalOpen(true);
  };

  // Update stock level
  const handleUpdateStock = (itemId: string, newStock: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            stock: newStock,
            status: newStock === 0 ? 'Out of Stock' : newStock <= 3 ? 'Low Stock' : 'In Stock',
          };
        }
        return item;
      })
    );
  };

  // Update monthly goal
  const handleUpdateGoal = (newGoal: number) => {
    setAgencyConfig((prev) => ({
      ...prev,
      monthlySalesGoal: newGoal,
    }));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f9f9fb] text-[#1a1c1d] selection:bg-[#0058bc]/20">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenModal={() => setIsModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#f9f9fb]">
        {/* Top Navigation Bar */}
        <TopHeader
          agencyConfig={agencyConfig}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenResetModal={() => setIsResetModalOpen(true)}
        />

        {/* View Router */}
        {activeTab === 'dashboard' && (
          <DashboardView
            agencyConfig={agencyConfig}
            advisors={advisors}
            transactions={transactions}
            searchQuery={searchQuery}
            onViewAllSales={() => setActiveTab('sales')}
            onUpdateGoal={handleUpdateGoal}
            onDeleteTransaction={handleDeleteTransaction}
            onOpenModal={() => setIsModalOpen(true)}
            onOpenResetModal={() => setIsResetModalOpen(true)}
          />
        )}

        {activeTab === 'sales' && (
          <SalesView
            transactions={transactions}
            advisors={advisors}
            onOpenModal={() => setIsModalOpen(true)}
            onToggleStatus={handleToggleStatus}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            agencyConfig={agencyConfig}
            advisors={advisors}
            transactions={transactions}
            onOpenModal={() => setIsModalOpen(true)}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'evaluation' && (
          <EvaluationView advisors={advisors} transactions={transactions} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            agencyConfig={agencyConfig}
            advisors={advisors}
            onUpdateConfig={setAgencyConfig}
            onUpdateAdvisors={setAdvisors}
            onOpenResetModal={() => setIsResetModalOpen(true)}
          />
        )}
      </main>

      {/* Register Sale Modal */}
      <RegisterSaleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        advisors={advisors}
        onRegisterSale={handleRegisterSale}
      />

      {/* Security Reset PIN Modal */}
      <ResetPinModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onResetConfirmed={handleResetAllSales}
      />
    </div>
  );
}
