'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Area = {
  id: string
  code: string
  area_name: string
  manager_name: string
}

type ReportRow = {
  id: string
  created_at: string
  reporter_name: string
  phone: string
  comment: string
  status: string
  areas: Area | null
}

export default function ReportsPage() {
  const [areas, setAreas] = useState<Area[]>([])
  const [rows, setRows] = useState<ReportRow[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [areaId, setAreaId] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    loadAreas()
    loadReports()
  }, [])

  async function loadAreas() {
    const { data } = await supabase.from('areas').select('*').order('code')
    setAreas(data || [])
  }

  async function loadReports() {
    let query = supabase
      .from('comments')
      .select(`
        id,
        created_at,
        reporter_name,
        phone,
        comment,
        status,
        areas (
          id,
          code,
          area_name,
          manager_name
        )
      `)
      .order('created_at', { ascending: false })

    if (from) {
      query = query.gte('created_at', `${from}T00:00:00`)
    }

    if (to) {
      query = query.lte('created_at', `${to}T23:59:59`)
    }

    if (areaId) {
      query = query.eq('area_id', areaId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      alert('리포트 조회 실패')
      console.error(error)
      return
    }

    setRows((data || []) as unknown as ReportRow[])
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-4xl rounded-xl bg-white p-5 shadow">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold">리포트</h1>
          <Link href="/admin" className="text-sm underline">
            관리자 메뉴
          </Link>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-5">
          <input
            type="date"
            className="rounded border p-3"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />

          <input
            type="date"
            className="rounded border p-3"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />

          <select
            className="rounded border p-3"
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
          >
            <option value="">전체 구역</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.code} / {area.area_name}
              </option>
            ))}
          </select>

          <select
            className="rounded border p-3"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">전체 결과</option>
            <option value="issue">issue</option>
            <option value="closed">closed</option>
          </select>

          <button
            onClick={loadReports}
            className="rounded bg-black p-3 font-bold text-white"
          >
            조회
          </button>
        </div>

        <div className="mb-3 font-bold">총 {rows.length}건</div>

        <div className="overflow-x-auto">
          <table className="w-full border text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">등록일</th>
                <th className="border p-2">구역</th>
                <th className="border p-2">담당자</th>
                <th className="border p-2">등록자</th>
                <th className="border p-2">내용</th>
                <th className="border p-2">결과</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="border p-2">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="border p-2">
                    {row.areas?.code} / {row.areas?.area_name}
                  </td>
                  <td className="border p-2">{row.areas?.manager_name}</td>
                  <td className="border p-2">
                    {row.reporter_name}
                    <br />
                    {row.phone}
                  </td>
                  <td className="border p-2">{row.comment}</td>
                  <td className="border p-2">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}