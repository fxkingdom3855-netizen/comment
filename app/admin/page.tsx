'use client'

import Link from 'next/link'

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-md rounded-xl bg-white p-5 shadow">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold">관리자 메뉴</h1>
          <Link href="/" className="text-sm underline">
            민원 등록
          </Link>
        </div>

        <div className="space-y-3">
          <Link
            href="/admin/comments"
            className="block rounded bg-black p-4 text-center font-bold text-white"
          >
            민원 관리
          </Link>

          <Link
            href="/admin/areas"
            className="block rounded bg-black p-4 text-center font-bold text-white"
          >
            구역 관리
          </Link>

          <Link
            href="/admin/reports"
            className="block rounded bg-black p-4 text-center font-bold text-white"
          >
            리포트
          </Link>
          <Link
            href="/"
            className="block rounded bg-gray-300 p-4 text-center font-bold"
            >
            민원 추가등록
            </Link>
        </div>
      </div>
    </main>
  )
}