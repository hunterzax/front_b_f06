import {hasAnyOpenOrOverlap} from '@/utils/hasAnyOpenOrOverlap'

const openPrevious = {start_date: '2020-01-01', end_date: null}
const closedOverlap = {start_date: '2020-01-01', end_date: '2027-01-01'}

describe('hasAnyOpenOrOverlap', () => {
  it('does not block an open row whose start is on or before the new start', () => {
    expect(hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [openPrevious])).toBe(false)
    expect(
      hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [{start_date: '2026-06-01', end_date: null}])
    ).toBe(false)
  })

  it('does not treat the same day as an overlap', () => {
    expect(
      hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [{start_date: '2020-01-01', end_date: '2026-06-01'}])
    ).toBe(false)
  })

  it('blocks a closed range that still covers the new start', () => {
    expect(hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [closedOverlap])).toBe(true)
  })

  it('blocks an open row that starts after the new start', () => {
    expect(
      hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [{start_date: '2027-01-01', end_date: null}])
    ).toBe(true)
  })

  it('blocks when an open previous row is mixed with a real overlap', () => {
    expect(hasAnyOpenOrOverlap({start_date: '2026-06-01', end_date: null}, [openPrevious, closedOverlap])).toBe(true)
  })
})
