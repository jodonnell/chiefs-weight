import { fireEvent, render, screen } from '@testing-library/react'
import App from '../../src/App'

describe('Chief weight predictor', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-12T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('defaults to tomorrow', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /pick a day/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-06-13')
    expect(screen.getByText('Predicted weight')).toBeInTheDocument()
    expect(screen.getByText('144.7 lb')).toBeInTheDocument()
  })

  it('updates the displayed weight when a recorded day is selected', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-06-07' } })

    expect(screen.getByText('Recorded weight')).toBeInTheDocument()
    expect(screen.getByText('147.0 lb')).toBeInTheDocument()
  })

  it('shows a predicted weight for future days', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-07-01' } })

    expect(screen.getByText('Predicted weight')).toBeInTheDocument()
    expect(screen.getByText('147.0 lb')).toBeInTheDocument()
  })
})
