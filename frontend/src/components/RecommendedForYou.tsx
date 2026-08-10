'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import api from '@/lib/api'

type Recommendation = {
  id: number
  title: string
  cover_image?: string
  genres: string[]
  reason: string
}

export default function RecommendedForYou({ enabled }: { enabled: boolean }) {
  const { data: items = [], isLoading } = useQuery<Recommendation[]>({
    queryKey: ['recommendations'],
    enabled,
    queryFn: async () => {
      const res = await api.get('/recommendations')
      return res.data.data
    },
  })

  if (!enabled || isLoading) {
    return (
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: 'white' }}>
          Recommended for You
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{ backgroundColor: '#1f2937', borderRadius: '12px', height: '220px', opacity: 0.5 }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (!items.length) return null

  return (
    <div style={{ marginBottom: '40px' }}>
      <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: 'white' }}>
        Recommended for You
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/games/${item.id}`}
            style={{ textDecoration: 'none' }}
          >
            <div
              style={{
                backgroundColor: '#1f2937',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid #374151',
                transition: 'border-color 0.2s',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget
                el.style.borderColor = '#6366f1'
                const overlay = el.querySelector('.reason-overlay') as HTMLElement
                if (overlay) overlay.style.opacity = '1'
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget
                el.style.borderColor = '#374151'
                const overlay = el.querySelector('.reason-overlay') as HTMLElement
                if (overlay) overlay.style.opacity = '0'
              }}
            >
              {/* Cover image */}
              <div style={{ position: 'relative' }}>
                {item.cover_image ? (
                  <img
                    src={item.cover_image}
                    alt={item.title}
                    style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '160px', backgroundColor: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: '#6b7280', fontSize: '13px' }}>No Image</span>
                  </div>
                )}

                {/* Reason overlay — shows on hover */}
                <div
                  className="reason-overlay"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.75)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '10px',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                  }}
                >
                  <span style={{ color: 'white', fontSize: '12px', lineHeight: '1.4' }}>
                    {item.reason}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: '12px' }}>
                <h3 style={{ fontWeight: 'bold', color: 'white', fontSize: '14px', margin: '0 0 4px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.genres.join(', ')}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}