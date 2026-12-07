import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TopBar from '../components/TopBar'
import type { NotificationItem, Profile } from '../types'

const sampleProfile: Profile = {
  nickname: 'LunaSol',
  firstName: 'Luna',
  lastName: 'Sol',
  role: 'Artista',
  location: 'Buenos Aires',
}

const sampleNotifications: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Nuevo Match con Alex Vance',
    message: 'Alex Vance y tu han conectado.',
    timestamp: 'Hace 2 min',
    read: false,
    type: 'match',
    linkPage: 'Messages',
  },
  {
    id: 'n-2',
    title: 'Evento Aprobado',
    message: 'Tu evento "Noche Synth" ya esta activo.',
    timestamp: 'Hace 1 hora',
    read: true,
    type: 'system',
    linkPage: 'Explorer',
  },
]

describe('Componente TopBar (Notificaciones y Navegacion)', () => {
  it('muestra contadores de notificaciones no leidas y mensajes no leidos', () => {
    render(
      <TopBar
        activePage="Discovery"
        profile={sampleProfile}
        notifications={sampleNotifications}
        unreadMessagesCount={3}
      />
    )

    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('abre el dropdown de notificaciones y dispara navegacion contextual al hacer clic', () => {
    const onNotificationClick = vi.fn()
    const onMarkAll = vi.fn()

    render(
      <TopBar
        activePage="Discovery"
        profile={sampleProfile}
        notifications={sampleNotifications}
        onNotificationClick={onNotificationClick}
        onMarkAllNotificationsAsRead={onMarkAll}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Abrir centro de notificaciones/i }))

    expect(screen.getByText('Nuevo Match con Alex Vance')).toBeInTheDocument()
    expect(screen.getByText('Evento Aprobado')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Marcar leídas/i }))
    expect(onMarkAll).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('Evento Aprobado'))
    expect(onNotificationClick).toHaveBeenCalledWith(sampleNotifications[1])
  })
})
