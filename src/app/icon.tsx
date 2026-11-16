import { ImageResponse } from 'next/og'

// 파비콘이 없어 /favicon.ico와 아이콘 요청이 404를 내던 문제를 막기 위해 코드로 아이콘을 만든다.
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0c0c0c',
          color: '#d4956a',
          fontSize: 22,
          fontWeight: 700,
          borderRadius: 6,
        }}
      >
        H
      </div>
    ),
    { ...size }
  )
}
