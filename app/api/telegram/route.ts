import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { message, photoUrls } = await request.json()

    const token = process.env.TELEGRAM_BOT_TOKEN
    const chatId = process.env.TELEGRAM_CHAT_ID

    if (!token || !chatId) {
      return NextResponse.json(
        { error: 'Telegram env 설정 없음' },
        { status: 500 }
      )
    }

    if (Array.isArray(photoUrls) && photoUrls.length > 0) {
      const firstPhotoResponse = await fetch(
        `https://api.telegram.org/bot${token}/sendPhoto`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            photo: photoUrls[0],
            caption: message,
          }),
        }
      )

      if (!firstPhotoResponse.ok) {
        const result = await firstPhotoResponse.json()
        return NextResponse.json(
          { error: 'Telegram 대표사진 전송 실패', result },
          { status: 500 }
        )
      }

      for (let i = 1; i < photoUrls.length; i++) {
        const photoResponse = await fetch(
          `https://api.telegram.org/bot${token}/sendPhoto`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              photo: photoUrls[i],
            }),
          }
        )

        if (!photoResponse.ok) {
          const result = await photoResponse.json()
          return NextResponse.json(
            { error: 'Telegram 추가사진 전송 실패', result },
            { status: 500 }
          )
        }
      }

      return NextResponse.json({ success: true })
    }

    const textResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      }
    )

    if (!textResponse.ok) {
      const result = await textResponse.json()
      return NextResponse.json(
        { error: 'Telegram 메시지 전송 실패', result },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Telegram API 오류', detail: String(error) },
      { status: 500 }
    )
  }
}