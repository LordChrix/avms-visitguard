'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, FormRow } from '@/components/ui/FormElements'
import { Alert } from '@/components/ui/Alert'
import { formatDate } from '@/types'
import { searchGuests, getHotelsList } from '../actions'

type SearchResult = NonNullable<Awaited<ReturnType<typeof searchGuests>>['results']>[number]
type Hotel = Awaited<ReturnType<typeof getHotelsList>>[number]

export default function GuestSearchPage() {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    getHotelsList().then(setHotels)
  }, [])

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSearching(true)
    setErrorMsg(null)

    const fd = new FormData(e.currentTarget)
    const params = {
      firstName: (fd.get('firstName') as string) || undefined,
      lastName: (fd.get('lastName') as string) || undefined,
      passportNumber: (fd.get('passportNumber') as string) || undefined,
      nin: (fd.get('nin') as string) || undefined,
      nationality: (fd.get('nationality') as string) || undefined,
      hotelId: fd.get('hotelId') ? parseInt(fd.get('hotelId') as string) : undefined,
    }

    const result = await searchGuests(params)
    setSearching(false)
    setSearched(true)

    if (result.error) {
      setErrorMsg(result.error)
      setResults(null)
    } else {
      setResults(result.results)
    }
  }

  const flaggedCount = results?.filter((r) => r.isFlagged).length ?? 0

  return (
    <div className="space-y-5">
      <PageHeader
        title="Guest Triangulation Search"
        description="Cross-hotel guest search"
        breadcrumb={['Law Enforcement', 'Search']}
      />

      {/* Search Form */}
      <Card title="Search Parameters">
        <form onSubmit={handleSearch} className="space-y-3.5">
          <FormRow cols={3}>
            <FormGroup label="First Name">
              <Input name="firstName" placeholder="Guest first name" />
            </FormGroup>
            <FormGroup label="Last Name">
              <Input name="lastName" placeholder="Guest last name" />
            </FormGroup>
            <FormGroup label="Passport Number">
              <Input name="passportNumber" placeholder="Passport or travel doc" />
            </FormGroup>
          </FormRow>
          <FormRow cols={3}>
            <FormGroup label="NIN">
              <Input name="nin" placeholder="National ID number" />
            </FormGroup>
            <FormGroup label="Nationality">
              <Input name="nationality" placeholder="e.g. Nigerian, British" />
            </FormGroup>
            <FormGroup label="Hotel">
              <Select name="hotelId">
                <option value="">All Hotels</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </Select>
            </FormGroup>
          </FormRow>
          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" variant="danger" size="md" disabled={searching}>
              {searching ? 'Searching...' : 'Execute Search'}
            </Button>
            <span className="text-[11px] text-light">Enter at least one search parameter</span>
          </div>
        </form>
      </Card>

      {/* Error */}
      {errorMsg && (
        <Alert variant="red">{errorMsg}</Alert>
      )}

      {/* Results */}
      {searched && results !== null && (
        <div className="bg-surface border border-border rounded-[10px] overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-[18px] py-3.5 bg-bg border-b border-border">
            <h3 className="text-sm font-bold">
              Search Results ({results.length} record{results.length !== 1 ? 's' : ''})
            </h3>
            {flaggedCount > 0 && (
              <Badge variant="red">{flaggedCount} POI Match{flaggedCount !== 1 ? 'es' : ''}</Badge>
            )}
          </div>

          {results.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="text-3xl mb-2 opacity-40">&#128269;</div>
              <div className="text-muted text-[13px] font-medium">No matches found</div>
              <div className="text-light text-[12px] mt-1">Adjust search parameters and try again</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Guest Name</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Nationality</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Passport</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Hotel</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Room</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Check-In</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Check-Out</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Insurance</th>
                    <th className="bg-bg2 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-muted text-left border-b border-border">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr
                      key={r.id}
                      className={`hover:bg-primary-lighter transition-colors ${r.isFlagged ? 'bg-[#f8dbd8]/30' : ''}`}
                    >
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px] font-semibold">
                        {r.firstName} {r.lastName}
                      </td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.nationality}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.passportNumber || '—'}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.hotelName}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{r.roomNumber}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{formatDate(r.checkIn)}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">{formatDate(r.checkOut)}</td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">
                        <StatusBadge status={r.insuranceStatus} />
                      </td>
                      <td className="px-3.5 py-[11px] border-b border-bg2 text-[13px]">
                        {r.isFlagged ? <Badge variant="red">POI MATCH</Badge> : <span className="text-light">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
