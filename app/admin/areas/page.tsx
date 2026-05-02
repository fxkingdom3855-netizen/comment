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

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<Area[]>([])
  const [code, setCode] = useState('')
  const [areaName, setAreaName] = useState('')
  const [managerName, setManagerName] = useState('')

  useEffect(() => {
    loadAreas()
  }, [])

  async function loadAreas() {
    const { data, error } = await supabase
      .from('areas')
      .select('*')
      .order('code')

    if (error) {
      alert('구역 조회 실패')
      console.error(error)
      return
    }

    setAreas(data || [])
  }

  async function addArea() {
    if (!code || !areaName || !managerName) {
      alert('모든 항목을 입력하세요.')
      return
    }

    const { error } = await supabase.from('areas').insert({
      code,
      area_name: areaName,
      manager_name: managerName,
    })

    if (error) {
      alert('구역 등록 실패')
      console.error(error)
      return
    }

    setCode('')
    setAreaName('')
    setManagerName('')
    loadAreas()
  }

  async function deleteArea(id: string) {
    if (!confirm('삭제할까요?')) return

    const { error } = await supabase.from('areas').delete().eq('id', id)

    if (error) {
      alert('삭제 실패. 민원에 연결된 구역은 삭제할 수 없습니다.')
      console.error(error)
      return
    }

    loadAreas()
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-md rounded-xl bg-white p-5 shadow">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold">구역 관리</h1>
          <Link href="/admin" className="text-sm underline">
            관리자 메뉴
          </Link>
        </div>

        <input
          className="mb-3 w-full rounded border p-3"
          placeholder="코드명 예: A-04"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <input
          className="mb-3 w-full rounded border p-3"
          placeholder="구역명"
          value={areaName}
          onChange={(e) => setAreaName(e.target.value)}
        />

        <input
          className="mb-3 w-full rounded border p-3"
          placeholder="담당자명"
          value={managerName}
          onChange={(e) => setManagerName(e.target.value)}
        />

        <button
          onClick={addArea}
          className="mb-5 w-full rounded bg-black p-3 font-bold text-white"
        >
          구역 등록
        </button>

        <div className="space-y-3">
          {areas.map((area) => (
            <div
              key={area.id}
              className="flex items-center justify-between rounded border p-3"
            >
              <div>
                <p className="font-bold">
                  {area.code} / {area.area_name}
                </p>
                <p className="text-sm text-gray-600">{area.manager_name}</p>
              </div>

              <button
                onClick={() => deleteArea(area.id)}
                className="rounded bg-red-600 px-3 py-2 text-sm font-bold text-white"
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}