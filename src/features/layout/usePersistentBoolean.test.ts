import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePersistentBoolean } from './usePersistentBoolean'

const KEY = 'aula-test-panel'

describe('usePersistentBoolean', () => {
  it('usa el valor por defecto cuando no hay preferencia guardada', () => {
    const { result } = renderHook(() => usePersistentBoolean(KEY, true))

    expect(result.current[0]).toBe(true)
  })

  it('lee una preferencia guardada', () => {
    localStorage.setItem(KEY, 'false')

    const { result } = renderHook(() => usePersistentBoolean(KEY, true))

    expect(result.current[0]).toBe(false)
  })

  it('ignora valores no válidos', () => {
    localStorage.setItem(KEY, 'quizá')

    const { result } = renderHook(() => usePersistentBoolean(KEY, true))

    expect(result.current[0]).toBe(true)
  })

  it('guarda los cambios en localStorage', () => {
    const { result } = renderHook(() => usePersistentBoolean(KEY, true))

    act(() => result.current[1](false))

    expect(result.current[0]).toBe(false)
    expect(localStorage.getItem(KEY)).toBe('false')
  })
})
