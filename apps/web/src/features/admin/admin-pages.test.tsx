import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLayout } from './admin-layout'
import { AdminOverviewPage } from './admin-overview-page'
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

  it('renders AdminLayout IT tabs and AdminOverviewPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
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
    expect(screen.getAllByRole('link', { name: /tài khoản & phân quyền/i })[0]).toHaveAttribute('href', '/admin/users')
    expect(screen.getAllByRole('link', { name: /hệ thống & tri thức ai/i })[0]).toHaveAttribute('href', '/admin/system')
    expect(screen.queryByRole('link', { name: /phê duyệt/i })).not.toBeInTheDocument()
  })

  it('renders AdminUsersPage and AdminSystemPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )

    render(
      <MemoryRouter>
        <AdminUsersPage />
        <AdminSystemPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /quản trị tài khoản & phân quyền/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /nhật ký kiểm toán & tri thức ai/i })).toBeInTheDocument()
  })
})
