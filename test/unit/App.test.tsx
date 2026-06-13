import { fireEvent, render, screen } from '@testing-library/react'
import App from '../../src/App'

describe('Chief weight predictor', () => {
  it('shows the latest recorded weight by default', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /pick a day/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-06-11')
    expect(screen.getByText('Recorded weight')).toBeInTheDocument()
    expect(screen.getByText('144.5 lb')).toBeInTheDocument()
  })

  it('updates the displayed weight when a recorded day is selected', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-06-07' } })

    expect(screen.getByText('Recorded weight')).toBeInTheDocument()
    expect(screen.getByText('147.0 lb')).toBeInTheDocument()
  })

  it('labels unrecorded days as predictions', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-06-12' } })

    expect(screen.getByText('Predicted weight')).toBeInTheDocument()
  })
})
