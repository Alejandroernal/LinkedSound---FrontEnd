import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ChangePasswordModal from '../components/ChangePasswordModal'
import { api } from '../services/api'

vi.mock('../services/api', () => ({
  api: {
    auth: {
      changePassword: vi.fn(),
    },
  },
}))

describe('Componente ChangePasswordModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('no renderiza nada cuando isOpen es false', () => {
    const { container } = render(<ChangePasswordModal isOpen={false} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('muestra errores de validacion ante campos faltantes, clave debil o confirmacion distinta', async () => {
    render(<ChangePasswordModal isOpen={true} onClose={vi.fn()} />)

    const submitBtn = screen.getByRole('button', { name: /Actualizar Contraseña/i })

    // 1. Sin contrasena actual
    fireEvent.click(submitBtn)
    expect(screen.getByText(/ingresa tu contraseña actual/i)).toBeInTheDocument()

    // 2. Clave nueva debil
    fireEvent.change(screen.getByLabelText(/Contraseña actual/i, { selector: 'input' }), { target: { value: 'Actual123' } })
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/i, { selector: 'input' }), { target: { value: 'debil' } })
    fireEvent.click(submitBtn)
    expect(screen.getByText(/al menos 8 caracteres/i)).toBeInTheDocument()

    // 3. Clave nueva igual a la actual
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/i, { selector: 'input' }), { target: { value: 'Actual123' } })
    fireEvent.change(screen.getByLabelText(/Confirmar nueva contraseña/i, { selector: 'input' }), { target: { value: 'Actual123' } })
    fireEvent.click(submitBtn)
    expect(screen.getByText(/debe ser diferente a tu contraseña actual/i)).toBeInTheDocument()

    // 4. Confirmacion distinta
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/i, { selector: 'input' }), { target: { value: 'NuevaClave123' } })
    fireEvent.change(screen.getByLabelText(/Confirmar nueva contraseña/i, { selector: 'input' }), { target: { value: 'OtraClave123' } })
    fireEvent.click(submitBtn)
    expect(screen.getByText(/no coinciden/i)).toBeInTheDocument()
    expect(api.auth.changePassword).not.toHaveBeenCalled()
  })

  it('envia el cambio al backend y muestra pantalla de exito cuando los datos son validos', async () => {
    vi.mocked(api.auth.changePassword).mockResolvedValueOnce({
      success: true,
      message: 'Contrasena actualizada exitosamente.',
    })

    render(<ChangePasswordModal isOpen={true} onClose={vi.fn()} />)

    fireEvent.change(screen.getByLabelText(/Contraseña actual/i, { selector: 'input' }), { target: { value: 'Actual123' } })
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/i, { selector: 'input' }), { target: { value: 'NuevaSegura456' } })
    fireEvent.change(screen.getByLabelText(/Confirmar nueva contraseña/i, { selector: 'input' }), { target: { value: 'NuevaSegura456' } })
    fireEvent.click(screen.getByRole('button', { name: /Actualizar Contraseña/i }))

    await waitFor(() => {
      expect(api.auth.changePassword).toHaveBeenCalledWith({
        currentPassword: 'Actual123',
        newPassword: 'NuevaSegura456',
        confirmPassword: 'NuevaSegura456',
      })
      expect(screen.getByText(/Contraseña Actualizada/i)).toBeInTheDocument()
    })
  })

  it('invoca onClose al presionar la tecla Escape', () => {
    const onClose = vi.fn()
    render(<ChangePasswordModal isOpen={true} onClose={onClose} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
