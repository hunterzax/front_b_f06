'use client'

import React, {Fragment, useEffect, useState} from 'react'

import {fillMissingUpdateByAccount, formatDate, formatDateNoTime, formatDateTimeSec, getContrastTextColor} from '@/utils/generalFormatter'

import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'

import {table_col_arrow_sort_style, table_header_style, table_row_style, table_sort_header_style} from '@/utils/styles'

import {handleSort} from '@/utils/sortTable'
import BtnActionTable from '@/components/other/btnActionInTable'
import ModalAction from './modalAction'
import {useFetchMasters} from '@/hook/fetchMaster'

/* =========================================================
 * TYPES
 * ========================================================= */

interface TableProps {
  tableData: any[]
  isLoading?: any
  columnVisibility?: any
}

interface QualityParameter {
  label: string
  minKey: string
  maxKey: string
}

/* =========================================================
 * QUALITY CONFIG
 * ========================================================= */

const QUALITY_PARAMETERS: QualityParameter[] = [
  {
    label: 'Wobbe Index (BTU/SCF)',
    minKey: 'v2_wobbe_index_min',
    maxKey: 'v2_wobbe_index_max'
  },
  {
    label: 'Sat. Heating Value (BTU/SCF)',
    minKey: 'v2_sat_heating_value_min',
    maxKey: 'v2_sat_heating_value_max'
  },
  {
    label: 'Methane (% mol)',
    minKey: 'v2_methane_min',
    maxKey: 'v2_methane_max'
  },
  {
    label: 'C2+ (% mol)',
    minKey: 'v2_c2_plus_min',
    maxKey: 'v2_c2_plus_max'
  },
  {
    label: 'Oxygen (% mol)',
    minKey: 'v2_oxygen_min',
    maxKey: 'v2_oxygen_max'
  },
  {
    label: 'Nitrogen (% mol)',
    minKey: 'v2_nitrogen_min',
    maxKey: 'v2_nitrogen_max'
  },
  {
    label: 'Carbon dioxide + Nitrogen (% mol)',
    minKey: 'v2_carbon_dioxide_nitrogen_min',
    maxKey: 'v2_carbon_dioxide_nitrogen_max'
  },
  {
    label: 'Carbon dioxide (% mol)',
    minKey: 'v2_carbon_dioxide_min',
    maxKey: 'v2_carbon_dioxide_max'
  },
  {
    label: 'Total Sulphur (ppm by volume)',
    minKey: 'v2_total_sulphur_min',
    maxKey: 'v2_total_sulphur_max'
  },
  {
    label: 'Hydrogen Sulfide (ppm by volume)',
    minKey: 'v2_hydrogen_sulfide_min',
    maxKey: 'v2_hydrogen_sulfide_max'
  },
  {
    label: 'Hydrocarbon Dew Point (Deg. F)',
    minKey: 'v2_hydrocarbon_dew_min',
    maxKey: 'v2_hydrocarbon_dew_max'
  },
  {
    label: 'Mercury (ug/m3)',
    minKey: 'v2_mercury_min',
    maxKey: 'v2_mercury_max'
  },
  {
    label: 'Moisture (lb/MMSCF)',
    minKey: 'v2_moisture_min',
    maxKey: 'v2_moisture_max'
  }
]

/* =========================================================
 * HELPERS
 * ========================================================= */

