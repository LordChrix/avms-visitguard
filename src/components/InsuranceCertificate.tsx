'use client'

import { useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { formatNaira, formatDate } from '@/types'
import { Button } from '@/components/ui/Button'

interface CertificateData {
  policyNumber: string
  guestName: string
  nationality: string
  passportNumber?: string | null
  nin?: string | null
  hotelName: string
  hotelAddress: string
  roomNumber: string
  checkIn: string | Date
  checkOut: string | Date
  coverageType: string
  premiumAmount: number
  issueDate: string | Date
  expiryDate: string | Date
  insurerName: string
  paid: boolean
}

const coverageLabels: Record<string, string> = {
  comprehensive: 'Comprehensive Coverage',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

export function InsuranceCertificate({ data, onClose }: { data: CertificateData; onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    const content = printRef.current
    if (!content) return

    const printWindow = window.open('', '_blank', 'width=800,height=1000')
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Insurance Certificate - ${data.policyNumber}</title>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'DM Sans', sans-serif; color: #0f1f12; padding: 0; }
          @media print {
            body { padding: 0; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>
          setTimeout(function() { window.print(); window.close(); }, 400);
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  const qrData = JSON.stringify({
    policy: data.policyNumber,
    guest: data.guestName,
    hotel: data.hotelName,
    coverage: data.coverageType,
    valid: formatDate(data.expiryDate),
    status: data.paid ? 'PAID' : 'UNPAID',
  })

  const verifyUrl = `https://avms.ntda.gov.ng/verify/${data.policyNumber}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-lg w-[680px] max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Action buttons */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-bg">
          <span className="text-sm font-bold text-ink">Insurance Certificate</span>
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={handlePrint}>Print Certificate</Button>
            <Button size="sm" variant="ghost" onClick={onClose}>Close</Button>
          </div>
        </div>

        {/* Printable content */}
        <div ref={printRef}>
          <div style={{ padding: '32px', fontFamily: "'DM Sans', sans-serif", color: '#0f1f12', maxWidth: '680px', margin: '0 auto' }}>
            {/* Header with green bar */}
            <div style={{ background: '#004d2a', borderRadius: '6px 6px 0 0', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ color: 'white', fontSize: '18px', fontWeight: '800', letterSpacing: '-0.5px' }}>
                  AVMS VisitGuard
                </div>
                <div style={{ background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)', padding: '3px 10px', borderRadius: '4px', fontSize: '10px', fontWeight: '700', letterSpacing: '1px' }}>
                  NTDA
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '9px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Federal Republic of Nigeria</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px' }}>Nigerian Tourism Development Authority</div>
              </div>
            </div>

            {/* Certificate title bar */}
            <div style={{ background: '#e6f2ec', borderBottom: '2px solid #b3d9c4', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#004d2a', letterSpacing: '-0.3px' }}>VISITOR INSURANCE CERTIFICATE</div>
                <div style={{ fontSize: '11px', color: '#546459', marginTop: '2px' }}>Mandatory Insurance under NTDA Act</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: '#546459' }}>Policy Number</div>
                <div style={{ fontSize: '15px', fontWeight: '800', color: '#006d3c', fontFamily: "'DM Mono', monospace" }}>{data.policyNumber}</div>
              </div>
            </div>

            {/* Status ribbon */}
            <div style={{ padding: '8px 24px', background: data.paid ? '#d4eddf' : '#fdf0cc', borderBottom: '1px solid ' + (data.paid ? '#a8d8bc' : '#e0c46a'), display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: data.paid ? '#1a5c35' : '#7d5e00' }}>
                {data.paid ? '✓ PREMIUM PAID — COVERAGE ACTIVE' : '⚠ PREMIUM UNPAID — PENDING ACTIVATION'}
              </span>
            </div>

            {/* Body */}
            <div style={{ padding: '20px 24px', border: '1px solid #d0dbd2', borderTop: 'none', borderRadius: '0 0 6px 6px' }}>
              {/* Two columns: details and QR */}
              <div style={{ display: 'flex', gap: '20px' }}>
                {/* Left: details */}
                <div style={{ flex: 1 }}>
                  {/* Guest info */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#006d3c', textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid #e6f2ec', paddingBottom: '4px', marginBottom: '10px' }}>
                    Insured Guest
                  </div>
                  <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459', width: '110px', verticalAlign: 'top' }}>Full Name</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{data.guestName}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Nationality</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{data.nationality}</td>
                      </tr>
                      {data.passportNumber && (
                        <tr>
                          <td style={{ padding: '3px 0', color: '#546459' }}>Passport No.</td>
                          <td style={{ padding: '3px 0', fontWeight: '600', fontFamily: "'DM Mono', monospace" }}>{data.passportNumber}</td>
                        </tr>
                      )}
                      {data.nin && (
                        <tr>
                          <td style={{ padding: '3px 0', color: '#546459' }}>NIN</td>
                          <td style={{ padding: '3px 0', fontWeight: '600', fontFamily: "'DM Mono', monospace" }}>{data.nin}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {/* Hotel info */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#006d3c', textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid #e6f2ec', paddingBottom: '4px', marginTop: '16px', marginBottom: '10px' }}>
                    Accommodation
                  </div>
                  <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459', width: '110px' }}>Hotel</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{data.hotelName}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Address</td>
                        <td style={{ padding: '3px 0' }}>{data.hotelAddress}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Room</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{data.roomNumber}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Check-In</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{formatDate(data.checkIn)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Check-Out</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{formatDate(data.checkOut)}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Coverage info */}
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#006d3c', textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid #e6f2ec', paddingBottom: '4px', marginTop: '16px', marginBottom: '10px' }}>
                    Coverage Details
                  </div>
                  <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459', width: '110px' }}>Type</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{coverageLabels[data.coverageType] || data.coverageType}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Premium</td>
                        <td style={{ padding: '3px 0', fontWeight: '700', fontSize: '13px' }}>{formatNaira(data.premiumAmount)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Insurer</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{data.insurerName}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Valid From</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{formatDate(data.issueDate)}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 0', color: '#546459' }}>Valid Until</td>
                        <td style={{ padding: '3px 0', fontWeight: '600' }}>{formatDate(data.expiryDate)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Right: QR Code */}
                <div style={{ width: '160px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: '8px' }}>
                  <div style={{ border: '1px solid #d0dbd2', borderRadius: '6px', padding: '10px', background: '#fff' }}>
                    <QRCodeSVG
                      value={verifyUrl}
                      size={130}
                      level="M"
                      bgColor="#ffffff"
                      fgColor="#004d2a"
                      style={{ display: 'block' }}
                    />
                  </div>
                  <div style={{ fontSize: '9px', color: '#546459', textAlign: 'center', marginTop: '6px', lineHeight: '1.4' }}>
                    Scan to verify<br />
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '8px', color: '#8fa694' }}>{data.policyNumber}</span>
                  </div>
                </div>
              </div>

              {/* Footer notice */}
              <div style={{ marginTop: '20px', padding: '10px 14px', background: '#f0f4f1', borderRadius: '4px', border: '1px solid #d0dbd2' }}>
                <div style={{ fontSize: '10px', color: '#546459', lineHeight: '1.6' }}>
                  This certificate is issued under the authority of the Nigerian Tourism Development Authority (NTDA) in compliance with the mandatory visitor insurance requirement. This document serves as proof of insurance coverage for the named guest during their stay at the specified accommodation. For verification, scan the QR code or visit <span style={{ fontFamily: "'DM Mono', monospace", color: '#006d3c' }}>avms.ntda.gov.ng/verify</span>.
                </div>
              </div>

              {/* Stamp area */}
              <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div style={{ fontSize: '9px', color: '#8fa694' }}>
                  Issued: {formatDate(data.issueDate)} &middot; AVMS v2.6 &middot; FR008
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '9px', color: '#546459', borderTop: '1px solid #d0dbd2', paddingTop: '4px', width: '140px' }}>
                    Authorized Digital Signature
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
