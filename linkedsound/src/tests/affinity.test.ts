import { describe, it, expect } from 'vitest'
import { computeUserAffinity } from '../utils/affinity'
import type { UserProfile } from '../types'

const baseProfile: UserProfile = {
  nickname: 'ArtistaBase',
  firstName: 'Luna',
  lastName: 'Sol',
  role: 'Artista',
  location: 'Buenos Aires, Argentina',
  interestGenres: ['Synthwave', 'Techno', 'Ambient'],
}

describe('Calculo de afinidad en Frontend (computeUserAffinity)', () => {
  it('retorna valor de respaldo 85% cuando falta algun perfil', () => {
    const res = computeUserAffinity(null, baseProfile)
    expect(res.score).toBe(85)
    expect(res.percentage).toBe('85%')
    expect(res.commonGenres).toEqual([])
  })

  it('otorga mayor puntaje a roles complementarios (Productor y Artista) con generos en comun', () => {
    const producer: UserProfile = {
      ...baseProfile,
      nickname: 'ProdX',
      role: 'Productor',
      interestGenres: ['synthwave', 'techno', 'ambient'],
    }
    const sameRole: UserProfile = {
      ...baseProfile,
      nickname: 'ArtY',
      role: 'Artista',
      interestGenres: ['synthwave', 'techno', 'ambient'],
    }

    const compAffinity = computeUserAffinity(baseProfile, producer)
    const peerAffinity = computeUserAffinity(baseProfile, sameRole)

    expect(compAffinity.commonGenres.length).toBe(3)
    expect(compAffinity.score).toBeGreaterThan(peerAffinity.score)
    expect(compAffinity.score).toBeLessThanOrEqual(99)
    expect(compAffinity.summary).toContain('Comparten interes')
  })

  it('mantiene el puntaje dentro del rango acotado [55, 99] sin generos coincidentes', () => {
    const different: UserProfile = {
      ...baseProfile,
      role: 'Artista',
      interestGenres: ['Jazz', 'Rock'],
    }
    const res = computeUserAffinity(baseProfile, different)
    expect(res.commonGenres).toEqual([])
    expect(res.score).toBeGreaterThanOrEqual(55)
    expect(res.score).toBeLessThanOrEqual(99)
  })
})
