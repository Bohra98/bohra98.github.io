import { fireEvent, render, screen, within } from '@testing-library/react'
import App from '../App'
import { nav } from '../data/site'

describe('App', () => {
  it('renders one h1 that states the specialty', () => {
    render(<App />)
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent(/frontend platforms at scale/i)
    expect(h1s[0]).toHaveTextContent(/ai products in production/i)
  })

  it('has a target section for every nav link', () => {
    const { container } = render(<App />)
    for (const item of nav) {
      expect(container.querySelector(`#${item.id}`)).not.toBeNull()
    }
  })

  it('shows both flagship projects with live links', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 3, name: 'ChapterTutor' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Phutri' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /visit chaptertutor\.com/i })).toHaveAttribute(
      'href',
      'https://chaptertutor.com',
    )
    expect(screen.getByRole('link', { name: /visit phutri\.com/i })).toHaveAttribute(
      'href',
      'https://phutri.com',
    )
  })

  it('links each live product from the hero to its case study', () => {
    render(<App />)
    const hero = screen.getByRole('region', { name: /frontend platforms/i })
    expect(within(hero).getByRole('link', { name: /chaptertutor/i })).toHaveAttribute('href', '#chaptertutor')
    expect(within(hero).getByRole('link', { name: /phutri/i })).toHaveAttribute('href', '#phutri')
  })

  it('lets keyboard users pick an expertise discipline', async () => {
    render(<App />)
    const tabs = within(screen.getByRole('tablist', { name: /disciplines/i })).getAllByRole('tab')
    expect(tabs).toHaveLength(6)
    tabs[0].focus()
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' })
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/backend/i)
  })

  it('gives the hero technologies a keyboard path with every note in text', () => {
    render(<App />)
    const group = screen.getByRole('group', { name: /technologies i work with/i })
    const buttons = within(group).getAllByRole('button')
    expect(buttons).toHaveLength(20)
    // One tab stop; arrow keys move between technologies.
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1)
    buttons[0].focus()
    fireEvent.keyDown(buttons[0], { key: 'ArrowRight' })
    expect(buttons[1]).toHaveFocus()
    expect(buttons[1]).toHaveAccessibleName(/typescript, frontend engineering\. coforge and tridhya/i)
  })

  it('keeps architecture drawings out of the hero', () => {
    render(<App />)
    expect(screen.queryByRole('tablist', { name: /what i build/i })).not.toBeInTheDocument()
  })

  it('gives screen readers final metric values, never a counting number', () => {
    render(<App />)
    for (const value of ['40%', '~22%', '10,000+']) {
      const final = screen.getAllByText(value)[0]
      expect(final).toHaveClass('sr-only')
      // The animated copy is hidden from assistive tech.
      expect(final.nextElementSibling).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('leaves content visible when motion does not run', () => {
    // jsdom reports no motion preference match, so the engine creates nothing.
    const { container } = render(<App />)
    for (const el of container.querySelectorAll<HTMLElement>('[data-reveal],[data-mask-line],[data-row-text]')) {
      expect(el.style.opacity).toBe('')
      expect(el.style.transform).toBe('')
    }
  })

  it('every image has alt text (or is a hidden duplicate) and explicit dimensions', () => {
    const { container } = render(<App />)
    for (const img of container.querySelectorAll('img')) {
      // Stacked gallery layers repeat a described screen; they are hidden from assistive tech.
      if (img.getAttribute('aria-hidden') === 'true') expect(img.getAttribute('alt')).toBe('')
      else expect(img.getAttribute('alt')?.length).toBeGreaterThan(10)
      expect(img).toHaveAttribute('width')
      expect(img).toHaveAttribute('height')
    }
  })
})
