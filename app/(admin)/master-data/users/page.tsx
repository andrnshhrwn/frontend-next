"use client";

import ChangePasswordModal from "@/components/modules/users/ChangePasswordModal";
import UserFilters from "@/components/modules/users/UserFilters";
import UserFormModal from "@/components/modules/users/UserFormModal";
import UserHeader from "@/components/modules/users/UserHeader";
import UserSecurityPolicy from "@/components/modules/users/UserSecurityPolicy";
import UserStats from "@/components/modules/users/UserStats";
import UserTable from "@/components/modules/users/UserTable";
import { useUser } from "@/hooks/modules/users/useUser";
import { useToast } from "@/components/ui";
import { AlertCircle } from "lucide-react";
import type { UserSavePayload } from "@/types/user.types";

export default function DataUserPage() {
  const { showToast } = useToast();

  const {
    users,
    units,
    loading,
    refreshing,
    pageError,
    activeTab,
    roleFilter,
    unitFilter,
    search,
    editingUser,
    showCreate,
    passwordUser,
    filteredUsers,
    roleCounts,
    isAdminPusat,
    isAdminCabang,

    setActiveTab,
    setRoleFilter,
    setUnitFilter,
    setSearch,
    setEditingUser,
    setShowCreate,
    setPasswordUser,

    loadData,
    handleSaveUser,
    handleChangePassword,
    handleExport,
  } = useUser();

  const canCreateUser = isAdminPusat || isAdminCabang;

  // Simpan pengguna, tutup modal, lalu tampilkan toast.
  const handleSaveUserAndClose = async (
    payload: UserSavePayload,
    isNew: boolean,
  ) => {
    await handleSaveUser(payload, isNew);

    if (isNew) {
      setShowCreate(false);
      showToast("Pengguna berhasil ditambahkan.", "success");
    } else {
      setEditingUser(null);
      showToast("Data pengguna berhasil diperbarui.", "success");
    }
  };

  // Ubah password, tutup modal, lalu tampilkan toast.
  const handleChangePasswordAndClose = async (password: string) => {
    if (!passwordUser) return;

    const fullname = passwordUser.fullname;

    await handleChangePassword(password);

    setPasswordUser(null);
    showToast(`Password ${fullname} berhasil diubah.`, "success");
  };

  return (
    <div className="space-y-6">
      <UserHeader
        onExport={handleExport}
        onCreate={() => setShowCreate(true)}
        exportDisabled={filteredUsers.length === 0}
        isAdminPusat={isAdminPusat}
        isAdminCabang={isAdminCabang}
      />

      {!loading && (
        <UserStats
          totalUsers={users.length}
          roleCounts={roleCounts}
          isAdminPusat={isAdminPusat}
          isAdminCabang={isAdminCabang}
        />
      )}

      {pageError && (
        <div className="alert alert-error text-sm">
          <AlertCircle className="h-5 w-5" />

          <div>
            <p className="font-bold">Gagal memuat data pengguna</p>
            <p className="text-xs">{pageError}</p>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            className="btn btn-sm"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <UserFilters
        units={units}
        roleFilter={roleFilter}
        unitFilter={unitFilter}
        search={search}
        isAdminPusat={isAdminPusat}
        onRoleChange={setRoleFilter}
        onUnitChange={setUnitFilter}
        onSearchChange={setSearch}
      />

      <UserTable
        users={filteredUsers}
        totalUsers={users.length}
        loading={loading}
        canManageUsers={isAdminPusat}
        onEdit={setEditingUser}
        onChangePassword={setPasswordUser}
      />

      <UserSecurityPolicy
        isAdminPusat={isAdminPusat}
        isAdminCabang={isAdminCabang}
      />

      {canCreateUser && showCreate && (
        <UserFormModal
          key="create-user"
          editing={null}
          units={units}
          onClose={() => setShowCreate(false)}
          onSave={handleSaveUserAndClose}
        />
      )}

      {isAdminPusat && editingUser && (
        <UserFormModal
          key={editingUser.id_user}
          editing={editingUser}
          units={units}
          onClose={() => setEditingUser(null)}
          onSave={handleSaveUserAndClose}
        />
      )}

      {isAdminPusat && passwordUser && (
        <ChangePasswordModal
          user={passwordUser}
          onClose={() => setPasswordUser(null)}
          onSave={handleChangePasswordAndClose}
        />
      )}
    </div>
  );
}
