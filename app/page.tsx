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

type PhotoItem = {
  file: File
  previewUrl: string
}

export default function Home() {
  const [areas, setAreas] = useState<Area[]>([])
  const [reporterName, setReporterName] = useState('')
  const [phone, setPhone] = useState('')
  const [areaId, setAreaId] = useState('')
  const [comment, setComment] = useState('')
  const [photos, setPhotos] = useState<PhotoItem[]>([])
  const [loading, setLoading] = useState(false)

  const [showLogin, setShowLogin] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [adminId, setAdminId] = useState('')
  const [adminPw, setAdminPw] = useState('')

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

  function openAdminLogin() {
    setAdminId('')
    setAdminPw('')
    setShowLogin(true)
    setShowMenu(false)
  }

  function loginAdmin() {
    if (adminId === 'admin' && adminPw === '1230') {
      setShowLogin(false)
      setShowMenu(true)
      return
    }

    alert('관리자 정보가 올바르지 않습니다.')
  }

  function cancelAdminLogin() {
    setShowLogin(false)
    setAdminId('')
    setAdminPw('')
  }

  function addPhotos(fileList: FileList | null) {
    if (!fileList) return

    const newPhotos: PhotoItem[] = Array.from(fileList).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }))

    setPhotos((prev) => [...prev, ...newPhotos])
  }

  function removePhoto(index: number) {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function submitComment() {
    if (!reporterName || !phone || !areaId || !comment) {
      alert('등록인명, 폰번호, 구역, 민원 내용을 입력해 주세요.')
      return
    }

    setLoading(true)

    const { data: commentData, error: commentError } = await supabase
      .from('comments')
      .insert({
        reporter_name: reporterName,
        phone,
        area_id: areaId,
        comment,
        status: 'issue',
      })
      .select()
      .single()

    if (commentError) {
      setLoading(false)
      alert('민원 등록 실패')
      console.error(commentError)
      return
    }       

    const uploadedPhotoUrls: string[] = []

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i].file
      const fileExt = photo.name.split('.').pop()
      const fileName = `${commentData.id}-${i + 1}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET!)
        .upload(fileName, photo)

      if (uploadError) {
        setLoading(false)
        alert('사진 업로드 실패')
        console.error(uploadError)
        return
      }

      const { data: urlData } = supabase.storage
        .from(process.env.NEXT_PUBLIC_SUPABASE_BUCKET!)
        .getPublicUrl(fileName)

      const { error: photoInsertError } = await supabase
        .from('comment_photos')
        .insert({
          comment_id: commentData.id,
          image_url: urlData.publicUrl,
        })

      if (photoInsertError) {
        setLoading(false)
        alert('사진 정보 저장 실패')
        console.error(photoInsertError)
        return
      }
      uploadedPhotoUrls.push(urlData.publicUrl)
    }

    const selectedArea = areas.find((area) => area.id === areaId)

   const telegramMessage = [
     '[청소 민원 신규등록]',
     `등록인명: ${reporterName}`,
     `폰번호: ${phone}`,
     `구역: ${selectedArea?.code} / ${selectedArea?.area_name}`,
     `담당자: ${selectedArea?.manager_name}`,
     `내용: ${comment}`,
     `Issue: ${new Date().toLocaleString()}`,
     `현재상태: issue`,
     `사진: ${photos.length}장`,
   ].join('\n')

   await fetch('/api/telegram', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
     },
     body: JSON.stringify({
       message: telegramMessage,
       photoUrls: uploadedPhotoUrls,
     }),
   })

    setLoading(false)

    alert('민원이 등록되었습니다.')

    setReporterName('')
    setPhone('')
    setAreaId('')
    setComment('')

    photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl))
    setPhotos([])
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto mb-4 flex max-w-md justify-start">
        <button
          onClick={openAdminLogin}
          className="rounded bg-gray-800 px-4 py-2 text-xl font-bold text-white"
        >
          ☰
        </button>
      </div>

      {showMenu && (
        <div className="fixed left-0 top-0 z-40 h-full w-64 bg-white p-5 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">관리자 메뉴</h2>
            <button
              onClick={() => setShowMenu(false)}
              className="rounded bg-gray-200 px-3 py-1"
            >
              닫기
            </button>
          </div>

          <div className="space-y-3">
            <Link
              href="/admin/comments"
              className="block rounded bg-black p-3 text-center font-bold text-white"
            >
              민원 관리
            </Link>

            <Link
              href="/admin/areas"
              className="block rounded bg-black p-3 text-center font-bold text-white"
            >
              구역 관리
            </Link>

            <Link
              href="/admin/reports"
              className="block rounded bg-black p-3 text-center font-bold text-white"
            >
              리포트
            </Link>
          </div>
        </div>
      )}

      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <h2 className="mb-4 text-xl font-bold">관리자 로그인</h2>

            <input
              className="mb-3 w-full rounded border p-3"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="admin"
            />

            <input
              type="password"
              className="mb-4 w-full rounded border p-3"
              value={adminPw}
              onChange={(e) => setAdminPw(e.target.value)}
              placeholder="password"
            />

            <div className="flex gap-2">
              <button
                onClick={cancelAdminLogin}
                className="w-full rounded bg-gray-300 p-3 font-bold"
              >
                취소
              </button>

              <button
                onClick={loginAdmin}
                className="w-full rounded bg-black p-3 font-bold text-white"
              >
                로그인
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-md rounded-xl bg-white p-5 shadow">
        <h1 className="mb-5 text-2xl font-bold">청소 민원 등록</h1>

        <label className="mb-1 block text-sm font-medium">등록인명</label>
        <input
          className="mb-4 w-full rounded border p-3"
          value={reporterName}
          onChange={(e) => setReporterName(e.target.value)}
          placeholder="홍길동"
        />

        <label className="mb-1 block text-sm font-medium">폰번호</label>
        <input
          className="mb-4 w-full rounded border p-3"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="010-0000-0000"
        />

        <label className="mb-1 block text-sm font-medium">구역 선택</label>
        <select
          className="mb-4 w-full rounded border p-3"
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
        >
          <option value="">구역을 선택하세요</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.code} / {area.area_name} / {area.manager_name}
            </option>
          ))}
        </select>

        <label className="mb-1 block text-sm font-medium">민원 내용</label>
        <textarea
          className="mb-4 h-32 w-full rounded border p-3"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="민원 내용을 입력하세요"
        />

        <label className="mb-2 block text-sm font-medium">사진 등록</label>

        <div className="mb-3 grid grid-cols-2 gap-2">
          <label className="cursor-pointer rounded bg-gray-800 p-3 text-center font-bold text-white">
            카메라
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => addPhotos(e.target.files)}
            />
          </label>

          <label className="cursor-pointer rounded bg-gray-800 p-3 text-center font-bold text-white">
            첨부
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => addPhotos(e.target.files)}
            />
          </label>
        </div>

        {photos.length > 0 && (
          <div className="mb-4 grid grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <div
                key={`${photo.file.name}-${index}`}
                className="relative h-28 overflow-hidden rounded border bg-gray-100"
              >
                <img
                  src={photo.previewUrl}
                  alt={`첨부 이미지 ${index + 1}`}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  className="absolute right-1 top-1 rounded bg-black/70 px-2 py-1 text-xs text-white"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={submitComment}
          disabled={loading}
          className="w-full rounded bg-black p-3 font-bold text-white disabled:bg-gray-400"
        >
          {loading ? '등록 중...' : '민원 등록'}
        </button>
      </div>
    </main>
  )
}