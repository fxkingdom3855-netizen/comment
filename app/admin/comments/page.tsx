'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type CommentRow = {
  id: string
  created_at: string
  reporter_name: string
  phone: string
  comment: string
  status: string
  closed_at: string | null
  areas: {
    code: string
    area_name: string
    manager_name: string
  } | null
  comment_photos: {
    image_url: string
  }[]
}

export default function AdminCommentsPage() {
  const [rows, setRows] = useState<CommentRow[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadComments()
  }, [])

  async function loadComments() {
    setLoading(true)

    const { data, error } = await supabase
      .from('comments')
      .select(`
        id,
        created_at,
        reporter_name,
        phone,
        comment,
        status,
        closed_at,
        areas (
          code,
          area_name,
          manager_name
        ),
        comment_photos (
          image_url
        )
      `)
      .order('created_at', { ascending: false })

    setLoading(false)

    if (error) {
      alert('민원 조회 실패')
      console.error(error)
      return
    }

    setRows((data || []) as unknown as CommentRow[])
  }

  async function closeComment(id: string) {
    if (!confirm('처리완료로 변경할까요?')) return

    const { error } = await supabase
      .from('comments')
      .update({
        status: 'closed',
        closed_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      alert('상태 변경 실패')
      console.error(error)
      return
    }

    loadComments()
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-5 shadow">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold">민원 관리</h1>
          <Link href="/admin" className="text-sm underline">
            관리자 메뉴
          </Link>
        </div>

        {loading && <p>조회 중...</p>}

        <div className="space-y-4">
          {rows.map((row) => (
            <div key={row.id} className="rounded border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold">
                  {row.areas?.code} / {row.areas?.area_name}
                </span>

                <span
                  className={
                    row.status === 'closed'
                      ? 'rounded bg-green-100 px-2 py-1 text-sm text-green-700'
                      : 'rounded bg-red-100 px-2 py-1 text-sm text-red-700'
                  }
                >
                  {row.status}
                </span>
              </div>

              <p className="text-sm text-gray-600">
                담당자: {row.areas?.manager_name}
              </p>

              <p className="text-sm text-gray-600">
                등록자: {row.reporter_name} / {row.phone}
              </p>

              <p className="text-sm text-gray-600">
                등록일: {new Date(row.created_at).toLocaleString()}
              </p>

              {row.closed_at && (
                <p className="text-sm text-gray-600">
                  완료일: {new Date(row.closed_at).toLocaleString()}
                </p>
              )}

              <p className="my-3 whitespace-pre-wrap">{row.comment}</p>

              {row.comment_photos?.[0]?.image_url && (
                <img
                  src={row.comment_photos[0].image_url}
                  alt="민원 사진"
                  className="mb-3 h-40 w-40 rounded object-cover"
                />
              )}

              {row.status !== 'closed' && (
                <button
                  onClick={() => closeComment(row.id)}
                  className="w-full rounded bg-black p-3 font-bold text-white"
                >
                  처리완료
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}