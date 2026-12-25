import { useEffect, useRef } from "react";
import React, { FC, useState } from 'react';
import TableSkeleton from '@/components/material_custom/DefaultSkeleton';
import { formatDateNoTime, formatDateTimeSec, iconButtonClass } from '@/utils/generalFormatter';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RestoreOutlinedIcon from '@mui/icons-material/RestoreOutlined';
import BtnActionTable from "@/components/other/btnActionInTable";
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import AdjustIcon from "@mui/icons-material/Adjust";
import { table_col_arrow_sort_style, table_header_style, table_row_style, table_sort_header_style } from "@/utils/styles";
import { handleSort } from "@/utils/sortTable";
interface TableProps {
  openEditForm: (id: any) => void;
  openViewForm: (id: any) => void;
  openHistoryForm: (id: any) => void;
  openAllFileModal: (id?: any, data?: any) => void;
  openViewPointModal: (id?: any, data?: any) => void;
  tableData: any;
  isLoading: any;
  columnVisibility: any;
  userPermission?: any;
}

const keepNewerNominationPoint = (items: any[] = []) => {
  const latestByPoint = new Map<string, any>()
  items.forEach((item, index) => {
    const pointName = item?.nomination_point?.nomination_point
    const key = pointName == null || pointName === '' ? `__missing_${item?.id ?? index}` : String(pointName)
    const current = latestByPoint.get(key)
    if (!current || Number(item?.id) > Number(current?.id)) {
      latestByPoint.set(key, item)
    }
  })
  return Array.from(latestByPoint.values())
}

