import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ExplorePage from '../pages/ExplorePage'
import { api } from '../services/api'
import type { Profile } from '../types'

vi.mock('../services/api', () => ({
  api: {
    auth: {
      getUsers: vi.fn(),
    },
    events: {
      getAll: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    genres: {
      getAll: vi.fn().mockResolvedValue({ success: true, genres: ['Techno', 'Synthwave'] }),
    },
  },
}))

const currentUser: Profile = {
  id: 'me-1',
  nickname: 'MiPerfil',
  firstName: 'David',
  lastName: 'Bernal',
  role: 'Artista',
  location: 'Buenos Aires',
  interestGenres: ['Synthwave', 'Techno', 'Ambient'],
}

describe('Pagina ExplorePage (Roles, Eventos vigentes y Ordenamiento contextual)', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(api.auth.getUsers).mockResolvedValue({
      success: true,
      users: [
        {
          id: 'u-1',
          nickname: 'AlexVance',
          firstName: 'Alex',
          lastName: 'Vance',
          role: 'Productor y Artista',
          accountRole: 'Usuario',
          location: 'Berlin',
          interestGenres: ['Techno'],
          soundcloudUrl: 'https://soundcloud.com/alexvance',
          tracks: [{ id: 't-1', title: 'Track 1', soundcloudLink: 'https://soundcloud.com/alexvance/t1' }],
        },
        {
          id: 'u-2',
          nickname: 'LegacyProfile',
          firstName: 'Legacy',
          lastName: 'User',
          role: 'Usuario',
          accountRole: 'Usuario',
          location: 'Madrid',
          interestGenres: ['Synthwave'],
          soundcloudUrl: 'https://soundcloud.com/legacy',
          tracks: [{ id: 't-2', title: 'Track 2', soundcloudLink: 'https://soundcloud.com/legacy/t2' }],
        },
        {
          id: 'u-admin',
          nickname: 'AdminCuenta',
          firstName: 'Admin',
          lastName: 'System',
          role: 'Artista',
          accountRole: 'Administrador',
          location: 'HQ',
        },
      ],
    })

    vi.mocked(api.events.getAll).mockResolvedValue({
      success: true,
      events: [
        {
          id: 'ev-future',
          title: 'Show Futuro Vigente',
          nickname: 'Show Futuro Vigente',
          role: 'Concierto',
          status: 'Active',
          eventDate: '2029-05-10',
          eventTime: '22:00',
          venue: 'Niceto Club',
          location: 'Buenos Aires',
          interestGenres: ['Synthwave'],
        },
        {
          id: 'ev-past',
          title: 'Show Pasado Oculto',
          nickname: 'Show Pasado Oculto',
          role: 'Concierto',
          status: 'Active',
          eventDate: '2020-01-10',
          eventTime: '20:00',
          venue: 'Club Viejo',
          location: 'Buenos Aires',
          interestGenres: ['Rock'],
        },
        {
          id: 'ev-review',
          title: 'Show En Revision',
          nickname: 'Show En Revision',
          role: 'DJ Set',
          status: 'Under Review',
          eventDate: '2029-06-15',
          eventTime: '23:00',
          venue: 'Pendiente',
          location: 'Buenos Aires',
          interestGenres: ['Techno'],
        },
      ],
    })
  })

  it('oculta eventos pasados, eventos En revision y cuentas admin, y normaliza etiquetas de rol', async () => {
    render(
      <MemoryRouter>
        <ExplorePage activePage="Explorer" profile={currentUser} />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('AlexVance')).toBeInTheDocument()
      expect(screen.getByText('LegacyProfile')).toBeInTheDocument()
      expect(screen.getByText('Show Futuro Vigente')).toBeInTheDocument()
    })

    expect(screen.queryByText('Show Pasado Oculto')).not.toBeInTheDocument()
    expect(screen.queryByText('Show En Revision')).not.toBeInTheDocument()
    expect(screen.queryByText('AdminCuenta')).not.toBeInTheDocument()

    // Ninguna tarjeta debe mostrar el tag "USUARIO"
    expect(screen.queryByText('USUARIO')).not.toBeInTheDocument()
    expect(screen.getByText('PRODUCTOR Y ARTISTA')).toBeInTheDocument()
    expect(screen.getByText('ARTISTA')).toBeInTheDocument()
  })

  it('ajusta dinamicamente las opciones de ordenamiento al cambiar entre Perfiles y Eventos', async () => {
    render(
      <MemoryRouter>
        <ExplorePage activePage="Explorer" profile={currentUser} />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('AlexVance')).toBeInTheDocument()
    })

    // En "Todos" no debe existir "Rol / Tipo" ni orden por fecha
    expect(screen.queryByRole('option', { name: /Rol \/ Tipo/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Fecha: Más próximos primero/i })).not.toBeInTheDocument()

    // Cambiar a "Solo Perfiles" -> aparece "Rol / Tipo"
    fireEvent.click(screen.getByTitle('Solo Perfiles'))
    expect(screen.getByRole('option', { name: /Rol \/ Tipo/i })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Fecha: Más próximos primero/i })).not.toBeInTheDocument()

    // Cambiar a "Solo Eventos" -> aparecen opciones de orden por fecha
    fireEvent.click(screen.getByTitle('Solo Eventos'))
    expect(screen.getByRole('option', { name: /Fecha: Más próximos primero/i })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Rol \/ Tipo/i })).not.toBeInTheDocument()
  })
})
