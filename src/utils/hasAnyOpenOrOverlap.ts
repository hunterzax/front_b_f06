type RowType = {
  start_date: string
  end_date: string | null
}

type PayloadType = {start_date: string; end_date: string | null}

/**
 * แปลงวันเป็นต้นวันแบบ UTC
 * YYYY-MM-DD ใช้ต้นวันเพื่อให้ end ที่ตรงกับ start ใหม่ไม่ถูกปัดไปสิ้นวันแล้วกลายเป็นทับ
 * @param value วันที่จากฟอร์ม
 * @returns เวลาเป็นมิลลิวินาที หรือ NaN ถ้าแปลงไม่ได้
 */
function parseStartOfDay(value: string): number {
  if (value == null || value === '') return Number.NaN
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return Date.UTC(year, month - 1, day, 0, 0, 0, 0)
  }
  return new Date(value).getTime()
}

/**
 * ตัดสินว่าช่วงใหม่ชนแถวเดิมจนต้องกันก่อนถึง API หรือไม่
 * แถวที่ end ว่างและ start ไม่เกิน start ใหม่ไม่กัน เพราะ API จะปิด end ของแถวนั้นให้เท่ากับ start ใหม่
 * end ที่เท่ากับ start ใหม่ไม่ทับ เพราะวันนั้นเป็นของแถวใหม่ เทียบแบบ exclusive
 * แถวที่ปิดปลายแล้วยังคาบช่วง หรือแถวเปิดที่ start หลัง start ใหม่ ยังกัน เพราะปิด end ย้อนหลังไม่ได้
 * @param payload ช่วงวันที่ของแถวที่กำลังสร้าง
 * @param dataTableX แถวที่มีอยู่แล้ว
 * @returns true เมื่อต้องขึ้นข้อความ overlap
 */
export const hasAnyOpenOrOverlap = (payload: PayloadType, dataTableX: RowType[]): boolean => {
  const newStart = parseStartOfDay(payload.start_date)
  if (Number.isNaN(newStart)) return true
  const newEnd = payload.end_date == null || payload.end_date === '' ? null : parseStartOfDay(payload.end_date)

  for (const row of dataTableX || []) {
    const rowStart = parseStartOfDay(row.start_date)
    const rowEnd = row.end_date == null || row.end_date === '' ? null : parseStartOfDay(row.end_date)
    const endedBeforeNewStart = rowEnd != null && !Number.isNaN(rowEnd) && rowEnd <= newStart
    const startsAfterNewEnd = newEnd != null && !Number.isNaN(newEnd) && !Number.isNaN(rowStart) && rowStart >= newEnd
    if (endedBeforeNewStart || startsAfterNewEnd) continue
    const canCloseOpenRow = rowEnd == null && !Number.isNaN(rowStart) && rowStart <= newStart
    if (!canCloseOpenRow) return true
  }
  return false
}
