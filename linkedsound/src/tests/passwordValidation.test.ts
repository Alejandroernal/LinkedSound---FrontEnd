import { describe, it, expect } from 'vitest'
import { getPasswordRequirements, validatePasswordStrength } from '../utils/passwordValidation'

describe('Validacion de contrasenas (passwordValidation)', () => {
  it('evalua todos los requisitos individuales de complejidad correctamente', () => {
    const weak = getPasswordRequirements('abc')
    expect(weak.hasMinLen).toBe(false)
    expect(weak.hasUpper).toBe(false)
    expect(weak.hasLower).toBe(true)
    expect(weak.hasNumber).toBe(false)
    expect(weak.isValid).toBe(false)

    const strong = getPasswordRequirements('LinkedSound2026')
    expect(strong.hasMinLen).toBe(true)
    expect(strong.hasUpper).toBe(true)
    expect(strong.hasLower).toBe(true)
    expect(strong.hasNumber).toBe(true)
    expect(strong.isValid).toBe(true)
  })

  it('retorna mensajes de error especificos cuando falta algun requisito', () => {
    expect(validatePasswordStrength('')).toContain('ingresa la nueva')
    expect(validatePasswordStrength('Ab1')).toContain('8 caracteres')
    expect(validatePasswordStrength('minuscula123')).toContain('mayúscula')
    expect(validatePasswordStrength('MAYUSCULA123')).toContain('minúscula')
    expect(validatePasswordStrength('SinNumerosAbc')).toContain('número')
  })

  it('retorna null para una contrasena valida que cumple todas las reglas', () => {
    expect(validatePasswordStrength('Segura123')).toBeNull()
  })
})