const formatQualityValue = (value: any) => {
  if (value === null || value === undefined || value === '') {
    return ''
  }

  const num = Number(value)

  if (!Number.isFinite(num)) {
    return ''
  }

  return num.toLocaleString('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  })
}

const getQualityData = (row: any) => {
  const quality = row?.zone_master_quality

  if (Array.isArray(quality)) {
    return quality[0] ?? null
  }

  return quality ?? null
}

/* =========================================================
 * QUALITY EXPAND
 * ========================================================= */

const QualityExpand = ({row}: {row: any}) => {
  const qualityData = getQualityData(row)

  if (!qualityData) {
    return <div className="px-4 py-6 text-center text-sm text-gray-500">No Quality Data</div>
  }

  return (
    <div className="w-full overflow-x-auto bg-white px-3 py-3">
      <div className="min-w-[840px]">
        <div className="grid grid-cols-3 border-l border-t border-[#C9CDD3]">
          {QUALITY_PARAMETERS.map((parameter, index) => {
            const minValue = qualityData?.[parameter.minKey]
            const maxValue = qualityData?.[parameter.maxKey]

            return (
              <div key={`${parameter.minKey}-${index}`} className="border-r border-b border-[#C9CDD3]">
                {/* HEADER */}
                <div className="flex min-h-[30px] items-center justify-center bg-[#1473A1] px-2 py-1 text-center text-xs font-semibold text-white">{parameter.label}</div>

                {/* MIN / MAX */}
                <div className="grid grid-cols-2">
                  <div className="border-r border-b border-[#C9CDD3] bg-[#FFF8DC] py-1 text-center text-xs font-medium text-[#00A651]">Min</div>

                  <div className="border-b border-[#C9CDD3] bg-[#FFF8DC] py-1 text-center text-xs font-medium text-red-500">Max</div>
                </div>

                {/* VALUES */}
                <div className="grid grid-cols-2">
                  <div className="min-h-[30px] border-r border-[#C9CDD3] bg-white px-2 py-1 text-right text-xs text-[#464255]">{formatQualityValue(minValue)}</div>

                  <div className="min-h-[30px] bg-white px-2 py-1 text-right text-xs text-[#464255]">{formatQualityValue(maxValue)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* =========================================================
 * MAIN COMPONENT
 * ========================================================= */

const TableZoneHistory: React.FC<TableProps> = ({tableData, isLoading, columnVisibility}) => {
  /* =====================================================
   * FORM DATA
   * ===================================================== */

  const fdInterface: any = {
    name: '',
    zone_id: '',
    description: '',
    entry_exit_id: '',
    start_date: undefined,
    end_date: undefined,
    color: '',

    v2_wobbe_index_min: null,
    v2_wobbe_index_max: null,
    v2_methane_min: null,
    v2_methane_max: null,
    v2_oxygen_min: null,
    v2_oxygen_max: null,
    v2_carbon_dioxide_nitrogen_min: null,
    v2_carbon_dioxide_nitrogen_max: null,
    v2_total_sulphur_min: null,
    v2_total_sulphur_max: null,
    v2_hydrocarbon_dew_min: null,
    v2_hydrocarbon_dew_max: null,
    v2_sat_heating_value_min: null,
    v2_sat_heating_value_max: null,
    v2_c2_plus_min: null,
    v2_c2_plus_max: null,
    v2_nitrogen_min: null,
    v2_nitrogen_max: null,
    v2_carbon_dioxide_min: null,
    v2_carbon_dioxide_max: null,
    v2_hydrogen_sulfide_min: null,
    v2_hydrogen_sulfide_max: null,
    v2_mercury_min: null,
    v2_mercury_max: null,
    v2_moisture_min: null,
    v2_moisture_max: null
  }

  /* =====================================================
   * STATES
   * ===================================================== */

  const [formData, setFormData] = useState<any>(fdInterface)

  const [sortState, setSortState] = useState<{
    column: any
    direction: any
  }>({
    column: null,
    direction: null
  })

  const [sortedData, setSortedData] = useState<any[]>([])

  const [formMode, setFormMode] = useState<'view'>('view')
  const [formOpen, setFormOpen] = useState(false)

  const [resetForm, setResetForm] = useState<(() => void) | undefined>()

  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null)
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null)

  const {entryExitMaster, zoneMaster} = useFetchMasters()

  /* =====================================================
   * INITIAL DATA
   * ===================================================== */

  useEffect(() => {
    if (Array.isArray(tableData) && tableData.length > 0) {
      const normalized = fillMissingUpdateByAccount(tableData)
      setSortedData(normalized)
    } else {
      setSortedData([])
    }

    setOpenPopoverId(null)
    setExpandedRowId(null)
  }, [tableData])

  /* =====================================================
   * OPEN ORIGINAL VIEW MODAL
   * ===================================================== */

  const openViewForm = (row: any) => {
    if (!row) return

    const qualityData = getQualityData(row)

    const nextFormData: any = {
      ...fdInterface,

      id: row?.id,
      name: row?.name,
      zone_id: row?.zone_id,
      description: row?.description,
      entry_exit_id: row?.entry_exit_id,

      start_date: row?.start_date ? new Date(row.start_date) : null,

      end_date: row?.end_date ? new Date(row.end_date) : null,

      color: row?.color
    }

    QUALITY_PARAMETERS.forEach((parameter) => {
      nextFormData[parameter.minKey] = qualityData?.[parameter.minKey] ?? null

      nextFormData[parameter.maxKey] = qualityData?.[parameter.maxKey] ?? null
    })

    setFormMode('view')
    setFormData(nextFormData)
    setFormOpen(true)
    setOpenPopoverId(null)
  }

  /* =====================================================
   * POPOVER
   * ===================================================== */

  const togglePopover = (id: string) => {
    setOpenPopoverId((prev) => (prev === id ? null : id))
  }

  /* =====================================================
   * EXPAND
   * ===================================================== */

  const toggleExpand = (id: string) => {
    setExpandedRowId((prev) => (prev === id ? null : id))
    setOpenPopoverId(null)
  }

  /* =====================================================
   * SORT
   * ===================================================== */

  const getArrowIcon = (column: string) => {
    return (
      <div className={`${table_col_arrow_sort_style}`}>
        <ArrowDropUpIcon
          sx={{
            fontSize: 18,
            opacity: sortState.column === column && sortState.direction === 'asc' ? 1 : 0.4
          }}
        />

        <ArrowDropDownIcon
          sx={{
            fontSize: 18,
            opacity: sortState.column === column && sortState.direction === 'desc' ? 1 : 0.4
          }}
        />
      </div>
    )
  }

  const onSort = (column: string) => {
    setOpenPopoverId(null)
    setExpandedRowId(null)

    handleSort(column, sortState, setSortState, setSortedData, fillMissingUpdateByAccount(tableData || []))
  }

  /* =====================================================
   * COLUMN COUNT
   * ===================================================== */

  const getColumnCount = () => {
    let count = 1

    if (columnVisibility?.entry_exit) count++
    if (columnVisibility?.zone_name) count++
    if (columnVisibility?.description) count++
    if (columnVisibility?.start_date) count++
    if (columnVisibility?.end_date) count++
    if (columnVisibility?.created_by) count++
    if (columnVisibility?.updated_by) count++

    return count
  }

  const columnCount = getColumnCount()

  /* =====================================================
   * RENDER
   * ===================================================== */

  return (
    <div className="relative z-[1] block h-[calc(100vh-500px)] overflow-auto rounded-t-md">
      <table className="w-full text-left text-sm text-gray-500 rtl:text-right">
        {/* =================================================
         * TABLE HEADER
         * ================================================= */}

        <thead className="sticky top-0 z-10 bg-[#1473A1] text-xs text-white">
          <tr className="h-9">
            {columnVisibility?.entry_exit && (
              <th scope="col" className={`${table_sort_header_style} text-center`} onClick={() => onSort('entry_exit_id')}>
                Entry / Exit
                {getArrowIcon('entry_exit_id')}
              </th>
            )}

            {columnVisibility?.zone_name && (
              <th scope="col" className={`${table_sort_header_style} text-center`} onClick={() => onSort('name')}>
                Zone Name
                {getArrowIcon('name')}
              </th>
            )}

            {columnVisibility?.description && (
              <th scope="col" className={`${table_sort_header_style}`} onClick={() => onSort('description')}>
                Description
                {getArrowIcon('description')}
              </th>
            )}

            {columnVisibility?.start_date && (
              <th scope="col" className={`${table_sort_header_style}`} onClick={() => onSort('start_date')}>
                Start Date
                {getArrowIcon('start_date')}
              </th>
            )}

            {columnVisibility?.end_date && (
              <th scope="col" className={`${table_sort_header_style}`} onClick={() => onSort('end_date')}>
                End Date
                {getArrowIcon('end_date')}
              </th>
            )}

            {columnVisibility?.created_by && (
              <th scope="col" className={`${table_sort_header_style}`} onClick={() => onSort('create_by_account.first_name')}>
                Created by
                {getArrowIcon('create_by_account.first_name')}
              </th>
            )}

            {columnVisibility?.updated_by && (
              <th scope="col" className={`${table_sort_header_style}`} onClick={() => onSort('update_by_account.first_name')}>
                Updated by
                {getArrowIcon('update_by_account.first_name')}
              </th>
            )}

            <th scope="col" className={`${table_header_style} text-center`}>
              Action
            </th>
          </tr>
        </thead>

        {/* =================================================
         * TABLE BODY
         * ================================================= */}

        <tbody>
          {(sortedData || []).map((row: any, index: number) => {
            const rowKey = `${row?.id}-${index}`
            const isExpanded = expandedRowId === rowKey

            return (
              <Fragment key={rowKey}>
                {/* =========================================
                 * MAIN HISTORY ROW
                 * ========================================= */}

                <tr className={`${table_row_style} ${isExpanded ? '!bg-[#E8FFF0]' : ''}`}>
                  {/* Entry / Exit */}
                  {columnVisibility?.entry_exit && (
                    <td className="px-2 py-1">
                      {row?.entry_exit && (
                        <div className="flex items-center justify-center">
                          <div
                            className="flex w-auto min-w-[100px] max-w-[150px] justify-center rounded-full p-1 text-[#464255]"
                            style={{
                              backgroundColor: row?.entry_exit?.color
                            }}
                          >
                            {row?.entry_exit?.name}
                          </div>
                        </div>
                      )}
                    </td>
                  )}

                  {/* Zone Name */}
                  {columnVisibility?.zone_name && (
                    <td className="px-2 py-1">
                      {row?.name && (
                        <div className="flex items-center justify-center">
                          <div
                            className="flex w-[90%] max-w-[200px] justify-center rounded-full p-1"
                            style={{
                              backgroundColor: row?.color,
                              color: getContrastTextColor(row?.color)
                            }}
                          >
                            {row?.name}
                          </div>
                        </div>
                      )}
                    </td>
                  )}

                  {/* Description */}
                  {columnVisibility?.description && <td className="w-[450px] px-2 py-1 text-[#464255]">{row?.description || ''}</td>}

                  {/* Start Date */}
                  {columnVisibility?.start_date && <td className="px-2 py-1 text-[#464255]">{row?.start_date ? formatDateNoTime(row.start_date) : ''}</td>}

                  {/* End Date */}
                  {columnVisibility?.end_date && <td className="px-2 py-1 text-[#0DA2A2]">{row?.end_date ? formatDateNoTime(row.end_date) : ''}</td>}

                  {/* Created by */}
                  {columnVisibility?.created_by && (
                    <td className="px-2 py-1 text-[#464255]">
                      <div>
                        <span>
                          {row?.create_by_account?.first_name} {row?.create_by_account?.last_name}
                        </span>

                        <div className="text-xs text-gray-500">{formatDate(row?.create_date)}</div>
                      </div>
                    </td>
                  )}

                  {/* Updated by */}
                  {columnVisibility?.updated_by && (
                    <td className="px-2 py-1 text-[#464255]">
                      <div>
                        <span>
                          {row?.update_by_account?.first_name} {row?.update_by_account?.last_name}
                        </span>

                        <div className="text-xs text-gray-500">{row?.update_date ? formatDateTimeSec(row.update_date) : ''}</div>
                      </div>
                    </td>
                  )}

                  {/* =====================================
                   * ACTION + EXPAND BUTTON
                   * ===================================== */}

                  <td className="px-2 py-1">
                    <div className="relative flex w-full items-center justify-center gap-1">
                      {/* ORIGINAL ACTION MENU */}
                      <BtnActionTable togglePopover={() => togglePopover(rowKey)} row_id={row?.id} />

                      {/* NEW EXPAND BUTTON */}
                      <button
                        type="button"
                        title={isExpanded ? 'Collapse Quality' : 'Expand Quality'}
                        aria-label={isExpanded ? 'Collapse Quality' : 'Expand Quality'}
                        aria-expanded={isExpanded}
                        onClick={() => toggleExpand(rowKey)}
                        className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-md border transition-colors ${isExpanded ? 'border-[#1473A1] bg-[#1473A1] text-white' : 'border-[#D8E0E8] bg-white text-[#1473A1] hover:bg-[#EAF6FD]'}`}
                      >
                        {isExpanded ? <KeyboardArrowUpIcon sx={{fontSize: 20}} /> : <KeyboardArrowDownIcon sx={{fontSize: 20}} />}
                      </button>

                      {/* ORIGINAL VIEW MENU */}
                      {openPopoverId === rowKey && (
                        <div className="absolute right-[50px] top-[-10px] z-50 mt-2 rounded-lg border border-gray-300 bg-white shadow-lg">
                          <ul className="py-2">
                            <li className="flex cursor-pointer items-center whitespace-nowrap px-4 py-2 text-sm font-bold text-[#58585A] hover:bg-gray-100" onClick={() => openViewForm(row)}>
                              <RemoveRedEyeOutlinedIcon
                                sx={{
                                  fontSize: 20,
                                  marginRight: 2,
                                  color: '#58585A'
                                }}
                              />
                              View
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>

                {/* =========================================
                 * EXPANDED QUALITY ROW
                 * ========================================= */}

                {isExpanded && (
                  <tr className="bg-white">
                    <td colSpan={columnCount} className="border-b-2 border-[#1473A1] p-0">
                      <QualityExpand row={row} />
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}

          {/* EMPTY DATA */}
          {!isLoading && sortedData.length === 0 && (
            <tr>
              <td colSpan={columnCount} className="px-4 py-8 text-center text-gray-400">
                No Data
              </td>
            </tr>
          )}

          {/* LOADING */}
          {isLoading && sortedData.length === 0 && (
            <tr>
              <td colSpan={columnCount} className="px-4 py-8 text-center text-gray-400">
                Loading...
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* =================================================
       * ORIGINAL VIEW ZONE / QUALITY MODAL
       * ================================================= */}

      <ModalAction
        mode={formMode}
        data={formData}
        open={formOpen}
        zoneMasterData={zoneMaster?.data}
        entryExitMasterData={entryExitMaster?.data}
        onClose={() => {
          setFormOpen(false)

          if (resetForm) {
            setTimeout(() => {
              resetForm()
              setFormData(null)
            }, 100)
          }
        }}
        onSubmit={() => {}}
        setResetForm={setResetForm}
      />
    </div>
  )
}

export default TableZoneHistory