const TablePlanningFileSubmissionTemplate: React.FC<TableProps> = ({ openEditForm, openViewForm, openHistoryForm, tableData, isLoading, columnVisibility, userPermission, openAllFileModal, openViewPointModal }) => {

  const [sortState, setSortState] = useState({ column: null, direction: null });
  const [sortedData, setSortedData] = useState(tableData);
  useEffect(() => {
    if (tableData && tableData.length > 0) {
      setSortedData(tableData);
    }
    setSortedData(tableData);

  }, [tableData]);

  const [openPopoverId, setOpenPopoverId] = useState(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const togglePopover = (id: any) => {
    if (openPopoverId === id) {
      setOpenPopoverId(null);
    } else {
      setOpenPopoverId(id);
    }
  };
  const getArrowIcon = (column: string) => {
    return <div className={`${table_col_arrow_sort_style}`}>
      <ArrowDropUpIcon sx={{ fontSize: 18, opacity: sortState.column === column && sortState.direction === "asc" ? 1 : 0.4, }} />
      <ArrowDropDownIcon sx={{ fontSize: 18, opacity: sortState.column === column && sortState.direction === "desc" ? 1 : 0.4, }} />
    </div>
  };

  const toggleMenu = (mode: any, id: any) => {
    switch (mode) {
      case "view":
        openViewForm(id);
        setOpenPopoverId(null); // close popover
        break;
      case "edit":
        openEditForm(id);
        setOpenPopoverId(null);
        break;
      case "history":
        openHistoryForm(id);
        setOpenPopoverId(null);
        break;
   
    }
  }

  // useEffect(() => {}, []);
  const handleClickOutside = (event: MouseEvent) => {
    if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
      setOpenPopoverId(null);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [popoverRef]);

  return (
    <div className={`relative h-[calc(100vh-380px)] overflow-y-auto block  rounded-t-md z-1`}>

      {
        isLoading ?
          <table className="w-full text-sm text-left rtl:text-right text-gray-500">
            <thead className="text-xs text-[#ffffff] bg-[#1473A1] sticky top-0 z-10">
              <tr className="h-9">

                {columnVisibility?.term && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("term_type.name", sortState, setSortState, setSortedData, tableData)}>
                    {`Term`}
                    {getArrowIcon("term_type.name")}
                  </th>
                )}

                {columnVisibility?.shipper_name && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("group.name", sortState, setSortState, setSortedData, tableData)}>
                    {`Shipper Name`}
                    {getArrowIcon("group.name")}
                  </th>
                )}

                {columnVisibility?.nomination_point && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("planning_file_submission_template_nom", sortState, setSortState, setSortedData, tableData)}>
                    {`Nomination Point`}
                    {getArrowIcon("planning_file_submission_template_nom")}
                  </th>
                )}

                {columnVisibility?.start_date && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("start_date", sortState, setSortState, setSortedData, tableData)}>
                    {`Start Date`}
                    {getArrowIcon("start_date")}
                  </th>
                )}

                {columnVisibility?.end_date && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("end_date", sortState, setSortState, setSortedData, tableData)}>
                    {`End Date`}
                    {getArrowIcon("end_date")}
                  </th>
                )}

                {columnVisibility?.created_by && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("create_by_account.first_name", sortState, setSortState, setSortedData, tableData)}>
                    {`Created by`}
                    {getArrowIcon("create_by_account.first_name")}
                  </th>
                )}

                {columnVisibility?.updated_by && (
                  <th scope="col" className={`${table_sort_header_style}`} onClick={() => handleSort("update_by_account.first_name", sortState, setSortState, setSortedData, tableData)}>
                    {`Updated by`}
                    {getArrowIcon("update_by_account.first_name")}
                  </th>
                )}

                {columnVisibility?.action && (
                  <th scope="col" className={`${table_header_style} text-center`}>
                    {`Action`}
                  </th>
                )}
              </tr>
            </thead>

            <tbody>
              {(sortedData || [])?.map((row: any, index: any) => {
                const nominationPoints = keepNewerNominationPoint(row?.planning_file_submission_template_nom)
                return (
                <tr
                  key={row?.id}
                  className={`${table_row_style}`}
                >

                  {columnVisibility?.term && (
                    <td className="pl-2 py-1 text-center">
                      {row?.term_type && (
                        <div className="w-full flex items-center justify-center">
                          <div
                            className="flex w-[80%] !text-[14px] items-center justify-center rounded-full py-1 px-2 text-[#464255]"
                            style={{ backgroundColor: row?.term_type?.color }}
                          >
                            {`${row?.term_type?.name}`}
                          </div>
                        </div>
                      )}
                    </td>
                  )}

                  {columnVisibility?.shipper_name && (
                    <td className="px-2 py-1 text-[#464255]">{row?.group ? row?.group?.name : ''}</td>
                  )}

                  {columnVisibility?.nomination_point && (
                    <td className="px-2 py-1 text-[#464255]">
                      <div className="flex justify-center items-center">
                        <div className="inline-flex items-center justify-center relative">

                          <button
                            type="button"
                            className={iconButtonClass}
                            onClick={(e) => {
                              e.stopPropagation(); // กันไม่ให้ row‑click ซ้อนทับ
                              openViewPointModal(
                                row?.id,
                                nominationPoints,
                              );
                            }}
                          >
                            <AdjustIcon
                              fontSize="inherit"
                              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-[1px]"
                              sx={{ color: "currentColor", fontSize: 18 }}
                            />
                          </button>

                          <span className="px-2 text-[#464255]">
                            {nominationPoints.length}
                          </span>
                        </div>
                      </div>
                    </td>
                  )}

                  {columnVisibility?.start_date && (
                    <td className="px-2 py-1 text-[#464255]">{row?.start_date ? formatDateNoTime(row?.start_date) : ''}</td>
                  )}

                  {columnVisibility?.end_date && (
                    <td className="px-2 py-1 text-[#0DA2A2]">{row?.end_date ? formatDateNoTime(row?.end_date) : ''}</td>
                  )}

                  {columnVisibility?.created_by && (
                    <td className="px-2 py-1 ">
                      <div>
                        <span className="text-[#464255]">{row?.create_by_account?.first_name} {row?.create_by_account?.last_name}</span>
                        <div className="text-gray-500 text-xs">{formatDateTimeSec(row?.create_date)}</div>
                      </div>
                    </td>
                  )}

                  {columnVisibility?.updated_by && (
                    <td className="px-2 py-1">
                      <div>
                        <span className="text-[#464255]">{row?.update_by_account?.first_name} {row?.update_by_account?.last_name}</span>
                        <div className="text-gray-500 text-xs">{row?.update_date ? formatDateTimeSec(row?.update_date) : ''}</div>
                      </div>
                    </td>
                  )}

                  {columnVisibility?.action && (
                    <td className="px-2 py-1">
                      <div className="relative inline-flex justify-center items-center w-full">
                        <BtnActionTable togglePopover={togglePopover} row_id={row?.id} disable={!userPermission?.f_view && !userPermission?.f_edit ? true : false} />
                        {openPopoverId === row?.id && (
                          <div ref={popoverRef} className="absolute left-[-7rem] top-[-10px] mt-2 w-36 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
                            <ul className="py-2">
                              {
                                userPermission?.f_view && <li className="px-4 py-2 font-bold text-sm text-[#58585A] hover:bg-gray-100 cursor-pointer" onClick={() => { toggleMenu("view", row?.id) }}><RemoveRedEyeOutlinedIcon sx={{ fontSize: 20, marginRight: 2, color: '#58585A' }} /> {`View`}</li>
                              }
                              {
                                userPermission?.f_edit && <li className="px-4 py-2 font-bold text-sm text-[#58585A] hover:bg-gray-100 cursor-pointer" onClick={() => { toggleMenu("edit", row?.id) }}><EditOutlinedIcon sx={{ fontSize: 20, marginRight: 2, color: '#58585A' }} /> {`Edit`}</li>
                              }
                              {
                                userPermission?.f_view && <li className="px-4 py-2 font-bold text-sm text-[#58585A] hover:bg-gray-100 cursor-pointer" onClick={() => { toggleMenu("history", row?.id) }}><RestoreOutlinedIcon sx={{ fontSize: 20, marginRight: 2, color: '#58585A' }} /> {`History`}</li>
                              }
                            </ul>
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
                )
              })}
            </tbody>
          </table>
          :
          <TableSkeleton />
      }
    </div>

  )
}

export default TablePlanningFileSubmissionTemplate;