import { describe, it, expect } from 'vitest'
import {
  normalizeMusicalRole,
  formatEventDate,
  isLocalAudioTrack,
  isSoundCloudTrack,
  isUserProfile,
} from '../types'
import { formatUserLocalTime } from '../utils/formatTime'
import { DEFAULT_AVATAR_URL, getProfileAvatarUrl } from '../utils/avatar'

describe('Utilidades y helpers de dominio (types, formatTime, avatar)', () => {
  it('normaliza roles musicales evitando mostrar Usuario u otros textos genericos', () => {
    expect(normalizeMusicalRole('Productor')).toBe('Productor')
    expect(normalizeMusicalRole('Producer')).toBe('Productor')
    expect(normalizeMusicalRole('Artista')).toBe('Artista')
    expect(normalizeMusicalRole('Productor y Artista')).toBe('Productor y Artista')
    expect(normalizeMusicalRole('Ambos')).toBe('Productor y Artista')
    expect(normalizeMusicalRole('Usuario')).toBe('Artista')
    expect(normalizeMusicalRole('')).toBe('Artista')
    expect(normalizeMusicalRole(null)).toBe('Artista')
  })

  it('formatea fechas de eventos YYYY-MM-DD a DD/MM/YYYY', () => {
    expect(formatEventDate('2026-12-25')).toBe('25/12/2026')
    expect(formatEventDate('15/08/2026')).toBe('15/08/2026')
    expect(formatEventDate('')).toBe('')
  })

  it('distingue correctamente pistas locales de audio frente a pistas de SoundCloud', () => {
    const scTrack = {
      id: 'sc-1',
      title: 'Set Live',
      soundcloudLink: 'https://soundcloud.com/artista/set-live',
    }
    const localTrack = {
      id: 'local_1',
      title: 'Demo WAV',
      audioUrl: 'https://res.cloudinary.com/demo/video/upload/demo.mp3',
      format: 'MP3',
    }

    expect(isSoundCloudTrack(scTrack)).toBe(true)
    expect(isLocalAudioTrack(scTrack)).toBe(false)

    expect(isLocalAudioTrack(localTrack)).toBe(true)
    expect(isSoundCloudTrack(localTrack)).toBe(false)
  })

  it('discrimina correctamente entre UserProfile y EventItem con isUserProfile', () => {
    const profileCard = {
      nickname: 'DJ Nova',
      firstName: 'Nova',
      lastName: 'Beat',
      location: 'Madrid',
    }
    const eventCard = {
      nickname: 'Techno Night',
      role: 'DJ Set',
      eventDate: '2026-12-30',
      interestGenres: ['Techno'],
      location: 'Buenos Aires',
    }

    expect(isUserProfile(profileCard)).toBe(true)
    expect(isUserProfile(eventCard)).toBe(false)
  })

  it('formatea timestamps UTC/SQL y devuelve fallback cuando corresponde', () => {
    const formattedIso = formatUserLocalTime('2026-11-27T15:30:00Z')
    expect(formattedIso).toMatch(/\d{2}:\d{2}/)

    const formattedSql = formatUserLocalTime('2026-11-27 15:30:00')
    expect(formattedSql).toMatch(/\d{2}:\d{2}/)

    expect(formatUserLocalTime(null, 'Reciente')).toBe('Reciente')
  })

  it('resuelve avatar por defecto cuando la URL esta vacia o nula', () => {
    expect(getProfileAvatarUrl('')).toBe(DEFAULT_AVATAR_URL)
    expect(getProfileAvatarUrl('   ')).toBe(DEFAULT_AVATAR_URL)
    expect(getProfileAvatarUrl(null)).toBe(DEFAULT_AVATAR_URL)
    expect(getProfileAvatarUrl('https://cdn.test/avatar.png')).toBe('https://cdn.test/avatar.png')
  })
})
