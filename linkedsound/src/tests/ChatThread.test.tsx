import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ChatThread from '../components/ChatThread'
import type { Conversation, Message } from '../data/mockData'

const baseConversation: Conversation = {
  id: 'conv-1',
  name: 'Alex Vance',
  role: 'Productor y Artista',
  avatar: 'AV',
  accent: 'purple',
  status: 'Online',
  preview: 'Hola!',
  time: '19:00',
  unread: 0,
  blocked: false,
}

const sampleMessages: Message[] = [
  {
    id: 'm-1',
    sender: 'them',
    text: 'Escuche tu demo, suena genial',
    time: '19:00',
    createdAt: '2026-12-07T19:00:00Z',
  },
]

describe('Componente ChatThread', () => {
  it('renderiza mensajes y envia un mensaje de texto limpiando el input', () => {
    const onSendMessage = vi.fn()
    render(
      <ChatThread
        conversation={baseConversation}
        messages={sampleMessages}
        onSendMessage={onSendMessage}
      />
    )

    expect(screen.getByText('Escuche tu demo, suena genial')).toBeInTheDocument()

    const input = screen.getByPlaceholderText(/Mensaje para Alex Vance/i)
    fireEvent.change(input, { target: { value: 'Gracias, armemos un track' } })
    fireEvent.submit(input.closest('form')!)

    expect(onSendMessage).toHaveBeenCalledWith('Gracias, armemos un track', undefined)
    expect((input as HTMLInputElement).value).toBe('')
  })

  it('deshabilita el envio y muestra aviso con boton Desbloquear cuando la conversacion esta bloqueada', () => {
    const onToggleBlock = vi.fn()
    const onSendMessage = vi.fn()

    render(
      <ChatThread
        conversation={{ ...baseConversation, blocked: true }}
        messages={sampleMessages}
        onToggleBlock={onToggleBlock}
        onSendMessage={onSendMessage}
      />
    )

    expect(screen.getByText(/Has bloqueado a este usuario/i)).toBeInTheDocument()
    const input = screen.getByPlaceholderText(/Usuario bloqueado/i)
    expect(input).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: /Desbloquear/i }))
    expect(onToggleBlock).toHaveBeenCalledTimes(1)
  })

  it('rechaza archivos con extension no permitida mostrando mensaje de error en interfaz', () => {
    const { container } = render(
      <ChatThread
        conversation={baseConversation}
        messages={sampleMessages}
        onSendMessage={vi.fn()}
      />
    )

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const invalidFile = new File(['contenido'], 'documento.pdf', { type: 'application/pdf' })
    fireEvent.change(fileInput, { target: { files: [invalidFile] } })

    expect(screen.getByText(/Formato no permitido/i)).toBeInTheDocument()
  })
})
