'use client'

import {useCallback, useEffect, useRef} from 'react'
import {useRouter} from 'next/navigation'

import {clearCookiesAndLocalStorage} from '@/utils/generalFormatter'
import {decryptData} from '@/utils/encryptionData'

import {toast, ToastContainer} from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// LocalStorage Key
const LOGIN_DATE_KEY = 'x9f3w1m8q2y0u5d7v1z'

// Session อายุ 60 นาที
const SESSION_DURATION = 60 * 60 * 1000

// แจ้งเตือนก่อนหมดอายุ 10 นาที
const WARNING_BEFORE = 10 * 60 * 1000

// เริ่มแจ้งเตือนเมื่อครบ 50 นาที
const WARNING_TIME = SESSION_DURATION - WARNING_BEFORE

// ตรวจสอบทุก 1 วินาที
const CHECK_INTERVAL = 60 * 1000

// Toast ID ป้องกันการแสดงซ้ำ
const WARNING_TOAST_ID = 'session-expiration-warning'

const InactivityTracker1HR = () => {
  const router = useRouter()

  const isLoggingOutRef = useRef(false)

  const isWarningShownRef = useRef(false)

  // ============================================
  // Get Login Date
  // ============================================

  const getLoginDate = useCallback((): number | null => {
    try {
      const encryptedDate = localStorage.getItem(LOGIN_DATE_KEY)

      if (!encryptedDate) {
        return null
      }

      const decryptedDate = decryptData(encryptedDate)

      if (!decryptedDate) {
        return null
      }

      const loginTime = new Date(decryptedDate).getTime()

      if (!Number.isFinite(loginTime)) {
        // console.error('Invalid login date:', decryptedDate)
        return null
      }

      return loginTime
    } catch (error) {
      console.error('Error getting login date:', error)
      return null
    }
  }, [])

  // ============================================
  // Logout
  // ============================================

  const handleLogout = useCallback(() => {
    if (isLoggingOutRef.current) {
      return
    }

    isLoggingOutRef.current = true

    // ปิด Toast ทั้งหมด
    toast.dismiss()

    try {
      // Clear Cookies & LocalStorage
      clearCookiesAndLocalStorage()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Redirect to Login
      router.replace('/login')
    }
  }, [router])

  // ============================================
  // Show Warning
  // ============================================

  const showWarning = useCallback(() => {
    if (isWarningShownRef.current) {
      return
    }

    isWarningShownRef.current = true

    toast.warning(
      <div>
        <div
          style={{
            fontWeight: 700,
            fontSize: 15,
            marginBottom: 6
          }}
        >
          Session Expiration Warning
        </div>

        <div
          style={{
            fontSize: 13,
            lineHeight: 1.6
          }}
        >
          Your session will reach the 1-hour limit in 10 minutes. Please save your work in progress.
        </div>
      </div>,
      {
        toastId: WARNING_TOAST_ID,
        autoClose: false,
        closeOnClick: false,
        closeButton: true,
        draggable: false,
        pauseOnHover: true
      }
    )
  }, [])

  // ============================================
  // Check Session
  // ============================================

  const checkSession = useCallback(() => {
    if (isLoggingOutRef.current) {
      return
    }

    const loginTime = getLoginDate()

    if (loginTime === null) {
      return
    }

    const now = Date.now()

    // เวลาที่ผ่านไปตั้งแต่ Login
    const elapsedTime = now - loginTime

    // เวลาที่เหลือ
    const remainingTime = SESSION_DURATION - elapsedTime

    // ========================================
    // Session Expired (60 minutes)
    // ========================================

    if (remainingTime <= 0) {
      handleLogout()
      return
    }

    // ========================================
    // Warning (50 minutes)
    // ========================================

    if (elapsedTime >= WARNING_TIME) {
      showWarning()
      return
    }

    // ========================================
    // Before Warning
    // ========================================

    if (isWarningShownRef.current) {
      isWarningShownRef.current = false
      toast.dismiss(WARNING_TOAST_ID)
    }
  }, [getLoginDate, handleLogout, showWarning])

  // ============================================
  // Initialize Session Tracker
  // ============================================

  useEffect(() => {
    // ตรวจสอบทันทีเมื่อ Component Mount
    checkSession()

    // ตรวจสอบทุก 1 วินาที
    const interval = window.setInterval(() => {
      checkSession()
    }, CHECK_INTERVAL)

    // ตรวจสอบเมื่อกลับมาที่ Tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSession()
      }
    }

    // ตรวจสอบเมื่อ Window กลับมา Focus
    const handleFocus = () => {
      checkSession()
    }

    // ตรวจสอบเมื่อ LocalStorage เปลี่ยนจาก Tab อื่น
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === LOGIN_DATE_KEY || event.key === null) {
        checkSession()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    window.addEventListener('focus', handleFocus)

    window.addEventListener('storage', handleStorageChange)

    // Cleanup
    return () => {
      window.clearInterval(interval)

      document.removeEventListener('visibilitychange', handleVisibilityChange)

      window.removeEventListener('focus', handleFocus)

      window.removeEventListener('storage', handleStorageChange)
    }
  }, [checkSession])

  return (
    <ToastContainer
      position="top-right"
      autoClose={false}
      hideProgressBar={false}
      newestOnTop
      closeOnClick={false}
      pauseOnFocusLoss={false}
      draggable={false}
      theme="colored"
      style={{
        zIndex: 99999
      }}
    />
  )
}

export default InactivityTracker1HR
