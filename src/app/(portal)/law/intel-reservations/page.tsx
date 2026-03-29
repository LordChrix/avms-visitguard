'use client'

import { useEffect, useState, useMemo } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/FormElements'
import { formatDate } from '@/types'
import { getIntelReservations, getHotelsList } from '../actions'

type Reservation = Awaited<ReturnType<typeof getIntelReservations>>[number]
type Hotel = Awaited<ReturnType<typeof getHotelsList>>[number]

export default function IntelReservationsPage() {
  const [data, setData] = useState<Reservation[]>([])
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterHotel, setFilterHotel] = useState('')
  const [filterNationality, setFilterNationality] = useState('')

  useEffect(() => {
    Promise.all([getIntelReservations(), getHotelsList()])
      .then(([res, htls]) => {
        setData(res)
        setHotels(htls)
      })
      .finally(() => setLoading(false))
  }, [])

  const nationalities = useMemo(() => {
    const set = new Set(data.map((r) => r.nationality))
    return Array.from(set).sort()
  }, [data])

  const filtered = useMemo(() => {
    return data.filter((r) => {
      if (filterHotel && r.hotelId !== parseInt(filterHotel)) return false
      if (filterNationality && r.nationality !== filterNationality) return false
      if (search) {
        const q = search.toLowerCase()
        const matchesSearch =
          `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
          (r.passportNumber && r.passportNumber.toLowerCase().includes(q)) ||
          (r.nin && r.nin.toLowerCase().includes(q))
        if (!matchesSearch) return false
      }
      return true
    })
  }, [data, filterHotel, filterNationality, search])

  const flaggedCount = filtered.filter((r) => r.isFlagged).length

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading intelligence data...</div>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hotel Reservations"
        description="Intelligence-grade reservation data"
        breadcrumb={['Law Enforcement', 'Reservations']}
        actions={flaggedCount > 0 ? <Badge variant="red">{flaggedCount} Flagged Guest{flaggedCount !== 1 ? 's' : ''}</Badge> : undefined}
      />

      {/* Filters */}
      <div className="bg-surface border border-border rounded-[10px] overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-[18px] py-3.5 bg-bg border-b border-border">
          <h3 className="text-sm font-bold">
            Reservations ({filtered.length} of {data.length})
          </h3>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search name / passport / NIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 px-3 border border-border rounded-md text-[13px] outline-none w-[220px] bg-surface focus:border-primary"
            />
            <Select
              className="!w-[180px] !h-8 !text-[12px]"
              value={filterHotel}
              onChange={(e) => setFilterHotel(e.target.value)}
            >
              <option value="">All Hotels</option>
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </Select>
            <Select
              className="!w-[160px] !h-8 !text-[12px]"
              value={filterNationality}
              onChange={(e) => setFilterNationality(e.target.value)}
            >
              <option value="">All Nationalities</option>
              {nationalities.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </Select>
            {(search || filterHotel || filterNationality) && (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => { setSearch(''); setFilterHotel(''); setFilterNationality('') }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Guest</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Nationality</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Passport</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Hotel</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Room</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Check-In</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Check-Out</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Status</th>
                <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Flag</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3.5 py-8 text-center text-muted text-[13px]">
                    No records found
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={r.id}
                    className={`hover:bg-primary-lighter transition-colors ${r.isFlagged ? 'bg-[#f8dbd8]/25 border-l-[3px] border-l-[#8a2115]' : ''}`}
                  >
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px] font-semibold">
                      {r.firstName} {r.lastName}
                    </td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.nationality}</td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px] font-mono text-[12px]">
                      {r.passportNumber || '—'}
                    </td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.hotelName}</td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.roomNumber}</td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{formatDate(r.checkIn)}</td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{formatDate(r.checkOut)}</td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">
                      <StatusBadge status={r.insuranceStatus} />
                    </td>
                    <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">
                      {r.isFlagged ? <Badge variant="red">FLAGGED</Badge> : <span className="text-light">—</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
