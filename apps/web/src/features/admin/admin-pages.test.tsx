import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLayout } from './admin-layout'
import { AdminOverviewPage } from './admin-overview-page'
import { AdminApprovalsPage } from './admin-approvals-page'
import { AdminUsersPage } from './admin-users-page'
import { AdminSystemPage } from './admin-system-page'
import type { AuthSession } from '@/lib/auth-session'

const adminSession: AuthSession = {
  accessToken: 'admin-token',
  tokenType: 'Bearer',
  expiresIn: 3600,
  user: {
    id: 1,
    username: 'admin',
    fullName: 'Quản trị viên Hệ thống',
    role: 'ADMIN',
    roleName: 'Quản trị viên',
  },
}

describe('Admin Feature Pages', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders AdminLayout tabs and AdminOverviewPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({}), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AdminLayout session={adminSession} />}>
            <Route index element={<AdminOverviewPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Quản trị viên' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /phê duyệt & khóa sổ/i })).toHaveAttribute('href', '/admin/approvals')
    expect(screen.getByRole('link', { name: /tài khoản & phân quyền/i })).toHaveAttribute('href', '/admin/users')
    expect(screen.getByRole('link', { name: /audit log & tri thức ai/i })).toHaveAttribute('href', '/admin/system')
  })

  it('renders AdminApprovalsPage, AdminUsersPage and AdminSystemPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )

    render(
      <MemoryRouter>
        <AdminApprovalsPage />
        <AdminUsersPage />
        <AdminSystemPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /phê duyệt độc lập & khóa sổ/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /mở khóa ca khám bác sĩ & hoàn nhập kho fefo/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /quản trị tài khoản & phân quyền/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /nhật ký kiểm toán & tri thức ai/i })).toBeInTheDocument()
  })
})
